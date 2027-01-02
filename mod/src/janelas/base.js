// Peças de interface usadas por todas as janelas.
import { notify } from '../nucleo/avisos.js';
import { estado } from '../nucleo/estado.js';
import { cfg, saveConfig } from '../nucleo/config.js';
import { HOST_ID } from '../nucleo/constantes.js';
import { genesOf, rarityOf } from '../nucleo/jogo.js';

export const host = document.createElement('div');
host.id = HOST_ID;
export const root = host.attachShadow({ mode: 'open' });
// Digitar aqui não pode acionar os atalhos do jogo.
for (const type of ['keydown', 'keyup', 'keypress']) host.addEventListener(type, (e) => e.stopPropagation());

export function make(tag, className, text, onClick) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  if (onClick) node.addEventListener('click', onClick);
  return node;
}

// Os ícones e retratos vêm do próprio jogo, já aberto na página. Se um sumir numa atualização, fica só o texto.
function image(src, className, title) {
  const img = make('img', className);
  img.alt = '';
  if (title) img.title = title;
  img.addEventListener('error', () => img.remove());
  img.src = src;
  return img;
}
export const ico = (name) => image('/assets/icons/' + name + '.png', 'ico');
export const face = (gameId, genes, shiny) => image('/assets/portraits/' + gameId + (shiny ? '-shiny' : '') + '.png', 'face r' + rarityOf(genes || 0));
export function button(className, icon, text, onClick) {
  const node = make('button', className, null, onClick);
  if (icon) node.append(ico(icon));
  node.append(text);
  return node;
}
// Linha com o retrato da criatura, usada nas listas.
export function creatureLine(m, text) {
  const line = make('div', 'line');
  line.append(face(m.gameId, genesOf(m), m.shiny), text);
  return line;
}
export function tabs(options, onPick) {
  const bar = make('div', 'tabs');
  const pick = (key) => { for (const b of bar.children) b.setAttribute('aria-selected', String(b.dataset.key === key)); onPick(key); };
  for (const [key, icon, label] of options) { const b = button('', icon, label, () => pick(key)); b.dataset.key = key; bar.append(b); }
  return { bar, pick };
}

// Tela de celular, em pé ou deitado (veja o fim de estilo.js).
export const small = () => matchMedia('(max-width: 640px), (max-height: 500px)').matches;
export const windows = {};
// Troca a aba da janela principal, abrindo se estiver recolhida.
export function goTab(key) {
  cfg.tab = key;
  saveConfig();
  windows.main?.setRolled(false);
  notify('mudou');
}
export function place(node, left, top) {
  node.style.left = Math.max(0, Math.min(left, innerWidth - node.offsetWidth)) + 'px';
  node.style.top = Math.max(0, Math.min(top, innerHeight - node.offsetHeight)) + 'px';
}
export function closeMenu() {
  root.querySelectorAll('.drop').forEach((d) => d.remove());
  root.querySelectorAll('.bar .open').forEach((b) => b.classList.remove('open'));
  estado.openMenu = null;
}

// Minimizar só esconde: a conta segue, e a janela volta como estava. waiting: o toque na faixa do topo traz de volta.
export function minimize(key, waiting = true) {
  windows[key]?.classList.add('mini');
  windows[key]?.classList.toggle('waiting', waiting);
  if (waiting && small()) windows.main?.setRolled(true); // no celular, é para ver o jogo
}
export function restore(key = Object.keys(windows).find((k) => windows[k].matches('.mini.waiting'))) {
  const win = windows[key];
  if (!win?.classList.contains('mini')) return false;
  win.classList.remove('mini', 'waiting');
  raise(win);
  return true;
}
export function closeWindow(key) { windows[key]?.remove(); delete windows[key]; }

// A janela em que você clica vem para a frente das outras do bot.
let front = 0;
function raise(win) {
  win.style.order = ++front;
  for (const [i, w] of Object.values(windows).sort((a, b) => a.style.order - b.style.order).entries()) { w.style.zIndex = 99900 + i; w.classList.toggle('front', w === win); }
}

