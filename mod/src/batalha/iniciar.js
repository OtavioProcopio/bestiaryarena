// Inicia a batalha no mapa aberto: com o time que está nele ou com o melhor, uma vez ou em autoplay.
import { startBattle } from './autoplay.js';
import { ensureStamina, placeTeam, readyToFight } from './preparo.js';
import { bestSaved, percentOf, searchTeams, settled } from './times.js';
import { cfg } from '../nucleo/config.js';
import { WAIT_MS } from '../nucleo/constantes.js';
import { Halt } from '../nucleo/erros.js';
import { run } from '../nucleo/estado.js';
import { contextOf, findStart, humanCheckVisible, readState, roomName, roomNow, sessionActive } from '../nucleo/jogo.js';
import { blockedText } from '../nucleo/regras.js';
import { log } from '../nucleo/registro.js';
import { waitFor } from '../nucleo/tarefas.js';
import { learnerWorth, pickedTeam } from '../treino/escolhido.js';

const SAVED_GOOD = 90; // o time guardado só dispensa a procura se vencer pelo menos isto

function checkFree(roomId) {
  const s = readState();
  if (humanCheckVisible()) throw new Halt('Há uma verificação humana na tela. Resolva você mesmo.');
  if (!s || !roomNow()) throw new Halt('Escolha um mapa no jogo antes.');
  if (s.fighting || sessionActive(s) || run.phase !== 'idle') throw new Halt('Já existe uma batalha em andamento.');
  if (roomId && roomNow().id !== roomId) throw new Halt('Você trocou de mapa. Parei sem gastar stamina.');
  return s;
}

// best: procurar o melhor time. goal: objetivo da procura. mode: 'manual' (uma batalha) ou 'autoplay'.
export async function startHere({ best, goal, mode }, status, mine) {
  const { cost, allies } = checkFree();
  const room = { ...roomNow() };
  let team = null;
  if (best && goal === 'xp' && !learnerWorth().size) { log('Nenhuma criatura precisa de XP agora. Uso o time que vence mais rápido.', 'warn'); goal = 'velocidade'; }
  if (best) {
    if (contextOf('board').floor > 0) throw new Halt('O melhor time só é calculado para o primeiro andar. Use o time do mapa.');
    // Mapa já calculado: confere o time guardado em um segundo. Se ele não serve mais, procura outro.
    status('Conferindo o time guardado...', 0);
    team = goal === 'xp' ? (await pickedTeam({ room, min: cfg.battleChance }, status, mine)).team : await bestSaved(room.id, mine);
    if (goal !== 'xp' && (!team || (percentOf(team) < Math.max(cfg.battleChance, SAVED_GOOD) && !settled(room.id)))) {
      const { teams } = await searchTeams(room.id, goal, (percent) => status('Procurando o melhor time: ' + percent + '%', percent), mine);
      if (!team || (teams[0]?.vitoria ?? 0) >= team.vitoria) team = teams[0];
    }
    const chance = team ? percentOf(team) : 0;
    if (chance < cfg.battleChance) throw new Halt('O melhor time vence só ' + chance + '% em ' + roomName(room.id) + ' e o mínimo é ' + cfg.battleChance + '%. Não gastei stamina.');
    log('Melhor time em ' + roomName(room.id) + ' (vence ' + chance + '%): ' + team.criaturas.map((c) => c.nome).join(', ') + '.', 'good');
  } else if (!allies) throw new Halt('Coloque suas criaturas no mapa antes, ou escolha o melhor time.');
  if (blockedText('livre')) log('Nesta batalha não vou ' + blockedText('livre') + '.');
  status('Preparando a batalha...', 100);
  await ensureStamina(cost ?? room.staminaCost ?? 0, mine);
  checkFree(room.id);
  if (team) {
    placeTeam(team, mode);
    await readyToFight(room.id, team, mine);
  } else {
    if (contextOf('board').mode !== mode) globalThis.state.board.send({ type: 'setPlayMode', mode });
    if (!(await waitFor(findStart, WAIT_MS, mine))) throw new Halt('O jogo não liberou o botão Iniciar.');
  }
  await startBattle();
  if (run.phase === 'idle') throw new Halt('A batalha não começou.');
}
