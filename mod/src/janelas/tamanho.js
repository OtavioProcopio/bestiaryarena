// Tamanho da letra e de tudo na janela. Sozinho, acompanha a tela: num monitor grande, 13 pixels ninguém lê.
import { root } from './base.js';
import { CSS } from './estilo.js';
import { cfg, saveConfig } from '../nucleo/config.js';

const STEP = 0.1;
const auto = () => (innerWidth <= 640 ? 1 : innerWidth >= 3400 ? 1.5 : innerWidth >= 2400 ? 1.25 : innerWidth >= 1800 ? 1.1 : 1);
const scale = () => Math.min(2, Math.max(0.8, auto() + cfg.textSize * STEP));
const style = document.createElement('style');
// Os 640px são o limite da tela de celular, não um tamanho.
export function applySize() {
  const k = scale();
  style.textContent = CSS.replace(/(\d*\.?\d+)px/g, (all, n) => (n === '640' ? all : Math.round(n * k * 100) / 100 + 'px'));
  if (!style.isConnected) root.prepend(style);
}
export function resize(by) { cfg.textSize += by; if (auto() + cfg.textSize * STEP > 2 || auto() + cfg.textSize * STEP < 0.8) cfg.textSize -= by; saveConfig(); applySize(); }
