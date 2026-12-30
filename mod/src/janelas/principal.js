// Janela principal: menus, barra de ícones, status e log.
import { setAuto, stopAll } from '../automaticos.js';
import { farmBoosted, goToBoosted } from './boosted.js';
import { exportDeck } from '../historico/exportar.js';
import { notify } from '../nucleo/avisos.js';
import { drinkPotion } from '../inventario/pocoes.js';
import { button, closeMenu, confirmAction, ico, make, openPanel, openWindow, place, root, windows } from './base.js';
import { SECTIONS, openSettings } from './configuracoes.js';
import { askClear, askFuse, askScrolls, askSell } from './confirmacoes.js';
import { openDice } from './dados-stats.js';
import { openGroup } from './grupo.js';
import { openData } from './historico.js';
import { openStart } from './iniciar.js';
import { openItems } from './itens.js';
import { openMaps } from './mapas.js';
import { openMastery } from './maestria.js';
import { openTeams, worker } from './melhor-time.js';
import { openRanking } from './ranking.js';
import { openAwaken, openPlan, openShop } from './roteiro.js';
import { openShiny } from './shiny.js';
import { cfg, defaults, saveConfig } from '../nucleo/config.js';
import { AUTO_NAMES, SCROLL_NAMES, VERSION } from '../nucleo/constantes.js';
import { auto, count, estado, run } from '../nucleo/estado.js';
import { bestiary, readState, stock } from '../nucleo/jogo.js';
import { log, logLines } from '../nucleo/registro.js';
import { runQuick } from '../nucleo/tarefas.js';

function showStatus() {
  openPanel('status', 'Status', (body) => { body.append(make('div', 'list')); });
  refresh();
}

