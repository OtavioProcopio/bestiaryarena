// O que dá para farmar e onde, os automáticos que a luta precisa e o que ela já gastou.
import { setAuto } from '../automaticos.js';
import { data } from '../historico/batalhas.js';
import { dropSpots } from '../historico/chances.js';
import { itemSpots } from '../inventario/itens.js';
import { auto, count, estado } from '../nucleo/estado.js';
import { contextOf, openRooms, speciesName } from '../nucleo/jogo.js';
import { mayHunt } from '../nucleo/proibicoes.js';
import { can } from '../nucleo/regras.js';
import { log } from '../nucleo/registro.js';
import { runTask } from '../nucleo/tarefas.js';
import { potionsIn } from './estamina.js';
import { sealedSpots } from './seladas.js';
import { dustSpots, goldSpots } from './mapas.js';

// Os automáticos de que uma tarefa que luta precisa para não parar no meio.
const NEEDS = ['potion', 'sell', 'evolve', 'fuse', 'care'];

export const itemTitle = (gameId) => { try { return globalThis.state.utils.getEquipment(gameId).metadata.name; } catch (_) { return '#' + gameId; } };
const boostedSpot = () => { const id = contextOf('daily')?.boostedMap?.roomId; const room = openRooms().find((r) => r.id === id); return room ? [{ room }] : []; };

// O que dá para farmar: os mapas de cada coisa, do melhor para o pior. Nos que estão em ODDS dá para escolher o mapa.
const FARM = {
  criatura: (id) => dropSpots(id).filter((x) => x.open), selada: (id) => sealedSpots(id), item: (id) => itemSpots(id),
  gold: goldSpots, poeira: dustSpots, boosted: boostedSpot
};
const ODDS = ['criatura', 'item'];

// Os mapas deste farm, só com o que você escolheu, se ele servir.
export function spotsFor({ what, id, room }) {
  const all = FARM[what](id);
  const chosen = room && ODDS.includes(what) && all.filter((x) => x.room.id === room);
  return chosen?.length ? chosen : all.filter((x) => mayHunt(x.room.id) || what === 'boosted');
}

// Liga o que falta (só o que você deixou), roda, e no fim devolve os automáticos ao que eram.
// extra: automáticos que só esta tarefa quer. Pegar recompensa pronta não gasta nada, então não depende de regra.
export async function launch(job, goal, extra = []) {
  if (estado.busy) { log('Aguarde: ' + (estado.doing || 'outra tarefa') + ' em andamento. STOP cancela.', 'warn'); return false; }
  const keep = Object.keys(auto).filter((key) => auto[key]);
  const mine = [...NEEDS, ...extra].filter((key) => !auto[key] && (key === 'quest' || can(key)));
  for (const key of mine) setAuto(key, true, 'A caçada precisa dela.', true);
  const say = (text) => { if (estado.task) estado.task.say = text; };
  const ok = await runTask(job.name, (epoch) => job.run(say, epoch), { goal, keep, left: job.left });
  for (const key of mine) if (auto[key]) setAuto(key, false, 'Estava desligada antes de começar.', true);
  return ok;
}
// O STOP deixa ligados os que você já tinha ligado antes.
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
