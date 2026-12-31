// "Batalhar para...": cada objetivo diz o que faz, o que falta e de quais automáticos precisa.
import { setAuto } from '../automaticos.js';
import { farmBest } from '../batalha/farmar.js';
import { clearRooms, pendingRooms } from '../batalha/fases.js';
import { data, tally } from '../historico/batalhas.js';
import { dropSpots } from '../historico/chances.js';
import { itemSpots } from '../inventario/itens.js';
import { cfg } from '../nucleo/config.js';
import { Halt } from '../nucleo/erros.js';
import { auto, count, estado } from '../nucleo/estado.js';
import { big, shortExp } from '../nucleo/formato.js';
import { contextOf, openRooms, player, roomName, speciesName } from '../nucleo/jogo.js';
import { blocked, blockedText } from '../nucleo/regras.js';
import { log } from '../nucleo/registro.js';
import { runTask } from '../nucleo/tarefas.js';
import { accountLeft, growAccount } from './conta.js';
import { climbLeft, climbRooms } from './subir.js';
import { huntAndClimb } from './task.js';
import { huntSpot, taskState } from '../roteiro/caca.js';
import { roomFor, trainPicked } from '../treino/escolhido.js';
import { localPicker } from '../treino/da-sala.js';
import { learnersNow, trainGroup } from '../treino/grupo.js';
import { missingText, planOf } from '../treino/maestria.js';
import { masterFully } from '../treino/treino.js';
import { farmPotions, potionLeft, potionText, potionsIn } from './estamina.js';
import { farmSealed, sealedOf, sealedSpots, sealedText } from './seladas.js';
import { dustSpots, goldSpots } from './mapas.js';

// O que cada um precisa ligado para funcionar sozinho.
const NEEDS = {
  upar: ['potion', 'sell', 'evolve', 'fuse', 'care'], masterizar: ['potion', 'sell', 'evolve', 'fuse', 'care'],
  farmar: ['potion', 'sell', 'evolve', 'fuse', 'care'], conta: ['potion', 'sell', 'fuse', 'care'], zerar: ['potion', 'sell', 'fuse', 'care']
};
// Os automáticos que este objetivo liga: os de que ele precisa, menos o que você proibiu nele.
// only: upar só as escolhidas não gasta cópias nem dados, então não liga a evolução.
const helpers = (kind, only) => NEEDS[kind].filter((key) => cfg.goalHelps && !(only?.length && key === 'evolve') && !blocked(kind, key));

export const itemTitle = (gameId) => { try { return globalThis.state.utils.getEquipment(gameId).metadata.name; } catch (_) { return '#' + gameId; } };
const boostedSpot = () => { const id = contextOf('daily')?.boostedMap?.roomId; const room = openRooms().find((r) => r.id === id); return room ? [{ room }] : []; };

// O que dá para farmar: mapas do melhor para o pior e um texto com a conta.
export const FARM = {
  criatura: { icon: 'creature', name: 'Criatura', spots: (id) => dropSpots(id).filter((x) => x.open), counted: true, odds: true },
  selada: { icon: 'star-tier-sealed', name: 'Selada', spots: (id) => sealedSpots(id), counted: true },
  item: { icon: 'equips', name: 'Item', spots: (id) => itemSpots(id), counted: true, odds: true },
  gold: { icon: 'goldpile', name: 'Gold', spots: goldSpots, unit: 'de gold, contando a venda do que cai' },
  poeira: { icon: 'dust', name: 'Poeira', spots: dustSpots, unit: 'de poeira, desencantando os itens e espremendo as amarelas' },
  pocoes: { icon: 'stamina3', name: 'Poções', spots: () => openRooms().map((room) => ({ room })) },
  task: { icon: 'quest', name: 'Task', spots: () => { const t = taskState(); const spot = t?.gameId && !t.done && huntSpot(t.gameId); return spot ? [spot] : []; } },
  boosted: { icon: 'boosted-map', name: 'Boosted', spots: boostedSpot }
};

// Os mapas deste farm, só com o que você escolheu, se ele servir.
export function spotsFor({ what, id, room }) {
  const all = FARM[what].spots(id);
  const chosen = room && FARM[what].odds && all.filter((x) => x.room.id === room);
  return chosen?.length ? chosen : all;
}

