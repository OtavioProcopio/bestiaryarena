// Aperta o Start e a pausa do próprio jogo e acompanha as batalhas.
import { cfg } from '../nucleo/config.js';
import { OWNER, WAIT_MS } from '../nucleo/constantes.js';
import { tally } from '../historico/batalhas.js';
import { estado, run } from '../nucleo/estado.js';
import { findPause, findStart, humanCheckVisible, readState, sessionActive } from '../nucleo/jogo.js';
import { log } from '../nucleo/registro.js';
import { sleep } from '../nucleo/tarefas.js';

function battleBlocker(s) {
  if (humanCheckVisible()) return 'Há uma verificação humana na tela. Resolva você mesmo.';
  if (!s) return 'Estado do jogo indisponível.';
  if (estado.testing) return 'Aguarde o fim do teste no sandbox.';
  if (!['sandbox', 'manual', 'autoplay'].includes(s.mode)) return 'Modo de jogo desconhecido.';
  if (s.fighting || sessionActive(s)) return 'Já existe uma batalha em andamento.';
  if (!s.allies) return 'Coloque suas criaturas no mapa antes.';
  if (s.mode !== 'sandbox') {
    if (cfg.battleReserve > 0 && (s.stamina === null || s.cost === null)) return 'Não consegui ler a stamina para garantir a reserva.';
    if (s.stamina !== null && s.cost !== null && s.stamina - s.cost < cfg.battleReserve) return 'A stamina ficaria abaixo da reserva.';
  }
  if (s.mode === 'autoplay' && window.AutoplayManager?.isControlledByOther?.(OWNER)) return 'Outro mod está controlando o autoplay.';
  if (!findStart()) return 'Botão Start/Iniciar não encontrado ou desativado.';
  return null;
}

function endBattle(text, level, quiet) {
  if (run.control) window.AutoplayManager?.releaseControl?.(OWNER);
  Object.assign(run, { phase: 'idle', mode: null, control: false, until: null });
  log(text, level, quiet);
}

// until: no autoplay, para quando esta função devolver true.
// max: limite só desta ativação, além do geral.
export async function startBattle(until = null, max = Infinity) {
  if (run.phase !== 'idle') return;
  const s = readState();
  const problem = battleBlocker(s);
  if (problem) return log(problem, 'bad');
  if (s.mode === 'autoplay' && window.AutoplayManager?.requestControl) {
    if (!window.AutoplayManager.requestControl(OWNER)) return log('Outro mod está controlando o autoplay.', 'bad');
    run.control = true;
  }
  Object.assign(run, { phase: 'starting', mode: s.mode, fresh: false, last: null, runs: 0 });
  run.until = until;
  run.max = estado.focus ? max : Math.min(cfg.battleMax, max); // o plano tem o limite dele
  findStart().click(); // um clique só; nunca é repetido
  const deadline = Date.now() + WAIT_MS;
  while (Date.now() < deadline) {
    await sleep(100);
    if (run.phase !== 'starting') return;
    const now = readState();
    if (now && (now.fighting || sessionActive(now))) {
      run.phase = 'watching';
      return log(s.mode === 'autoplay' ? 'Autoplay iniciado.' : 'Batalha iniciada (' + s.mode + ').', 'good', !!cfg.skip);
    }
  }
  endBattle('Cliquei em Start, mas o jogo não iniciou. Não vou repetir.', 'bad');
}

export async function stopBattle(reason) {
  if (run.phase === 'stopping') return;
  run.phase = 'stopping';
  const begin = Date.now();
  let clicked = false;
  while (Date.now() - begin < WAIT_MS) {
    const s = readState();
    if (s && s.mode !== 'autoplay') return endBattle(reason + (s.fighting ? ' A batalha atual termina sozinha.' : ''), 'warn');
    if (s) countRuns(s);
    // A espera cobre o PARAR apertado logo após o clique em Start.
    if (s && !sessionActive(s) && (clicked || Date.now() - begin > 1500)) return endBattle(reason, 'warn');
    if (s && sessionActive(s) && !clicked) {
      const pause = findPause();
      if (pause) { pause.click(); clicked = true; } // uma vez só: outro clique poderia retomar
    }
    await sleep(100);
    if (run.phase !== 'stopping') return;
  }
  endBattle('NÃO CONSEGUI PAUSAR o autoplay. Pause pelo botão do próprio jogo.', 'bad');
}

function countRuns(s) {
  if (s.mode === 'autoplay' && s.runs > run.runs) { estado.battles += s.runs - run.runs; run.runs = s.runs; }
}

// Quantas batalhas saíram desde before (cópia de tally). Depois do pedido de pausa ainda termina uma, que o contador da rodada não vê.
export function foughtSince(before) {
  const s = readState();
  return Math.max(tally.fights - before.fights, run.runs, run.mode !== 'manual' && s?.mode === 'autoplay' ? s.runs || 0 : 0);
}

export function watchBattle(s) {
  if (run.phase !== 'watching') return;
  if (!s) return stopBattle('Estado do jogo sumiu.');
  countRuns(s);
  if (s.mode !== run.mode) return endBattle('Você trocou o modo de jogo. Parei de acompanhar.', 'warn');
  if (s.mode !== 'autoplay') {
    if (s.result === 'initial') run.fresh = true; // o resultado da batalha anterior já saiu da tela
    if (!s.fighting || s.rewards || (run.fresh && s.result !== 'initial')) {
      run.last = s.result;
      estado.battles++;
      endBattle('Batalha encerrada: ' + ({ victory: 'vitória', defeat: 'derrota' }[s.result] || 'sem resultado') + '.', 'good', !!cfg.skip);
    }
    return;
  }
  if (sessionActive(s) && run.until?.()) return stopBattle('Meta atingida.');
  if (!sessionActive(s)) return endBattle('Autoplay encerrado pelo jogo após ' + s.runs + ' batalha(s).', 'warn');
  // Pausar deixa a batalha atual terminar. A pausa sai com a última já em curso:
  // no intervalo entre duas batalhas, ela impediria a última de começar.
  if (s.runs >= run.max || (s.runs === run.max - 1 && s.fighting && s.result === 'initial' && s.tick >= 16)) return stopBattle('Limite de ' + run.max + ' batalha(s).');
  if (cfg.battleReserve > 0 && (s.stamina === null || s.cost === null)) return stopBattle('Leitura de stamina perdida.');
  // Com a poção automática ligada, ela repõe a stamina; a reserva continua valendo.
  if (s.stamina !== null && s.cost !== null && cfg.battleReserve > 0 && s.stamina - s.cost < cfg.battleReserve) return stopBattle('Reserva de stamina.');
}
