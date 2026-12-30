// Evolução automática.
import { bestRoll, copyTiers, rarityTop, rollCopies, rollable } from './dados-stats.js';
import { cfg } from '../nucleo/config.js';
import { RARITY_FROM } from '../nucleo/constantes.js';
import { autoStart, count } from '../nucleo/estado.js';
import { checkEpoch } from '../nucleo/tarefas.js';
import { masteryList, planOf, upgradeTier } from '../treino/maestria.js';

export const evolveWait = new Map(); // criatura -> quando tentar de novo, se os dados não resolveram
const diceLeftAuto = () => cfg.diceMax - (count.dice - autoStart.dice);

// Só vale rolar se as repetidas bastam para fechar o tier e a conta média de dados cabe no que resta do limite.
function diceWorth(plan) {
  const spare = rollable(plan);
  if (spare.length < plan.missing) return false;
  const roll = bestRoll(spare[0], RARITY_FROM[plan.rarity], rarityTop(plan.rarity), copyTiers());
  return !!roll && plan.missing / roll.chance <= Math.min(diceLeftAuto(), roll.have);
}

export function evolveNext() {
  const plans = masteryList().filter((x) => x.tier < 4 && !x.expLeft);
  return plans.find((x) => x.ready) ||
    plans.find((x) => copyTiers().length && diceWorth(x) && !(Date.now() < evolveWait.get(x.m.id))) || null;
}

export async function evolveOne({ m }, mine) {
  if (planOf(m.id)?.missing) await rollCopies(m.id, diceLeftAuto(), mine);
  checkEpoch(mine);
  const plan = planOf(m.id);
  if (plan?.ready) await upgradeTier(m.id, plan.copies.map((x) => x.id), mine);
  else evolveWait.set(m.id, Date.now() + 600000);
}
