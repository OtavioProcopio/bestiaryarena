// A aparência do próprio jogo: fundos, molduras e letra vêm do estilo que a página já carregou, pelo nome da classe.
// Os endereços das imagens mudam a cada versão do jogo, por isso são lidos na hora. Se algum sumir, ficam as cores de estilo.js.
import { host } from './base.js';

const FILLS = { '--s': 'surface-regular', '--sd': 'surface-dark', '--sk': 'surface-darker', '--sgreen': 'surface-green', '--sblue': 'surface-blue', '--sred': 'surface-red' };
const FRAMES = { '--f1': ['frame-1', 1], '--f4': ['frame-4', 4], '--fp': ['frame-pressed-1', 1], '--fgreen': ['frame-1-green', 1], '--fblue': ['frame-1-blue', 1], '--fred': ['frame-1-red', 1] };

export function wearGame() {
  const found = new Map(); // classe -> endereço da imagem
  let font = '';
  const read = (rules, base) => {
    for (const rule of rules) {
      if (rule.type === 5) { // @font-face
        const family = rule.style.getPropertyValue('font-family').replace(/["']/g, '');
        if (/fontFilled/i.test(family) && !/fallback/i.test(family)) font = family;
        continue;
      }
      if (!rule.style) { if (rule.cssRules) read(rule.cssRules, base); continue; }
      const text = rule.style.getPropertyValue('border-image-source') || rule.style.getPropertyValue('border-image') || rule.style.getPropertyValue('background-image');
      const url = /url\(["']?([^"')]+)/.exec(text || '')?.[1];
      if (url) for (const name of rule.selectorText?.split(',') ?? []) { const key = name.trim().slice(1); if (!found.has(key)) found.set(key, new URL(url, base).href); }
    }
  };
  for (const sheet of document.styleSheets) try { read(sheet.cssRules, sheet.href || location.href); } catch (_) { /* estilo de outro site */ }
  const set = (name, value) => host.style.setProperty(name, value);
  for (const [name, key] of Object.entries(FILLS)) if (found.has(key)) set(name, 'url("' + found.get(key) + '")');
  for (const [name, [key, px]] of Object.entries(FRAMES)) if (found.has(key)) set(name, 'url("' + found.get(key) + '") ' + px + ' / ' + px + 'px / 0 repeat');
  if (font) set('--pixel', '"' + font + '"');
}
