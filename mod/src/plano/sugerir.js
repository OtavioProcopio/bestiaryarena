// O plano que o bot monta: o que faz a conta evoluir mais rápido, na ordem.
import { hasFloors } from '../batalha/andares.js';
import { pendingRooms, tooHard } from '../batalha/fases.js';
import { inDaycareNow, speciesName } from '../nucleo/jogo.js';
import { sealedSpots } from '../objetivos/seladas.js';
import { climbable } from '../objetivos/subir.js';
import { taskState } from '../roteiro/caca.js';
import { awakenList, sealedFor } from '../roteiro/despertar.js';
import { invest, masteryList } from '../treino/maestria.js';
import { sequence } from '../treino/ranking.js';
import { addSteps, kindKey, moveStep, plan, savePlan } from './plano.js';
import { viewOf } from './tipos.js';

const MASTER = 4; // quantas masterizar de cada vez: poucas, para as cópias não encherem o bestiário

// Quem vale investir, da que mais rende para a que menos rende. Conta nova, sem nenhuma boa: as primeiras da sequência.
function worthList() {
  const row = sequence().filter((x) => x.plan);
  const at = new Map(row.map((x, i) => [x.plan.m.id, { place: i, rank: x.place, blocked: x.blocked }]));
  const all = masteryList({ shinies: true }).map((x) => ({ x, ...(at.get(x.m.id) ?? { place: 999, rank: 0, blocked: false }) })).sort((a, b) => a.place - b.place);
  const good = all.filter(({ x }) => invest(x.m));
  return good.length ? good : all.slice(0, MASTER);
}

// Depois do tier máximo, o próximo passo é despertar: a selada da mais perto entre as que já estão no tier 4 nível 50.
function nextSealed() {
  const x = awakenList().find((y) => y.tier === 4 && !y.xp && !sealedFor(y.m.gameId).length && sealedSpots(y.m.gameId).length);
  return x ? { do: 'selada', game: x.m.gameId, amount: 1, why: speciesName(x.m) + ' já está no tier 4 nível 50. A selada da mesma espécie é o que falta para despertar e passar do nível 50' + (x.runesNeeded ? ', junto com ' + x.runesNeeded + ' ponto(s) de gene.' : '.') } : null;
}

export function suggest() {
  const steps = [];
  if (taskState()) steps.push({ do: 'task', why: 'Dá poção, XP e marcas de caça. Vem primeiro sempre que há uma.' });
  if (pendingRooms().some((r) => !tooHard.has(r.id))) steps.push({ do: 'zerar', why: 'É barato e abre mapas com mais XP e criaturas novas.' });
  const list = worthList();
  // Quem já pode subir vem na frente: abre as vagas das cópias e volta a ganhar XP.
  const master = [...list.filter((y) => y.x.ready), ...list.filter((y) => !y.x.ready && !y.blocked)].slice(0, Math.max(MASTER, list.filter((y) => y.x.ready).length));
  const sealed = nextSealed();
  const ready = master.filter((y) => y.x.ready).length;
  for (const [i, { x, rank }] of master.entries()) {
    if (sealed && i === ready) steps.push(sealed);
    steps.push({ do: 'masterizar', who: [x.m.id], why: x.ready ? 'Já tem nível e cópias para subir de tier.' : rank ? 'É das que mais rendem para esta conta: nº ' + rank + ' do ranking, contando o que falta.' : 'Vale investir pelos genes.' });
  }
  if (sealed && !steps.includes(sealed)) steps.push(sealed);
  const used = new Set(master.map((y) => y.x.m.id));
  const rest = list.filter((y) => !used.has(y.x.m.id) && y.x.expLeft && !inDaycareNow(y.x.m.id)).slice(0, 8);
  if (rest.length) steps.push({ do: 'upar', who: rest.map((y) => y.x.m.id), why: 'As outras em que vale investir, várias por batalha.' });
  if (hasFloors() && climbable().length) steps.push({ do: 'subir', why: 'Andar mais alto dá mais chance de shiny e, do 11 em diante, seladas.' });
  return steps;
}

// Põe no fim o que ainda não está no plano nem foi tirado por você. Devolve quantos entraram.
export function refill(skip = () => false) {
  const have = new Set([...plan.steps.map(kindKey), ...plan.gone]);
  const list = suggest().filter((s) => { const step = { who: [], ...s }; return !have.has(kindKey(step)) && !viewOf({ room: '', until: 0, got: 0, amount: 0, ...step }).done && !skip(step); });
  if (list.length) addSteps(list);
  return list.length;
}
// Plano já montado também ganha o passo da selada, na frente das outras sugestões e depois do que é seu. Devolve o passo que entrou.
export function addSealed() {
  const sealed = nextSealed();
  const key = sealed && kindKey({ who: [], ...sealed });
  if (!sealed || plan.gone.includes(key) || plan.steps.some((s) => s.do === 'selada')) return null;
  const [step] = addSteps([sealed]);
  moveStep(step.id, plan.steps.findIndex((s) => !s.mine && !['task', 'zerar'].includes(s.do)));
  return step;
}
// Montar de novo: os passos que você criou ou mudou ficam, na frente; os sugeridos são refeitos.
export function rebuild() {
  const before = { steps: [...plan.steps], gone: [...plan.gone] };
  plan.steps = plan.steps.filter((s) => s.mine);
  plan.gone = [];
  plan.made = true;
  if (!refill()) savePlan();
  return () => { Object.assign(plan, before); savePlan(); };
}
