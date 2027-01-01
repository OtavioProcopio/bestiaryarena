// Subir a porcentagem dos mapas: um andar por vez, de sala em sala, com quem ganha XP no time sempre que dá.
import { TOP, floorName, hasFloors, reached } from '../batalha/andares.js';
import { ahead, joined } from '../batalha/adiantar.js';
import { fightUntil } from '../batalha/farmar.js';
import { growthWatch } from '../batalha/fases.js';
import { percentOf, readyTeam, searchTeams } from '../batalha/times.js';
import { cfg } from '../nucleo/config.js';
import { Halt } from '../nucleo/erros.js';
import { estado } from '../nucleo/estado.js';
import { contextOf, openRooms, roomName } from '../nucleo/jogo.js';
import { log } from '../nucleo/registro.js';
import { checkEpoch } from '../nucleo/tarefas.js';
import { fillGaps, learnersNow } from '../treino/grupo.js';
import { mayHunt } from '../nucleo/proibicoes.js';

const limit = () => Math.min(TOP, cfg.climbTo);
// No boosted do dia o jogo não guarda o andar novo.
const isBoosted = (room) => contextOf('daily')?.boostedMap?.roomId === room.id;
const hard = new Map(); // mapa -> andar em que nenhum time serviu nesta sessão
const grew = growthWatch();

// Os que ainda sobem, do mais baixo para o mais alto: assim todos vão subindo juntos.
// room: só este mapa. top: até este andar.
export function climbable({ room: only = '', top = limit() } = {}) {
  if (!hasFloors()) return [];
  if (grew()) hard.clear();
  return openRooms().filter((room) => (only ? room.id === only : mayHunt(room.id)) && reached(room.id) >= 0 && reached(room.id) < top && !isBoosted(room) && !(hard.get(room.id) <= reached(room.id) + 1))
    .sort((a, b) => reached(a.id) - reached(b.id) || a.staminaCost - b.staminaCost);
}

// O time do andar: o que já venceu neste mapa segue subindo. Só procura outro quando ele não aguenta mais.
// Se vence com folga e ninguém está aprendendo, troca quem dá por quem ganha XP.
async function teamFor(room, floor, mine) {
  const team = await readyTeam(room.id, mine, { floor, min: cfg.clearChance }) ??
    (await searchTeams(room.id, 'seguranca', () => {}, mine, { seconds: Math.max(1, Math.round(cfg.teamSeconds / 2)), quick: true, floor })).teams[0] ?? null;
  const learners = new Set(learnersNow().map((x) => x.m.id));
  if (!team || percentOf(team) < cfg.masterChance || !learners.size || team.criaturas.some((c) => learners.has(c.id))) return team;
  return fillGaps(room, team, learners, mine, learners, floor);
}

// Sobe um andar deste mapa. enough: hora de parar antes. Devolve true se subiu.
export async function climbOnce(room, status, mine, enough = () => false, pick = {}) {
  const floor = reached(room.id) + 1;
  status('Testando ' + roomName(room.id) + ' no ' + floorName(floor) + '...');
  await joined('andar:' + room.id + ':' + floor);
  const team = await teamFor(room, floor, mine);
  if (!team || percentOf(team) < cfg.clearChance) {
    hard.set(room.id, floor);
    log(roomName(room.id) + ': no ' + floorName(floor) + ' o melhor time vence só ' + (team ? percentOf(team) : 0) + '%. Fico no ' + floorName(floor - 1) + ', sem gastar stamina.', 'warn');
    return false;
  }
  log(roomName(room.id) + ' no ' + floorName(floor) + ' (vence ' + percentOf(team) + '%' + (team.from ? ', formação ' + team.from : '') + '): ' + team.criaturas.map((c) => c.nome).join(', ') + '.');
  const up = () => reached(room.id) >= floor;
  const from = estado.battles;
  // Enquanto luta neste, já calcula o próximo: o mapa mais baixo entre os outros ou, se todos já passaram deste, o andar de cima.
  const after = climbable(pick).find((x) => x.id !== room.id);
  const next = after && reached(after.id) <= floor ? { room: after, floor: reached(after.id) + 1 } : floor < (pick.top ?? limit()) ? { room, floor: floor + 1 } : null;
  if (next) ahead('andar:' + next.room.id + ':' + next.floor, () => teamFor(next.room, next.floor, mine), mine);
  await fightUntil({ room, floor, team, done: () => up() || enough(), what: 'subir ao ' + floorName(floor), status, mine, max: cfg.clearTries, min: cfg.clearChance });
  if (up()) { log(roomName(room.id) + ': venci o ' + floorName(floor) + '!', 'good'); return true; }
  if (!enough()) { hard.set(room.id, floor); log(roomName(room.id) + ': não venci o ' + floorName(floor) + ' em ' + (estado.battles - from) + ' batalha(s). Vou para o próximo mapa.', 'warn'); }
  return false;
}

export async function climbRooms(status, mine, enough = null, pick = {}) {
  if (!hasFloors()) throw new Halt('Para passar de 100%, compre antes a melhoria Andares: menu ⋯, Loja de melhorias.');
  const from = estado.battles;
  const over = () => (enough ? enough() : estado.battles - from >= cfg.clearBattles);
  let up = 0;
  try {
    for (let room; !over() && ([room] = climbable(pick)) && room;) { checkEpoch(mine); if (await climbOnce(room, status, mine, over, pick)) up++; }
  } finally { log('Subir andares: ' + up + ' andar(es) em ' + (estado.battles - from) + ' batalha(s).', up ? 'good' : 'warn'); }
  return up;
}
