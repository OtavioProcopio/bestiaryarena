// Gera mod/bestiarybot-ng.js: junta mod/src/bestiarybot-ng.js com o otimizador de otimizador/src.
// Uso: node ferramentas/empacotar.mjs            (gera)
//      node ferramentas/empacotar.mjs --conferir (falha se o arquivo gerado estiver desatualizado)
import { readFileSync, writeFileSync } from 'node:fs';

const raiz = new URL('../', import.meta.url);
const ler = (caminho) => readFileSync(new URL(caminho, raiz), 'utf8');
const prontos = new Set();
const partes = [];

// Cada módulo vira uma função isolada; aceita só import/export nomeados e relativos.
function incluir(nome) {
  if (prontos.has(nome)) return;
  prontos.add(nome);
  const exportados = [];
  const codigo = ler('otimizador/src/' + nome + '.js')
    .replace(/^import\s*\{([^}]*)\}\s*from\s*'\.\/([\w-]+)\.js';/gm, (_, nomes, origem) => {
      incluir(origem);
      return `const {${nomes.replace(/\s+as\s+/g, ': ')}} = M[${JSON.stringify(origem)}];`;
    })
    .replace(/^export (const|function\*?|class) (\w+)/gm, (_, tipo, id) => { exportados.push(id); return `${tipo} ${id}`; });
  if (/^\s*(import|export)\b/m.test(codigo)) throw new Error(`${nome}.js usa um import/export que este script não entende.`);
  partes.push(`M[${JSON.stringify(nome)}] = (() => {\n${codigo}\nreturn { ${exportados.join(', ')} };\n})();`);
}
incluir('deck');
incluir('otimizador');

const worker = `'use strict';
const M = {};
${partes.join('\n')}
const BASE = ${JSON.stringify(JSON.parse(ler('otimizador/dados/base.json')))};
for (const [nome, m] of Object.entries(BASE.mapas)) m.nome = nome;
${ler('mod/src/otimizador-worker.js')}`;

const marca = "'__OTIMIZADOR__'";
const fonte = ler('mod/src/bestiarybot-ng.js');
if (fonte.split(marca).length !== 2) throw new Error('A marca do otimizador deve aparecer uma vez no mod.');
const saida = '// ARQUIVO GERADO por ferramentas/empacotar.mjs. Edite mod/src/ e otimizador/src/.\n' + fonte.replace(marca, () => JSON.stringify(worker));

const destino = new URL('mod/bestiarybot-ng.js', raiz);
if (process.argv.includes('--conferir')) {
  if (readFileSync(destino, 'utf8') !== saida) { console.error('mod/bestiarybot-ng.js está desatualizado. Rode: node ferramentas/empacotar.mjs'); process.exit(1); }
} else writeFileSync(destino, saida);
