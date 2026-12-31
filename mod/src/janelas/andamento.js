// O quadro da janela principal enquanto uma tarefa roda: o que está fazendo, o que falta e o que gastou.
import { ico, make } from './base.js';
import { estado, run } from '../nucleo/estado.js';
import { big, shortExp } from '../nucleo/formato.js';
import { readState } from '../nucleo/jogo.js';
import { begin, spent } from '../objetivos/objetivos.js';

const ICONS = { upar: 'creature', masterizar: 'star-tier-4', farmar: 'goldpile', zerar: 'map', conta: 'up' };
export const SHORT = { potion: 'poção', fuse: 'juntar', open: 'abrir', sell: 'venda', care: 'creche', evolve: 'evolução', quest: 'quests' };
const EVERY = 3000; // o que falta é uma conta: não precisa refazer a cada segundo

let seen = null; // tarefa encerrada que você já fechou
let cache = { task: null, at: 0, left: null };
function leftOf(task) {
  if (!task.left) return null;
  if (cache.task !== task || Date.now() - cache.at > EVERY) {
    let left = null;
    try { left = task.left(); } catch (_) { /* conta indisponível agora */ }
    cache = { task, at: Date.now(), left };
  }
  return cache.left;
}

// O que mostrar: a tarefa que roda, a batalha solta que você começou ou o resultado do último objetivo.
export function current() {
  const task = estado.task;
  if (task && estado.busy && !task.ended) return task;
  if (run.phase !== 'idle') return { ...(task?.ended && !task.goal ? task : { began: Date.now(), count: null }), name: 'Batalha em ' + (readState()?.map ?? 'andamento'), ended: null, loose: true };
  return task?.goal && task.ended && task !== seen ? task : null;
}

const plural = (n, one, many) => (n ? n + ' ' + (n > 1 ? many : one) : '');
export function progressPanel(task, redraw) {
  const box = make('div', 'run');
  const head = make('div', 'hero');
  const text = make('p');
  const title = make('b', '', task.ended ? task.name + (task.ended.ok ? ': pronto' : ': parou') : task.name);
  const doing = task.ended ? task.ended.why : task.loose ? '' : estado.doing && estado.doing !== task.name ? estado.doing[0].toUpperCase() + estado.doing.slice(1) : task.say;
  text.append(title, make('span', '', doing || (task.ended ? 'Tudo feito.' : 'Em andamento.')));
  head.append(ico(ICONS[task.goal?.kind] ?? 'fight'), text);
  box.append(head);
  const left = leftOf(task);
  if (left) {
    box.append(make('p', 'left', left.text + '.'));
    if (Number.isFinite(left.part)) {
      const meter = make('div', 'meter');
      const fill = make('i');
      fill.style.width = Math.round(100 * Math.min(1, Math.max(0, left.part))) + '%';
      meter.append(fill);
      box.append(meter);
    }
  }
  if (task.count) {
    const s = spent(task);
    const sum = make('div', 'sum');
    for (const [value, name] of [[s.wins + '/' + s.fights, 'vitórias'], [big(s.stamina), 'stamina gasta'], [s.xp ? shortExp(s.xp) : '0', 'XP por criatura'], [big(s.gold), 'gold ganho']]) {
      const cell = make('div', '', name);
      cell.prepend(make('b', '', value));
      sum.append(cell);
    }
    const more = [plural(s.potion, 'poção', 'poções'), plural(s.dice, 'dado', 'dados')].filter(Boolean).join(' e ');
    const got = [s.potionsGot && plural(s.potionsGot, 'poção caiu', 'poções caíram') + ' (+' + s.potionsPoints + ' de stamina)', plural(s.drops, 'criatura caiu', 'criaturas caíram'), plural(s.sold, 'vendida', 'vendidas')].filter(Boolean).join(', ');
    box.append(sum, make('p', 'off', (more ? 'Gastou ' + more + '. ' : 'Nenhuma poção nem dado gasto. ') + (got ? got + '.' : '')));
  }
  if (task.ended) {
    const end = make('div', 'end');
    if (!task.goal.once) end.append(make('button', 'btn', 'Repetir', () => begin(task.goal)));
    end.append(make('button', 'btn', 'Voltar', () => { seen = task; redraw(); }));
    box.append(end);
  }
  return box;
}
