// Caçar num mapa: você escolhe o mapa, a porcentagem, o time e quantas batalhas. Sem plano nenhum no meio.
import { inSeries } from '../nucleo/conta.js';
import { ceiling, hasFloors, reached } from './andares.js';
import { skipOne, skipping } from './pular.js';
import { foughtSince, startBattle } from './autoplay.js';
import { fightUntil } from './farmar.js';
import { boardSetup, rebuild } from './formacoes.js';
import { bestFloor, forgetWeak } from './melhor-andar.js';
import { ensureStamina, sessionEnd } from './preparo.js';
import { recall, remember, world } from './memoria.js';
import { percentOf, rateTeam, readyTeam, searchTeams, setupOf } from './times.js';
import { cfg } from '../nucleo/config.js';
import { WAIT_MS } from '../nucleo/constantes.js';
import { tally } from '../historico/batalhas.js';
import { Halt } from '../nucleo/erros.js';
import { estado, run } from '../nucleo/estado.js';
import { contextOf, findStart, gotoRoom, inDaycareNow, openRooms, player, readState, roomName, roomNow, sessionActive, speciesName } from '../nucleo/jogo.js';
import { log } from '../nucleo/registro.js';
import { waitFor } from '../nucleo/tarefas.js';
import { launch } from '../objetivos/objetivos.js';
import { learnerWorth, pickedTeam } from '../treino/escolhido.js';
import { fillGaps } from '../treino/grupo.js';
import { takeOut } from '../inventario/vaga-creche.js';
import { planOf } from '../treino/maestria.js';

const LOSSES = 8;
const idsOf = (who) => [].concat(who || []); // até a 0.32 era uma só
export const BEST = -1; // a porcentagem que mais rende
export const roomOf = (id) => openRooms().find((r) => r.id === id) ?? null;
// Os andares que dá para escolher neste mapa: os vencidos e o próximo. No boosted o jogo não deixa subir.
export function floorsOf(room) {
  if (!hasFloors() || reached(room.id) < 0) return [0];
  const top = Math.min(ceiling({ room, boosted: contextOf('daily')?.boostedMap?.roomId === room.id }), reached(room.id) + 1);
  return Array.from({ length: top + 1 }, (_, i) => i);
}

// Luta com o time que você pôs no mapa, sem conferir nem trocar ninguém: a escolha é sua. Uma batalha só usa o modo manual.
async function fightBoard(room, { at, amount }, status, mine, done) {
  const here = () => { if (roomNow()?.id !== room.id) throw new Halt('O mapa aberto no jogo não é mais ' + roomName(room.id) + '. Parei sem gastar stamina.'); };
  const mode = amount === 1 ? 'manual' : 'autoplay';
  let battles = 0;
  let failed = 0;
  while (!done() && !(amount && battles >= amount)) {
    here();
    const s = readState();
    if (!s?.allies) throw new Halt('Não há criatura sua no mapa. Coloque no jogo ou escolha outro tipo de time.');
    if (s.fighting || sessionActive(s)) throw new Halt('Já existe uma batalha em andamento.');
    if (at >= 0) gotoRoom(room.id, at);
    const before = { ...tally };
    status('Lutando em ' + roomName(room.id) + ' com o time do mapa. STOP pausa.');
    estado.doing = 'caçada: ' + roomName(room.id) + ', com o time do mapa';
    if (!(await skipOne({ room }, mine))) {
    await ensureStamina(s.cost ?? room.staminaCost ?? 0, mine, true);
    here();
    if (contextOf('board').mode !== mode) globalThis.state.board.send({ type: 'setPlayMode', mode });
    if (!(await waitFor(findStart, WAIT_MS, mine))) throw new Halt('O jogo não liberou o botão Iniciar.');
    await startBattle(() => done() || skipping(), amount ? amount - battles : Infinity);
    if (run.phase === 'idle') throw new Halt('A batalha não começou.');
    await sessionEnd(s.cost ?? 0, mine);
    }
    const fought = Math.max(1, foughtSince(before));
    battles += fought;
    failed = tally.fights > before.fights && tally.wins === before.wins ? failed + fought : 0;
    if (failed >= LOSSES && mode !== 'manual') throw new Halt('Foram ' + failed + ' batalhas sem vencer com o time do mapa. Parei para não gastar mais stamina.');
  }
  return battles;
}

