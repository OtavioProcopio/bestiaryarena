// Janela principal: os objetivos ou o que está rodando, status e log.
import { stopAll } from '../automaticos.js';
import { SHORT, current, progressPanel } from './andamento.js';
import { openAutos, showAutos } from './automaticos.js';
import { GOALS, openGoal } from './batalhar.js';
import { exportDeck } from '../historico/exportar.js';
import { notify } from '../nucleo/avisos.js';
import { drinkPotion } from '../inventario/pocoes.js';
import { button, closeMenu, confirmAction, ico, make, openPanel, openWindow, place, root, small, windows } from './base.js';
import { openSettings } from './configuracoes.js';
import { askFuse, askScrolls, askSell } from './confirmacoes.js';
import { openDice } from './dados-stats.js';
import { openData } from './historico.js';
import { openStart } from './iniciar.js';
import { openItems } from './itens.js';
import { openMaps } from './mapas.js';
import { openTeams, worker } from './melhor-time.js';
import { openRanking } from './ranking.js';
import { openRules } from './regras.js';
import { openAwaken } from './despertar.js';
import { openPlan, openShop } from './roteiro.js';
import { openShiny } from './shiny.js';
import { cfg, defaults, saveConfig } from '../nucleo/config.js';
import { VERSION } from '../nucleo/constantes.js';
import { auto, count, estado, run } from '../nucleo/estado.js';
import { bestiary, readState, stock } from '../nucleo/jogo.js';
import { log, logLines } from '../nucleo/registro.js';
import { runQuick } from '../nucleo/tarefas.js';
import { keepOnStop } from '../objetivos/objetivos.js';

function showStatus() {
  openPanel('status', 'Status', (body) => { body.append(make('div', 'list')); });
  refresh();
}

const about = () => openPanel('about', 'Sobre', (body) => {
  body.append(
    make('p', '', 'BestiaryBot NG ' + VERSION + '. Homenagem ao TibiaBot NG, sem ligação com ele nem com o jogo.'),
    make('p', '', 'Funções adaptadas do Bestiary Arena Mod Loader (TheMegafuji, MathiasBynens) e do SuperMod Loader (Muhamad), licença MIT. Ícones e retratos são os do próprio jogo.'),
    make('p', '', 'STOP para o objetivo e deixa ligado o que você já tinha ligado. Outro STOP desliga tudo. Os automáticos voltam desligados quando a página recarrega.')
  );
});
// Item: [rótulo, ação, marcado?, ícone]; null é um separador.
const MENUS = {
  Batalhar: () => [
    ...GOALS.map(([kind, icon, name]) => [name + '...', () => openGoal(kind), undefined, icon]),
    null,
    ['Roteiro...', openPlan, undefined, 'quest'],
    ['Iniciar batalha...', openStart, undefined, 'fight'],
    ['Melhor time...', () => openTeams(), undefined, 'autosetup'],
    ['Meus mapas...', openMaps, undefined, 'boosted-map']
  ],
  Criaturas: () => [
    ['Melhores criaturas...', openRanking, undefined, 'star-tier-4'],
    ['Rodar stats (dados)...', () => openDice(), undefined, 'mini-dicemanipulator'],
    ['Vender criaturas...', askSell, undefined, 'goldpile'],
    ['Despertar e seladas...', openAwaken, undefined, 'star-tier-awaken'],
    ['Caça a shiny...', openShiny, undefined, 'shiny-star']
  ],
  Itens: () => [
    ['Melhorar itens...', openItems, undefined, 'equips'],
    ['Loja de melhorias...', openShop, undefined, 'goldpile'],
    null,
    ['Beber uma poção', () => runQuick('Poção', drinkPotion), undefined, 'stamina1'],
    ['Juntar pergaminhos...', askFuse, undefined, 'summonscroll3'],
    ['Usar pergaminhos...', askScrolls, undefined, 'summonscroll1']
  ],
  Bot: () => [
    ['Automáticos...', openAutos, undefined, 'autoplay'],
    ['O que não pode...', () => openRules(), undefined, 'no'],
    ['Configurações...', () => openSettings(), undefined, 'upgrades'],
    ['Dados...', () => openData(), undefined, 'graph'],
    ['Status', showStatus, undefined, 'monster-list'],
    null,
    ['Exportar deck...', exportDeck, undefined, 'bag'],
    ['Limpar log', () => { logLines.length = 0; renderLog(); }, undefined, 'refresh'],
    ['Restaurar padrões', () => confirmAction('Restaurar padrões', 'Todas as configurações voltam ao padrão. Seus dados e times guardados ficam.', [], 'Restaurar', () => { Object.assign(cfg, defaults, { left: cfg.left, top: cfg.top }); saveConfig(); log('Configurações restauradas.'); }), undefined, 'upgrades'],
    null,
    ['Sobre', about, undefined, 'info'],
    ['Sair', () => notify('sair'), undefined, 'no']
  ]
};

