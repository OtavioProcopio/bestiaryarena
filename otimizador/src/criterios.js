// Um critério recebe o resumo de um time e devolve uma lista de números.
// Listas são comparadas da esquerda para a direita e o maior vence.
// Todos começam por `vitoria`: taxa de cenários vencidos e, nas derrotas, quanto de vida sobrou aos inimigos.
// Para criar outro critério, acrescente uma entrada aqui: a CLI passa a aceitá-lo sozinha.
const vitoria = (r) => [r.taxaVitoria, -r.vidaInimigaPior];

export const CRITERIOS = {
  rank: {
    descricao: 'Vencer em todos os cenários, depois mais pontos de rank, depois mais folga e menos ticks.',
    pontuar: (r) => [...vitoria(r), r.rankPior, r.folga, -r.ticksPior],
  },
  velocidade: {
    descricao: 'Vencer em todos os cenários, depois menos ticks (speedrun).',
    pontuar: (r) => [...vitoria(r), -r.ticksPior, r.folga],
  },
  seguranca: {
    descricao: 'Vencer com a maior folga de nível do inimigo; o rank só desempata.',
    pontuar: (r) => [...vitoria(r), r.folga, r.vidaPior, r.rankPior],
  },
  xpPorMinuto: {
    descricao: 'Mais XP média por minuto de batalha. O XP depende do mapa, então o time só muda o tempo.',
    pontuar: (r) => [...vitoria(r), r.xpPorMinuto ?? -r.ticksPior, r.folga],
  },
};

export function comparar(a, b) {
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return b[i] - a[i];
  return 0;
}
