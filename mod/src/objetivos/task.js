// Task de caça. Se você já masterizou a criatura, as cópias não servem mais: as batalhas aproveitam para subir a porcentagem do mapa.
import { climbOnce, climbable } from './subir.js';
import { Halt } from '../nucleo/erros.js';
import { player } from '../nucleo/jogo.js';
import { log } from '../nucleo/registro.js';
import { checkEpoch } from '../nucleo/tarefas.js';
import { huntSpot, huntTask, taskState } from '../roteiro/caca.js';
import { localPicker } from '../treino/da-sala.js';

const topped = (gameId) => player().monsters.some((m) => m.gameId === gameId && (m.tier ?? 0) >= 4);

export async function huntAndClimb(status, mine, enough = () => false) {
  const task = taskState();
  if (!task?.gameId) throw new Halt('Você não tem task de caça agora.');
  const over = () => taskState()?.done !== false;
  const done = () => over() || enough();
  if (topped(task.gameId) && !done()) {
    log('Você já masterizou ' + task.name + '. Vou aproveitar a task para subir a porcentagem do mapa.');
    for (;;) {
      const room = huntSpot(task.gameId)?.room;
      checkEpoch(mine);
      if (done() || !room || !climbable().some((r) => r.id === room.id) || !(await climbOnce(room, status, mine, done))) break;
    }
  }
  if (over() || !enough()) await huntTask(status, mine, localPicker(status, mine), enough);
}
