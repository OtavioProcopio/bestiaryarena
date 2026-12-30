// Propõe uma casa (tileIndex) para cada criatura. É uma heurística (S14): a simulação não usa posições.
export const LARGURA = 15, CASAS = 165; // linha a linha, da esquerda para a direita

export function vizinhas(casa) {
  const l = Math.floor(casa / LARGURA), c = casa % LARGURA, r = [];
  for (let dl = -1; dl <= 1; dl++) for (let dc = -1; dc <= 1; dc++) {
    const nl = l + dl, nc = c + dc;
    if ((dl || dc) && nl >= 0 && nl < CASAS / LARGURA && nc >= 0 && nc < LARGURA) r.push(nl * LARGURA + nc);
  }
  return r;
}
const distancia = (a, b) =>
  Math.max(Math.abs(Math.floor(a / LARGURA) - Math.floor(b / LARGURA)), Math.abs((a % LARGURA) - (b % LARGURA)));

// Passos andando, desviando de casas bloqueadas.
function passosAte(origem, livre) {
  const d = new Map([[origem, 0]]);
  for (const x of d.keys()) for (const v of vizinhas(x)) if (livre(v) && !d.has(v)) d.set(v, d.get(x) + 1);
  return d;
}

// Devolve { casas, alvo, contato, presas } ou null se faltar dado ou espaço.
// casas: um tileIndex por criatura, na ordem do time. contato: casas livres encostadas no alvo.
// presas: criaturas corpo a corpo que não cabem encostadas no alvo (corredor). A simulação supõe
// que todas batem juntas, então presas > 0 quer dizer resultado otimista.
export function posicionar(mapa, time) {
  const h = mapa.hitboxes, casasInimigas = mapa.inimigos.map((i) => i.casa);
  if (h?.length !== CASAS || casasInimigas.some((x) => !Number.isInteger(x))) return null;
  const livre = (x) => !h[x];
  // bloqueadas: dá para andar, mas não aceitam aliados fora do sandbox. Aceita índices ou um booleano por casa.
  const b = mapa.bloqueadas ?? [];
  const proibida = typeof b[0] === 'boolean' ? (x) => b[x] : (x) => b.includes(x);
  const vagas = [...Array(CASAS).keys()].filter((x) => livre(x) && !proibida(x) && !casasInimigas.includes(x));

  // Concentra o time num inimigo só: o mais isolado dos outros, para levar menos golpes juntos.
  const isolamento = (x) => casasInimigas.reduce((s, y) => s + Math.min(6, distancia(x, y)), 0);
  const alvos = [...new Set(casasInimigas)].sort((a, b) => isolamento(b) - isolamento(a) || a - b);
  for (const alvo of alvos) {
    const passos = passosAte(alvo, livre);
    const outros = casasInimigas.filter((x) => x !== alvo);
    const perigo = (x) => outros.reduce((s, y) => s + Math.max(0, 4 - distancia(x, y)), 0);
    const usadas = new Set(), casas = [];
    let minimo = 1; // no corpo a corpo, quem vem depois na ordem nunca fica mais perto do alvo
    for (const c of time) {
      const ideal = Math.max(minimo, c.distancia ? 3 : 1);
      const opcoes = vagas.filter((x) => passos.has(x) && passos.get(x) >= minimo && !usadas.has(x));
      if (!opcoes.length) break;
      const nota = (x) => Math.abs(passos.get(x) - ideal) * 100 + perigo(x) * 10;
      const casa = opcoes.reduce((a, b) => (nota(b) < nota(a) ? b : a));
      usadas.add(casa); casas.push(casa);
      if (!c.distancia) minimo = Math.max(minimo, passos.get(casa));
    }
    if (casas.length === time.length) {
      const contato = vagas.filter((x) => passos.get(x) === 1).length;
      const presas = time.filter((c, i) => !c.distancia && passos.get(casas[i]) > 1).length;
      return { casas, alvo, contato, presas };
    }
  }
  return null;
}
