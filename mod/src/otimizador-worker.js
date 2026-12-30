// Roda num Web Worker, para não travar o jogo. Só calcula: não acessa a página nem a rede.
import BASE from '../../otimizador/dados/base.json';
import { aplicarMapas, lerDeck } from '../../otimizador/src/deck.js';
import { criarOtimizador } from '../../otimizador/src/otimizador.js';

for (const [nome, m] of Object.entries(BASE.mapas)) m.nome = nome;

onmessage = ({ data: { deck, mapa, criterio } }) => {
  try {
    const { elenco, inventario, avisos } = lerDeck(deck, BASE.criaturas);
    if (!elenco.length) throw new Error('nenhuma criatura do seu deck está na base.');
    const { base } = aplicarMapas(BASE, deck);
    const otimizador = criarOtimizador(base);
    const nomes = mapa ? [mapa] : Object.keys(base.mapas);
    nomes.forEach((nome, i) => {
      let resultado;
      try {
        const s = otimizador.sugerir(nome, { elenco, inventario, criterio, quantos: mapa ? 3 : 1 });
        resultado = !s.avaliavel ? { motivo: s.motivo } : {
          maxRank: s.mapa.maxRank,
          soPrimeiroAndar: s.mapa.formacoes > 1,
          ignorados: s.cegos.habilidades.length + s.cegos.itens.length,
          foraDoCalculo: [...new Set(s.ignoradas)],
          times: s.sugestoes.map(({ time, r, posicao }) => ({
            vitoria: r.taxaVitoria, rank: r.rankPior,
            casas: posicao?.casas ?? null, presas: posicao?.presas ?? 0,
            criaturas: time.map((c) => ({
              id: c.origem.id, nome: c.nome, nivel: c.nivel,
              genes: Object.values(c.origem.genes).reduce((a, b) => a + b, 0),
              item: c.equipamento ? { id: c.equipamento.id, nome: c.equipamento.nome, tier: c.equipamento.tier, atributo: c.equipamento.atributo } : null
            }))
          }))
        };
      } catch (erro) { resultado = { motivo: erro.message }; }
      postMessage({ nome, feito: i + 1, total: nomes.length, ...resultado });
    });
    postMessage({ fim: true, avisos });
  } catch (erro) { postMessage({ fim: true, erro: erro.message }); }
};
