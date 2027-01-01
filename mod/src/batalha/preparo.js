// O que toda batalha automática confere antes de gastar stamina.
import { Halt } from '../nucleo/erros.js';
import { setupTeam } from './sandbox.js';
import { drinkPotion, nextPotion } from '../inventario/pocoes.js';
import { ensureRoom } from '../inventario/espaco.js';
import { cfg } from '../nucleo/config.js';
import { WAIT_MS } from '../nucleo/constantes.js';
import { auto, autoStart, count, estado, run } from '../nucleo/estado.js';
import { contextOf, findStart, readStamina, readState, roomNow, sessionActive } from '../nucleo/jogo.js';
import { can } from '../nucleo/regras.js';
import { log } from '../nucleo/registro.js';
import { checkEpoch, sleep, waitFor } from '../nucleo/tarefas.js';

export function placeTeam(team, mode, floor = 0) {
  if (contextOf('board').mode !== mode) globalThis.state.board.send({ type: 'setPlayMode', mode });
  setupTeam(team, floor);
}

const drinks = () => auto.potion && can('potion') && !(cfg.skip && estado.task?.noSkip); // acabou o que você liberou para pular: não bebe mais nesta tarefa
// wait: sem poção automática, espera a stamina voltar sozinha em vez de encerrar a tarefa.
export async function ensureStamina(cost, mine, wait = false) {
  await ensureRoom(mine);
  for (let told = false; ;) {
    const now = readStamina();
    if (now === null) throw new Halt('Não consegui ler a stamina.');
    if (now >= cost + cfg.battleReserve) return;
    // Sem poção para beber (desligada, no limite ou acabou), quem pode esperar espera a stamina voltar.
    if (wait && !(drinks() && count.potion - autoStart.potion < cfg.potionLimit && nextPotion())) {
      if (!told) log('Stamina ' + now + ' de ' + (cost + cfg.battleReserve) + '. Espero voltar e continuo sozinho.', 'warn');
      told = true;
      estado.doing = 'esperando stamina (' + now + ' de ' + (cost + cfg.battleReserve) + ')';
      await sleep(1000);
      checkEpoch(mine);
      continue;
    }
    if (!drinks()) throw new Halt('Stamina insuficiente (' + now + '). ' + (auto.potion ? 'Você não deixou o bot beber poção (veja as Configurações).' : 'Com a Poção automática ligada, eu continuo.'));
    if (count.potion - autoStart.potion >= cfg.potionLimit) throw new Halt('Stamina insuficiente e o limite de poções acabou.');
    await drinkPotion(mine);
    await sleep(500);
  }
}

// Última conferência antes de gastar stamina: o mapa e o time na tela têm de ser os que eu coloquei.
export async function readyToFight(roomId, team, mine, floor = 0) {
  if (!(await waitFor(findStart, WAIT_MS, mine))) throw new Halt('O jogo não liberou o botão Iniciar com este time.');
  const onBoard = (contextOf('board').boardConfig || []).filter((b) => b.type === 'player').map((b) => String(b.databaseId)).sort().join();
  if (roomNow()?.id !== roomId || (contextOf('board').floor ?? 0) !== floor || onBoard !== team.criaturas.map((c) => String(c.id)).sort().join()) throw new Halt('O mapa ou o time mudou antes da batalha. Parei sem gastar stamina.');
}

// Espera o autoplay parar e a última batalha terminar.
export async function sessionEnd(cost, mine) {
  for (;;) {
    await sleep(500);
    checkEpoch(mine);
    const s = readState();
    if (run.phase === 'idle' && s && !sessionActive(s) && !s.fighting) break;
    if (run.phase === 'watching' && drinks() && s?.session === 'refilling') await ensureStamina(cost, mine);
  }
  await sleep(1500);
}
