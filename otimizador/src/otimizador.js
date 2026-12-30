import { criarCombatente, simular, temAutoAtaque, CENARIOS } from './simulador.js';
import { pontosDeRank, xpMedio, TICKS_POR_SEGUNDO } from './formulas.js';
import { CRITERIOS, comparar } from './criterios.js';
import { EFEITOS } from './itens.js';
import { posicionar } from './posicoes.js';

const FOLGA_MAX = 100;

// Elenco hipotético: toda criatura comum que o modelo sabe avaliar, com o mesmo investimento.
// Com tier, cada criatura entra em duas versões (item de ataque e item de vida) e o time usa só uma delas.
export function elencoPadrao(criaturas, { nivel = 25, genes = 14, tier = 0 } = {}) {
  const itens = tier ? [{ atributo: 'ad', tier }, { atributo: 'hp', tier }] : [undefined];
  return Object.entries(criaturas)
    .filter(([, c]) => c.obtenivel && temAutoAtaque(c))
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

// Por que o modelo não consegue avaliar um mapa. null = consegue.
export function motivoDeRecusa(mapa, criaturas) {
  if (!mapa.maxTime) return 'a wiki não informa a pontuação máxima, de onde sai o tamanho do time.';
  if (!mapa.inimigos.length) return 'a wiki não lista os inimigos.';
  const nomes = [...new Set(mapa.inimigos.map((e) => e.criatura))];
  const semDados = nomes.filter((n) => !criaturas[n] || Object.values(criaturas[n].base).includes(null));
  if (semDados.length) return `${semDados.join(', ')}: não há atributos por nível na base.`;
  const cegos = nomes.filter((n) => !temAutoAtaque(criaturas[n]));
  if (cegos.length) return `${cegos.join(', ')}: o dano vem só da habilidade, que o modelo não simula. O resultado seria uma vitória falsa.`;
  return null;
}

// O que os inimigos têm e o modelo ignora. Vazio = estimativa mais confiável.
export function pontosCegos(mapa, criaturas) {
  const magia = new Set(), item = new Set();
  for (const e of mapa.inimigos) {
    if (['spell', 'both'].some((x) => criaturas[e.criatura].escalaAP === x || criaturas[e.criatura].escalaAD === x)) magia.add(e.criatura);
    for (const q of e.equipamentos ?? []) item.add(q);
    if (e.equipamento && !EFEITOS[e.equipamento.nome]) item.add(e.equipamento.nome);
  }
  return { habilidades: [...magia], itens: [...item] };
}

export function criarOtimizador({ criaturas, mapas }) {
  const cache = new Map();
  const inimigosDe = (mapa, extra) => {
    const chave = `${mapa.nome}|${extra}`;
    if (!cache.has(chave))
      cache.set(chave, mapa.inimigos.map((e) => criarCombatente(criaturas, { criatura: e.criatura, nivel: e.nivel + extra, genes: e.genes, equipamento: e.equipamento })));
    return cache.get(chave);
  };
  const venceTudo = (time, inimigos) => CENARIOS.every((c) => simular(time, inimigos, c).venceu);

  function avaliar(mapa, time) {
    // folga: quantos níveis os inimigos podem subir e o time ainda vence em todos os cenários (-1 = já não vence)
    let lo = -1, hi = FOLGA_MAX;
    if (!venceTudo(time, inimigosDe(mapa, 0))) hi = -1;
    while (lo < hi) {
      const m = Math.ceil((lo + hi) / 2);
      if (venceTudo(time, inimigosDe(mapa, m))) lo = m; else hi = m - 1;
    }
    const rs = CENARIOS.map((c) => simular(time, inimigosDe(mapa, 0), c));
    const ticksPior = Math.max(...rs.map((r) => r.ticks));
    return {
      taxaVitoria: rs.filter((r) => r.venceu).length / rs.length,
      rankPior: Math.min(...rs.map((r) => (r.venceu ? pontosDeRank(mapa.maxTime, time.length, r.vivos) : 0))),
      ticksPior, ticksMelhor: Math.min(...rs.map((r) => r.ticks)),
      vidaInimigaPior: Math.max(...rs.map((r) => r.vidaInimiga)),
      vidaPior: Math.min(...rs.map((r) => r.vidaRestante)), folga: lo,
      xpPorMinuto: (xpMedio(mapa.inimigos) * TICKS_POR_SEGUNDO * 60) / ticksPior,
    };
  }

  return {
    avaliar,
    sugerir(nomeMapa, { elenco, inventario = [], criterio = 'rank', quantos = 3, filtro = 12, feixe = 8 } = {}) {
      const mapa = mapas[nomeMapa];
      if (!mapa) throw new Error(`Mapa desconhecido: ${nomeMapa}`);
      const crit = CRITERIOS[criterio];
      if (!crit) throw new Error(`Critério desconhecido: ${criterio}`);
      const motivo = motivoDeRecusa(mapa, criaturas);
      if (motivo) return { mapa, avaliavel: false, motivo };

      const ignoradas = [];
      const prontos = elenco.flatMap((e) => {
        if (!criaturas[e.criatura]) throw new Error(`Criatura desconhecida no elenco: ${e.criatura}`);
        if (!temAutoAtaque(criaturas[e.criatura])) { ignoradas.push(e.criatura); return []; }
        return [Object.assign(criarCombatente(criaturas, e), { equipamento: e.equipamento, grupo: e.grupo, origem: e })];
      });
      const ordenar = (l) => l.sort((a, b) => comparar(a.nota, b.nota));
      const testar = (time) => { const r = avaliar(mapa, time); return { time, r, nota: crit.pontuar(r) }; };

      // S9: até 3 criaturas, testa todas as ordens entre as melhores sozinhas.
      // De 4 em diante, só amplia os melhores times do tamanho anterior, pondo a nova criatura em cada posição.
      let camada = ordenar(prontos.map((c) => testar([c])));
      const avaliados = [...camada];
      const melhores = camada.slice(0, filtro).map((x) => x.time[0]);
      for (let k = 2; k <= mapa.maxTime; k++) {
        const times = [];
        if (k <= 3) for (const combo of combinacoes(melhores, k)) times.push(...permutacoes(combo));
        else for (const { time } of camada.slice(0, feixe)) for (const c of melhores) {
          if (time.includes(c) || (c.grupo && time.some((x) => x.grupo === c.grupo))) continue;
          for (let i = 0; i <= time.length; i++) times.push([...time.slice(0, i), c, ...time.slice(i)]);
        }
        camada = ordenar(times.map(testar));
        avaliados.push(...camada);
      }
      ordenar(avaliados);

      // Itens do jogador: parte dos melhores times e troca um item por vez enquanto a nota melhorar.
      // Cada item físico é usado uma vez só.
      if (inventario.length) {
        const equipar = (c, item) => Object.assign(criarCombatente(criaturas, { ...c.origem, equipamento: item }), { equipamento: item, grupo: c.grupo, origem: c.origem });
        const base = [], jaVisto = new Set();
        for (const a of avaliados) {
          const chave = a.time.map((c) => c.origem.id ?? c.nome).sort().join('+');
          if (jaVisto.has(chave)) continue;
          jaVisto.add(chave); base.push(a);
          if (base.length === Math.max(feixe, quantos * 2)) break;
        }
        for (let atual of base) {
          for (let melhorou = true; melhorou;) {
            melhorou = false;
            const usados = new Set(atual.time.map((c) => c.equipamento));
            const tentativas = [];
            atual.time.forEach((c, i) => {
              const tipos = new Set();
              for (const item of inventario) {
                const tipo = `${item.nome}|${item.tier}|${item.atributo}`; // itens idênticos dão o mesmo resultado
                if (usados.has(item) || tipos.has(tipo)) continue;
                tipos.add(tipo);
                tentativas.push(testar(atual.time.map((x, j) => (j === i ? equipar(c, item) : x))));
              }
            });
            avaliados.push(...tentativas);
            const melhor = ordenar(tentativas)[0];
            if (melhor && comparar(melhor.nota, atual.nota) < 0) { atual = melhor; melhorou = true; }
          }
        }
        ordenar(avaliados);
      }

      const vistos = new Set(), sugestoes = [];
      for (const a of avaliados) {
        const chave = a.time.map((c) => c.nome).sort().join('+');
        if (vistos.has(chave)) continue;
        vistos.add(chave); sugestoes.push({ ...a, posicao: posicionar(mapa, a.time) });
        if (sugestoes.length === quantos) break;
      }
      return { mapa, avaliavel: true, sugestoes, testados: avaliados.length, ignoradas, cegos: pontosCegos(mapa, criaturas) };
    },
  };
}