function dropdown(items, left, top, level) {
  root.querySelectorAll('.drop').forEach((d) => { if (Number(d.dataset.level) >= level) d.remove(); });
  const drop = make('div', 'drop');
  drop.dataset.level = level;
  drop.setAttribute('role', 'menu');
  for (const item of items) {
    if (!item) { drop.append(make('hr')); continue; }
    const [label, action, checked, icon] = item;
    const sub = Array.isArray(action);
    const entry = make('button');
    entry.setAttribute('role', checked === undefined ? 'menuitem' : 'menuitemcheckbox');
    if (checked !== undefined) entry.setAttribute('aria-checked', String(checked));
    const mark = make('span', '', icon ? null : checked ? '✓' : '');
    if (icon) mark.append(ico(icon));
    entry.append(mark, make('span', '', label), make('span', '', sub ? '▸' : checked ? '✓' : ''));
    const openSub = () => { const r = entry.getBoundingClientRect(); dropdown(action, r.right - 2, r.top - 3, level + 1); };
    entry.addEventListener('click', () => { if (sub) return openSub(); closeMenu(); action(); });
    entry.addEventListener('pointerenter', (e) => {
      if (e.pointerType !== 'mouse') return;
      if (sub) openSub();
      else root.querySelectorAll('.drop').forEach((d) => { if (Number(d.dataset.level) > level) d.remove(); });
    });
    drop.append(entry);
  }
  root.append(drop);
  place(drop, left, top);
}

function toggleMenu(name, button) {
  const same = estado.openMenu === name;
  closeMenu();
  if (same) return;
  estado.openMenu = name;
  button.classList.add('open');
  const r = button.getBoundingClientRect();
  dropdown(MENUS[name](), r.left, r.bottom, 1);
}

export function buildMain() {
  const win = openWindow('main', 'BestiaryBot NG', () => notify('sair'));
  const menu = make('div', 'menu');
  for (const name of Object.keys(MENUS)) {
    const entry = make('button', '', name, () => toggleMenu(name, entry));
    entry.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && estado.openMenu && estado.openMenu !== name) toggleMenu(name, entry); });
    menu.append(entry);
  }
  const main = make('div', 'main');
  const gauges = make('div', 'gauges');
  for (const [key, icon, name] of [['stamina', 'stamina', 'Stamina'], ['bestiary', 'creature', 'Vagas no bestiário'], ['scrolls', 'summonscroll1', 'Pergaminhos (tipos 1 a 5)'], ['potions', 'stamina1', 'Poções (tipos 1 a 5)'], ['gold', 'goldpile', 'Gold'], ['where', 'map', 'Mapa aberto']]) {
    const g = make('span');
    g.title = name;
    g.append(ico(icon), make('span', key, '-'));
    gauges.append(g);
  }
  const strip = make('div', 'strip keep');
  strip.append(make('i', 'led'), make('div', 'off'), make('button', 'btn stop', 'STOP', () => stopAll(undefined, keepOnStop())));
  const box = make('div', 'list log');
  box.setAttribute('role', 'log');
  win.style.width = '512px'; // fixa: texto longo no log não pode empurrar o STOP para baixo de outra janela
  win.append(menu, main, strip, box, gauges);
  drawMain();
  place(win, cfg.left, cfg.top);
}

