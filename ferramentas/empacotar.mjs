// Monta mod/bestiarybot-ng.js, o arquivo único que o navegador carrega, a partir de mod/src/.
// Uso: npm run build                               (gera)
//      node ferramentas/empacotar.mjs --conferir   (falha se o arquivo gerado estiver desatualizado)
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const raiz = fileURLToPath(new URL('../', import.meta.url));
const { version } = JSON.parse(readFileSync(raiz + 'package.json', 'utf8'));
const montar = async (entrada, extra) => (await build({
  absWorkingDir: raiz, entryPoints: [entrada], bundle: true, write: false, format: 'iife', target: 'es2022', charset: 'utf8', legalComments: 'none', ...extra
})).outputFiles[0].text;

// O otimizador roda num Web Worker, então vai dentro do mod como texto.
const otimizador = {
  name: 'otimizador-embutido',
  setup(b) {
    b.onResolve({ filter: /^otimizador-embutido$/ }, () => ({ path: 'otimizador', namespace: 'embutido' }));
    b.onLoad({ filter: /.*/, namespace: 'embutido' }, async () => ({ contents: await montar('mod/src/otimizador-worker.js'), loader: 'text' }));
  }
};

const aviso = `// BestiaryBot NG ${version}. ARQUIVO GERADO por ferramentas/empacotar.mjs: edite mod/src/ e rode npm run build.
//
// O uso de poções, a fusão e o uso de pergaminhos e a venda foram adaptados do
// Bestiary Arena Mod Loader (TheMegafuji, MathiasBynens) e do SuperMod Loader (Muhamad),
// licença MIT. O acesso ao motor de batalha do jogo foi adaptado do Better Board Analyzer, de Orw,
// pela versão que está no SuperMod Loader. Veja THIRD_PARTY_LICENSES.md.`;
const saida = await montar('mod/src/inicio.js', { plugins: [otimizador], banner: { js: aviso }, define: { __VERSAO__: JSON.stringify(version) } });

const destino = raiz + 'mod/bestiarybot-ng.js';
if (process.argv.includes('--conferir')) {
  if (readFileSync(destino, 'utf8') !== saida) { console.error('mod/bestiarybot-ng.js está desatualizado. Rode: npm run build'); process.exit(1); }
} else writeFileSync(destino, saida);
