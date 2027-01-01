// Janela principal: começar e parar, o plano, as suas criaturas e o menu com o resto.
import { stopAll } from '../automaticos.js';
import { openAutos, showAutos } from './automaticos.js';
import { exportDeck } from '../historico/exportar.js';
import { notify } from '../nucleo/avisos.js';
import { drinkPotion } from '../inventario/pocoes.js';
import { button, closeMenu, ico, make, openPanel, openWindow, place, root, small, windows } from './base.js';
import { openSettings } from './configuracoes.js';
import { askFuse, askScrolls, askSell } from './confirmacoes.js';
import { canHunt, drawHunt, goHunt, huntLabel, huntPage } from './cacar.js';
import { drawHerd, herdPage } from './criaturas.js';
import { applySize } from './tamanho.js';
import { openDice } from './dados-stats.js';
import { openAwaken } from './despertar.js';
import { openData } from './historico.js';
import { openItems } from './itens.js';
import { buildNub, drawNub } from './encolhido.js';
import { buildCorner, drawCorner, openLog } from './registro.js';
import { openMaps } from './mapas.js';
import { openTeams, worker } from './melhor-time.js';
import { clearToast, drawPlan, planPage, tidyPlan, toastBar } from './plano.js';
import { openShop, openTips } from './roteiro.js';
import { openShiny } from './shiny.js';
import { cfg, saveConfig } from '../nucleo/config.js';
import { VERSION } from '../nucleo/constantes.js';
import { auto, estado, run } from '../nucleo/estado.js';
import { big, shortExp } from '../nucleo/formato.js';
import { bestiary, readState, sessionActive } from '../nucleo/jogo.js';
import { calcNow } from '../nucleo/conta.js';
import { runQuick } from '../nucleo/tarefas.js';
import { keepOnStop, spent } from '../objetivos/objetivos.js';
import { plan } from '../plano/plano.js';
import { startPlan } from '../plano/rodar.js';

const SHORT = { potion: 'poção', fuse: 'juntar', open: 'abrir', sell: 'venda', care: 'creche', evolve: 'evolução', quest: 'quests' };

const about = () => openPanel('about', 'Sobre', (body) => {
  body.append(
    make('p', '', 'BestiaryBot NG ' + VERSION + '. Homenagem ao TibiaBot NG, sem ligação com ele nem com o jogo.'),
    make('p', '', 'Funções adaptadas do Bestiary Arena Mod Loader (TheMegafuji, MathiasBynens) e do SuperMod Loader (Muhamad), licença MIT. Ícones e retratos são os do próprio jogo.'),
    make('p', '', 'STOP para a caçada e deixa ligado o que você já tinha ligado. Outro STOP desliga tudo. Os automáticos voltam desligados quando a página recarrega.')
  );
});
// Tudo o que não é do dia a dia, num menu só: [título, [nome, ícone, ação]...]
const MENU = [
  ['Batalha', ['Melhor time', 'autosetup', () => openTeams()], ['Meus mapas', 'map', openMaps]],
  ['Criaturas', ['Rodar stats', 'mini-dicemanipulator', () => openDice()], ['Vender criaturas', 'goldpile', askSell], ['Despertar e seladas', 'star-tier-awaken', openAwaken], ['Caça a shiny', 'shiny-star', openShiny]],
  ['Itens', ['Melhorar itens', 'equips', openItems], ['Loja de melhorias', 'upgrades', openShop], ['Beber uma poção', 'stamina1', () => runQuick('Poção', drinkPotion)], ['Juntar pergaminhos', 'summonscroll3', askFuse], ['Usar pergaminhos', 'summonscroll1', askScrolls]],
  ['Bot', ['Tamanho da tela', 'upgrades', () => openSettings('screen')], ['Registro', 'monster-list', openLog], ['Dicas', 'quest', openTips], ['Automáticos', 'autoplay', openAutos], ['Histórico', 'graph', () => openData()], ['Exportar deck', 'bag', exportDeck], ['Sobre', 'info', about], ['Sair', 'no', () => notify('sair')]]
];
function toggleMenu(from) {
  const was = estado.openMenu;
  closeMenu();
  if (was) return;
  estado.openMenu = 'menu';
  from.classList.add('open');
  const drop = make('div', 'drop');
  drop.setAttribute('role', 'menu');
  for (const [title, ...items] of MENU) {
    const duo = make('div', 'duo');
    for (const [name, icon, action] of items) {
      const entry = button('', icon, make('span', '', name), () => { closeMenu(); action(); });
      entry.setAttribute('role', 'menuitem');
      duo.append(entry);
    }
    drop.append(make('p', 'head', title), duo);
  }
  root.append(drop);
  const r = from.getBoundingClientRect();
  place(drop, r.right - drop.offsetWidth, r.bottom + 6);
}

