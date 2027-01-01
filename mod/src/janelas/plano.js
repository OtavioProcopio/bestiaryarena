// Aba Fila: os passos na ordem que você quer, com o editor de cada um ali mesmo.
import { floorsOf } from '../batalha/cacada.js';
import { TOP, floorName, hasFloors, reached } from '../batalha/andares.js';
import { face, goTab, ico, make, button } from './base.js';
import { picker } from './escolher.js';
import { dropSpots } from '../historico/chances.js';
import { itemSpots } from '../inventario/itens.js';
import { cfg, saveConfig } from '../nucleo/config.js';
import { Halt } from '../nucleo/erros.js';
import { estado } from '../nucleo/estado.js';
import { big, pct, shortExp } from '../nucleo/formato.js';
import { genesOf, rarityOf, openRooms, player, roomName, speciesName, stock } from '../nucleo/jogo.js';
import { notify } from '../nucleo/avisos.js';
import { runTask } from '../nucleo/tarefas.js';
import { potionText } from '../objetivos/estamina.js';
import { sealedText, trySealed } from '../objetivos/seladas.js';
import { farmChoices } from '../objetivos/objetivos.js';
import { addSteps, dropStep, editStep, findStep, kindKey, moveStep, plan, putBack } from '../plano/plano.js';
import { stuckWhy } from '../plano/rodar.js';
import { suggestOne } from '../plano/sugerir.js';
import { TYPES, knownLevel, viewOf } from '../plano/tipos.js';
import { BOOSTED, roomFor, tryPicked } from '../treino/escolhido.js';
import { skipBlock, skipSign } from './cacar.js';
import { closedText, pathCost, pathOf } from '../treino/copias.js';
import { masteryList, planOf } from '../treino/maestria.js';
import { tryLocal } from '../treino/da-sala.js';
import { xpOf } from '../treino/xp.js';

const UNDO_MS = 8000;
const FACES = 4;
let open = null; // passo aberto no editor
let picking = null; // escolhendo criatura ou espécie no passo aberto
let adding = false;
let toast = null; // { text, undo, until }
let tests = new Map(); // passo -> { sign, text, ok }

export const clearToast = () => { toast = null; };
export const say = (text, undo) => { toast = { text, undo, until: Date.now() + UNDO_MS }; notify('plano'); };
const mon = (id) => player()?.monsters.find((m) => m.id === id);

// Entra no plano pela aba Criaturas ou por outra janela. Se já está lá, só abre.
// Trocou a principal da espécie: os passos da antiga passam para a nova. Devolve como desfazer.
export function swapMain(from, to) {
  const steps = plan.steps.filter((s) => s.who.includes(from));
  const was = steps.map((s) => [s.id, s.who]);
  for (const s of steps) editStep(s.id, { who: [...new Set(s.who.map((id) => (id === from ? to : id)))] });
  return () => { for (const [id, who] of was) editStep(id, { who }); };
}
export function sendToPlan(steps) {
  const fresh = steps.filter((s) => !plan.steps.some((x) => kindKey(x) === kindKey({ who: [], ...s }) && s.do !== 'upar'));
  const added = addSteps(fresh.map((s) => ({ ...(TYPES[s.do].amount && { amount: TYPES[s.do].amount }), ...(s.do === 'masterizar' && { dice: cfg.planDice }), ...s, mine: 1 })));
  open = null;
  adding = false;
  goTab('plano');
  say(!added.length ? 'Já estava na fila.' : added.length > 1 ? added.length + ' passos entraram no fim da fila.' : TYPES[added[0].do].title(added[0]) + ' entrou no fim da fila.', added.length ? () => { for (const s of added) dropStep(s.id); } : null);
}

function faces(step) {
  const box = make('div', 'faces');
  const who = step.who.map(mon).filter(Boolean);
  if (who.length) {
    box.append(...who.slice(0, FACES).map((m) => face(m.gameId, genesOf(m), m.shiny)));
    if (who.length > FACES) box.append(make('span', 'more2', '+' + (who.length - FACES)));
  } else if (step.game && step.do !== 'item') box.append(face(step.game, 0));
  else { const kind = make('span', 'kind'); kind.append(ico(TYPES[step.do].icon)); box.append(kind); }
  return box;
}