// Parado, a janela pergunta para que batalhar. Rodando, vira o quadro do que está acontecendo.
function home() {
  const tiles = make('div', 'tiles');
  for (const [kind, icon, name, why] of GOALS) {
    const tile = button(kind === 'conta' ? 'big first' : 'big', icon, '', () => { closeMenu(); openGoal(kind); });
    const text = make('span');
    text.append(make('b', '', name), make('small', '', why));
    tile.append(text);
    tiles.append(tile);
  }
  const side = make('div', 'side');
  for (const [icon, name, action] of [['quest', 'Roteiro', openPlan], ['star-tier-4', 'Melhores', openRanking], ['autoplay', 'Automáticos', openAutos], ['graph', 'Histórico', () => openData()]]) side.append(button('btn', icon, name, () => { closeMenu(); action(); }));
  return [make('p', 'label', 'Batalhar para...'), tiles, side];
}
let shown = null;
function drawMain() {
  const main = windows.main?.querySelector('.main');
  if (!main) return;
  const task = current();
  if (task) main.replaceChildren(progressPanel(task, drawMain));
  else if (shown !== main) main.replaceChildren(...home());
  shown = task ? null : main;
  // Ao mudar de tamanho no celular, a janela continua encostada embaixo.
  if (small() && !windows.main.classList.contains('rolled')) place(windows.main, 0, innerHeight);
}

// A hora fica apagada, para a mensagem aparecer primeiro.
function logLine({ level, text }) {
  const [, time, rest] = /^(\d\d:\d\d:\d\d )?(.*)$/s.exec(text);
  const line = make('div', level);
  line.append(make('time', '', time || ''), rest);
  return line;
}

export function renderLog() {
  const box = windows.main?.querySelector('.log');
  if (!box) return;
  box.replaceChildren(...logLines.map((l) => logLine(l)));
  box.scrollTop = box.scrollHeight;
}

export function refresh() {
  const line = windows.main?.querySelector('.strip div');
  if (!line) return;
  // Com a janela aberta, o quadro já diz o que está rodando; recolhida, só sobra esta linha.
  const board = current();
  const full = windows.main.classList.contains('rolled') || !board || !!board.ended;
  const active = [...Object.keys(auto).filter((key) => auto[key]).map((key) => SHORT[key]), full && run.phase !== 'idle' && 'batalha', estado.testing ? 'teste no sandbox' : full && estado.busy && estado.doing, worker && 'calculando'].filter(Boolean);
  const busy = estado.busy || run.phase !== 'idle';
  line.textContent = active.length ? (full ? 'Ativo: ' : 'Ligados: ') + active.join(', ') : busy ? 'Rodando' : 'Parado';
  line.title = line.textContent;
  line.className = active.length || busy ? 'on' : 'off';
  windows.main.querySelector('.led').classList.toggle('lit', active.length > 0 || busy);
  windows.start?.redraw?.();
  showAutos();
  drawMain();
  const s = readState();
  const show = (v) => v ?? '?';
  const space = bestiary();
  const sumOf = (prefix) => [1, 2, 3, 4, 5].reduce((n, t) => n + stock(prefix + t), 0);
  const gauge = (key, text, bad) => { const g = windows.main.querySelector('.gauges .' + key); g.textContent = text; g.classList.toggle('bad', !!bad); };
  gauge('stamina', show(s?.stamina), false);
  gauge('bestiary', space ? space.have + '/' + space.size : '?', space?.full);
  gauge('scrolls', sumOf('summonScroll'), false);
  gauge('potions', sumOf('stamina'), false);
  gauge('gold', s?.gold == null ? '?' : s.gold.toLocaleString('pt-BR'), false);
  gauge('where', s?.map ?? '-', false);
  const list = windows.status?.querySelector('.list');
  if (!list) return;
  list.replaceChildren(...(!s ? ['Aguardando o estado do jogo...'] : [
    'Jogador: ' + s.name + ' | Gold: ' + show(s.gold),
    'Stamina: ' + show(s.stamina) + ' | Custo do mapa: ' + show(s.cost),
    'Mapa: ' + show(s.map) + ' | Modo: ' + show(s.mode),
    'Autoplay: ' + s.session + ' | Batalhas: ' + s.runs,
    'Poções (1 a 5): ' + [1, 2, 3, 4, 5].map((t) => stock('stamina' + t)).join(' / '),
    'Pergaminhos (1 a 5): ' + [1, 2, 3, 4, 5].map((t) => stock('summonScroll' + t)).join(' / '),
    'Nesta sessão: ' + count.potion + ' poções, ' + count.fused + ' fusões, ' + count.scrolls + ' pergaminhos',
    'Vendidas: ' + count.sold + ' por ' + count.gold + ' gold'
  ]).map((t) => make('div', '', t)));
}