export function openWindow(key, title, onClose = () => closeWindow(key)) {
  closeWindow(key);
  const win = make('div', 'win');
  win.setAttribute('role', 'dialog');
  win.setAttribute('aria-label', title);
  const bar = make('div', 'bar');
  const close = make('button', '', '×', onClose);
  close.setAttribute('aria-label', 'Fechar');
  bar.append(make('b', '', title));
  // Recolher deixa só a barra e o que estiver marcado com "keep": o jogo aparece e o STOP continua à mão.
  const roll = make('button', '', '', () => setRolled(!win.classList.contains('rolled')));
  const setRolled = (on) => {
    win.classList.toggle('rolled', on);
    roll.textContent = on ? '+' : '–';
    roll.setAttribute('aria-label', on ? 'Abrir' : 'Recolher');
    if (key === 'main') { cfg.rolled = Number(on); saveConfig(); }
    if (win.isConnected && !(key === 'main' && small())) place(win, win.offsetLeft, win.offsetTop); // no celular, quem põe a principal no lugar é o estilo
  };
  win.setRolled = (on) => { if (win.classList.contains('rolled') !== on) setRolled(on); };
  // Só a principal recolhe. Nas outras, um botão só: fechar.
  bar.append(key === 'main' ? roll : close);
  if (key === 'main') bar.addEventListener('dblclick', (e) => { if (e.target.tagName !== 'BUTTON') setRolled(!win.classList.contains('rolled')); });
  win.addEventListener('pointerdown', () => raise(win), true);
  bar.addEventListener('pointerdown', (e) => {
    if (e.target.tagName === 'BUTTON' || (key === 'main' && small())) return;
    const dx = e.clientX - win.offsetLeft;
    const dy = e.clientY - win.offsetTop;
    const move = (ev) => place(win, ev.clientX - dx, ev.clientY - dy);
    const up = () => {
      bar.removeEventListener('pointermove', move);
      if (key === 'main') { cfg.left = win.offsetLeft; cfg.top = win.offsetTop; saveConfig(); }
    };
    bar.setPointerCapture(e.pointerId);
    bar.addEventListener('pointermove', move);
    bar.addEventListener('lostpointercapture', up, { once: true });
    closeMenu();
  });
  win.appendChild(bar);
  root.appendChild(win);
  windows[key] = win;
  raise(win);
  setRolled(key === 'main' && !!cfg.rolled);
  return win;
}

// Abre uma janela secundária com um corpo e a posiciona ao lado da principal.
// calc: a janela tem conta demorada. Ganha o minimizar, e fechar chama onClosed para parar a conta, sem perder o que está nela.
export function openPanel(key, title, build, onClosed, { calc = false } = {}) {
  const win = openWindow(key, title, () => { onClosed?.(); if (calc) minimize(key, false); else closeWindow(key); });
  if (calc) { const b = make('button', '', '–', () => minimize(key)); b.setAttribute('aria-label', 'Minimizar'); win.querySelector('.bar').lastChild.before(b); }
  const body = make('div', 'body');
  build(body);
  win.appendChild(body);
  if (!body.classList.contains('logpage')) win.classList.add('fit');
  beside(win);
  // Se o conteúdo crescer depois, o botão do fim não pode sair da tela.
  new ResizeObserver(() => { if (win.isConnected && win.offsetTop + win.offsetHeight > innerHeight) place(win, win.offsetLeft, win.offsetTop); }).observe(win);
  return win;
}

export function beside(win) {
  const main = windows.main;
  const right = main.offsetLeft + main.offsetWidth + 10;
  if (right + win.offsetWidth <= innerWidth) place(win, right, main.offsetTop);
  else if (main.offsetLeft - win.offsetWidth - 10 >= 0) place(win, main.offsetLeft - win.offsetWidth - 10, main.offsetTop);
  else place(win, main.offsetLeft + 16, main.offsetTop + main.offsetHeight + 10);
}

export function confirmAction(title, text, lines, action, onYes) {
  const win = openPanel('confirm', title, (body) => {
    body.append(make('p', '', text));
    if (lines.length) {
      const list = make('div', 'list');
      list.append(...lines.map((line) => (line instanceof Node ? line : make('div', '', line))));
      body.append(list);
    }
    const end = make('div', 'end');
    end.append(make('button', 'btn go wide', action, () => { closeWindow('confirm'); onYes(); })); // desistir é o × da janela
    body.append(end);
  });
  win.classList.add('ask');
}