export function farmText({ what, id, amount, room }) {
  if (what === 'pocoes') return potionText();
  if (what === 'selada') return sealedText({ id, amount });
  const [best] = spotsFor({ what, id, room });
  if (what === 'task' && !best) return taskState()?.done ? 'A task está pronta para entregar. O Roteiro entrega.' : 'Você não tem task de caça que dê para fazer agora.';
  if (!best) return what === 'boosted' ? 'O mapa boosted de hoje não está aberto para você.' : 'Nenhum mapa aberto dá isto hoje.';
  const where = roomName(best.room.id) + (best.boosted ? ' (boosted)' : '') + ', ' + best.room.staminaCost + ' de stamina por batalha.';
  if (FARM[what].odds) { const wins = Math.ceil(amount / best.chance); return (room === best.room.id ? 'Mapa: ' : 'Melhor mapa: ') + where + ' Em média ' + big(wins) + ' vitória(s) e ' + big(wins * best.room.staminaCost) + ' de stamina.'; }
  if (what === 'task') { const t = taskState(); return t.name + ' ' + t.kills + ' de ' + t.need + '. Melhor mapa: ' + where; }
  return 'Melhor mapa: ' + where + (best.each ? ' Cerca de ' + best.each.toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + ' ' + FARM[what].unit + ', por vitória.' : '');
}

function farming({ what, id, amount, room, team }) {
  const name = what === 'criatura' ? speciesName({ gameId: id }) : what === 'item' ? itemTitle(id) : FARM[what].name;
  if (what === 'task') return { name: 'Task de caça', left: () => { const t = taskState(); return t?.gameId ? { text: t.name + ': ' + t.kills + ' de ' + t.need, part: t.kills / t.need } : null; }, run: huntAndClimb };
  if (what === 'pocoes') return { name: 'Farmar poções', left: potionLeft, run: farmPotions };
  if (what === 'selada') {
    const had = sealedOf(id).length;
    const title = speciesName({ gameId: id });
    return { name: 'Selada de ' + title, left: () => { const n = Math.max(0, sealedOf(id).length - had); return { text: Math.min(n, amount) + ' de ' + amount + ' selada(s) de ' + title, part: n / amount }; }, run: (status, mine) => farmSealed({ gameId: id, amount, status, mine }) };
  }
  const own = () => (what === 'item' ? player().equips : player().monsters).filter((x) => x.gameId === id).length;
  const start = { own: own(), at: Date.now(), fights: tally.fights };
  // Conta pelo que caiu nas batalhas; a diferença no bestiário serve se o registro falhar.
  const got = () => Math.max(own() - start.own, what === 'criatura' ? data.batalhas.filter((b) => b.t >= start.at && b.d?.g === id).length : 0);
  const fought = () => tally.fights - start.fights;
  const counted = FARM[what].counted;
  return {
    name: 'Farmar ' + name,
    left: () => (counted ? { text: Math.min(got(), amount) + ' de ' + amount + ' ' + name, part: got() / amount } : { text: fought() + ' de ' + cfg.masterBattles + ' batalhas', part: fought() / cfg.masterBattles }),
    run: async (status, mine) => {
      if (what === 'criatura') estado.hunting = id;
      try {
        const n = await farmBest({ spots: spotsFor({ what, id, room }), picker: team === 'sala' ? localPicker(status, mine) : null, done: counted ? () => got() >= amount : () => false, what: 'farmar ' + name, status, mine, max: cfg.masterBattles });
        if (counted && got() < amount) throw new Halt('Limite de ' + n + ' batalhas: caíram ' + got() + ' de ' + amount + ' ' + name + '.');
        log('Farm de ' + name + ' terminado em ' + n + ' batalha(s).', 'good');
      } finally { estado.hunting = null; }
    }
  };
}

