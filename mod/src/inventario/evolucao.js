// Evolução automática: sobe o tier de quem já está no nível máximo e com as cópias na mão. Nunca usa dados.
import { can } from '../nucleo/regras.js';
import { betterOf, masteryList, planOf, upgradeTier } from '../treino/maestria.js';

// A que tem genes bem melhores que a principal não é gasta sozinha: primeiro você diz qual das duas é a principal, em Criaturas.
export const evolveNext = () => (can('evolve') ? masteryList({ shinies: true }).find((x) => x.ready && !x.copies.some((c) => betterOf(x.m)?.id === c.id)) ?? null : null);

export async function evolveOne({ m }, mine) {
  const plan = planOf(m.id);
  if (plan?.ready) await upgradeTier(m.id, plan.copies.map((x) => x.id), mine);
}