// Um time com as criaturas que você escolheu, sejam quais forem. O bot acha as casas e os itens e, sem only, completa as vagas.
async function teamWith(room, { kind, ids, only, floor, min }, status, mine) {
  const musts = ids.map((id) => player().monsters.find((m) => m.id === id)).filter(Boolean);
  if (musts.length < ids.length) throw new Halt('Uma das criaturas que você escolheu não está mais no bestiário.');
  const away = musts.find((m) => inDaycareNow(m.id));
  if (away) throw new Halt(speciesName(away) + ' está na creche. Quando você clicar em Caçar, eu tiro de lá.');
  const learners = kind === 'xp' && !only ? learnerWorth() : new Map();
  const key = ['meu', room.id, floor, only ? 'so' : kind, ...[...ids].sort()].join(':');
  const old = await recall(key, min, mine);
  if (old && ids.every((id) => old.team.criaturas.some((c) => c.id === id))) return learners.size ? fillGaps(room, old.team, new Set([...learners.keys(), ...ids]), mine, null, floor) : old.team;
  let best = null;
  for (const [, opts] of inSeries(learners.size ? [{ learners }, {}] : [{}])) {
    const { teams } = await searchTeams(room.id, 'velocidade', (p) => status('Montando um time com ' + musts.map(speciesName).join(', ') + ': ' + p + '%'), mine, { quick: true, floor, must: musts, only, seconds: Math.max(2, Math.round(cfg.teamSeconds / 2)), ...opts });
    for (const t of teams) if (!best || t.vitoria > best.vitoria) best = t;
    if (best && percentOf(best) >= min) break;
  }
  if (!best) throw new Halt('Não consegui pôr essas criaturas em ' + roomName(room.id) + '.');
  if (percentOf(best) >= min) remember(key, room.id, best, world(), { floor });
  return best;
}

// O time que você pediu, já no andar escolhido. kind: 'xp' | 'rapido'. ids: criaturas que têm de ir. only: só elas.
async function teamFor(room, { kind, ids, only, at, min }, status, mine) {
  const floor = at > 0 ? at : 0;
  const who = ids[0] ?? '';
  if (ids.length > 1 || (ids.length && (only || kind !== 'xp'))) return teamWith(room, { kind, ids, only, floor, min }, status, mine);
  const learners = learnerWorth();
  const xp = kind === 'xp' && (who || learners.size);
  if (kind === 'xp' && !xp) log('Nenhuma criatura precisa de XP agora. Uso o time que vence mais rápido.', 'warn');
  if (xp) {
    const { team } = await pickedTeam({ room, id: who || null }, status, mine);
    if (!floor) return team;
    const up = await rateTeam(room.id, team.pecas, mine, undefined, floor);
    if (percentOf(up) >= min) return up;
  } else {
    const ready = await readyTeam(room.id, mine, { floor, min });
    if (ready) return ready;
  }
  status('Procurando um time para ' + roomName(room.id) + (floor ? ' em ' + (100 + 20 * floor) + '%' : '') + '...');
  const must = who ? player().monsters.find((m) => m.id === who) : null;
  const near = await readyTeam(room.id, mine, { floor });
  // Primeiro levando quem ganha XP; se assim não vence, o mais forte.
  let best = near && (!must || near.criaturas.some((c) => c.id === who)) ? near : null;
  for (const [, opts] of inSeries(xp && learners.size ? [{ learners }, {}] : [{}])) {
    const { teams } = await searchTeams(room.id, 'velocidade', () => {}, mine, { quick: true, floor, must, seconds: Math.max(2, Math.round(cfg.teamSeconds / 2)), starts: near ? [setupOf(near)] : [], ...opts });
    for (const t of teams) if (!best || t.vitoria > best.vitoria) best = t;
    if (best && percentOf(best) >= min) break;
  }
  if (!best) throw new Halt('Não achei um time para ' + roomName(room.id) + '.');
  return best;
}

