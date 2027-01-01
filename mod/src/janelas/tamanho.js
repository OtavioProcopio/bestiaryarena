// Tamanho da letra e do painel. Sozinha, a letra acompanha a tela: num monitor grande, letra pequena ninguém lê.
import { host, root, small } from './base.js';
import { CSS } from './estilo.js';
import { cfg, saveConfig } from '../nucleo/config.js';

const STEP = 0.1;
const auto = () => (small() ? 1 : innerWidth >= 3400 ? 1.5 : innerWidth >= 2400 ? 1.25 : 1);
const scale = () => Math.min(2, Math.max(0.8, auto() + cfg.textSize * STEP));
export const PANELS = ['Pequeno', 'Médio', 'Grande'];
const TALL = ['50dvh', '68dvh', '90dvh']; // celular em pé
const SIDE = ['38vw', '46vw', '60vw']; // celular deitado
const WIDE = [400, 480, 600]; // computador
const style = document.createElement('style');
// 640px, 500px e 560px são os limites da tela de celular, em pé e deitado, não tamanhos.
export function applySize() {
  const k = scale();
  style.textContent = CSS.replace(/(\d*\.?\d+)px/g, (all, n) => (['640', '500', '560'].includes(n) ? all : Math.round(n * k * 100) / 100 + 'px'));
  const size = PANELS[cfg.panel] ? cfg.panel : 1;
  for (const [name, value] of [['--tall', TALL[size]], ['--side', SIDE[size]], ['--wide', Math.round(WIDE[size] * k) + 'px']]) host.style.setProperty(name, value);
  if (!style.isConnected) root.prepend(style);
}
export const letter = () => Math.round(scale() / auto() * 100);
export function resize(by) { const next = auto() + (cfg.textSize + by) * STEP; if (next > 2.01 || next < 0.79) return; cfg.textSize += by; saveConfig(); applySize(); }
export function setPanel(size) { cfg.panel = size; saveConfig(); applySize(); }
