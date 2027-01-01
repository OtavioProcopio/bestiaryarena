// Uma caçada que serve a vários passos do plano de uma vez: a stamina é uma só, então vale o mapa em que ela adianta mais coisas.
import { inSeries } from '../nucleo/conta.js';
import { RED, TOP, floorName, hasFloors, reached } from '../batalha/andares.js';
import { fightUntil } from '../batalha/farmar.js';
import { gaveUp, giveUp, recall, remember } from '../batalha/memoria.js';
import { forceNow, hopeless, percentOf, rateTeam, readyTeam, searchTeams } from '../batalha/times.js';
import { data } from '../historico/batalhas.js';
import { dropSpots } from '../historico/chances.js';
import { itemSpots } from '../inventario/itens.js';
import { takeOut } from '../inventario/vaga-creche.js';
import { cfg } from '../nucleo/config.js';
import { estado } from '../nucleo/estado.js';
import { contextOf, inDaycareNow, openRooms, player, roomName, speciesName } from '../nucleo/jogo.js';
import { log } from '../nucleo/registro.js';
import { taskState } from '../roteiro/caca.js';
import { roomFor } from '../treino/escolhido.js';
import { fillGaps, seat } from '../treino/grupo.js';
import { copiesToTop, planOf } from '../treino/maestria.js';
import { xpOf } from '../treino/xp.js';
import { savePlan } from './plano.js';
import { growing } from './tipos.js';
import { huntRooms } from '../nucleo/proibicoes.js';

const JOINS = ['task', 'masterizar', 'upar', 'cacar', 'item']; // passos que podem puxar uma caçada combinada
const ROOMS_TRIED = 8;
const MAIN_LEAST = 0.5; // o passo da vez não pode render menos que isto do que renderia sozinho no melhor mapa dele
const LATER = 0.5; // cópia que só serve para um tier mais à frente vale metade
const STAY = 1.1; // com rendimento parecido, fica no mapa em que já está

const boostedId = () => contextOf('daily')?.boostedMap?.roomId ?? null;
const perStamina = (spots) => new Map(spots.filter((x) => x.open !== false).map((x) => [x.room.id, x.perStamina]));
const foesOf = (roomId, gameId) => { try { return globalThis.state.utils.getBoardMonstersFromRoomId(roomId).filter((v) => v.villain !== false && v.gameId === gameId).length; } catch (_) { return 0; } };

// O que cada passo quer de um mapa. rate: mapa -> quanto adianta por stamina. drop: depende de cair criatura. ids: quem quer XP.
function wantsOf(step) {
  const m = step.do === 'masterizar' ? planOf(step.who[0]) : null;
  if (step.do === 'task') {
    const t = taskState();
    return !t?.gameId || t.done ? [] : [{ rate: new Map(openRooms().map((r) => [r.id, foesOf(r.id, t.gameId) / r.staminaCost])), w: 1, text: 'a task de ' + t.name }];
  }
  if (step.do === 'cacar') return step.game ? [{ rate: perStamina(dropSpots(step.game)), w: 1, drop: true, text: 'a caça de ' + speciesName({ gameId: step.game }) }] : [];
  if (step.do === 'item') return step.game ? [{ rate: new Map(itemSpots(step.game).map((x) => [x.room.id, x.perStamina ?? x.chance / x.room.staminaCost])), w: 1, text: 'o item do plano' }] : [];
  if (step.do === 'upar') return [{ ids: growing(step).map((x) => x.m.id) }];
  if (!m || m.ready || m.done) return [];
  const later = !m.missing && copiesToTop(m) > 0;
  return [
    ...(m.missing || later ? [{ rate: perStamina(dropSpots(m.m.gameId, m.missing ? m.rarity : null)), w: later ? LATER : 1, drop: true, text: 'as cópias de ' + speciesName(m.m) }] : []),
    ...(m.expLeft ? [{ ids: [m.m.id] }] : [])
  ];
}

// Em que pé está cada passo, sem os números que mudam a cada batalha. Mudou isto, a escolha é refeita.
const stageOf = (steps) => JSON.stringify([boostedId(), ...steps.map((s) => {
  const m = s.do === 'masterizar' ? planOf(s.who[0]) : null;
  const t = s.do === 'task' ? taskState() : null;
  return [s.id, s.room, m && [m.tier, m.missing > 0, m.expLeft > 0], t && [t.gameId, t.done], s.do === 'upar' && growing(s).map((x) => x.m.id).sort(), s.amount && s.got >= s.amount];
})]);

const climbTo = (steps, room) => {
  const s = hasFloors() && room.id !== boostedId() && reached(room.id) >= 0 && steps.find((x) => x.do === 'subir' && (!x.room || x.room === room.id));
  const next = reached(room.id) + 1;
  return s && next <= (s.until || Math.min(TOP, cfg.climbTo)) ? { step: s, next } : null;
};

