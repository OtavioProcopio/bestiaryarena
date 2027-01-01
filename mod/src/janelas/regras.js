// As regras de uma função dentro de Configurações: se o bot pode fazer e, com caixinhas, o que ele nunca faz.
// Cada toque já grava. saved() avisa a janela.
import { face, ico, make } from './base.js';
import { picker } from './escolher.js';
import { setAuto } from '../automaticos.js';
import { cfg, saveConfig, splitNames } from '../nucleo/config.js';
import { auto } from '../nucleo/estado.js';
import { openRooms, player, roomName, speciesName } from '../nucleo/jogo.js';
import { BANS, banned, offRooms, setBan } from '../nucleo/proibicoes.js';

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

// { node, reset }
export function ruleBlock(action, saved) {
  const rule = BANS[action];
  const box = make('div', 'rule');
  const now = () => ({ on: !rule.allow || !!cfg[rule.allow], marks: new Map(rule.list.map(([key]) => [key, banned(action, key)])), species: splitNames(cfg.sellNever), rooms: [...offRooms()] });
  const draft = now();
  let picking = false;
  const commit = () => { save(); draw(); saved(); };
  const toggle = () => { picking = !picking; draw(); };

  function speciesList() {
    const own = [...new Map((player()?.monsters ?? []).map((m) => [m.gameId, speciesName(m)])).entries()].sort((a, b) => a[1].localeCompare(b[1]));
    const set = (list) => { draft.species = list; picking = false; commit(); };
    const nodes = [names(draft.species.map((n) => { const x = own.find(([, name]) => name.toLowerCase() === n); return [n, x && face(x[0], 0), x?.[1] ?? n]; }), (n) => set(draft.species.filter((y) => y !== n)), toggle, '+ Nunca vender uma espécie')];
    if (picking) nodes.push(picker(own.filter(([, n]) => !draft.species.includes(n.toLowerCase())).map(([id, name]) => ({ key: name, node: face(id, 0), name })), (name) => set([...draft.species, name.toLowerCase()]), 'Procurar criatura'));
    return nodes;
  }
  function roomList() {
    const set = (list) => { draft.rooms = list; picking = false; commit(); };
    const nodes = [names(draft.rooms.map((id) => [id, null, roomName(id)]), (id) => set(draft.rooms.filter((y) => y !== id)), toggle, '+ Nunca ir a um mapa')];
    if (picking) nodes.push(picker(openRooms().filter((r) => !draft.rooms.includes(r.id)).map((r) => ({ key: r.id, node: ico('map'), name: roomName(r.id), small: r.staminaCost + ' stamina' })), (id) => set([...draft.rooms, id]), 'Procurar mapa'));
    return nodes;
  }
  function draw() {
    const nodes = [];
    if (rule.allow) {
      const row = make('div', 'row');
      const t = make('button', 'toggle', null, () => { draft.on = !draft.on; commit(); });
      t.setAttribute('role', 'switch');
      t.setAttribute('aria-checked', String(draft.on));
      t.ariaLabel = 'Deixar o bot: ' + rule.name;
      row.append(make('span', '', 'O bot pode fazer isto sozinho'), t);
      nodes.push(row);
    }
    if (draft.on) {
      const list = make('div', 'bans');
      for (const [key, text, , color] of rule.list) {
        const label = make('label', 'ban');
        const check = make('input');
        Object.assign(check, { type: 'checkbox', checked: draft.marks.get(key), name: action + '-' + key });
        check.addEventListener('change', () => { draft.marks.set(key, check.checked); save(); saved(); });
        label.append(check, ...(color ? [make('i', 'dye r' + color)] : []), make('span', '', text));
        list.append(label);
      }
      nodes.push(make('h4', '', rule.ban + ':'), list, ...(rule.species ? speciesList() : []), ...(rule.rooms ? roomList() : []));
      if (rule.always) nodes.push(make('p', 'hint', rule.always));
    }
    box.replaceChildren(...nodes);
  }
  function save() {
    if (rule.allow) { cfg[rule.allow] = Number(draft.on); if (!draft.on && auto[action]) setAuto(action, false, 'Você proibiu nas Configurações.'); }
    for (const [key, on] of draft.marks) if (on !== banned(action, key)) setBan(action, key, on);
    if (rule.species) cfg.sellNever = draft.species.join(', ');
    if (rule.rooms) cfg.noRooms = draft.rooms.join(',');
    saveConfig();
  }
  draw();
  return { node: box, reset() { draft.on = action !== 'squeeze'; draft.marks = new Map(rule.list.map(([key, , on]) => [key, !!on])); commit(); } };
}