// Cada aba: montar a página, pôr em dia, e o botão de começar dela.
const PAGES = { cacar: [huntPage, drawHunt], criaturas: [herdPage, drawHerd], plano: [planPage, drawPlan] };
let shownTab = '';
function showTab(key) {
  cfg.tab = key;
  saveConfig();
  clearToast();
  refresh();
}
function drawTab() {
  const win = windows.main;
  for (const t of win.querySelectorAll('.tab')) t.setAttribute('aria-selected', String(t.dataset.key === cfg.tab));
  if (shownTab === cfg.tab && win.querySelector('.view').children.length) return;
  shownTab = cfg.tab;
  win.querySelector('.view').replaceChildren(PAGES[cfg.tab][0]());
}

export function buildMain() {
  if (!PAGES[cfg.tab]) cfg.tab = 'cacar';
  applySize();
  const win = openWindow('main', 'BestiaryBot NG', () => notify('sair'));
  win.classList.add('main');
  const bar = win.querySelector('.bar');
  const roll = bar.lastElementChild; // a principal não tem fechar: sair fica no menu, para não ser sem querer
  const tabs = make('div', 'tabrow');
  tabs.setAttribute('role', 'tablist');
  for (const [key, icon, name] of [['cacar', 'fight', 'Caçar'], ['criaturas', 'creature', 'Criaturas'], ['plano', 'quest', 'Fila']]) {
    const tab = button('tab', icon, name, () => { closeMenu(); showTab(key); });
    tab.dataset.key = key;
    tab.setAttribute('role', 'tab');
    tabs.append(tab);
  }
  const set = make('button', 'gear', '⚙', () => { closeMenu(); openSettings(); });
  set.setAttribute('aria-label', 'Configurações');
  set.title = 'Configurações e o que o bot nunca faz';
  bar.insertBefore(set, roll);
  roll.classList.add('roll');
  const more = make('button', 'dots', '⋯', () => toggleMenu(more));
  more.setAttribute('aria-label', 'Menu');
  bar.insertBefore(more, roll);

  const now = make('div', 'now keep');
  const line = make('div', 'go2');
  line.append(button('btn go wide', null, 'Começar', () => { closeMenu(); tidyPlan(); if (cfg.tab === 'plano') startPlan(); else goHunt(); tuck(); }), button('btn stop wide', null, 'STOP', () => stopAll(undefined, keepOnStop())));
  const log = make('button', 'btn logicon', null, openLog);
  log.setAttribute('aria-label', 'Registro');
  log.append(ico('monster-list'));
  line.append(log);
  const calc = make('div', 'meter calc');
  calc.append(make('i'));
  now.append(line, make('p', 'say'), calc, make('div', 'sum'));

  const gauges = make('div', 'gauges');
  for (const [key, icon, name] of [['stamina', 'stamina', 'Stamina'], ['bestiary', 'creature', 'Vagas usadas no bestiário'], ['gold', 'goldpile', 'Gold'], ['dust', 'dust', 'Poeira'], ['where', 'map', 'Mapa aberto']]) {
    const g = make('span');
    g.title = name;
    g.append(ico(icon), make('span', key, '-'));
    gauges.append(g);
  }
  win.append(tabs, now, make('div', 'view'), make('div', 'toastbox'), gauges);
  buildCorner();
  buildNub(() => stopAll(undefined, keepOnStop()));
  drawTab();
  PAGES[cfg.tab][1]();
  place(win, cfg.left, cfg.top);
}
// No celular, começou a rodar: encolhe na lateral para o jogo aparecer.
const tuck = () => { if (small()) windows.main.setRolled(true); };
const fit = () => { const win = windows.main; if (!small()) place(win, win.offsetLeft, win.offsetTop); };

