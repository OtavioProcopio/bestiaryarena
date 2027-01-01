// Aba Caçar: o mapa, a porcentagem, o time e quantas batalhas. É a tela de todo dia.
import { face, ico, button, make } from './base.js';
import { picker } from './escolher.js';
import { BEST, floorsOf, roomOf, startHunt, tryFloors } from '../batalha/cacada.js';
import { boardSetup } from '../batalha/formacoes.js';
import { hasFloors, reached } from '../batalha/andares.js';
import { dropSpots, speciesIn } from '../historico/chances.js';
import { notify } from '../nucleo/avisos.js';
import { cfg, saveConfig } from '../nucleo/config.js';
import { RARITY_MANY } from '../nucleo/constantes.js';
import { Halt } from '../nucleo/erros.js';
import { estado } from '../nucleo/estado.js';
import { big } from '../nucleo/formato.js';
import { contextOf, genesOf, openRooms, player, roomName, roomNow, speciesName } from '../nucleo/jogo.js';
import { runTask } from '../nucleo/tarefas.js';
import { learnersNow } from '../treino/grupo.js';
import { masteryList } from '../treino/maestria.js';
import { xpOf } from '../treino/xp.js';

let page = null;
let drawn = '';
let picking = ''; // 'mapa' | 'fixa'
let who = ''; // criatura que tem de ir no time
let test = null; // { sign, text, tries, best, busy }
// Sem o motor do jogo carregado não dá para calcular XP e cópias, mas dá para escolher o mapa.
const safe = (read, or) => { try { return read(); } catch (_) { return or; } };
const plans = (opts) => safe(() => masteryList(opts), []);
const boostedId = () => contextOf('daily')?.boostedMap?.roomId;
const percent = (floor) => (100 + 20 * floor) + '%';

// O mapa escolhido aqui; sem escolha, o que está aberto no jogo.
export const huntRoom = () => !player() ? null : roomOf(cfg.huntRoom) ?? roomOf(roomNow()?.id) ?? null;
const pickOf = () => { const room = huntRoom(); const at = room && floorsOf(room).includes(cfg.huntAt) ? cfg.huntAt : BEST; return room && { room: room.id, at, team: cfg.huntTeam, who: cfg.huntTeam === 'mapa' ? '' : who, amount: cfg.huntAmount }; };
const signOf = (x) => JSON.stringify([x.room, x.at, x.team, x.who]);

export const huntLabel = () => { const x = pickOf(); return !x ? 'Escolha um mapa' : 'Caçar em ' + roomName(x.room) + (x.at >= 0 ? ' ' + percent(x.at) : ''); };
export const canHunt = () => !!pickOf();
export function goHunt(force = false) { const x = pickOf(); picking = ''; drawn = ''; if (x) startHunt({ ...x, force }); }
// Outra tela manda caçar: abre aqui já escolhido.
export function setHunt({ room = '', species = 0, creature = '' }) {
  const [spot] = species ? dropSpots(species).filter((x) => x.open) : [];
  cfg.huntRoom = room || spot?.room.id || cfg.huntRoom;
  who = creature;
  if (creature) cfg.huntTeam = 'xp';
  saveConfig();
  picking = '';
}
const change = (set) => { Object.assign(cfg, set); saveConfig(); notify('mudou'); };

function mapPicker() {
  const xp = (r) => (xpOf(r.id) || 0) / (r.staminaCost || 1);
  const cells = openRooms().sort((a, b) => Number(b.id === boostedId()) - Number(a.id === boostedId()) || xp(b) - xp(a)).map((r) => {
    const foes = [...speciesIn(r.id)];
    const faces = make('span', 'faces');
    faces.append(...foes.slice(0, 4).map((id) => face(id, 0)));
    return { key: r.id, node: faces, name: roomName(r.id), words: foes.map((gameId) => speciesName({ gameId })).join(' '), on: huntRoom()?.id === r.id, tag: r.id === boostedId() ? Object.assign(ico('boosted-map'), { title: 'Boosted de hoje' }) : null, small: [r.staminaCost + ' stamina', '~' + big(xpOf(r.id) || 0) + ' XP', reached(r.id) < 0 ? 'não zerado' : hasFloors() && 'até ' + percent(reached(r.id))].filter(Boolean).join(' · ') };
  });
  const box = picker(cells, (id) => { picking = ''; change({ huntRoom: id, huntAt: BEST }); }, 'Procurar mapa ou criatura');
  box.classList.add('rooms');
  return box;
}
function fixedPicker() {
  const all = plans({ shinies: true }).filter((x) => x.expLeft).sort((a, b) => Number(!!b.m.shiny) - Number(!!a.m.shiny) || genesOf(b.m) - genesOf(a.m));
  return picker(all.map((x) => ({ key: x.m.id, node: face(x.m.gameId, genesOf(x.m), x.m.shiny), name: speciesName(x.m), small: 'nv ' + x.level + ' · ' + genesOf(x.m) + '%', on: who === x.m.id })), (id) => { who = id; picking = ''; notify('mudou'); }, 'Procurar criatura');
}

