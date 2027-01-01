// Farmar criatura selada: acha o mapa e o andar que o time aguenta, sobe até lá e repete.
import { RED, ceiling, floorName, hasFloors, reached, sealedChance } from '../batalha/andares.js';
import { fightUntil } from '../batalha/farmar.js';
import { gaveUp, giveUp, recall, remember, world } from '../batalha/memoria.js';
import { forceNow, percentOf, rateTeam, readyTeam, searchTeams } from '../batalha/times.js';
import { dropSpots } from '../historico/chances.js';
import { ensureRoom } from '../inventario/espaco.js';
import { cfg } from '../nucleo/config.js';
import { Halt } from '../nucleo/erros.js';
import { estado } from '../nucleo/estado.js';
import { big, pct } from '../nucleo/formato.js';
import { contextOf, player, roomName, speciesName } from '../nucleo/jogo.js';
import { log } from '../nucleo/registro.js';
import { battleCap, checkEpoch } from '../nucleo/tarefas.js';

const ROOMS_TRIED = 4;
const CLIMB_TRIES = 10; // batalhas por andar na subida
const DAY = 86400000;
export const SEALED = 5; // tier das seladas

export const sealedOf = (gameId) => player().monsters.filter((m) => m.tier === SEALED && m.gameId === gameId);

// Stamina média até cair uma, contando uma vitória por andar que ainda falta subir.
function costAt({ room, share, boosted }, floor, win = 1) {
  const climb = Math.max(0, floor - 1 - reached(room.id)) * room.staminaCost;
  return climb + room.staminaCost / (win * share * sealedChance(floor, boosted));
}
// Os mapas abertos que dão a selada desta espécie, do mais barato para o mais caro se o time aguentasse o último andar.
export function sealedSpots(gameId) {
  if (!hasFloors()) return [];
  return dropSpots(gameId).filter((x) => x.open && ceiling(x) >= RED).map((x) => ({ ...x, least: costAt(x, ceiling(x)) })).sort((a, b) => a.least - b.least);
}

export function sealedText({ id, amount }) {
  if (!hasFloors()) return 'Selada só cai do ' + floorName(RED) + ' para cima. Antes, compre a melhoria Andares: menu ⋯, Loja de melhorias.';
  const [best] = sealedSpots(id);
  if (!best) return 'Nenhum mapa aberto dá esta selada. Um Gazer serve no lugar dela.';
  const now = reached(best.room.id);
  const per = (floor) => pct(best.share * sealedChance(floor, best.boosted));
  return 'Melhor mapa: ' + roomName(best.room.id) + ', ' + best.room.staminaCost + ' de stamina. ' + (now < 0 ? 'Você ainda não venceu este mapa. ' : 'Você já venceu até o ' + floorName(now) + '. ') +
    'Chance por vitória: ' + per(RED) + ' no ' + floorName(RED) + (ceiling(best) > RED ? ' e ' + per(ceiling(best)) + ' no ' + floorName(ceiling(best)) : '') + '. ' + amount + ' selada(s) custam pelo menos ' + big(amount * best.room.staminaCost / (best.share * sealedChance(ceiling(best), best.boosted))) + ' de stamina, em média. ' +
    'Você tem ' + sealedOf(id).length + '. Antes de lutar, simulo se o seu time aguenta.';
}

const setupOf = (team) => team.pecas.map(({ m, e, tile }) => ({ monsterId: m.id, equipId: e?.id ?? null, tileIndex: tile }));
// Um time para este andar, partindo do que já se conhece.
async function teamOn(room, floor, known, mine, seconds = Math.max(1, Math.round(cfg.teamSeconds / 2))) {
  if (known) {
    const again = await rateTeam(room.id, known.pecas, mine, undefined, floor);
    if (percentOf(again) >= cfg.copyChance) return again;
  }
  const ready = await readyTeam(room.id, mine, { floor, min: cfg.copyChance });
  if (ready) return ready;
  return (await searchTeams(room.id, 'seguranca', () => {}, mine, { seconds, quick: true, floor, starts: known ? [setupOf(known)] : [] })).teams[0] ?? null;
}

// O mapa e o andar mais baratos em que o time vence. Se nenhum serve, { closest } diz até onde ele chega.
async function findFloor(gameId, status, mine) {
  let best = null;
  let closest = null;
  for (const spot of sealedSpots(gameId).slice(0, ROOMS_TRIED)) {
    if (best && spot.least >= best.cost) break;
    let known = null;
    for (let floor = RED; floor <= ceiling(spot); floor++) {
      status('Testando ' + roomName(spot.room.id) + ' no ' + floorName(floor) + '...');
      estado.doing = 'selada: testando ' + roomName(spot.room.id) + ' no ' + floorName(floor);
      const team = await teamOn(spot.room, floor, known, mine);
      const win = team ? percentOf(team) : 0;
      if (floor === RED && (!closest || win > closest.win)) closest = { spot, win, team };
      if (win < cfg.copyChance) break;
      known = team;
      const cost = costAt(spot, floor, win / 100);
      if (!best || cost < best.cost) best = { ...spot, floor, team, win, cost };
    }
  }
  return best ?? { closest };
}

