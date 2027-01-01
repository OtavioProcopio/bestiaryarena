// Pular a batalha: o botão "Pular" que o próprio jogo mostra no modo manual. Custa 2 de stamina, e o prêmio é o da batalha inteira.
// O bot só usa se você ligar, e bebe no máximo as poções que você liberou para isto.
import { startBattle } from './autoplay.js';
import { placeTeam, readyToFight } from './preparo.js';
import { TEST_TIMEOUT_MS } from './sandbox.js';
import { ensureRoom } from '../inventario/espaco.js';
import { drinkPotion, nextPotion } from '../inventario/pocoes.js';
import { cfg } from '../nucleo/config.js';
import { Halt } from '../nucleo/erros.js';
import { count, estado, run } from '../nucleo/estado.js';
import { contextOf, findSkip, gotoRoom, humanCheckVisible, readStamina, sessionActive, readState } from '../nucleo/jogo.js';
import { can } from '../nucleo/regras.js';
import { log } from '../nucleo/registro.js';
import { checkEpoch, sleep, waitFor } from '../nucleo/tarefas.js';

export const SKIP_COST = 2;
const LOOK_MS = 6000; // quanto espera o botão aparecer

// Quantas poções já saíram desde o Começar desta tarefa.
const drunk = () => count.potion - (estado.task?.count.potion ?? 0);
export const skipping = () => !!cfg.skip && estado.busy && !estado.task?.noSkip;

// Stamina para a batalha e para pular. false = acabou o que você liberou, e daqui em diante a tarefa segue no ritmo normal.
async function fuel(cost, mine) {
  for (;;) {
    checkEpoch(mine);
    const now = readStamina();
    if (now === null) throw new Halt('Não consegui ler a stamina.');
    if (now >= cost + SKIP_COST + cfg.battleReserve) return true;
    if (!can('potion') || drunk() >= cfg.skipPotions || !nextPotion()) break;
    await drinkPotion(mine);
    await sleep(500);
  }
  estado.task.noSkip = true;
  log('Parei de pular: ' + (drunk() >= cfg.skipPotions ? 'já usei ' + drunk() + ' poção(ões), o limite que você deu' : 'não há mais poção dentro das suas regras') + '. Sigo no ritmo normal, sem beber mais.', 'warn');
  return false;
}

// Aperta o Pular uma vez. Se o botão não aparecer ou custar mais do que o esperado, a batalha corre normal.
async function press(mine) {
  let button = null;
  await waitFor(() => run.phase !== 'watching' || (button = findSkip()), LOOK_MS, mine);
  if (!button || run.phase !== 'watching' || humanCheckVisible()) return;
  const price = Number(/\d+/.exec(button.textContent)?.[0] ?? 0);
  if (price > SKIP_COST) { estado.task.noSkip = true; return log('Pular agora custa ' + price + ' de stamina, e não ' + SKIP_COST + '. Não pulei.', 'warn'); }
  button.click();
}

// Uma batalha inteira pulando: põe o time, começa, pula e fecha as recompensas. team null = o que está no mapa.
// Devolve false se não dá mais para pular; aí quem chamou luta do jeito normal.
export async function skipOne({ room, team = null, floor = 0 }, mine) {
  if (!skipping()) return false;
  await ensureRoom(mine);
  if (!(await fuel(room.staminaCost, mine))) return false;
  const s = readState();
  if (!s || s.fighting || sessionActive(s)) throw new Halt('Já existe uma batalha em andamento.');
  if (contextOf('board').openRewards) globalThis.state.board.send({ type: 'closeRewards' });
  if (team) { gotoRoom(room.id, floor); placeTeam(team, 'manual', floor); await readyToFight(room.id, team, mine, floor); } else if (contextOf('board').mode !== 'manual') globalThis.state.board.send({ type: 'setPlayMode', mode: 'manual' });
  await startBattle();
  if (run.phase !== 'watching') throw new Halt('A batalha não começou.');
  await press(mine);
  await waitFor(() => run.phase === 'idle', TEST_TIMEOUT_MS, mine);
  await sleep(300);
  if (contextOf('board').mode === 'manual') globalThis.state.board.send({ type: 'closeRewards' });
  await sleep(300);
  return true;
}

// Quanta stamina a mais sai por vitória, em %. Quanto mais caro o mapa, menos pesa.
export const skipExtra = (cost) => Math.round(100 * SKIP_COST / cost);
