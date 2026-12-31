// Subir a porcentagem dos mapas: um andar por vez, de sala em sala, com quem ganha XP no time sempre que dá.
import { TOP, floorName, hasFloors, reached } from '../batalha/andares.js';
import { fightUntil } from '../batalha/farmar.js';
import { growthWatch } from '../batalha/fases.js';
import { percentOf, searchTeams } from '../batalha/times.js';
import { cfg } from '../nucleo/config.js';
import { Halt } from '../nucleo/erros.js';
import { estado } from '../nucleo/estado.js';
import { contextOf, openRooms, roomName } from '../nucleo/jogo.js';
import { log } from '../nucleo/registro.js';
import { checkEpoch } from '../nucleo/tarefas.js';
import { learnersNow } from '../treino/grupo.js';

const limit = () => Math.min(TOP, cfg.climbTo);
// No boosted do dia o jogo não guarda o andar novo.
const isBoosted = (room) => contextOf('daily')?.boostedMap?.roomId === room.id;
const hard = new Map(); // mapa -> andar em que nenhum time serviu nesta sessão
const grew = growthWatch();

// Os que ainda sobem, do mais baixo para o mais alto: assim todos vão subindo juntos.
export function climbable() {
  if (!hasFloors()) return [];
  if (grew()) hard.clear();
  return openRooms().filter((room) => reached(room.id) >= 0 && reached(room.id) < limit() && !isBoosted(room) && !(hard.get(room.id) <= reached(room.id) + 1))
    .sort((a, b) => reached(a.id) - reached(b.id) || a.staminaCost - b.staminaCost);
}
export function climbText() {
  if (!hasFloors()) return 'Para passar de 100%, compre antes a melhoria Andares: menu Itens, Loja de melhorias.';
  const list = climbable();
  if (!list.length) return 'Nenhum mapa para subir agora até o ' + floorName(limit()) + '.';
  return list.length + ' mapa(s) para subir até o ' + floorName(limit()) + '. Começo por ' + roomName(list[0].id) + ', que está no ' + floorName(reached(list[0].id)) + '.';
}
export const climbLeft = () => { const list = climbable(); return { text: list.length ? list.length + ' mapa(s) ainda sobem, agora ' + roomName(list[0].id) + ' no ' + floorName(reached(list[0].id) + 1) : 'Nenhum mapa para subir' }; };

// O time do andar: primeiro com o máximo de quem ganha XP; se assim não vence com folga, o mais forte.
async function teamFor(room, floor, mine) {
  const seconds = Math.max(1, Math.round(cfg.teamSeconds / 4));
  const learners = new Map(learnersNow().map((x) => [x.m.id, 1]));
  if (learners.size) {
    const { teams } = await searchTeams(room.id, 'velocidade', () => {}, mine, { seconds, quick: true, floor, learners });
    const [team] = teams.filter((t) => percentOf(t) >= cfg.masterChance);
    if (team) return team;
  }
  return (await searchTeams(room.id, 'seguranca', () => {}, mine, { seconds: seconds * 2, quick: true, floor })).teams[0] ?? null;
}

// Sobe um andar deste mapa. enough: hora de parar antes. Devolve true se subiu.
export async function climbOnce(room, status, mine, enough = () => false) {
  const floor = reached(room.id) + 1;
  status('Testando ' + roomName(room.id) + ' no ' + floorName(floor) + '...');
  const team = await teamFor(room, floor, mine);
  if (!team || percentOf(team) < cfg.clearChance) {
    hard.set(room.id, floor);
    log(roomName(room.id) + ': no ' + floorName(floor) + ' o melhor time vence só ' + (team ? percentOf(team) : 0) + '%. Fico no ' + floorName(floor - 1) + ', sem gastar stamina.', 'warn');
    return false;
  }
  log(roomName(room.id) + ' no ' + floorName(floor) + ' (vence ' + percentOf(team) + '%): ' + team.criaturas.map((c) => c.nome).join(', ') + '.');
  const up = () => reached(room.id) >= floor;
  const from = estado.battles;
  await fightUntil({ room, floor, team, done: () => up() || enough(), what: 'subir ao ' + floorName(floor), status, mine, max: cfg.clearTries, min: cfg.clearChance });
  if (up()) { log(roomName(room.id) + ': venci o ' + floorName(floor) + '!', 'good'); return true; }
  if (!enough()) { hard.set(room.id, floor); log(roomName(room.id) + ': não venci o ' + floorName(floor) + ' em ' + (estado.battles - from) + ' batalha(s). Vou para o próximo mapa.', 'warn'); }
  return false;
}

export async function climbRooms(status, mine, enough = null) {
  if (!hasFloors()) throw new Halt(climbText());
  const from = estado.battles;
  const over = () => (enough ? enough() : estado.battles - from >= cfg.clearBattles);
  let up = 0;
  try {
    for (let room; !over() && ([room] = climbable()) && room;) { checkEpoch(mine); if (await climbOnce(room, status, mine, over)) up++; }
  } finally { log('Subir andares: ' + up + ' andar(es) em ' + (estado.battles - from) + ' batalha(s).', up ? 'good' : 'warn'); }
  return up;
}
