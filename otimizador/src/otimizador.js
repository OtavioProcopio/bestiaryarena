import { criarCombatente, simular, temAutoAtaque, CENARIOS } from './simulador.js';
import { pontosDeRank, xpMedio, TICKS_POR_SEGUNDO } from './formulas.js';
import { CRITERIOS, comparar } from './criterios.js';

const NIVEL_MAX_TESTE = 100;

// Elenco hipotético: toda criatura comum que o modelo sabe avaliar, com o mesmo investimento.
// Com tier, cada criatura entra em duas versões (item de ataque e item de vida) e o time usa só uma delas.
export function elencoPadrao(criaturas, { nivel = 25, genes = 14, tier = 0 } = {}) {
  const itens = tier ? [{ atributo: 'ad', tier }, { atributo: 'hp', tier }] : [undefined];
  return Object.entries(criaturas)
    .filter(([n, c]) => !c.evento && !c.inobtenivel && !/gazer/i.test(n) && temAutoAtaque(c))
    .flatMap(([criatura]) => itens.map((equipamento) => ({ criatura, nivel, genes, equipamento, grupo: criatura })));
}

function* combinacoes(lista, k, inicio = 0, atual = []) {
  if (atual.length === k) { yield atual; return; }
  for (let i = inicio; i < lista.length; i++)
    if (!lista[i].grupo || !atual.some((x) => x.grupo === lista[i].grupo)) yield* combinacoes(lista, k, i + 1, [...atual, lista[i]]);
}
function permutacoes(l) {
  return l.length < 2 ? [l] : l.flatMap((x, i) => permutacoes([...l.slice(0, i), ...l.slice(i + 1)]).map((r) => [x, ...r]));
}

export function criarOtimizador({ criaturas, confrontos }) {
  const cache = new Map();
  const inimigosDe = (mapa, ajuste) => {
    const chave = `${mapa.nome}|${ajuste}`;
    if (!cache.has(chave))
      cache.set(chave, mapa.inimigos.map((e) => criarCombatente(criaturas, { ...e, nivel: e.nivel == null ? ajuste : e.nivel + ajuste })));
    return cache.get(chave);
  };
  const venceTudo = (time, inimigos) => CENARIOS.every((c) => simular(time, inimigos, c).venceu);

  function avaliar(mapa, time) {
    const semNivel = mapa.inimigos.some((e) => e.nivel == null);
    // folga: quantos níveis os inimigos podem subir (ou, sem nível conhecido, até que nível o time vence)
    let lo = semNivel ? 0 : -1, hi = NIVEL_MAX_TESTE;
    while (lo < hi) {
      const m = Math.ceil((lo + hi) / 2);
      if (venceTudo(time, inimigosDe(mapa, m))) lo = m; else hi = m - 1;
    }
    const folga = lo;
    // Sem nível conhecido, os demais números são medidos num nível de referência fixo, igual para todos os times.
    const inimigos = inimigosDe(mapa, semNivel ? mapa.nivelReferencia ?? 10 : 0);
    const rs = CENARIOS.map((c) => simular(time, inimigos, c));
    const ticksPior = Math.max(...rs.map((r) => r.ticks));
    return {
      taxaVitoria: rs.filter((r) => r.venceu).length / rs.length,
      rankPior: Math.min(...rs.map((r) => (r.venceu ? pontosDeRank(mapa.maxTime, time.length, r.vivos) : 0))),
      ticksPior, ticksMelhor: Math.min(...rs.map((r) => r.ticks)),
      vidaInimigaPior: Math.max(...rs.map((r) => r.vidaInimiga)),
      vidaPior: Math.min(...rs.map((r) => r.vidaRestante)), folga, semNivel,
      xpPorMinuto: semNivel ? null : (xpMedio(mapa.inimigos) * TICKS_POR_SEGUNDO * 60) / ticksPior,
    };
  }

  return {
    avaliar,
    sugerir(nomeMapa, { elenco, criterio = 'rank', quantos = 3, filtro = 14 } = {}) {
      const mapa = confrontos[nomeMapa];
      if (!mapa) throw new Error(`Mapa sem confronto cadastrado: ${nomeMapa}`);
      const crit = CRITERIOS[criterio];
      if (!crit) throw new Error(`Critério desconhecido: ${criterio}`);
      const cegos = [...new Set(mapa.inimigos.map((e) => e.criatura).filter((n) => !temAutoAtaque(criaturas[n])))];
      if (cegos.length)
        return { mapa, avaliavel: false, motivo: `${cegos.join(', ')} causa dano só pela habilidade, e a wiki não informa o valor em número. Simular sem isso daria uma vitória falsa.` };

      const ignoradas = [];
      const prontos = elenco.flatMap((e) => {
        if (!criaturas[e.criatura]) throw new Error(`Criatura desconhecida no elenco: ${e.criatura}`);
        if (!temAutoAtaque(criaturas[e.criatura])) { ignoradas.push(e.criatura); return []; }
        return [Object.assign(criarCombatente(criaturas, e), { equipamento: e.equipamento, grupo: e.grupo })];
      });
      const avaliados = [];
      const testar = (time) => { const r = avaliar(mapa, time); avaliados.push({ time, r, nota: crit.pontuar(r) }); };
      prontos.forEach((c) => testar([c]));
      // Corte heurístico (S9): só as melhores sozinhas entram nos times maiores.
      const melhores = [...avaliados].sort((a, b) => comparar(a.nota, b.nota)).slice(0, filtro).map((x) => x.time[0]);
      for (let k = 2; k <= Math.min(mapa.maxTime, 3); k++)
        for (const combo of combinacoes(melhores, k)) for (const ordem of permutacoes(combo)) testar(ordem);
      avaliados.sort((a, b) => comparar(a.nota, b.nota));

      const vistos = new Set(), sugestoes = [];
      for (const a of avaliados) {
        const chave = a.time.map((c) => c.nome).sort().join('+');
        if (vistos.has(chave)) continue;
        vistos.add(chave); sugestoes.push(a);
        if (sugestoes.length === quantos) break;
      }
      return { mapa, avaliavel: true, sugestoes, testados: avaliados.length, ignoradas };
    },
  };
}
