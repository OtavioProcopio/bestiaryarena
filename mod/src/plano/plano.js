// O seu plano: a lista de passos, na ordem que você quer. Fica guardada no navegador.
// Um passo: { id, do, who: [criaturas], game: espécie ou item, room, until, amount, dice, got, why, mine }.
import { notify } from '../nucleo/avisos.js';
import { estado } from '../nucleo/estado.js';
import { player } from '../nucleo/jogo.js';

const KEY = 'bestiarybot-ng-plano';
const DEFAULTS = { who: [], game: 0, room: '', until: 0, at: -1, team: 'xp', amount: 0, dice: 0, got: 0, why: '', mine: 0 };

// gone: sugestões que você tirou, para não voltarem sozinhas.
export const plan = (() => {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY)) || {};
    // Até a 0.31 o bot enchia a lista com sugestões. Agora ela é só sua: ficam os passos que você criou ou mudou.
    if (Array.isArray(saved.steps)) return { own: 1, steps: saved.steps.filter((s) => saved.own || s?.mine).filter((s) => s?.id && s.do && Array.isArray(s.who)).map((s) => ({ ...DEFAULTS, ...s })), gone: Array.isArray(saved.gone) ? saved.gone : [], made: !!saved.made };
  } catch (_) { /* plano ilegível: começa outro */ }
  return { own: 1, steps: [], gone: [], made: true };
})();

// As cópias das espécies que o plano vai masterizar não podem ser vendidas, mesmo com ele parado.
export function protect() {
  const all = player()?.monsters ?? [];
  const species = (list) => new Set(list.filter((s) => s.do === 'masterizar').flatMap((s) => s.who).map((id) => all.find((m) => m.id === id)?.gameId).filter(Boolean));
  estado.species = species(plan.steps);
  estado.withDice = species(plan.steps.filter((s) => s.dice));
}
export function savePlan() {
  try { localStorage.setItem(KEY, JSON.stringify(plan)); } catch (_) { /* sem espaço */ }
  protect();
  // Tirou os dados do passo que está rodando (ou o passo todo): nenhum dado a mais sai.
  if (estado.dice && !findStep(estado.step)?.dice) estado.dice = false;
  notify('plano');
}

let last = Date.now();
export const newStep = (step) => ({ ...DEFAULTS, ...step, id: 'p' + (++last).toString(36) });
// O que faz um passo ser o mesmo que outro, para não repetir nem voltar a sugerir o que você tirou.
export const kindKey = (s) => s.do + ':' + (['masterizar', 'cacar', 'selada', 'item'].includes(s.do) ? s.who.join('+') || s.game : s.do === 'mapa' ? s.room : '');
// Se isto mudar no meio da luta, o passo recomeça com o ajuste novo.
export const signOf = (s) => JSON.stringify([s.do, s.who, s.game, s.room, s.until, s.at, s.team, s.amount, s.dice]);

export const findStep = (id) => plan.steps.find((s) => s.id === id);
export function addSteps(list, { top = false } = {}) {
  const steps = list.map(newStep);
  if (top) plan.steps.unshift(...steps); else plan.steps.push(...steps);
  plan.made = true;
  savePlan();
  return steps;
}
export function dropStep(id, { forget = false } = {}) {
  const at = plan.steps.findIndex((s) => s.id === id);
  if (at < 0) return null;
  const [step] = plan.steps.splice(at, 1);
  const key = kindKey(step);
  if (forget && !plan.gone.includes(key)) plan.gone.push(key);
  savePlan();
  return { step, at, key };
}
// Desfaz o tirar.
export function putBack({ step, at, key }) {
  plan.steps.splice(Math.min(at, plan.steps.length), 0, step);
  plan.gone = plan.gone.filter((k) => k !== key);
  savePlan();
}
export function moveStep(id, to) {
  const at = plan.steps.findIndex((s) => s.id === id);
  if (at < 0 || to < 0 || to >= plan.steps.length || at === to) return;
  plan.steps.splice(to, 0, ...plan.steps.splice(at, 1));
  savePlan();
}
export function editStep(id, change) {
  const step = findStep(id);
  if (!step) return;
  Object.assign(step, change, { mine: 1 });
  savePlan();
}