// Arrastar pelo punho, com o mouse ou com o dedo. As setas do teclado também movem.
function gripOf(step, card) {
  const grip = make('button', 'grip', '⋮⋮');
  grip.setAttribute('aria-label', 'Mover ' + TYPES[step.do].title(step));
  grip.title = 'Arraste para mudar a ordem';
  grip.addEventListener('keydown', (e) => {
    const by = { ArrowUp: -1, ArrowDown: 1 }[e.key];
    if (!by) return;
    e.preventDefault();
    moveStep(step.id, plan.steps.indexOf(step) + by);
  });
  grip.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    const list = card.parentElement;
    grip.setPointerCapture(e.pointerId); // quem muda de lugar são os outros: tirar este da página soltaria o ponteiro
    card.classList.add('drag');
    dragging = true;
    const move = (ev) => {
      const half = (c) => { const r = c.getBoundingClientRect(); return r.top + r.height / 2; };
      for (let c; (c = card.previousElementSibling) && ev.clientY < half(c);) card.after(c);
      for (let c; (c = card.nextElementSibling) && ev.clientY > half(c);) card.before(c);
    };
    grip.addEventListener('pointermove', move);
    grip.addEventListener('lostpointercapture', () => {
      grip.removeEventListener('pointermove', move);
      card.classList.remove('drag');
      dragging = false;
      moveStep(step.id, [...list.querySelectorAll('.pc')].indexOf(card));
      notify('plano');
    }, { once: true });
  });
  return grip;
}
let dragging = false;

function select(name, options, value, onPick) {
  const node = make('select');
  node.name = name;
  for (const [key, text] of options) { const o = make('option', '', text); o.value = key; node.append(o); }
  node.value = String(value);
  if (node.selectedIndex < 0) node.selectedIndex = 0;
  node.addEventListener('change', () => onPick(node.value));
  return node;
}
const field = (label, ...nodes) => { const row = make('div', 'fr'); const cell = make('div'); cell.append(...nodes); row.append(make('span', '', label), cell); return row; };

function whoField(step, type) {
  const box = make('div', 'who');
  for (const m of step.who.map(mon).filter(Boolean)) {
    const b = make('button', '', null, () => { if (type.one) { picking = picking === step.id ? null : step.id; notify('plano'); } else editStep(step.id, { who: step.who.filter((id) => id !== m.id) }); });
    b.title = b.ariaLabel = (type.one ? 'Trocar ' : 'Tirar ') + speciesName(m);
    b.append(face(m.gameId, genesOf(m), m.shiny));
    if (!type.one) b.append(make('span', 'x2', '×'));
    box.append(b);
  }
  const plus = make('button', 'plus', type.one && step.who.length ? '⇄' : '+', () => { picking = picking === step.id ? null : step.id; notify('plano'); });
  plus.setAttribute('aria-label', type.one ? 'Escolher outra criatura' : 'Incluir criatura');
  box.append(plus);
  return box;
}
function whoPicker(step, type) {
  const all = masteryList({ shinies: true }).filter((x) => (type.one || x.expLeft) && !step.who.includes(x.m.id)).sort((a, b) => Number(!!b.m.shiny) - Number(!!a.m.shiny) || rarityOf(genesOf(b.m)) - rarityOf(genesOf(a.m)) || a.effort - b.effort);
  return picker(all.map((x) => ({ key: x.m.id, node: face(x.m.gameId, genesOf(x.m), x.m.shiny), name: speciesName(x.m), small: 'nv ' + x.level + ' · ' + genesOf(x.m) + '%' })), (id) => {
    if (type.one) picking = null;
    editStep(step.id, { who: type.one ? [id] : [...step.who, id] });
  }, 'Procurar criatura');
}
function gamePicker(step) {
  const item = step.do === 'item';
  const list = farmChoices(item ? 'item' : 'criatura');
  return picker(list.map((x) => ({ key: x.id, node: item ? ico('equips') : face(x.id, 0), name: x.name })), (id) => { picking = null; editStep(step.id, { game: id, room: '', got: 0 }); }, item ? 'Procurar item' : 'Procurar criatura');
}

