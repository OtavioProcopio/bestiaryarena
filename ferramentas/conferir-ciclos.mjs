// Falha se dois módulos de mod/src dependerem um do outro, direta ou indiretamente.
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = fileURLToPath(new URL('../mod/src/', import.meta.url));
const prontos = new Set();
function visitar(arquivo, caminho) {
  if (caminho.includes(arquivo)) {
    console.error('Dependência em círculo: ' + [...caminho.slice(caminho.indexOf(arquivo)), arquivo].map((x) => x.slice(raiz.length)).join(' -> '));
    process.exit(1);
  }
  if (prontos.has(arquivo)) return;
  for (const [, origem] of readFileSync(arquivo, 'utf8').matchAll(/from '(\.[^']+\.js)'/g)) visitar(join(dirname(arquivo), origem), [...caminho, arquivo]);
  prontos.add(arquivo);
}
for (const nome of readdirSync(raiz, { recursive: true })) if (nome.endsWith('.js')) visitar(join(raiz, nome), []);
