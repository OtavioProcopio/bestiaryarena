// BestiaryBot NG - mod para o Bestiary Arena, com visual inspirado no antigo TibiaBot NG.
// Aqui o bot liga, bate o relógio de 1 segundo e desliga. O resto está nas pastas; veja docs/arquitetura.md.
import './nucleo/instancia-anterior.js'; // tem de vir primeiro
import { runAutos, runCare, setAuto, stopAll } from './automaticos.js';
import { watchBattle } from './batalha/autoplay.js';
import { recordBattle } from './historico/batalhas.js';
import { closeMenu, closeWindow, host, place, windows } from './janelas/base.js';
import { startHunt } from './batalha/cacada.js';
import { stopOptimizer } from './janelas/melhor-time.js';
import { applySize } from './janelas/tamanho.js';
import { buildMain, drawCalc, refresh } from './janelas/principal.js';
import { wearGame } from './janelas/pele.js';
import { clearLevels, drawLevels } from './janelas/nivel-no-slot.js';
import { drawLog, makeRoom } from './janelas/registro.js';
import { listen } from './nucleo/avisos.js';
import { OWNER, TICK_MS, VERSION } from './nucleo/constantes.js';
import { auto, estado, run, testResults } from './nucleo/estado.js';
import { findPause, humanCheckVisible, readState, sessionActive } from './nucleo/jogo.js';
import { log, logLines } from './nucleo/registro.js';
import { plan, protect } from './plano/plano.js';
import { startPlan } from './plano/rodar.js';

const onOutside = (e) => { if (estado.openMenu && !e.composedPath().some((n) => n.classList?.contains('drop') || n.classList?.contains('dots'))) closeMenu(); };
// Se a janela do navegador encolher, nenhuma janela do bot pode ficar fora da tela.
const onResize = () => { applySize(); makeRoom(); for (const win of Object.values(windows)) place(win, win.offsetLeft, win.offsetTop); };
let timer = null;
// Rolou a lista ou abriu uma tela do jogo: os slots novos não esperam o próximo segundo.
let soon = null;
const redraw = () => { soon ??= setTimeout(() => { soon = null; drawLevels(); }, 120); };

function tick() {
  if ((Object.values(auto).some(Boolean) || estado.busy || run.phase === 'watching') && humanCheckVisible()) stopAll('Verificação humana na tela. Tudo desligado; resolva você mesmo.');
  const s = readState();
  try { recordBattle(); } catch (error) { estado.pending = null; console.error('[BestiaryBot NG]', error); }
  watchBattle(s);
  if (plan.steps.length) protect();
  runCare();
  runAutos(s);
  refresh();
  makeRoom();
  drawLevels();
}

function cleanup() {
  clearInterval(timer);
  stopOptimizer();
  estado.epoch++;
  for (const key of Object.keys(auto)) auto[key] = false;
  // Sair não pode deixar rodando um autoplay que o bot começou.
  const s = readState();
  if (['starting', 'watching'].includes(run.phase) && run.mode === 'autoplay' && s && sessionActive(s)) findPause()?.click();
  if (run.control) window.AutoplayManager?.releaseControl?.(OWNER);
  Object.assign(run, { phase: 'idle', control: false });
  document.removeEventListener('pointerdown', onOutside, true);
  removeEventListener('resize', onResize);
  for (const type of ['scroll', 'pointerup']) document.removeEventListener(type, redraw, true);
  clearTimeout(soon);
  clearLevels();
  document.body.style.paddingTop = '';
  host.remove();
  if (window.__bestiaryBotNG === handle) delete window.__bestiaryBotNG;
}

listen('log', drawLog);
listen('conta', drawCalc);
listen('mudou', refresh);
listen('plano', refresh);
listen('sair', cleanup);
listen('batalha', () => windows.data?.redraw?.());
listen('parou', () => { stopOptimizer(); closeWindow('confirm'); });

// Para trocar de versão sem perder o que estava rodando: a nova recebe o que a antiga devolveu em atual().
const now = () => { const goal = estado.busy ? estado.task?.goal ?? null : null; return { goal, autos: estado.busy && estado.task?.goal ? estado.task.keep : Object.keys(auto).filter((key) => auto[key]) }; };
const resume = ({ goal, autos }) => { for (const key of autos) setAuto(key, true); if (goal?.hunt) startHunt(goal.hunt); else if (goal) startPlan(); };
const handle = { cleanup, registro: logLines, testes: testResults, atual: now, retomar: resume };
window.__bestiaryBotNG = handle;
document.body.append(host);
document.addEventListener('pointerdown', onOutside, true);
addEventListener('resize', onResize);
for (const type of ['scroll', 'pointerup']) document.addEventListener(type, redraw, true);
wearGame();
buildMain();
log('BestiaryBot NG ' + VERSION + ' pronto. Tudo começa desligado.');
timer = setInterval(tick, TICK_MS);
refresh();
drawLevels();
// O mod loader chama cleanup() ao desativar; colado no console, "context" não existe.
/* global context */
if (typeof context !== 'undefined' && context) context.exports = { cleanup };