const banned = new Set(); // mapas em que a caçada combinada não foi bem nesta sessão
let last = null;

// O time do mapa com as criaturas do plano que precisam de XP. Parte do que já ganha; procura só se não houver.
// min: abaixo desta chance não serve.
async function teamIn(room, must, ids, mine, search, min) {
  const learners = new Set([...ids].filter((id) => !inDaycareNow(id)));
  const base = await readyTeam(room.id, mine, { min });
  const seated = base && (must ? await seat(room, base, must, mine) : base);
  if (seated) return learners.size && percentOf(seated) >= cfg.masterChance ? fillGaps(room, seated, learners, mine, learners) : seated;
  const key = 'junto:' + room.id + ':' + (must?.id ?? '');
  if (!search || hopeless(room.id, min) || gaveUp(key, '')) return null;
  const { teams } = await searchTeams(room.id, 'velocidade', () => {}, mine, { seconds: Math.max(1, Math.round(cfg.teamSeconds / 5)), quick: true, must, learners: learners.size ? new Map([...learners].map((id) => [id, 1])) : null });
  const [best] = teams.filter((t) => percentOf(t) >= min);
  if (!best) giveUp(key, room.id, '');
  return best ?? null;
}

// A melhor caçada combinada para o passo da vez: { room, floor, team, served, gain }. null = melhor ele sozinho.
// others: os outros passos que dá para fazer agora.
export async function combine(main, others, status, mine) {
  if (!JOINS.includes(main.do) || !others.length) return null;
  const steps = [main, ...others];
  const wants = steps.flatMap((step) => wantsOf(step).map((x) => ({ ...x, step })));
  const first = wants.filter((x) => x.step === main);
  // Com a cópia que falta saindo dos dados, quem resolve é o próprio passo.
  if (!first.length || (main.dice && !planOf(main.who[0])?.expLeft)) return null;
  const only = main.room ? roomFor(main.room) : null;
  const fits = (step, room) => step === main || !step.room || roomFor(step.room)?.id === room.id;
  const rooms = (only ? [only] : huntRooms()).filter((r) => !banned.has(r.id));
  const ids = new Set(wants.flatMap((x) => x.ids ?? []));
  const mine1 = first.find((x) => x.ids);
  const must = main.do === 'masterizar' && mine1 ? planOf(main.who[0]).m : null;
  const xpRate = new Map(openRooms().map((r) => [r.id, xpOf(r.id) / r.staminaCost]));
  const topOf = (rate) => Math.max(0, ...rooms.map((r) => rate.get(r.id) || 0));
  const xpTop = topOf(xpRate);
  const seats = (r) => Math.min(r.maxTeamSize || 4, ids.size);
  const manyTop = Math.max(0, ...rooms.map((r) => (xpRate.get(r.id) || 0) * seats(r)));
  const tops = new Map(wants.filter((x) => x.rate).map((x) => [x, topOf(x.rate)]));
  const share = (x, r) => (tops.get(x) && fits(x.step, r) ? (x.rate.get(r.id) || 0) / tops.get(x) : 0);
  // Quanto do trabalho de cada passo uma stamina faz aqui, comparado com o melhor mapa dele. Somado: quantas caçadas esta vale.
  const worth = (r, learning) => wants.reduce((sum, x) => sum + (x.rate ? x.w * share(x, r) : 0), 0) + (ids.size && manyTop ? xpRate.get(r.id) * learning / manyTop : 0);
  const mainPart = (r) => Math.max(...first.map((x) => (x.rate ? share(x, r) : xpTop ? xpRate.get(r.id) / xpTop : 0)));
  // Com os passos na mesma fase, a escolha é a mesma: volta direto ao mapa e ao time da última vez, sem rever os outros.
  const key = 'junta:' + main.id;
  const sign = stageOf(steps) + ids.size;
  const force = sign + '/' + forceNow();
  if (gaveUp(key, force)) return null;
  const min = mine1 ? cfg.masterChance : cfg.copyChance;
  const look = (room, team) => {
    const inTeam = new Set(team.criaturas.map((c) => c.id));
    const learning = [...ids].filter((id) => inTeam.has(id)).length;
    const served = wants.filter((x) => (x.rate ? share(x, room) > 0 : x.ids.some((id) => inTeam.has(id))));
    return served.some((x) => x.step === main) && (!must || inTeam.has(must.id)) ? { room, team, served, learning, gain: team.vitoria * worth(room, learning) * (last === room.id ? STAY : 1), floor: 0 } : null;
  };
  const old = await recall(key, min, mine);
  const again = old && old.sign === sign && rooms.some((r) => r.id === old.room.id) ? look(old.room, old.team) : null;
  const list = again ? [] : rooms.map((room) => ({ room, top: worth(room, seats(room)) * (last === room.id ? STAY : 1), part: mainPart(room) })).filter((x) => x.part >= MAIN_LEAST).sort((a, b) => b.top - a.top).slice(0, ROOMS_TRIED);
  let best = again;
  for (const [i, { room, top }] of inSeries(list)) {
    if (best && best.gain >= top) break;
    status('Vendo o que dá para juntar em ' + roomName(room.id) + '...');
    const team = await teamIn(room, must, ids, mine, i < 2 || !best, min);
    const next = team && look(room, team);
    if (next && (!best || next.gain > best.gain)) best = next;
  }
  if (!best) { giveUp(key, main.room || (rooms[0]?.id ?? ''), force); return null; }
  if (!again) remember(key, best.room.id, best.team, sign);
  // Subir a porcentagem vai junto: a stamina é a mesma em todo andar. Nos vermelhos quase nada cai, então quem quer cópia fica abaixo.
  const climb = climbTo(steps, best.room);
  if (climb && (climb.next < RED || !best.served.some((x) => x.drop))) {
    const higher = await rateTeam(best.room.id, best.team.pecas, mine, undefined, climb.next, cfg.masterChance);
    if (percentOf(higher) >= cfg.masterChance) Object.assign(best, { floor: climb.next, team: higher, climbing: climb.step });
  }
  const ends = new Set([...best.served.map((x) => x.step), ...(best.climbing ? [best.climbing] : [])]);
  return ends.size < 2 ? null : { ...best, main, steps, ends };
}