// goal: { kind, id, what, amount }. Devolve { name, left, run }.
function build(goal) {
  if (goal.kind === 'farmar') return farming(goal);
  if (goal.kind === 'conta') return { name: 'Evoluir a conta', left: accountLeft, run: growAccount };
  if (goal.kind === 'zerar' && goal.what === 'subir') return { name: 'Subir a porcentagem', left: climbLeft, run: climbRooms };
  if (goal.kind === 'zerar') {
    const total = pendingRooms().length;
    return { name: 'Zerar mapas', left: () => { const n = pendingRooms().length; return { text: n ? n + ' mapa(s) aberto(s) por zerar, agora ' + roomName(pendingRooms()[0].id) : 'Nenhum mapa por zerar', part: Math.max(0, 1 - n / Math.max(1, total)) }; }, run: (status, mine) => clearRooms(mine) };
  }
  if (goal.kind === 'upar' && goal.only?.length) {
    const only = new Set(goal.only);
    const mine = () => player().monsters.filter((m) => only.has(m.id));
    const names = mine().map(speciesName);
    if (!names.length) throw new Halt('As criaturas escolhidas não estão mais no bestiário.');
    const start = new Map(mine().map((m) => [m.id, planOf(m.id)?.expLeft || 0]));
    const total = [...start.values()].reduce((a, b) => a + b, 0);
    return {
      name: 'Upar ' + (names.length > 3 ? names.length + ' escolhidas' : names.join(', ')),
      left: () => {
        const list = mine().map((m) => planOf(m.id)).filter((x) => x?.expLeft).sort((a, b) => a.expLeft - b.expLeft);
        const now = list.reduce((sum, x) => sum + x.expLeft, 0);
        return { text: list.length ? list.slice(0, 3).map((x) => speciesName(x.m) + ' nv ' + x.level + ' de ' + x.cap + ', falta ' + shortExp(x.expLeft)).join('. ') : 'Todas no nível máximo do tier', part: total ? Math.min(1, Math.max(0, 1 - now / total)) : 1 };
      },
      run: (status, epoch) => trainGroup(status, epoch, undefined, { only, room: roomFor(goal.where) })
    };
  }
  if (goal.kind === 'upar') {
    return { name: 'Upar criaturas', left: () => { const list = learnersNow(); return { text: list.length ? list.length + ' criaturas ainda ganham XP. Mais perto: ' + speciesName(list[0].m) + ', falta ' + shortExp(list[0].expLeft) : 'Todas no nível máximo do tier' }; }, run: (status, mine) => { const room = roomFor(goal.where); return room ? trainPicked(room, status, mine) : trainGroup(status, mine); } };
  }
  if (goal.id == null) return { name: 'Masterizar em fila', left: () => null, run: (status, mine) => masterFully(null, status, mine, goal.where) };
  const { m: chosen = {} } = planOf(goal.id) ?? {};
  const name = speciesName(chosen) + (chosen.shiny ? ' shiny' : '');
  return {
    name: 'Masterizar ' + name,
    left: () => { const x = planOf(goal.id); return x && { text: 'Tier ' + x.tier + ', nível ' + x.level + ': ' + missingText(x), part: Math.min(1, x.level / 50) }; },
    run: (status, mine) => masterFully(goal.id, status, mine, goal.where)
  };
}

// Liga o que falta, roda, e no fim devolve os automáticos ao que eram.
export async function launch(kind, job, goal = { kind, once: true }) {
  if (estado.busy) { log('Aguarde: ' + (estado.doing || 'outra tarefa') + ' em andamento. STOP cancela.', 'warn'); return false; }
  const keep = Object.keys(auto).filter((key) => auto[key]);
  const mine = helpers(kind, goal.only).filter((key) => !auto[key]);
  for (const key of mine) setAuto(key, true, 'O objetivo precisa dela.');
  if (blockedText(kind)) log(job.name + ': enquanto roda, não vou ' + blockedText(kind) + '.');
  const say = (text) => { if (estado.task) estado.task.say = text; };
  const ok = await runTask(job.name, (epoch) => job.run(say, epoch), { goal, keep, left: job.left });
  for (const key of mine) if (auto[key]) setAuto(key, false, 'Estava desligada antes do objetivo.');
  return ok;
}
export async function begin(goal) {
  let job;
  try { job = build(goal); } catch (error) { log('Batalhar: ' + (error instanceof Halt ? error.message : 'não consegui ler a sua conta.'), 'bad'); return false; }
  return launch(goal.kind, job, goal);
}
// O STOP de um objetivo deixa ligados os que você já tinha ligado antes dele.
export const keepOnStop = () => (estado.busy && estado.task?.goal ? estado.task.keep : []);

// Criaturas ou itens que caem nos mapas abertos: [{ id, name }].
export function farmChoices(what) {
  const ids = new Set();
  for (const room of openRooms()) {
    let foes = [];
    try { foes = globalThis.state.utils.getBoardMonstersFromRoomId(room.id); } catch (_) { /* mapa sem inimigos agora */ }
    for (const v of foes) if (v.villain !== false) { const id = what === 'item' ? v.equip?.gameId : v.gameId; if (id) ids.add(id); }
  }
  return [...ids].map((id) => ({ id, name: what === 'item' ? itemTitle(id) : speciesName({ gameId: id }) })).sort((a, b) => a.name.localeCompare(b.name));
}

// O que a tarefa atual já fez e gastou.
export function spent(task) {
  const end = task.ended?.at ?? Infinity;
  const list = data.batalhas.filter((b) => b.t >= task.began && b.t <= end);
  const sum = (key) => list.reduce((n, b) => n + (b[key] || 0), 0);
  const now = task.ended?.count ?? count;
  const diff = (key) => now[key] - task.count[key];
  const fell = potionsIn(list);
  return { potionsGot: fell.amount, potionsPoints: fell.points, fights: list.length, wins: sum('w'), stamina: sum('c'), xp: sum('x'), gold: sum('o') + diff('gold'), drops: list.filter((b) => b.d).length, potion: diff('potion'), dice: diff('dice'), sold: diff('sold') };
}