function roomField(step) {
  const counted = step.do === 'cacar' || step.do === 'item';
  const spots = !step.game ? [] : step.do === 'item' ? itemSpots(step.game) : counted ? dropSpots(step.game).filter((x) => x.open) : [];
  const xp = (r) => (xpOf(r.id) || 0) / (r.staminaCost || 1);
  const rooms = counted ? spots.map((x) => [x.room.id, roomName(x.room.id) + ' · ' + pct(x.chance) + ' por vitória'])
    : step.do === 'subir' ? openRooms().filter((r) => reached(r.id) >= 0).map((r) => [r.id, roomName(r.id) + ' · no ' + reached(r.id)])
      : openRooms().sort((a, b) => xp(b) - xp(a)).map((r) => [r.id, roomName(r.id) + ' · ' + r.staminaCost + ' de stamina']);
  const first = [['', step.do === 'subir' ? 'Todas, uma de cada vez' : step.do === 'mapa' ? 'Escolha o mapa' : 'O bot escolhe o melhor']];
  if (!counted && !['subir', 'mapa'].includes(step.do)) first.push([BOOSTED, 'O boosted do dia']);
  return field('Mapa', select('room', [...first, ...rooms], step.room, (room) => editStep(step.id, { room })));
}
const FIELDS = {
  who: (step, type) => field(type.one ? 'Criatura' : 'Criaturas', whoField(step, type)),
  game: (step) => {
    const label = !step.game ? 'Escolher...' : step.do === 'item' ? TYPES.item.title(step).replace('Farmar ', '') : speciesName({ gameId: step.game });
    const b = button('btn', step.game && step.do !== 'item' ? null : TYPES[step.do].icon, label, () => { picking = picking === step.id ? null : step.id; notify('plano'); });
    return field(step.do === 'item' ? 'Item' : 'Criatura', b);
  },
  room: roomField,
  level: (step) => {
    const top = Math.max(30, ...step.who.map((id) => planOf(id)?.cap ?? 0));
    const from = Math.min(...step.who.map(knownLevel), 50);
    const levels = [10, 15, 20, 25, 30, 35, 40, 45, 50].filter((n) => n <= top && n > from);
    return field('Parar no', select('until', [[0, 'Máximo do tier de cada uma'], ...levels.map((n) => [n, 'Nível ' + n])], step.until, (n) => editStep(step.id, { until: Number(n) })));
  },
  tier: (step) => {
    const now = planOf(step.who[0])?.tier ?? 0;
    return field('Parar no', select('until', [[0, 'Completa: tier 4, nível 50'], ...[1, 2, 3, 4].filter((t) => t > now).map((t) => [t, 'Tier ' + t])], step.until, (t) => editStep(step.id, { until: Number(t) })));
  },
  floor: (step) => field('Parar no', select('until', [[0, 'Até onde vencer (' + cfg.climbTo + ')'], ...Array.from({ length: TOP }, (_, i) => [i + 1, floorName(i + 1).replace('andar', 'Andar')])], step.until, (n) => editStep(step.id, { until: Number(n) }))),
  at: (step) => {
    const room = step.room && roomFor(step.room);
    const list = room ? floorsOf(room) : Array.from({ length: hasFloors() ? 11 : 1 }, (_, i) => i);
    return field('Dificuldade', select('at', [[-1, 'A que mais rende'], ...list.map((f) => [f, (100 + 20 * f) + '%'])], step.at, (n) => editStep(step.id, { at: Number(n) })));
  },
  team: (step) => field('Time', select('team', [['xp', 'Mais XP'], ['rapido', 'Mais rápido']], step.team, (team) => editStep(step.id, { team }))),
  amount: (step, type) => {
    const box = make('div', 'stepper');
    const by = type.unit === 'batalhas' ? 10 : 1;
    const set = (n) => editStep(step.id, { amount: Math.max(1, Math.min(9999, Math.round(n) || 1)), ...(n <= step.got && { got: 0 }) });
    const input = make('input');
    Object.assign(input, { type: 'number', name: 'amount', min: 1, max: 9999, value: step.amount });
    input.addEventListener('change', () => set(Number(input.value)));
    const less = make('button', '', '−', () => set(step.amount - by));
    const more = make('button', '', '+', () => set(step.amount + by));
    less.ariaLabel = 'Menos';
    more.ariaLabel = 'Mais';
    box.append(less, input, more, make('span', '', type.unit));
    return field('Parar em', box);
  },
  dice: (step) => {
    const have = stock('diceManipulator1');
    const box = select('dice', [[0, 'Não usar'], [1, 'Usar nas repetidas']], step.dice, (n) => { cfg.planDice = Number(n); saveConfig(); editStep(step.id, { dice: Number(n) }); });
    return field('Dados', box, make('small', 'off', step.dice ? 'Só quando o nível já está no máximo e as repetidas bastam. Você tem ' + have + '.' : 'Espera a cópia cair na cor certa.'));
  }
};