// Até que andar o time vence hoje, para dizer o tamanho do que falta.
async function highest(room, status, mine) {
  let top = -1;
  for (let lo = 0, hi = RED - 1; lo <= hi;) {
    const floor = Math.ceil((lo + hi) / 2);
    status('Vendo até onde o time chega: ' + floorName(floor) + '...');
    const team = await teamOn(room, floor, null, mine, Math.max(1, Math.round(cfg.teamSeconds / 4)));
    if (team && percentOf(team) >= cfg.copyChance) { top = floor; lo = floor + 1; } else hi = floor - 1;
  }
  return top;
}
async function plan(gameId, status, mine) {
  if (!sealedSpots(gameId).length) throw new Halt(sealedText({ id: gameId, amount: 1 }));
  const found = await findFloor(gameId, status, mine);
  if (found.team) return found;
  const { spot, win } = found.closest;
  const top = await highest(spot.room, status, mine);
  throw new Halt('Ainda não dá: em ' + roomName(spot.room.id) + ' o melhor time vence ' + win + '% no ' + floorName(RED) + ', e o mínimo é ' + cfg.copyChance + '%. ' +
    (top < 0 ? 'Hoje ele não segura nem o primeiro andar.' : 'Hoje ele segura até o ' + floorName(top) + '.') + ' Falta força: tier 4 no nível 50, genes altos e itens de tier maior. Não gastei stamina.');
}

// O que esperar, sem lutar no jogo.
export async function trySealed(gameId, status, mine) {
  const x = await plan(gameId, status, mine);
  keep(gameId, x);
  const climb = Math.max(0, x.floor - 1 - reached(x.room.id));
  return 'Dá: ' + roomName(x.room.id) + ' no ' + floorName(x.floor) + ', vence ' + x.win + '% com ' + x.team.criaturas.map((c) => c.nome).join(', ') + '. ' + (climb ? 'Antes, subo ' + climb + ' andar(es), uma vitória em cada. ' : '') + 'A primeira selada sai em média com ' + big(x.cost) + ' de stamina.';
}

const keyOf = (gameId) => 'selada:' + gameId;
const boostedNow = () => contextOf('daily')?.boostedMap?.roomId ?? null;
const keep = (gameId, x) => remember(keyOf(gameId), x.room.id, x.team, world(), { floor: x.floor, since: Date.now(), boosted: boostedNow() });
async function lastPlan(gameId, mine) {
  const old = await recall(keyOf(gameId), cfg.copyChance, mine);
  if (!old || old.sign !== world() || Date.now() - old.info.since > DAY || old.info.boosted !== boostedNow()) return null;
  const spot = sealedSpots(gameId).find((x) => x.room.id === old.room.id);
  return spot && old.info.floor <= ceiling(spot) ? { ...spot, floor: old.info.floor, team: old.team, win: percentOf(old.team) } : null;
}

export async function farmSealed({ gameId, amount, status, mine, enough = () => false }) {
  const before = new Set(sealedOf(gameId).map((m) => m.id));
  const got = () => sealedOf(gameId).filter((m) => !before.has(m.id)).length;
  const name = speciesName({ gameId });
  await ensureRoom(mine);
  let x = await lastPlan(gameId, mine);
  if (!x) {
    const key = 'semselada:' + gameId;
    const sign = world() + '/' + forceNow();
    if (gaveUp(key, sign)) throw new Halt('o time ainda não aguenta os andares de ' + name + ' selada. Tento de novo quando a conta crescer ou em algumas horas.');
    try { x = await plan(gameId, status, mine); } catch (error) { checkEpoch(mine); if (error instanceof Halt) giveUp(key, '', sign); throw error; }
  }
  keep(gameId, x);
  const { room } = x;
  let battles = 0;
  log('Selada de ' + name + ': ' + roomName(room.id) + ' no ' + floorName(x.floor) + ' (vence ' + x.win + '%): ' + x.team.criaturas.map((c) => c.nome).join(', ') + '.', 'good');
  // O jogo só abre um andar depois de vencer o anterior.
  while (reached(room.id) < x.floor - 1) {
    const floor = reached(room.id) + 1;
    const team = await teamOn(room, floor, x.team, mine);
    if (!team || percentOf(team) < cfg.copyChance) throw new Halt('Na subida, o melhor time vence só ' + (team ? percentOf(team) : 0) + '% no ' + floorName(floor) + ' de ' + roomName(room.id) + '. Não vou gastar stamina.');
    battles += await fightUntil({ room, floor, team, done: () => reached(room.id) >= floor || enough(), what: 'subir ao ' + floorName(floor), status, mine, max: Math.min(CLIMB_TRIES, Math.max(1, battleCap() - battles)) });
    if (enough()) return;
    if (reached(room.id) < floor) throw new Halt('Não passei do ' + floorName(floor) + ' de ' + roomName(room.id) + '. Parei para não gastar mais stamina.');
    log(roomName(room.id) + ': venci o ' + floorName(floor) + '.', 'good');
    if (battles >= battleCap()) throw new Halt('Limite de ' + battleCap() + ' batalhas atingido na subida. Comece de novo para continuar daqui.');
  }
  battles += await fightUntil({ room, floor: x.floor, team: x.team, done: () => got() >= amount || enough(), what: 'selada de ' + name, status, mine, max: battleCap() - battles });
  if (got() < amount && enough()) return;
  if (got() < amount) throw new Halt('Limite de ' + battles + ' batalhas: caíram ' + got() + ' de ' + amount + ' selada(s) de ' + name + '. Comece de novo para continuar.');
  log('Você conseguiu ' + got() + ' selada(s) de ' + name + ' em ' + battles + ' batalha(s).', 'good');
}
