import js from '@eslint/js';
import globals from 'globals';

const semJanelas = { patterns: [{ group: ['**/janelas/*', '**/automaticos.js', '**/inicio.js'], message: 'Regra não conhece janela: use nucleo/avisos.js.' }] };
export default [
  { ignores: ['mod/bestiarybot-ng.js', 'mod/bestiarybot-ng.user.js', '**/node_modules/'] },
  js.configs.recommended,
  { rules: { 'no-unused-vars': ['error', { caughtErrors: 'none' }], 'no-empty': ['error', { allowEmptyCatch: true }] } },
  { files: ['mod/src/**/*.js'], languageOptions: { globals: { ...globals.browser, __VERSAO__: 'readonly' } } },
  { files: ['mod/src/{nucleo,historico,inventario,batalha,treino,roteiro}/**/*.js'], rules: { 'no-restricted-imports': ['error', semJanelas] } },
  { files: ['mod/src/{objetivos/**/*,automaticos}.js'], rules: { 'no-restricted-imports': ['error', { patterns: ['**/janelas/*'] }] } },
  { files: ['mod/src/nucleo/**/*.js'], rules: { 'no-restricted-imports': ['error', { patterns: [{ group: ['../*'], message: 'O núcleo não depende das outras pastas.' }] }] } },
  { files: ['test/**/*.js'], languageOptions: { sourceType: 'commonjs', globals: { ...globals.node, ...globals.browser, game: 'writable', state: 'writable', mon: 'readonly', go: 'readonly', st: 'readonly', pause: 'readonly', pular: 'readonly', lutas: 'writable' } } },
  { files: ['ferramentas/**', 'otimizador/**'], languageOptions: { globals: globals.node } },
  { files: ['ferramentas/prints.mjs'], languageOptions: { globals: globals.browser } }
];