// Diz antes, sem gastar stamina, se o time vence no mapa escolhido.
function testField(step) {
  if (step.do === 'selada' ? viewOf(step).wait : !step.room || !['upar', 'masterizar', 'cacar'].includes(step.do) || (step.do !== 'cacar' && !step.who.length)) return [];
  const sign = step.room + step.game + step.who.join();
  const old = tests.get(step.id);
  const text = make('p', 'here tested' + (old?.sign === sign ? (old.ok ? ' good' : ' bad') : ''), old?.sign === sign ? old.text : '');
  text.hidden = old?.sign !== sign;
  const go = button('btn', 'fight', 'Testar o time', async () => {
    go.disabled = true;
    text.hidden = false;
    text.className = 'here tested';
    const tell = (s) => { text.textContent = s; };
    let result = { ok: false, text: 'Não deu para testar agora.' };
    await runTask('Testar o time', async (mine) => {
      try {
        const reply = step.do === 'selada' ? await trySealed(step.game, tell, mine) : step.do === 'cacar' ? await tryLocal(roomFor(step.room), tell, mine) : await tryPicked({ where: step.room, id: step.who[0] }, tell, mine);
        result = { ok: !/abaixo do mínimo|o mínimo é/.test(reply), text: reply };
      } catch (error) { if (!(error instanceof Halt)) throw error; result = { ok: false, text: error.message }; }
    });
    tests.set(step.id, { sign, ...result });
    drawn = '';
    notify('plano');
  });
  go.disabled = estado.busy;
  const row = make('div', 'fr');
  row.append(make('span'), go);
  return [row, text];
}

// A conta de cada passo, para decidir antes: quanto custa e onde.
const NOTES = {
  masterizar(step) {
    const x = planOf(step.who[0]);
    if (!x || x.done) return '';
    const xp = pathOf(x).reduce((sum, t) => sum + t.xp, 0);
    const [plain, dice] = [pathCost(x, false), pathCost(x, true)];
    const head = 'Até o fim: ' + shortExp(xp) + ' de XP' + (plain.missing ? ' e ' + plain.missing + (plain.missing > 1 ? ' cópias. ' : ' cópia. ') : '. ');
    if (!plain.missing) return head;
    if (!plain.room) return head + 'Nenhum mapa aberto dá as cópias.' + closedText(x.m.gameId);
    return head + 'Sem dados, ~' + big(plain.wins) + ' vitórias em ' + roomName(plain.room.id) + ' (~' + big(plain.stamina) + ' de stamina).' + (dice.dice ? ' Com dados, ~' + big(dice.wins) + ' vitórias e ~' + big(dice.dice) + ' dados.' : '');
  },
  selada: (step) => (step.game ? sealedText({ id: step.game, amount: step.amount }) : ''),
  pocoes: potionText
};

