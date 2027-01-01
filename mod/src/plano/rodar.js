// Roda o plano: sempre o primeiro passo que dá para fazer agora. Mudou a lista no meio, ele se ajusta depois da batalha.
import { ahead, joined } from '../batalha/adiantar.js';
import { growthWatch, tooHard } from '../batalha/fases.js';
import { cfg } from '../nucleo/config.js';
import { Halt } from '../nucleo/erros.js';
import { estado } from '../nucleo/estado.js';
import { log } from '../nucleo/registro.js';
import { checkEpoch, sleep } from '../nucleo/tarefas.js';
import { launch } from '../objetivos/objetivos.js';
import { planOf } from '../treino/maestria.js';
import { claimAll, readyRewards } from '../roteiro/recompensas.js';
import { combine, forgetBanned, freeForMain, runCombined } from './combinar.js';
import { dropStep, findStep, kindKey, plan, signOf } from './plano.js';
import { refill } from './sugerir.js';
import { TYPES, viewOf } from './tipos.js';

const RETRY = 30; // batalhas até tentar de novo um passo que não deu
const TURN = 40; // batalhas seguidas atrás de cópia rara, numa sugestão do bot, antes de adiantar outro passo
const PAUSE = 1000; // o bot pergunta a toda hora se deve parar: uma conta por segundo basta

// Passo que não deu: { sign, why, at }. Mudou o passo, a conta cresceu ou passaram algumas batalhas: vale tentar de novo.
const stuck = new Map();
export function stuckWhy(step) {
  const x = stuck.get(step.id);
  if (x && (x.sign !== signOf(step) || estado.battles - x.at >= RETRY)) stuck.delete(step.id);
  return stuck.get(step.id)?.why ?? '';
}
// Em que pé está, para saber se a rodada serviu de algo.
const mark = (s) => { const v = viewOf(s); return v.text + '/' + v.part; };
const dot = (text) => (/[.!?]$/.test(text) ? text : text + '.');
const runnable = (s) => { if (stuckWhy(s)) return false; const v = viewOf(s); return !v.wait && !v.done; };
// Quem já pode subir de tier passa na frente: leva um segundo, abre vagas e volta a ganhar XP.
const nextStep = () => plan.steps.find((s) => s.do === 'masterizar' && planOf(s.who[0])?.ready && runnable(s)) ?? plan.steps.find(runnable);
// Cópia rara pode levar centenas de batalhas. Passo que você criou ou mudou fica até o fim; numa sugestão, os outros andam no meio.
const longHunt = (step, start) => !step.mine && estado.battles - start >= TURN && (step.do === 'selada' || !!viewOf(step).cycle?.some((c) => c.key === 'copias' && c.now)) && plan.steps.some((s) => s !== step && runnable(s));

// Tira da lista o que terminou.
function clean() {
  for (const s of plan.steps.filter((x) => viewOf(x).done)) { log('Passo pronto: ' + TYPES[s.do].title(s) + '.', 'good'); dropStep(s.id); }
}

// Tenta a caçada que serve também aos outros passos. false = não há uma boa agora, e o passo roda sozinho.
async function together(step, status, mine, enough) {
  if (planOf(step.who[0])?.ready && step.do === 'masterizar') return false;
  const others = plan.steps.filter((s) => s !== step && runnable(s));
  if (!others.length) return false;
  await joined('passo:' + step.id);
  await freeForMain(step, mine);
  const hunt = await combine(step, others, status, mine);
  if (!hunt || enough()) return !!hunt;
  const from = estado.battles;
  try { await runCombined(hunt, status, mine, enough); } catch (error) {
    checkEpoch(mine);
    if (!(error instanceof Halt)) throw error;
    log('A caçada combinada parou: ' + dot(error.message) + ' Faço os passos de outro jeito.', 'warn');
    return estado.battles > from;
  }
  return true;
}