// Conta em andamento: o que é e quanto já foi, na janela, na abinha e no canto.
export function drawCalc() {
  const win = windows.main;
  if (!win) return;
  const calc = calcNow();
  const bar = win.querySelector('.now .calc');
  bar.hidden = !calc;
  if (calc) {
    win.querySelector('.now .say').textContent = calc.what + (calc.step ? ' (' + calc.step + ')' : '') + ': ' + calc.percent + '%';
    win.querySelector('.now').classList.remove('idle', 'bare');
    bar.firstChild.style.width = calc.percent + '%';
    drawNub({ calc, state: 'on', text: '', stop: true });
  }
  drawCorner();
}

// O alto da janela: um botão só, o que está fazendo e o que já rendeu.
function drawNow() {
  const win = windows.main;
  const s = readState();
  const task = estado.task;
  const planning = estado.busy && !!task?.goal;
  const active = [...Object.keys(auto).filter((key) => auto[key]).map((key) => SHORT[key])];
  const busy = estado.busy || !!estado.quick || run.phase !== 'idle' || !!worker || !!(s && sessionActive(s));
  const go = win.querySelector('.now .go');
  go.hidden = busy || cfg.tab === 'criaturas';
  go.textContent = cfg.tab === 'plano' ? 'Começar' : huntLabel();
  go.disabled = cfg.tab === 'plano' ? !plan.steps.length && !cfg.queueRefill : !canHunt();
  win.querySelector('.now .stop').hidden = !busy && !active.length;
  const doing = estado.testing ? 'Testando no sandbox' : estado.busy ? (estado.doing && estado.doing !== task?.name ? estado.doing[0].toUpperCase() + estado.doing.slice(1) : task?.say || task?.name || '') : run.phase !== 'idle' ? 'Batalha em ' + (s?.map ?? 'andamento') : worker ? 'Calculando times' : '';
  const ended = !busy && task?.goal && task.ended && !task.ended.ok && task.ended.why !== 'Você parou.';
  const say = win.querySelector('.now .say');
  say.textContent = doing || (ended ? 'Parei: ' + task.ended.why : active.length ? 'Ligados: ' + active.join(', ') : cfg.tab === 'plano' ? 'Parado. Faço a fila de cima para baixo.' : 'Parado.');
  drawCalc();
  say.classList.toggle('bad', !!ended && !doing);
  // Parado e sem nada a dizer, no celular o espaço fica para o conteúdo.
  const idle = !calcNow() && !doing && !ended && !active.length;
  win.querySelector('.now').classList.toggle('idle', idle);
  win.querySelector('.now').classList.toggle('bare', idle && go.hidden && !busy);
  drawNub({ calc: calcNow(), state: ended ? 'bad' : busy ? 'on' : '', count: task?.goal ? spent(task).wins : '...', text: say.textContent, stop: busy || active.length > 0 });
  const sum = win.querySelector('.now .sum');
  sum.hidden = !task?.goal || !(planning || task.ended);
  if (sum.hidden) return;
  const x = spent(task);
  sum.replaceChildren(...[[x.wins + '/' + x.fights, 'vitórias'], [big(x.stamina), 'stamina'], [x.xp ? shortExp(x.xp) : '0', 'XP cada'], [String(x.drops), 'criaturas']].map(([value, name]) => { const cell = make('div', '', name); cell.prepend(make('b', '', value)); return cell; }));
}

export function refresh() {
  const win = windows.main;
  if (!win) return;
  drawNow();
  drawTab();
  if (!win.classList.contains('rolled')) { PAGES[cfg.tab][1](); }
  const bar = toastBar();
  const box = win.querySelector('.toastbox');
  if (box.textContent !== (bar?.textContent ?? '')) box.replaceChildren(...(bar ? [bar] : []));
  showAutos();
  const s = readState();
  const space = bestiary();
  const gauge = (key, text, bad) => { const g = win.querySelector('.gauges .' + key); g.textContent = text; g.classList.toggle('bad', !!bad); };
  gauge('stamina', s?.stamina ?? '?', false);
  gauge('bestiary', space ? space.have + '/' + space.size : '?', space?.full);
  gauge('gold', s?.gold == null ? '?' : s.gold.toLocaleString('pt-BR'), false);
  gauge('dust', big(globalThis.state?.player?.getSnapshot().context.dust || 0), false);
  gauge('where', s?.map ?? '-', false);
  if (win.offsetTop + win.offsetHeight > innerHeight) fit();
}
