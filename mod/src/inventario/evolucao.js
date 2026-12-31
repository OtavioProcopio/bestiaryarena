// Evolução automática.
import { diceCloses, rollCopies } from './dados-stats.js';
import { cfg } from '../nucleo/config.js';
import { autoStart, count, estado } from '../nucleo/estado.js';
import { checkEpoch } from '../nucleo/tarefas.js';
import { masteryList, planOf, upgradeTier } from '../treino/maestria.js';

export const evolveWait = new Map(); // criatura -> quando tentar de novo, se os dados não resolveram
const diceLeftAuto = () => cfg.diceMax - (count.dice - autoStart.dice);

export function evolveNext() {
  const plans = masteryList({ shinies: true }).filter((x) => x.tier < 4 && !x.expLeft);
  return plans.find((x) => x.ready) ||
    // Masterizando uma, os dados são dela: quem cuida deles é o próprio treino.
    (!estado.farming && plans.find((x) => diceCloses(x, diceLeftAuto()) && !(Date.now() < evolveWait.get(x.m.id)))) || null;
}

export async function evolveOne({ m }, mine) {
  if (planOf(m.id)?.missing) await rollCopies(m.id, diceLeftAuto(), mine);
  checkEpoch(mine);
  const plan = planOf(m.id);
  if (plan?.ready) await upgradeTier(m.id, plan.copies.map((x) => x.id), mine);
  else evolveWait.set(m.id, Date.now() + 600000);
}
