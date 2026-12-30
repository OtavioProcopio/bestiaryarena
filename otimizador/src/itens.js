// Efeitos de item que a wiki descreve com números e que agem no ataque comum ou na vida.
// Os demais itens só dão o bônus de atributo e aparecem como "efeito ignorado". Ver S12.
const porTier = (v) => (tier) => v[tier - 1];
export const EFEITOS = {
  'Fire Axe': () => ({ danoVerdadeiro: 5 }),
  'Ice Rapier': () => ({ primeiroGolpe: 20 }),
  'Giant Sword': () => ({ multAD: 1.16, intervaloMin: 80 }), // teto de 0,2 ataque por segundo
  Ratana: () => ({ adPorGolpe: 1, danoProprio: 1 }),
  'Amulet of Loss': () => ({ imortalTicks: 80 }),
  'White Skull': () => ({ fragsIniciais: 1, fragsAlvo: 3, multVelocidade: 1.35 }),
  'Twin Axe': (tier) => ({ duploAbaixoDe: porTier([0.06, 0.08, 0.1, 0.12, 0.15])(tier), soCorpoACorpo: true }),
  'Amazon Helmet': (tier) => ({ reducao: porTier([5, 6, 7, 8, 10])(tier) }),
  'Glass of Goo': () => ({ dobraBonusSeVenenosa: true }),
};
export function efeitoDe(equipamento, criatura) {
  const e = EFEITOS[equipamento?.nome]?.(equipamento.tier) ?? null;
  return e?.soCorpoACorpo && criatura.distancia ? null : e;
}
