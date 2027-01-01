// Único lugar que faz pedidos ao servidor do jogo.
import { Halt } from './erros.js';
import { API_GAP_MS, GENES } from './constantes.js';
import { estado } from './estado.js';
import { humanCheckVisible, player } from './jogo.js';
import { isSpare } from './principais.js';
import { guard } from './regras.js';
import { checkEpoch, sleep } from './tarefas.js';

// Mesmos pedidos que os mods da comunidade fazem, usando a sessão já aberta no navegador.
// Nunca repete um pedido: se a resposta se perde, a ação pode já ter acontecido.
// json undefined = pedido sem dados. vazio: aceita uma resposta sem conteúdo, para os poucos pedidos que não devolvem nada.
async function pedir(procedure, json, mine, vazio) {
  while (Date.now() < estado.nextCallAt) { await sleep(Math.min(200, estado.nextCallAt - Date.now())); checkEpoch(mine); }
  checkEpoch(mine);
  if (humanCheckVisible()) throw new Halt('Verificação humana na tela. Resolva você mesmo.');
  estado.nextCallAt = Date.now() + API_GAP_MS;
  let response;
  let body;
  try {
    response = await fetch('/api/trpc/' + procedure + '?batch=1', {
      method: 'POST',
      credentials: 'include',
      headers: { 'content-type': 'application/json', 'X-Game-Version': String(globalThis.state?.GAME_VERSION ?? '1') },
      body: JSON.stringify({ 0: json === undefined ? { json: null, meta: { values: ['undefined'] } } : { json } })
    });
    body = await response.json().catch(() => null);
  } catch (_) {
    throw new Halt('Falha de rede. Recarregue o jogo para conferir o que aconteceu.');
  }
  if (response.status === 429) {
    estado.nextCallAt = Date.now() + 60000;
    throw new Halt('O jogo pediu para ir mais devagar (429). Espere um minuto.');
  }
  const data = body?.[0]?.result?.data?.json;
  if (!response.ok || body?.[0]?.error || (data == null && !(vazio && body?.[0]?.result))) {
    const why = body?.[0]?.error?.json?.message;
    throw Object.assign(new Halt('O jogo recusou o pedido' + (why ? ': ' + String(why).slice(0, 80) : ' (' + response.status + ')') + '.'), { recusado: true });
  }
  return data ?? {};
}

// Com o jogo aberto em outro aparelho, esta página fica com uma foto velha da conta. Antes de gastar uma criatura ou
// um item, o bot relê a conta (o mesmo pedido de quando o jogo abre) e só segue se ela ainda for igual à daqui.
const FRESH_MS = 120000;
const same = (keys) => (a, b) => keys.every((k) => (a[k] || 0) === (b[k] || 0));
const whole = same([...GENES, 'tier', 'exp', 'locked', 'equipId']);
const DESTROYS = {
  'game.sellMonster': (id) => ({ monsters: [id], free: true }),
  'inventory.monsterSqueezer': (ids) => ({ monsters: ids, free: true }),
  'inventory.upgradeMonsterTier': (x) => ({ monsters: x.sacrificingMonsterIds, free: true, also: [x.upgradingMonsterId] }),
  'inventory.diceManipulator': (x) => ({ monsters: [x.monsterId], equal: same([...GENES, 'tier', 'locked']) }),
  'inventory.forgeEquips': (x) => ({ equips: [x.equipA, x.equipB] }),
  'game.equipsToDust': (ids) => ({ equips: ids, free: true })
};
let account = null; // { p, at, touched: o que o próprio bot mudou depois desta leitura }

function changed({ monsters = [], equips = [], free, equal = whole }) {
  const { p, touched } = account;
  const used = new Set();
  if (free) {
    for (const list of Object.values(p.boardConfigs || {})) for (const b of list || []) { if (!isSpare({ id: b?.monsterId })) used.add(b?.monsterId); used.add(b?.equipId); } // a que você liberou pode sair de um time salvo
    for (const d of p.daycareSlots || []) used.add(d?.monsterId);
    for (const m of p.monsters) used.add(m.equipId);
  }
  const differs = (list, there, test) => list.some((id) => {
    if (touched.has(id)) return false;
    const now = there.find((x) => x.id === id);
    return !now || used.has(id) || !test(now);
  });
  return differs(monsters, p.monsters, (now) => equal(now, player().monsters.find((m) => m.id === now.id) || {})) || differs(equips, p.equips, () => true);
}

export async function api(procedure, json, mine, { vazio = false } = {}) {
  guard(procedure, json, !!mine?.byHand);
  const target = DESTROYS[procedure]?.(json);
  if (target) {
    const old = !account || Date.now() - account.at > FRESH_MS;
    if (old || changed(target)) {
      const p = (await pedir('game.loadSession', undefined, mine)).player;
      account = Array.isArray(p?.monsters) && Array.isArray(p.equips) ? { p, at: Date.now(), touched: new Set() } : null;
      if (!account) throw new Halt('Não consegui conferir a conta antes de gastar. Recarregue o jogo.');
      if (changed(target)) throw new Halt('Isto mudou em outro aparelho ou aba. Não gastei nada: recarregue a página do jogo para atualizar.');
    }
  }
  const reply = await pedir(procedure, json, mine, vazio);
  if (target) for (const x of [...(target.monsters || []), ...(target.equips || []), ...(target.also || [])]) account.touched.add(x);
  return reply;
}
