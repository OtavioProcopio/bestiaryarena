// O registro: numa faixa no topo da tela, a última ação ou o que está sendo calculado. Um toque abre a lista, com a mais nova em cima.
import { closeWindow, ico, make, openPanel, restore, root, windows } from './base.js';
import { calcNow } from '../nucleo/conta.js';
import { logLines } from '../nucleo/registro.js';

function logLine({ level, text, times }) {
  const [, time, rest] = /^(\d\d:\d\d:\d\d )?(.*)$/s.exec(text);
  const line = make('div', level);
  line.append(make('time', '', (time || '').slice(0, 5)), make('span', '', rest + (times > 1 ? ' (' + times + ' vezes)' : '')));
  return line;
}

let only = false; // só o que tem cor: vendas, subidas, avisos e erros
export function openLog() {
  if (windows.log) return closeWindow('log');
  openPanel('log', 'Registro', (body) => {
    body.classList.add('logpage');
    const chips = make('div', 'chips');
    const pick = (on) => { only = on; for (const [i, c] of [...chips.children].entries()) c.setAttribute('aria-checked', String(Boolean(i) === on)); drawLog(true); };
    for (const [name, on] of [['Tudo', false], ['Só o importante', true]]) { const c = make('button', 'chip', name, () => pick(on)); c.setAttribute('role', 'radio'); chips.append(c); }
    body.append(chips, make('div', 'diary'));
    setTimeout(() => pick(only));
  });
}
const visible = () => logLines.filter((l) => !l.quiet);
export function drawLog(toTop = false) {
  drawCorner();
  const list = windows.log?.querySelector('.diary');
  if (!list) return;
  const shown = visible().filter((l) => !only || l.level).reverse();
  const before = list.scrollHeight;
  const at = list.scrollTop;
  list.replaceChildren(...(shown.length ? shown.map(logLine) : [make('p', 'empty', 'Nada ainda.')]));
  // Quem está lendo mais embaixo não perde o lugar quando chega linha nova.
  list.scrollTop = toTop || at < 5 ? 0 : at + list.scrollHeight - before;
}

let corner = null;
// O jogo desce a altura da faixa. Se uma janela do próprio jogo tem botão ali no topo, a faixa some até ela fechar.
const fits = document.createElement('style');
export function giveRoomBack() { fits.remove(); document.body.style.paddingTop = ''; }
export function makeRoom() {
  if (!corner) return;
  corner.style.display = '';
  const height = corner.offsetHeight;
  document.body.style.paddingTop = height + 'px';
  // O jogo pede a altura da tela inteira; com a faixa, sobraria um pedacinho para rolar, que cortava o cabeçalho.
  if (!fits.isConnected) document.head.append(fits);
  fits.textContent = '.min-h-screen { min-height: calc(100dvh - ' + height + 'px) !important; }';
  if ([...document.querySelectorAll('[role="dialog"] :is(button, a, input)')].some((d) => { const r = d.getBoundingClientRect(); return r.height > 0 && r.top < height; })) corner.style.display = 'none';
}
export function buildCorner() {
  corner?.remove();
  corner = make('button', 'corner', null, () => restore() || openLog());
  corner.setAttribute('aria-label', 'Abrir o registro');
  corner.append(ico('monster-list'), make('span'), make('b'), make('i'));
  root.append(corner);
  drawCorner();
  makeRoom();
}
export function drawCorner() {
  if (!corner) return;
  const [, text, percent, fill] = corner.children.length === 4 ? corner.children : [null, ...corner.children];
  const calc = calcNow();
  const last = visible().at(-1);
  corner.className = 'corner ' + (calc ? 'calc' : last?.level ?? '');
  text.textContent = calc ? calc.what + (calc.step ? ' (' + calc.step + ')' : '') : last ? last.text.slice(9) : '';
  percent.textContent = calc ? calc.percent + '%' : '';
  fill.style.width = (calc?.percent ?? 0) + '%';
}
