// Aba Regras: o que o bot pode fazer e, em cada função, o que ele nunca faz. Marcou, está valendo.
import { button, face, ico, make } from './base.js';
import { openSettings } from './configuracoes.js';
import { picker } from './escolher.js';
import { setAuto } from '../automaticos.js';
import { notify } from '../nucleo/avisos.js';
import { cfg, saveConfig, splitNames } from '../nucleo/config.js';
import { auto } from '../nucleo/estado.js';
import { openRooms, player, roomName, speciesName } from '../nucleo/jogo.js';
import { BANS, banned, offRooms, setBan } from '../nucleo/proibicoes.js';

const ADJUST = { sell: 'sell', evolve: 'master', dice: 'dice', potion: 'potion', fuse: 'fuse', open: 'scroll', care: 'care' };
let page = null;
let drawn = '';
let picking = ''; // 'sell' | 'hunt'

function check(action, [key, text, , color]) {
  const label = make('label', 'ban');
  const box = make('input');
  Object.assign(box, { type: 'checkbox', checked: banned(action, key), name: action + '-' + key });
  box.addEventListener('change', () => { setBan(action, key, box.checked); notify('mudou'); });
  label.append(box, ...(color ? [make('i', 'dye r' + color)] : []), make('span', '', text));
  return label;
}
// Lista de nomes que você monta tocando: espécies que não vende, mapas em que o bot não vai.
function names(list, drop, add, label) {
  const box = make('div', 'names');
  for (const [key, node, text] of list) {
    const b = make('button', 'pill', null, () => drop(key));
    b.ariaLabel = 'Tirar ' + text;
    b.append(...(node ? [node] : []), text, make('span', 'x3', '×'));
    box.append(b);
  }
  box.append(make('button', 'link', label, add));
  return box;
}
function speciesList() {
  const names0 = splitNames(cfg.sellNever);
  const save = (l) => { cfg.sellNever = l.join(', '); saveConfig(); notify('mudou'); };
  const own = [...new Map(player().monsters.map((m) => [m.gameId, speciesName(m)])).entries()].sort((a, b) => a[1].localeCompare(b[1]));
  const nodes = [names(names0.map((n) => { const x = own.find(([, name]) => name.toLowerCase() === n); return [n, x && face(x[0], 0), x?.[1] ?? n]; }), (n) => save(names0.filter((y) => y !== n)), () => { picking = picking === 'sell' ? '' : 'sell'; notify('mudou'); }, '+ Nunca vender uma espécie')];
  if (picking === 'sell') nodes.push(picker(own.filter(([, n]) => !names0.includes(n.toLowerCase())).map(([id, name]) => ({ key: name, node: face(id, 0), name })), (name) => { picking = ''; save([...names0, name.toLowerCase()]); }, 'Procurar criatura'));
  return nodes;
}
function roomList() {
  const off = [...offRooms()];
  const save = (l) => { cfg.noRooms = l.join(','); saveConfig(); notify('mudou'); };
  const nodes = [names(off.map((id) => [id, null, roomName(id)]), (id) => save(off.filter((y) => y !== id)), () => { picking = picking === 'hunt' ? '' : 'hunt'; notify('mudou'); }, '+ Nunca ir a um mapa')];
  if (picking === 'hunt') nodes.push(picker(openRooms().filter((r) => !off.includes(r.id)).map((r) => ({ key: r.id, node: ico('map'), name: roomName(r.id), small: r.staminaCost + ' stamina' })), (id) => { picking = ''; save([...off, id]); }, 'Procurar mapa'));
  return nodes;
}

function card(action, rule) {
  const box = make('section', 'rule');
  const head = make('div', 'rhead');
  head.append(ico(rule.icon), make('b', '', rule.name));
  if (ADJUST[action]) { const b = button('icon', 'upgrades', '', () => openSettings(ADJUST[action])); b.ariaLabel = 'Ajustes de ' + rule.name; b.title = 'Limites e quantidades'; head.append(b); }
  const on = !rule.allow || !!cfg[rule.allow];
  if (rule.allow) {
    const t = make('button', 'toggle', null, () => { cfg[rule.allow] = Number(!cfg[rule.allow]); saveConfig(); if (!cfg[rule.allow] && auto[action]) setAuto(action, false, 'Você proibiu na aba Regras.'); notify('mudou'); });
    t.setAttribute('role', 'switch');
    t.setAttribute('aria-checked', String(on));
    t.ariaLabel = 'Deixar o bot: ' + rule.name;
    head.append(t);
  }
  box.append(head);
  if (!on) { box.append(make('p', 'hint', 'O bot não faz isto.')); return box; }
  const list = make('div', 'bans');
  list.append(...rule.list.map((x) => check(action, x)));
  box.append(make('p', 'hint', rule.ban + ':'), list, ...(rule.species ? speciesList() : []), ...(rule.rooms ? roomList() : []));
  if (rule.always) box.append(make('p', 'hint', rule.always));
  return box;
}

export function rulesPage() { page = make('div', 'page rules'); drawn = ''; return page; }
export function drawRules() {
  if (!page?.isConnected || !player()) return;
  const sign = JSON.stringify([cfg.bans, cfg.sellNever, cfg.noRooms, picking, Object.values(BANS).map((r) => r.allow && cfg[r.allow])]);
  if (sign === drawn) return;
  drawn = sign;
  const at = page.scrollTop;
  page.replaceChildren(make('p', 'hint lead', 'Marque o que o bot nunca pode fazer. Vale na hora, mesmo com o bestiário cheio: nesse caso ele avisa e não vende.'), ...Object.entries(BANS).map(([key, rule]) => card(key, rule)));
  page.scrollTop = at;
}