// O que cai aqui e para que serve na sua conta.
function drops(room) {
  const box = make('div', 'falls');
  const wanted = new Map(plans({ shinies: true }).map((x) => [x.m.gameId, x]));
  for (const gameId of speciesIn(room.id)) {
    const x = wanted.get(gameId);
    const own = player().monsters.some((m) => m.gameId === gameId);
    const need = !own ? 'você não tem' : !x ? 'tier 4 ✓' : x.missing ? 'faltam ' + x.missing + ' ' + RARITY_MANY[x.rarity] : x.expLeft ? 'nv ' + x.level + '/' + x.cap : x.ready ? 'pode subir' : 'em dia';
    const cell = make('span', x?.missing || !own ? 'need' : '');
    cell.append(face(gameId, x ? genesOf(x.m) : 0), make('b', '', speciesName({ gameId })), make('small', '', need));
    box.append(cell);
  }
  return box;
}
function chips(name, options, value, onPick) {
  const box = make('div', 'chips');
  box.setAttribute('role', 'radiogroup');
  box.ariaLabel = name;
  for (const [key, text, small, title] of options) {
    const b = make('button', 'chip', text, () => onPick(key));
    b.dataset.key = key;
    b.setAttribute('role', 'radio');
    b.setAttribute('aria-checked', String(key === value));
    if (small) b.append(make('small', '', small));
    if (title) b.title = title;
    box.append(b);
  }
  return box;
}
const block = (title, ...nodes) => { const box = make('div', 'block'); box.append(make('h4', '', title), ...nodes); return box; };

async function runTest() {
  const x = pickOf();
  const sign = signOf(x);
  test = { sign, text: 'Calculando...', busy: true, tries: [] };
  notify('mudou');
  await runTask('Testar a caçada', async (mine) => {
    try {
      const r = await tryFloors(x, (text) => { test.text = text; notify('mudou'); }, mine);
      const win = r.tries.find((t) => t.floor === r.best)?.win ?? 0;
      test = { sign, tries: r.tries, best: r.best, low: win < cfg.copyChance, text: 'Em ' + percent(r.best) + ' vence ' + win + '% com ' + r.team.criaturas.map((c) => c.nome + ' ' + c.nivel).join(', ') + '.' };
    } catch (error) { if (!(error instanceof Halt)) throw error; test = { sign, tries: [], text: error.message }; }
  });
  if (test.busy) test = null;
  notify('mudou');
}

