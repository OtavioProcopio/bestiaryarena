// Evolução automática: sobe o tier de quem já está no nível máximo e com as cópias na mão. Nunca usa dados.
import { can } from '../nucleo/regras.js';
import { masteryList, planOf, upgradeTier } from '../treino/maestria.js';

export const evolveNext = () => (can('evolve') ? masteryList({ shinies: true }).find((x) => x.ready) ?? null : null);

export async function evolveOne({ m }, mine) {
  const plan = planOf(m.id);
  if (plan?.ready) await upgradeTier(m.id, plan.copies.map((x) => x.id), mine);
}