function editor(step, type) {
  const box = make('div', 'ed');
  if (step.why) box.append(make('p', 'why', 'Por que sugeri: ' + step.why));
  for (const key of type.fields) {
    box.append(FIELDS[key](step, type));
    if (picking === step.id && key === 'who') box.append(whoPicker(step, type));
    if (picking === step.id && key === 'game') box.append(gamePicker(step));
  }
  if (!type.fields.length) box.append(make('p', 'why', type.why));
  const more = NOTES[step.do]?.(step);
  if (more) box.append(make('p', 'why', more));
  box.append(...testField(step));
  const at = plan.steps.indexOf(step);
  const end = make('div', 'end');
  const move = (text, to, off) => { const b = make('button', 'btn', text, () => moveStep(step.id, to)); b.disabled = off; return b; };
  end.append(move('Fazer primeiro', 0, at === 0), move('↑ Subir', at - 1, at === 0), move('↓ Descer', at + 1, at === plan.steps.length - 1));
  box.append(end);
  return box;
}

function cycleOf(cycle) {
  const box = make('div', 'cycle');
  cycle.forEach((c, i) => {
    const chip = make('span', c.now ? 'now2' : c.ok ? 'ok' : '');
    chip.append(ico(c.icon), (c.ok ? '✓ ' : '') + c.name);
    if (i) box.append(make('em', '', '›'));
    box.append(chip);
  });
  return box;
}

function cardOf(step) {
  const type = TYPES[step.do];
  const card = make('div', 'pc' + (open === step.id ? ' open' : ''));
  card.dataset.id = step.id;
  const row = make('div', 'row1');
  const toggle = () => { open = open === step.id ? null : step.id; picking = null; notify('plano'); };
  const text = make('button', 'main2', null, toggle);
  text.setAttribute('aria-expanded', String(open === step.id));
  text.append(make('b', '', type.title(step)), make('span', 'sub'));
  const more = make('button', 'mini', open === step.id ? '▴' : '▾', toggle);
  more.setAttribute('aria-label', 'Ajustar ' + type.title(step));
  const out = make('button', 'mini', '✕', () => { const was = dropStep(step.id, { forget: true }); if (open === step.id) open = null; say('Tirei: ' + type.title(step) + '.', () => putBack(was)); });
  out.setAttribute('aria-label', 'Tirar ' + type.title(step));
  row.append(gripOf(step, card), faces(step), text, more, out);
  const track = make('div', 'track');
  track.append(make('i'));
  card.append(row, make('div', 'cyclebox'), track);
  if (open === step.id) card.append(editor(step, type));
  return card;
}
// O que muda sozinho enquanto roda: texto, barra e ciclo. O editor aberto não é refeito.
function freshen(card, first) {
  const step = findStep(card.dataset.id);
  if (!step) return;
  const v = viewOf(step);
  const why = estado.step === step.id ? '' : (estado.focus && stuckWhy(step)) || v.wait || '';
  const joined = estado.step !== step.id && !!estado.combo?.steps.has(step.id);
  card.classList.toggle('on', estado.step === step.id);
  card.classList.toggle('joined', joined);
  card.querySelector('.main2 b').textContent = TYPES[step.do].title(step);
  const sub = card.querySelector('.sub');
  sub.textContent = why ? (why.startsWith('Volto') ? '' : 'Por enquanto não dá: ') + why : (joined ? 'Junto nesta caçada · ' : '') + v.text;
  sub.classList.toggle('bad', !!why);
  const bar = card.querySelector('.track');
  bar.hidden = !Number.isFinite(v.part);
  bar.firstChild.style.width = Math.round(100 * Math.min(1, Math.max(0, v.part || 0))) + '%';
  const text = v.cycle && (first || open === step.id || estado.step === step.id) ? JSON.stringify(v.cycle) : '';
  const box = card.querySelector('.cyclebox');
  if (box.dataset.now !== text) { box.dataset.now = text; box.replaceChildren(...(text ? [cycleOf(v.cycle)] : [])); }
}