// Luta até done() ou até amount batalhas (0 = sem parar). force: aceita a chance que der, porque você mandou.
export async function huntMap({ room: id, at = BEST, team: kind = 'xp', who = [], only = false, amount = 0, force = false }, status, mine, done = () => false) {
  const room = roomOf(id);
  if (!room) throw new Halt(roomName(id) + ' não está aberto para você.');
  if (kind === 'mapa') return fightBoard(room, { at, amount }, status, mine, done);
  const min = force ? 0 : cfg.copyChance;
  const ids = idsOf(who);
  for (const x of ids) await takeOut(x, mine);
  const pick = { kind, ids, only, at, min };
  const next = async () => teamFor(room, pick, status, mine);
  const growing = (t) => t.criaturas.map((c) => c.id).filter((x) => planOf(x)?.expLeft > 0);
  let team = null;
  let learning = [];
  const picker = {
    next: async () => { team = await next(); learning = growing(team); return team; },
    // No time de XP, quem chega ao máximo do tier dá a vaga a outra.
    stale: () => kind === 'xp' && learning.some((x) => planOf(x)?.expLeft === 0 || inDaycareNow(x))
  };
  const first = await picker.next();
  for (const c of first.criaturas) estado.chosen.add(c.id);
  estado.floorPick = at >= 0 ? at : null;
  forgetWeak();
  try {
    return await fightUntil({ room, team: first, done, what: 'caçada', status, mine, max: amount || Infinity, min, picker, losses: force ? 15 : 5, swap: kind === 'rapido' && !ids.length });
  } finally { estado.floorPick = null; estado.chosen.clear(); }
}

// A chance em cada andar com este time, sem gastar stamina: { tries: [{ floor, win }], best, team }.
export async function tryFloors({ room: id, team: kind, who, only = false, at }, status, mine) {
  const room = roomOf(id);
  if (!room) throw new Halt(roomName(id) + ' não está aberto para você.');
  const mapa = kind === 'mapa' ? rebuild(boardSetup()) : null;
  if (kind === 'mapa' && !(mapa?.length && roomNow()?.id === id)) throw new Halt('Não há time seu neste mapa para testar.');
  if (mapa && at < 0) at = contextOf('board').floor || 0; // com o time do mapa, a porcentagem é a que está no jogo
  const team = mapa ? await rateTeam(room.id, mapa, mine, undefined, Math.max(0, at)) : await teamFor(room, { kind, ids: idsOf(who), only, at: Math.max(0, at), min: cfg.copyChance }, status, mine);
  if (at > 0 || mapa) return { tries: [{ floor: at, win: percentOf(team) }], best: at, team };
  const base = await rateTeam(room.id, team.pecas, mine);
  const r = await bestFloor(room, base, mine, { min: cfg.masterChance, swap: kind === 'rapido' && !idsOf(who).length, onTry: (f) => status('Testando ' + (100 + 20 * f) + '%...') });
  return { tries: [{ floor: 0, win: percentOf(base) }, ...r.tries], best: r.floor, team: r.team };
}

export const startHunt = (set) => launch({
  name: 'Caçar em ' + roomName(set.room),
  run: async (status, mine) => {
    estado.focus = new Set(idsOf(set.who)); // tira o limite de batalhas: quem para é você ou a quantidade
    try { const n = await huntMap(set, status, mine); log('Caçada terminada: ' + n + ' batalha(s).', 'good'); } finally { if (estado.task?.epoch === mine || !estado.busy) estado.focus = null; }
  }
}, { kind: 'cacar', hunt: set }, ['quest']);
