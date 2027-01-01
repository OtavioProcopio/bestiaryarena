// Tasks de caça (Paw and Fur Society).
import { farmBest } from '../batalha/farmar.js';
import { Halt } from '../nucleo/erros.js';
import { act } from '../historico/batalhas.js';
import { speciesName } from '../nucleo/jogo.js';
import { log } from '../nucleo/registro.js';
import { api } from '../nucleo/servidor.js';
import { gains, quests, receive, setQuest } from './conta.js';
import { huntRooms } from '../nucleo/proibicoes.js';

// Tasks já entregues -> quantos matar. Conta do jogo.
const killsFor = (rank) => (rank < 3 ? 20 : rank < 8 ? 30 : rank < 16 ? 40 : rank < 29 ? 50 : 60);

// Tipo da poção que a entrega dá, pela mesma conta. A partir de SUPREME_RANK entregues é sempre a Supreme.
export const SUPREME_RANK = 29;
const potionFor = (rank) => (rank < 3 ? 1 : rank < 8 ? 2 : rank < 16 ? 3 : rank < SUPREME_RANK ? 4 : 5);

export function taskState() {
  const t = quests().task;
  if (!t) return null;
  if (!t.gameId) return { points: t.points, rank: t.rank, potion: potionFor(t.rank), canStart: t.resetAt <= Date.now(), resetAt: t.resetAt };
  const need = killsFor(t.rank);
  return { gameId: t.gameId, name: speciesName(t), kills: t.killCount || 0, need, done: t.killCount >= need, potion: potionFor(t.rank), points: t.points, rank: t.rank, resetAt: t.resetAt };
}

// Mapa aberto com mais dessa criatura por stamina, como o jogo sugere.
export const huntSpot = (gameId) => huntSpots(gameId)[0] ?? null;
function huntSpots(gameId) {
  return huntRooms().map((room) => ({
    room, each: globalThis.state.utils.getBoardMonstersFromRoomId(room.id).filter((v) => v.villain !== false && v.gameId === gameId).length
  })).filter((x) => x.each).sort((a, b) => b.each / b.room.staminaCost - a.each / a.room.staminaCost);
}

export async function newTask(mine) {
  const task = await api('quest.setNewHuntingTask', undefined, mine);
  if (!task.gameId) throw new Halt('Resposta inesperada. Recarregue o jogo.');
  receive({}, setQuest('task', task));
  log('Nova task: ' + killsFor(task.rank) + ' ' + speciesName(task) + '.', 'good');
}

export async function finishTask(mine) {
  const reply = await api('quest.finishHuntingTask', undefined, mine);
  if (!reply.task) throw new Halt('Resposta inesperada. Recarregue o jogo.');
  receive(reply, (next) => {
    const { xmas } = next.questLog;
    return { ...next, questLog: { ...next.questLog, task: reply.task, ...(xmas && reply.xmasTokensDiff && { xmas: { ...xmas, tokens: xmas.tokens + reply.xmasTokensDiff } }) } };
  });
  return reply;
}

// picker: quem escolhe o time (veja batalha/farmar.js).
export async function huntTask(status, mine, picker = null, enough = () => false) {
  const task = taskState();
  if (!task?.gameId) throw new Halt('Você não tem task de caça agora.');
  const spot = huntSpot(task.gameId);
  if (!spot) throw new Halt('Nenhum mapa aberto tem ' + task.name + '.');
  const done = () => taskState()?.done !== false;
  if (!done()) await farmBest({ spots: huntSpots(task.gameId), done: () => done() || enough(), what: 'task de ' + task.name, status, mine, picker });
  if (!done()) return;
  const got = gains(await finishTask(mine));
  act('recompensa', 'Task de ' + task.name + ' entregue!' + (got ? ' Ganhou ' + got + '.' : ''));
  if (taskState()?.canStart) await newTask(mine);
}