const list = (parts) => parts.join(', ').replace(/, ([^,]*)$/, ' e $1');
function textOf({ served, learning, climbing, floor }) {
  return list([...new Set(served.filter((x) => x.text).map((x) => x.text)), ...(learning ? ['a XP de ' + learning + (learning > 1 ? ' criaturas' : ' criatura')] : []), ...(climbing ? ['o ' + floorName(floor)] : [])]);
}

// Luta até o passo da vez mudar de fase, algum outro terminar ou a hora de parar.
export async function runCombined(x, status, mine, enough) {
  const { room, floor, team, main, steps, ends } = x;
  const text = textOf(x);
  const stage = stageOf(steps);
  const began = Date.now();
  const counted = [...ends].filter((s) => s.do === 'cacar' || s.do === 'item').map((s) => ({ s, base: s.got }));
  // Estes passos contam o que cai. Rodando sozinhos eles mesmos contam; aqui, conta quem junta.
  const count = () => {
    let changed = false;
    for (const { s, base } of counted) {
      const n = base + data.batalhas.filter((b) => b.t >= began && (s.do === 'cacar' ? b.d?.g === s.game : b.e?.[0] === s.game)).length;
      if (n !== s.got) { s.got = n; changed = true; }
    }
    if (changed) savePlan();
  };
  let asked = 0;
  let over = false;
  const done = () => {
    if (!over && Date.now() - asked > 1000) { asked = Date.now(); count(); over = stageOf(steps) !== stage || (floor > 0 && reached(room.id) >= floor && !!x.climbing); }
    return over || enough();
  };
  last = room.id;
  log('Caçada combinada em ' + roomName(room.id) + (floor ? ' no ' + floorName(floor) : '') + ' (vence ' + percentOf(team) + '%): adianta ' + text + '. Time: ' + team.criaturas.map((c) => c.nome).join(', ') + '.', 'good');
  estado.combo = { room: room.id, steps: new Set([...ends].map((s) => s.id)), text };
  const hunted = counted.find(({ s }) => s.do === 'cacar')?.s.game ?? null;
  if (main.do === 'masterizar') estado.farming = main.who[0];
  if (hunted) estado.hunting = hunted;
  for (const c of team.criaturas) estado.chosen.add(c.id);
  try {
    await fightUntil({ room, team, floor: floor || null, swap: !x.learning, done, what: 'caçada combinada', status: (say) => status(say.startsWith('Lutando') ? 'Em ' + roomName(room.id) + ', de uma vez: ' + text + '.' : say), mine, min: Math.min(cfg.copyChance, cfg.masterChance) });
  } catch (error) { banned.add(room.id); last = null; throw error; } finally {
    count();
    Object.assign(estado, { combo: null, farming: null, hunting: null });
    estado.chosen.clear();
  }
}
// As do passo da vez saem da creche para lutar, como quando ele roda sozinho.
export async function freeForMain(main, mine) {
  if (!['masterizar', 'upar'].includes(main.do)) return;
  for (const id of main.who) if (inDaycareNow(id) && planOf(id)?.expLeft && player().monsters.some((m) => m.id === id)) await takeOut(id, mine);
}
export const forgetBanned = () => banned.clear();