async function walk(status, mine) {
  const from = estado.battles;
  const over = () => estado.battles - from >= cfg.accountBattles;
  const grew = growthWatch();
  let claim = true;
  const failed = new Set(); // sugestões que não deram nesta rodada: não voltam
  stuck.clear();
  forgetBanned();
  if (!plan.steps.length && !cfg.queueRefill) throw new Halt('A fila está vazia. Ponha um passo, ou use a aba Caçar.');
  while (!over()) {
    checkEpoch(mine);
    if (claim && readyRewards().length) try { await claimAll(mine); } catch (error) { checkEpoch(mine); if (!(error instanceof Halt)) throw error; claim = false; log('Recompensas: ' + error.message, 'warn'); }
    if (grew()) { stuck.clear(); tooHard.clear(); forgetBanned(); }
    clean();
    estado.focus = new Set(plan.steps.flatMap((s) => s.who));
    const step = nextStep();
    if (!step) {
      if (cfg.queueRefill && refill((s) => failed.has(kindKey(s)))) { log('Terminei a fila. Coloquei no fim o que mais rende agora, como você pediu nas Configurações.', 'good'); continue; }
      break;
    }
    const type = TYPES[step.do];
    const sign = signOf(step);
    const start = estado.battles;
    const before = mark(step);
    estado.step = step.id;
    log('Fila: ' + type.title(step) + '.', 'good');
    status(type.title(step));
    let asked = 0;
    let stop = false;
    let later = false;
    const enough = () => {
      if (stop || Date.now() - asked < PAUSE) return stop;
      asked = Date.now();
      later = longHunt(step, start);
      return (stop = later || over() || (claim && readyRewards().length > 0) || findStep(step.id) !== step || signOf(step) !== sign || nextStep()?.id !== step.id);
    };
    let why = '';
    // Enquanto este roda, já faz a conta do próximo da fila. Com uma porcentagem fixa, ele não combina com os outros.
    const next = plan.steps.find((s) => s !== step && !(s.at >= 0) && runnable(s));
    if (next) ahead('passo:' + next.id, async () => { await combine(next, plan.steps.filter((s) => s !== next && runnable(s)), () => {}, mine); }, mine);
    try {
      estado.floorPick = step.at >= 0 ? step.at : null;
      if (step.at >= 0 || !(await together(step, status, mine, enough))) await type.run(step, { status, mine, enough });
    } catch (error) {
      checkEpoch(mine);
      if (!(error instanceof Halt)) throw error;
      why = error.message;
    } finally { estado.step = null; estado.floorPick = null; }
    // Não lutou nem mudou nada: não insiste.
    if (!why && !stop && estado.battles === start && mark(step) === before) why = 'não havia o que fazer agora';
    const slow = step.do === 'selada' ? 'a selada demora' : 'as cópias demoram';
    if (later && !why && findStep(step.id) === step) {
      stuck.set(step.id, { sign, why: 'Volto já: ' + slow + ' a cair, então adianto os outros.', at: estado.battles });
      log(type.title(step) + ': ' + slow + ' a cair. Adianto os outros passos e volto.');
    } else if (why && findStep(step.id) === step && signOf(step) === sign) {
      stuck.set(step.id, { sign, why, at: estado.battles });
      failed.add(kindKey(step));
      log(type.title(step) + ': ' + dot(why) + ' Passo para o próximo.', 'warn');
    }
    await sleep(50);
  }
  if (over()) return log('Fiz ' + (estado.battles - from) + ' batalhas, o limite de cada vez. A fila continua de onde parou quando você começar de novo.', 'good');
  const left = plan.steps.filter((s) => !viewOf(s).done);
  if (left.length) throw new Halt('Nada da fila dá para fazer agora. ' + left.slice(0, 3).map((s) => TYPES[s.do].title(s) + ': ' + dot(stuckWhy(s) || viewOf(s).wait || 'não consegui')).join(' '));
  log('Fila terminada em ' + (estado.battles - from) + ' batalha(s).', 'good');
}

export const startPlan = () => launch({
  name: 'Fila',
  run: async (status, mine) => { try { await walk(status, mine); } finally { if (estado.task?.epoch === mine || !estado.busy) Object.assign(estado, { focus: null, step: null }); } }
}, { kind: 'plano' });
