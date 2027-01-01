// No celular, a janela recolhida vira uma abinha presa na lateral. Um toque abre, arrastar muda de lugar, e o STOP vai junto.
import { ico, make, root, windows } from './base.js';
import { cfg, saveConfig } from '../nucleo/config.js';

const SLOP = 8; // menos que isto é toque, não arrasto
let nub = null;

function settle() {
  const y = Math.max(0, Math.min(1, cfg.nubY / 1000));
  nub.style.top = y * 100 + '%';
  nub.style.transform = 'translateY(-' + y * 100 + '%)'; // assim ela cabe na tela em qualquer altura, também deitado
  nub.classList.toggle('left', !!cfg.nubLeft);
}

function dragging(e) {
  const from = { x: e.clientX, y: e.clientY, top: nub.getBoundingClientRect().top };
  let moved = false;
  const move = (ev) => {
    if (!moved && Math.hypot(ev.clientX - from.x, ev.clientY - from.y) < SLOP) return;
    moved = true;
    cfg.nubLeft = Number(ev.clientX < innerWidth / 2);
    cfg.nubY = Math.round(1000 * Math.max(0, Math.min(1, (from.top + ev.clientY - from.y) / Math.max(1, innerHeight - nub.offsetHeight))));
    settle();
  };
  const end = () => {
    removeEventListener('pointermove', move, true);
    removeEventListener('pointerup', end, true);
    removeEventListener('pointercancel', end, true);
    if (!moved) return;
    saveConfig();
    // O clique que o navegador manda depois de arrastar não é um toque.
    const eat = (ev) => { ev.stopPropagation(); ev.preventDefault(); };
    nub.addEventListener('click', eat, { capture: true, once: true });
    setTimeout(() => nub?.removeEventListener('click', eat, true), 50);
  };
  addEventListener('pointermove', move, true);
  addEventListener('pointerup', end, true);
  addEventListener('pointercancel', end, true);
}

export function buildNub(onStop) {
  nub?.remove();
  nub = make('div', 'nub');
  const open = make('button', 'nubopen', null, () => windows.main?.setRolled(false));
  open.append(ico('autoplay'), make('b'));
  const stop = make('button', 'nubstop', '■', onStop);
  stop.setAttribute('aria-label', 'STOP');
  nub.append(open, stop);
  nub.addEventListener('pointerdown', dragging);
  root.append(nub);
  settle();
}

// state: 'on' | 'bad' | ''. count: batalhas vencidas.
export function drawNub({ state, count, text, stop, calc }) {
  if (!nub) return;
  nub.classList.toggle('on', state === 'on');
  nub.classList.toggle('bad', state === 'bad');
  const open = nub.firstChild;
  open.setAttribute('aria-label', 'Abrir o bot. ' + text);
  open.querySelector('b').textContent = state === 'bad' ? '!' : calc ? calc.percent + '%' : state === 'on' ? count : 'BOT';
  nub.lastChild.hidden = !stop;
}
