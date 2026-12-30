// Única camada que conhece o formato dos arquivos. dados/base.json é gerado por src/importar.js.
import { readFileSync } from 'node:fs';

export function carregarBase() {
  const base = JSON.parse(readFileSync(new URL('../dados/base.json', import.meta.url), 'utf8'));
  for (const [nome, m] of Object.entries(base.mapas)) m.nome = nome;
  return base;
}
