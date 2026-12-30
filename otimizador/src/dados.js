// Única camada que conhece o formato dos arquivos. Para trocar de base, mude só este arquivo.
import { readFileSync } from 'node:fs';
const ler = (f) => JSON.parse(readFileSync(new URL(`../dados/${f}`, import.meta.url), 'utf8'));

export function carregarBase() {
  const criaturas = ler('criaturas.json').criaturas;
  const mapas = ler('mapas.json').mapas;
  const confrontos = {};
  for (const [nome, c] of Object.entries(ler('confrontos.json').confrontos)) {
    const m = mapas[nome];
    // Inversão da fórmula de rank: a pontuação máxima é 2*maxTime - 1 (vencer com 1 criatura viva).
    confrontos[nome] = { nome, ...m, ...c, maxTime: (m.maxRank + 1) / 2 };
  }
  return { criaturas, mapas, confrontos };
}
