// "Batalhar para...": uma tela por objetivo, com pouca coisa para escolher e o resto em "Mais opções".
import { forgetAll, lastRoom } from '../batalha/memoria.js';
import { pendingRooms } from '../batalha/fases.js';
import { button, closeWindow, face, make, openPanel, tabs } from './base.js';
import { openSettings } from './configuracoes.js';
import { openStart } from './iniciar.js';
import { masterForm } from './maestria.js';
import { mapPicker } from './mapa.js';
import { CHOICES, FIELDS, cfg, saveConfig } from '../nucleo/config.js';
import { startOrSwap } from './trocar.js';
import { auto } from '../nucleo/estado.js';
import { YES_NO } from '../nucleo/constantes.js';
import { Halt } from '../nucleo/erros.js';
import { genesOf, inDaycareNow, player, roomName } from '../nucleo/jogo.js';
import { log } from '../nucleo/registro.js';
import { runTask } from '../nucleo/tarefas.js';
import { FARM, begin, farmChoices, farmText, helpers, setHelper } from '../objetivos/objetivos.js';
import { trySealed } from '../objetivos/seladas.js';
import { awakenList } from '../roteiro/despertar.js';
import { groupOrder } from '../treino/grupo.js';
import { masteryList, title } from '../treino/maestria.js';

export const GOALS = [
  ['upar', 'creature', 'Upar', 'Mais XP para várias'],
  ['masterizar', 'star-tier-4', 'Masterizar', 'Uma criatura até o máximo'],
  ['farmar', 'goldpile', 'Farmar', 'Criatura, item, gold ou poção'],
  ['zerar', 'map', 'Zerar mapas', 'Vencer as fases que faltam']
];
const HELP = { potion: 'Beber poção', sell: 'Vender as fracas', evolve: 'Subir tier e consumir cópias', fuse: 'Juntar pergaminhos', care: 'Cuidar da creche' };
const MORE = {
  upar: ['masterBattles', 'masterChance', 'supremeLeft'], masterizar: ['masterBattles', 'masterChance', 'copyChance', 'diceMax', 'diceCopyTier'],
  farmar: ['masterBattles', 'copyChance', 'supremeLeft'], zerar: ['clearBattles', 'clearChance', 'clearTries']
};
const SETTINGS = { upar: 'master', masterizar: 'master', farmar: 'battle', zerar: 'clear' };

// Um campo de Configurações que vale na hora em que você muda.
function field(key) {
  const [, label, fallback, min, max] = Object.values(FIELDS).flat().find(([name]) => name === key);
  const row = make('label', 'row');
  const choices = CHOICES[key];
  const input = make(choices ? 'select' : 'input');
  if (choices) for (let n = min; n <= max; n++) { const o = make('option', '', choices === YES_NO ? choices[n] : n + ' - ' + choices[n]); o.value = n; input.append(o); }
  else Object.assign(input, { type: 'number', min, max });
  input.name = key;
  input.value = cfg[key];
  input.title = 'De ' + min + ' a ' + max + '. Padrão: ' + fallback + '.';
  input.addEventListener('change', () => {
    const n = Number(input.value);
    const ok = input.value !== '' && Number.isInteger(n) && n >= min && n <= max;
    input.setAttribute('aria-invalid', String(!ok));
    if (!ok) return log('Valor fora do permitido (de ' + min + ' a ' + max + ').', 'bad');
    cfg[key] = n;
    saveConfig();
  });
  row.append(make('span', '', label), input);
  return row;
}