// Item: [rótulo, ação, marcado?] ou submenu [rótulo, lista]; null é um separador.
const MENUS = {
  Main: () => [
    ['Dados...', () => openData(), undefined, 'graph'],
    ['Status', showStatus, undefined, 'monster-list'],
    ['Exportar deck...', exportDeck, undefined, 'bag'],
    ['Limpar log', () => { logLines.length = 0; renderLog(); }, undefined, 'refresh'],
    null,
    ['Restaurar padrões', () => confirmAction('Restaurar padrões', 'Todas as configurações voltam ao padrão. Seus dados e times guardados ficam.', [], 'Restaurar', () => { Object.assign(cfg, defaults, { left: cfg.left, top: cfg.top }); saveConfig(); log('Configurações restauradas.'); }), undefined, 'upgrades'],
    null,
    ['Sair', () => notify('sair'), undefined, 'no']
  ],
  Options: () => [
    ['Poção automática', () => setAuto('potion', !auto.potion), auto.potion, 'stamina3'],
    ['Juntar pergaminhos', () => setAuto('fuse', !auto.fuse), auto.fuse, 'summonscroll3'],
    ['Abrir pergaminhos (' + SCROLL_NAMES[cfg.openTier] + (cfg.openTier < 5 ? ' ou melhor)' : ')'), () => setAuto('open', !auto.open), auto.open, 'summonscroll5'],
    ['Venda automática', () => setAuto('sell', !auto.sell), auto.sell, 'goldpile'],
    ['Creche automática', () => setAuto('care', !auto.care), auto.care, 'daycare'],
    ['Evolução automática', () => setAuto('evolve', !auto.evolve), auto.evolve, 'up'],
    ['Quests automáticas', () => setAuto('quest', !auto.quest), auto.quest, 'quest'],
    null,
    ['Configurar', SECTIONS.map(([key, icon, name]) => [name + '...', () => openSettings(key), undefined, icon])]
  ],
  Tools: () => [
    ['Iniciar batalha...', openStart, undefined, 'fight'],
    null,
    ['Roteiro...', openPlan, undefined, 'quest'],
    ['Loja de melhorias...', openShop, undefined, 'goldpile'],
    ['Despertar e runas...', openAwaken, undefined, 'star-tier-awaken'],
    null,
    ['Melhor time...', () => openTeams(), undefined, 'autosetup'],
    ['Melhores criaturas...', openRanking, undefined, 'star-tier-4'],
    ['Masterizar criatura...', () => openMastery(), undefined, 'star-tier-4'],
    ['Treinar em grupo...', openGroup, undefined, 'creature'],
    ['Rodar stats (dados)...', () => openDice(), undefined, 'mini-dicemanipulator'],
    ['Melhorar itens...', openItems, undefined, 'equips'],
    ['Caça a shiny...', openShiny, undefined, 'shiny-star'],
    null,
    ['Beber uma poção', () => runQuick('Poção', drinkPotion), undefined, 'stamina1'],
    ['Juntar pergaminhos...', askFuse, undefined, 'summonscroll3'],
    ['Usar pergaminhos...', askScrolls, undefined, 'summonscroll1'],
    ['Vender criaturas...', askSell, undefined, 'goldpile']
  ],
  Map: () => [['Meus mapas...', openMaps, undefined, 'map'], null, ['Ir para o mapa boosted', goToBoosted, undefined, 'boosted-map'], ['Farmar o boosted com o melhor time', farmBoosted, undefined, 'autoplay'], null, ['Zerar fases...', askClear, undefined, 'map']],
  Help: () => [
    ['Sobre', () => openPanel('about', 'Sobre', (body) => {
      body.append(
        make('p', '', 'BestiaryBot NG ' + VERSION + '. Homenagem ao TibiaBot NG, sem ligação com ele nem com o jogo.'),
        make('p', '', 'Funções adaptadas do Bestiary Arena Mod Loader (TheMegafuji, MathiasBynens) e do SuperMod Loader (Muhamad), licença MIT. Ícones e retratos são os do próprio jogo.'),
        make('p', '', 'STOP desliga tudo. Os automáticos voltam desligados quando a página recarrega.')
      );
    }), undefined, 'info']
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

const SHORT = { potion: 'Poção', fuse: 'Juntar', open: 'Abrir', sell: 'Venda', care: 'Creche', evolve: 'Evolução', quest: 'Quests' };
export function buildMain() {
  const win = openWindow('main', 'BestiaryBot NG', () => notify('sair'));
  const menu = make('div', 'menu');
  for (const name of Object.keys(MENUS)) {
    const entry = make('button', '', name, () => toggleMenu(name, entry));
    entry.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && estado.openMenu && estado.openMenu !== name) toggleMenu(name, entry); });
    menu.append(entry);
  }
  const tools = make('div', 'tools');
  const tool = (icon, name, action, autoKey, short = name) => {
    const node = make('button', 'tool', null, () => { closeMenu(); action(); });
    node.title = name;
    node.setAttribute('aria-label', name);
    if (autoKey) node.dataset.auto = autoKey;
    node.append(ico(icon), make('small', '', short)); // o nome só aparece no celular, onde não há dica ao passar o mouse
    return node;
  };
  const toggle = (icon, key) => tool(icon, AUTO_NAMES[key] + ' (liga e desliga)', () => setAuto(key, !auto[key]), key, SHORT[key]);
  const group = (label, ...nodes) => { const g = make('div', 'group'); g.append(make('span', '', label), ...nodes); return g; };
  tools.append(
    group('Automáticos', toggle('stamina3', 'potion'), toggle('summonscroll3', 'fuse'), toggle('summonscroll5', 'open'), toggle('goldpile', 'sell'), toggle('daycare', 'care'), toggle('up', 'evolve'), toggle('quest', 'quest')),
    group('Caça', tool('boosted-map', 'Farmar o boosted', farmBoosted, undefined, 'Boosted'), tool('map', 'Zerar fases', askClear), tool('creature', 'Treinar em grupo', openGroup, undefined, 'Em grupo'), tool('star-tier-4', 'Melhores criaturas', openRanking, undefined, 'Melhores')),
    group('Coleção', tool('mini-dicemanipulator', 'Rodar stats (dados)', () => openDice(), undefined, 'Dados'), tool('equips', 'Melhorar itens', openItems, undefined, 'Itens'), tool('shiny-star', 'Caça a shiny', openShiny, undefined, 'Shiny')),
    group('Bot', tool('graph', 'Dados', () => openData(), undefined, 'Histórico'), tool('upgrades', 'Configurações', () => openSettings(), undefined, 'Ajustes'))
  );
  const main = make('div', 'main');
  const big = (className, icon, label, action) => { const node = button('big ' + className, icon, label, () => { closeMenu(); action(); }); main.append(node); };
  big('go', 'fight', 'Iniciar', openStart);
  big('', 'quest', 'Roteiro', openPlan);
  big('', 'autosetup', 'Melhor time', () => openTeams());
  big('', 'map', 'Mapas', openMaps);
  const gauges = make('div', 'gauges');
  for (const [key, icon, name] of [['stamina', 'stamina', 'Stamina'], ['bestiary', 'creature', 'Vagas no bestiário'], ['scrolls', 'summonscroll1', 'Pergaminhos (tipos 1 a 5)'], ['potions', 'stamina1', 'Poções (tipos 1 a 5)'], ['gold', 'goldpile', 'Gold'], ['where', 'map', 'Mapa aberto']]) {
    const g = make('span');
    g.title = name;
    g.append(ico(icon), make('span', key, '-'));
    gauges.append(g);
  }
  const strip = make('div', 'strip keep');
  strip.append(make('i', 'led'), make('div', 'off'), make('button', 'btn stop', 'STOP', () => stopAll()));
  const box = make('div', 'list log');
  box.setAttribute('role', 'log');
  win.style.width = '512px'; // fixa: texto longo no log não pode empurrar o STOP para baixo de outra janela
  win.append(menu, main, tools, strip, box, gauges);
  place(win, cfg.left, cfg.top);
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
  const active = [auto.potion && 'poção', auto.fuse && 'juntar', auto.open && 'abrir', auto.sell && 'venda', auto.care && 'creche', auto.evolve && 'evolução', auto.quest && 'quests', run.phase !== 'idle' && 'batalha', estado.testing ? 'teste no sandbox' : estado.busy && estado.doing, worker && 'calculando'].filter(Boolean);
  line.textContent = active.length ? 'Ativo: ' + active.join(', ') : 'Parado';
  line.title = line.textContent;
  line.className = active.length ? 'on' : 'off';
  windows.main.querySelector('.led').classList.toggle('lit', active.length > 0);
  windows.start?.redraw?.();
  for (const node of windows.main.querySelectorAll('[data-auto]')) node.setAttribute('aria-pressed', String(auto[node.dataset.auto]));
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
