// Só entram aqui fórmulas publicadas na wiki. Suposições ficam em simulador.js, com o código S#.
export const TICKS_POR_SEGUNDO = 16; // wiki: Ticks

// wiki: Creature Value (scaleStat). Confere com os 448 pares de atributos do Module:CreatureData/Data.
export function escalarAtributo(base, nivel, gene) {
  const elastico = base * 0.8;
  const fator = (nivel / 50 + gene / 20) / 2;
  // o toFixed evita que erro de ponto flutuante empurre um inteiro exato para cima
  return Math.ceil(Number((base - elastico + elastico * fator).toFixed(9)));
}

// wiki: Armor e Magic Resist (sempre arredonda para baixo)
export const danoRecebido = (dano, defesa) => Math.floor((dano * 100) / (100 + defesa));

// wiki: Rank points. Derrota vale 0.
export const pontosDeRank = (maxTime, jogados, vivos) =>
  vivos > 0 ? 2 * maxTime - (jogados - vivos) - jogados : 0;

// wiki: Experience Formula, valor médio, sem o sorteio de cerca de ±10%
export const xpMedio = (inimigos) => inimigos.reduce((s, i) => s + i.nivel, 0) * 562.5;

// wiki: Module:EquipmentData/data (_Tiers)
export const BONUS_TIER = {
  1: { hp: 20, ad: 1, ap: 2 }, 2: { hp: 40, ad: 2, ap: 5 }, 3: { hp: 60, ad: 4, ap: 10 },
  4: { hp: 90, ad: 6, ap: 15 }, 5: { hp: 120, ad: 8, ap: 20 },
};

// wiki: Experience Formula (expAtLevel). Confere com a tabela da página Experience.
export function expNoNivel(nivel) {
  const inclinacao = nivel * (nivel > 50 ? 8 + (nivel - 50) : 0.00970941 * Math.pow(1.14111, nivel) + 1);
  const r = Math.round(inclinacao * (nivel - 1) * 562.5);
  return r - (r % 250);
}
export function nivelPorExp(exp) {
  let n = 1;
  while (n < 100 && expNoNivel(n + 1) <= exp) n++;
  return n;
}