// Cada tela devolve { nodes, more?, goal() }: goal devolve o objetivo pronto para começar, ou null se falta escolher.
const FORMS = {
  upar(selected) {
    const order = groupOrder();
    const away = masteryList({ shinies: true }).filter((x) => x.expLeft && inDaycareNow(x.m.id)).map((x) => ({ x, why: 'está na creche; se você escolher, eu tiro de lá' }));
    const all = [...order, ...away];
    if (!all.length) throw new Halt('Todas as criaturas estão no nível máximo do tier delas. Para ganharem mais XP, suba o tier em Masterizar.');
    const known = new Set(all.map(({ x }) => x.m.id));
    const chosen = new Set((selected ? [selected] : cfg.upOnly.split(',')).filter((id) => known.has(id)));
    const box = make('div', 'list teams');
    const head = make('div', 'head');
    const clear = button('btn', 'refresh', 'Limpar escolha', () => { chosen.clear(); for (const b of box.querySelectorAll('input')) b.checked = false; show(); });
    box.append(head);
    // As escolhidas primeiro, para você ver o que está valendo ao abrir.
    for (const { x, why } of [...all].sort((a, b) => Number(chosen.has(b.x.m.id)) - Number(chosen.has(a.x.m.id)))) {
      const row = make('label', 'line pickable');
      const input = make('input');
      Object.assign(input, { type: 'checkbox', checked: chosen.has(x.m.id), value: x.m.id });
      input.addEventListener('change', () => { if (input.checked) chosen.add(x.m.id); else chosen.delete(x.m.id); show(); });
      row.append(input, face(x.m.gameId, genesOf(x.m), x.m.shiny), title(x) + ': ' + why);
      box.append(row);
    }
    const last = lastRoom('grupo');
    const info = make('p');
    let picked = () => {};
    const show = () => {
      cfg.upOnly = [...chosen].join(',');
      saveConfig();
      map.refresh();
      clear.hidden = !chosen.size;
      picked(!!chosen.size);
      head.textContent = chosen.size ? chosen.size + ' escolhida(s)' : all.length + ' precisam de XP';
      info.textContent = chosen.size ? 'Upo ' + (chosen.size > 1 ? 'as escolhidas' : 'a escolhida') + ' até o nível máximo do tier. As vagas que sobram vão para outras que também ganham XP.' + (cfg.upRoom ? ' Luto só neste mapa.' : '') + (auto.evolve ? ' A evolução automática está ligada por você e continua subindo tier e consumindo cópias.' : ' Não consumo cópias nem dados.')
        : 'Marque quem você quer upar, ou deixe sem marcar que eu escolho. ' + (cfg.upRoom ? 'Luto só neste mapa, com o máximo de criaturas que ganham XP e ainda vencem.' : 'Escolho o mapa e o time que mais rendem e troco quem chega ao máximo.' + (last ? ' Começo na hora pelo último treino, em ' + roomName(last) + '.' : ''));
    };
    const map = mapPicker('upRoom', () => [...chosen][0] ?? null, () => show(), () => chosen.size < 2);
    show();
    return {
      nodes: [info, map.row, map.test, map.result, box, clear],
      onPick: (fn) => { picked = fn; fn(!!chosen.size); },
      goal: () => ({ kind: 'upar', where: cfg.upRoom, only: [...chosen] })
    };
  },
  masterizar: (selected) => masterForm(selected),
  farmar(first) {
    const area = make('div');
    const info = make('p', 'here');
    let what = FARM[first] ? first : FARM[cfg.farmWhat] ? cfg.farmWhat : 'criatura';
    const picked = () => ({ kind: 'farmar', what, id: what === 'criatura' ? cfg.farmCreature : what === 'selada' ? cfg.farmSealed : what === 'item' ? cfg.farmItem : null, amount: cfg.farmCount });
    const result = make('p', 'here tested');
    const test = button('btn', 'sandbox', 'Testar sem gastar stamina', async () => {
      test.disabled = true;
      result.hidden = false;
      const say = (t) => { result.textContent = t; };
      const ok = await runTask('Testar selada', async (mine) => say(await trySealed(cfg.farmSealed, say, mine)));
      if (!ok) say('Não deu desta vez. O motivo está no log.');
      test.disabled = false;
    });
    const show = () => { info.textContent = farmText(picked()); test.hidden = what !== 'selada' || !FARM.selada.spots(cfg.farmSealed).length; result.hidden = true; saveConfig(); };
    const { bar, pick } = tabs(Object.entries(FARM).map(([key, x]) => [key, x.icon, x.name]), (key) => {
      what = cfg.farmWhat = key;
      area.replaceChildren();
      if (FARM[key].counted) {
        const slot = { item: 'farmItem', selada: 'farmSealed' }[key] ?? 'farmCreature';
        const list = farmChoices(key);
        if (!list.some((x) => x.id === cfg[slot])) cfg[slot] = (key === 'selada' && awakenList().find((x) => list.some((c) => c.id === x.m.gameId))?.m.gameId) || (key === 'criatura' && masteryList().find((x) => x.missing && list.some((c) => c.id === x.m.gameId))?.m.gameId) || list[0]?.id || 0;
        const row = make('label', 'row');
        const select = make('select', 'pick');
        for (const x of list) { const o = make('option', '', x.name); o.value = x.id; select.append(o); }
        select.value = cfg[slot];
        select.addEventListener('change', () => { cfg[slot] = Number(select.value); show(); });
        row.append(make('span', '', key === 'item' ? 'Qual item' : 'Qual criatura'), select);
        const many = make('label', 'row');
        const count = make('input');
        Object.assign(count, { type: 'number', min: 1, max: 99, value: cfg.farmCount, name: 'farmCount' });
        count.addEventListener('change', () => { cfg.farmCount = Math.max(1, Math.min(99, Math.round(Number(count.value)) || 1)); count.value = cfg.farmCount; show(); });
        many.append(make('span', '', 'Quantas'), count);
        area.append(row, many);
      }
      show();
    });
    bar.classList.add('wrap');
    pick(what);
    return {
      nodes: [bar, area, info, test, result],
      more: [button('btn', 'fight', 'Lutar no mapa aberto no jogo', openStart)],
      goal: () => {
        const goal = picked();
        if (what !== 'task' && FARM[what].spots(goal.id).length) return goal;
        if (what === 'task' && FARM.task.spots().length) return goal;
        log('Farmar: ' + farmText(goal), 'warn');
        return null;
      }
    };
  },
  zerar() {
    const rooms = pendingRooms();
    if (!rooms.length) throw new Halt('Nenhuma fase aberta por zerar. Raids e mapas de vários andares ficam de fora.');
    const box = make('div', 'list');
    box.append(make('div', 'head', rooms.length + ' por zerar'), ...rooms.map((x) => make('div', '', roomName(x.id) + ': ' + x.staminaCost + ' de stamina')));
    return { nodes: [make('p', '', 'Acho um time para cada fase e luto se a chance for de ' + cfg.clearChance + '% ou mais. As próximas vão abrindo.'), box], goal: () => ({ kind: 'zerar' }) };
  }
};