function floorBlock(room, x) {
  const list = floorsOf(room);
  const now = test?.sign === signOf(x) || test?.sign === signOf({ ...x, at: BEST }) ? test : null;
  const win = (f) => { const t = now?.tries.find((y) => y.floor === f); return t ? 'vence ' + t.win + '%' : ''; };
  const top = list.at(-1);
  const tip = !hasFloors() ? 'Para passar de 100%, compre a melhoria Andares em ⋯ > Loja de melhorias.'
    : room.id === boostedId() ? 'Boosted hoje: o jogo não deixa abrir andar novo nele.'
      : reached(room.id) < 0 ? 'Vença este mapa uma vez para abrir os 120%.' : top < 15 ? percent(Math.min(15, top + 1)) + ' abre quando você vencer ' + percent(top) + '.' : '';
  return block('Dificuldade', chips('Dificuldade', [[BEST, x.team === 'mapa' ? 'A que está no jogo' : 'A que mais rende', now?.best >= 0 ? percent(now.best) : ''], ...list.map((f) => [f, percent(f), win(f)])], x.at, (at) => change({ huntAt: at })), ...(tip ? [make('p', 'hint', tip)] : []));
}
function teamBlock(x) {
  const mapa = roomNow()?.id === x.room && boardSetup().length;
  const nodes = [chips('Time', [['xp', 'Mais XP'], ['rapido', 'Mais rápido'], ['mapa', 'O que pus no mapa', mapa ? mapa + ' criatura(s)' : '']], x.team, (team) => change({ huntTeam: team }))];
  if (x.team !== 'mapa') {
    const m = who && player().monsters.find((y) => y.id === who);
    const row = make('div', 'fixed');
    if (m) row.append(face(m.gameId, genesOf(m), m.shiny), make('span', '', speciesName(m) + ' vai sempre'), make('button', 'link', 'Tirar', () => { who = ''; notify('mudou'); }));
    row.append(make('button', 'link', m ? 'Trocar' : '+ Levar sempre uma criatura', () => { picking = picking === 'fixa' ? '' : 'fixa'; notify('mudou'); }));
    nodes.push(row);
    if (picking === 'fixa') nodes.push(fixedPicker());
  }
  return block('Time', ...nodes);
}
function amountBlock(x) {
  const nodes = [chips('Parar', [[0, 'Sem parar'], [1, 'Depois de…']], Number(x.amount > 0), (on) => change({ huntAmount: on ? x.amount || 50 : 0 }))];
  if (x.amount > 0) {
    const box = make('label', 'stepper');
    const input = make('input');
    Object.assign(input, { type: 'number', name: 'huntAmount', min: 1, max: 9999, value: x.amount });
    input.addEventListener('change', () => change({ huntAmount: Math.max(1, Math.min(9999, Math.round(Number(input.value)) || 1)) }));
    box.append(input, make('span', '', 'batalhas'));
    nodes.push(box);
  }
  return block('Parar', ...nodes);
}

export function huntPage() { page = make('div', 'page hunt'); drawn = ''; return page; }
export function drawHunt() {
  if (!page?.isConnected) return;
  if (!player()) { page.replaceChildren(make('p', 'empty', 'Aguardando o jogo carregar...')); drawn = ''; return; }
  const room = huntRoom();
  const x = pickOf();
  const sign = JSON.stringify([x, picking, test, estado.busy, room && [reached(room.id), hasFloors(), boostedId()], safe(() => learnersNow(true).length, 0), player().monsters.length, x?.team === 'mapa' && boardSetup().length]);
  if (sign === drawn) return;
  const typing = page.contains(page.getRootNode().activeElement) && page.getRootNode().activeElement?.tagName === 'INPUT';
  if (typing && drawn && !estado.busy) return; // não refaz a tela enquanto você digita
  drawn = sign;
  const at = page.scrollTop;
  const pick = make('button', 'mapbtn', null, () => { picking = picking === 'mapa' ? '' : 'mapa'; notify('mudou'); });
  pick.setAttribute('aria-expanded', String(picking === 'mapa'));
  const text = make('span', 'grow');
  text.append(make('b', '', room ? roomName(room.id) : 'Escolher o mapa'), make('small', '', room ? [room.staminaCost + ' de stamina', '~' + big(xpOf(room.id) || 0) + ' de XP cada', room.id === boostedId() && 'boosted hoje'].filter(Boolean).join(' · ') : 'Ou abra um mapa no jogo'));
  pick.append(ico('map'), text, make('span', 'swap', picking === 'mapa' ? 'Fechar' : 'Trocar'));
  const nodes = [pick];
  if (picking === 'mapa' || !room) nodes.push(mapPicker());
  if (room && picking !== 'mapa') {
    nodes.push(drops(room), floorBlock(room, x), teamBlock(x), amountBlock(x));
    const now = test && (test.sign === signOf(x)) ? test : null;
    const row = make('div', 'testrow');
    const go = button('btn', 'fight', 'Ver a chance antes', runTest);
    go.disabled = estado.busy;
    row.append(go, make('span', 'hint', 'Não gasta stamina.'));
    if (now?.low) row.append(button('btn', null, 'Caçar mesmo assim', () => goHunt(true)));
    nodes.push(row);
    if (now) nodes.push(make('p', 'hint tested' + (now.busy ? '' : now.low || !now.tries.length ? ' bad' : ' good'), now.text));
  }
  page.replaceChildren(...nodes);
  page.scrollTop = at;
}