const MAIN = ['masterizar', 'upar', 'mapa', 'task', 'zerar', 'subir'];
let more = false;
function kinds() {
  const box = make('div', 'kinds');
  for (const [key, type] of Object.entries(TYPES).filter(([k]) => more || MAIN.includes(k)).sort(([a], [b]) => MAIN.indexOf(b) < 0 ? -1 : MAIN.indexOf(a) < 0 ? 1 : MAIN.indexOf(a) - MAIN.indexOf(b))) {
    const b = make('button', '', null, () => {
      adding = false;
      const [step] = addSteps([{ do: key, amount: type.amount ?? 0, mine: 1, ...(key === 'masterizar' && { dice: cfg.planDice }) }]);
      open = type.fields.length ? step.id : null;
      picking = ['who', 'game'].includes(type.fields[0]) ? step.id : null;
      drawn = '';
      notify('plano');
      reveal('.pc:last-child');
    });
    const text = make('span');
    text.append(make('b', '', type.name), make('small', '', type.why));
    b.append(ico(type.icon), text);
    box.append(b);
  }
  if (!more) box.append(make('button', 'link', 'Mais tipos…', () => { more = true; drawn = ''; notify('plano'); }));
  return box;
}

let page = null;
let drawn = '';
let running = null; // o passo que estava rodando
let shown = null; // o passo que já foi trazido para a tela
// Rola só a lista. scrollIntoView rolaria também a janela e esconderia o STOP.
function reveal(selector) {
  const node = page?.querySelector(selector);
  if (!node) return;
  const [box, view] = [node.getBoundingClientRect(), page.getBoundingClientRect()];
  if (box.bottom > view.bottom) page.scrollTop += Math.min(box.bottom - view.bottom + 8, box.top - view.top);
  else if (box.top < view.top) page.scrollTop -= view.top - box.top;
}
// Ao começar, a lista de passos volta a aparecer no lugar do que estava sendo escolhido.
export const tidyPlan = () => { adding = false; picking = null; };
export function planPage() {
  page = make('div', 'page');
  drawn = '';
  return page;
}
export function drawPlan() {
  if (!page?.isConnected || dragging) return;
  if (!player()) { page.replaceChildren(make('p', 'empty', 'Aguardando o jogo carregar...')); drawn = ''; return; }
  const sign = JSON.stringify([plan.steps.map((s) => ({ ...s, got: 0 })), open, picking, adding, estado.busy, skipSign()]);
  if (sign !== drawn) {
    drawn = sign;
    const at = page.scrollTop;
    const top = make('div', 'top');
    top.append(make('b', '', 'Sua fila'), make('button', 'link', 'Sugerir um passo', () => { let step = null; try { step = suggestOne(); } catch (_) { /* sem o motor do jogo */ } open = null; say(step ? TYPES[step.do].title(step) + ': ' + step.why : 'Não tenho o que sugerir agora.', step && (() => dropStep(step.id, { forget: true }))); }));
    const list = make('div', 'steps2');
    list.append(...plan.steps.map(cardOf));
    const add = button('add', null, adding ? 'Cancelar' : '+ Pôr na fila', () => { adding = !adding; more = false; notify('plano'); });
    page.replaceChildren(top, list, ...(plan.steps.length ? [] : [make('p', 'empty', 'A fila está vazia, e o bot não põe nada sozinho. Serve para deixar várias coisas em ordem. Para só caçar num mapa, use a aba Caçar.')]), add, ...(adding ? [kinds()] : []), ...(plan.steps.length && !adding ? [skipBlock()] : []));
    page.scrollTop = at;
    if (adding) reveal('.kinds');
    else if (open !== shown) reveal('.pc.open');
    shown = open;
  }
  const master = page.querySelectorAll('.pc');
  const first = plan.steps.find((s) => s.do === 'masterizar')?.id;
  for (const card of master) freshen(card, card.dataset.id === first);
  if (estado.step !== running) { running = estado.step; if (running && !open && !adding) reveal('.pc.on'); }
}
// O aviso com Desfazer, embaixo da lista.
export function toastBar() {
  if (!toast || Date.now() > toast.until) return null;
  const { text, undo } = toast;
  const bar = make('div', 'toast', text);
  bar.setAttribute('role', 'status');
  if (undo) bar.append(make('button', 'link', 'Desfazer', () => { undo(); toast = null; notify('plano'); }));
  return bar;
}