export function openGoal(kind, choice) {
  if (!player()) return log('Estado do jogo indisponível.', 'bad');
  const [, , name] = GOALS.find(([key]) => key === kind);
  let form;
  try { form = FORMS[kind](choice); } catch (error) {
    if (!(error instanceof Halt)) console.error('[BestiaryBot NG]', error);
    return log(name + ': ' + (error instanceof Halt ? error.message : 'não consegui ler a sua conta.'), 'warn');
  }
  const win = openPanel('goal', name, (body) => {
    const chips = make('div', 'chips');
    for (const [key, on] of helpers(kind)) {
      const chip = make('label', 'chip');
      const box = make('input');
      Object.assign(box, { type: 'checkbox', checked: on, name: 'ligar-' + key });
      box.addEventListener('change', () => { setHelper(key, box.checked); saveConfig(); });
      chip.append(box, HELP[key]);
      if (key === 'evolve' && form.onPick) form.onPick((some) => { chip.hidden = some; });
      chips.append(chip);
    }
    const more = make('details', 'more');
    const sum = make('summary', '', 'Mais opções');
    more.append(sum, ...(form.more ?? []), ...MORE[kind].map(field),
      button('btn', 'refresh', 'Recalcular os times do zero', () => { forgetAll(); log('Esqueci os times e mapas calculados. O próximo Começar procura tudo de novo.', 'warn'); }), button('btn', 'upgrades', 'Todas as configurações', () => openSettings(SETTINGS[kind])));
    const end = make('div', 'end stick');
    end.append(button('btn go wide', 'fight', 'Começar', () => { const goal = form.goal(); if (!goal) return; startOrSwap(name, () => { closeWindow('goal'); begin(goal); }); }));
    body.append(...form.nodes, make('p', 'label', 'Ligo sozinho e volto ao normal no fim'), chips, more, end);
  });
  win.reopen = (id) => openGoal(kind, id);
}
export function openSealed(gameId) { cfg.farmSealed = gameId; openGoal('farmar', 'selada'); }
export const openLevel = (id) => openGoal('upar', id);
export const openMastery = (id) => openGoal('masterizar', id);
