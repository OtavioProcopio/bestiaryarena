// O plano que o bot monta: o que faz a conta evoluir mais rápido, na ordem.
import { hasFloors } from '../batalha/andares.js';
import { pendingRooms, tooHard } from '../batalha/fases.js';
import { inDaycareNow } from '../nucleo/jogo.js';
import { climbable } from '../objetivos/subir.js';
import { taskState } from '../roteiro/caca.js';
import { invest, masteryList } from '../treino/maestria.js';
import { sequence } from '../treino/ranking.js';
import { addSteps, kindKey, plan, savePlan } from './plano.js';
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

export function suggest() {
  const steps = [];
  if (taskState()) steps.push({ do: 'task', why: 'Dá poção, XP e marcas de caça. Vem primeiro sempre que há uma.' });
  if (pendingRooms().some((r) => !tooHard.has(r.id))) steps.push({ do: 'zerar', why: 'É barato e abre mapas com mais XP e criaturas novas.' });
  const list = worthList();
  // Quem já pode subir vem na frente: abre as vagas das cópias e volta a ganhar XP.
  const master = [...list.filter((y) => y.x.ready), ...list.filter((y) => !y.x.ready && !y.blocked)].slice(0, Math.max(MASTER, list.filter((y) => y.x.ready).length));
  for (const { x, rank } of master) steps.push({ do: 'masterizar', who: [x.m.id], why: x.ready ? 'Já tem nível e cópias para subir de tier.' : rank ? 'É das que mais rendem para esta conta: nº ' + rank + ' do ranking, contando o que falta.' : 'Vale investir pelos genes.' });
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
// Montar de novo: os passos que você criou ou mudou ficam, na frente; os sugeridos são refeitos.
export function rebuild() {
  const before = { steps: [...plan.steps], gone: [...plan.gone] };
  plan.steps = plan.steps.filter((s) => s.mine);
  plan.gone = [];
  plan.made = true;
  if (!refill()) savePlan();
  return () => { Object.assign(plan, before); savePlan(); };
}
