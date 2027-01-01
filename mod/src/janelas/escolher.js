// Grade para escolher criaturas, espécies ou itens, com busca. Usada pelo editor do plano e pela aba Criaturas.
import { make } from './base.js';

// cells: [{ key, node, name, small, tag, on }]. onPick(key).
export function cellOf({ node, name, small, tag, mark, on, key }, onPick) {
  const cell = make('button', 'cell', null, () => onPick(key));
  cell.setAttribute('aria-pressed', String(!!on));
  cell.title = name;
  cell.append(node, make('b', '', name), make('small', '', small || ''));
  if (tag) { tag.classList.add('tag'); cell.append(tag); }
  if (mark) cell.append(make('span', 'mark', mark));
  return cell;
}

export function picker(cells, onPick, hint = 'Procurar') {
  const box = make('div', 'picker');
  const row = make('div', 'find');
  const find = make('input');
  Object.assign(find, { type: 'search', placeholder: hint });
  find.setAttribute('aria-label', hint);
  const grid = make('div', 'grid');
  const draw = () => {
    const words = find.value.trim().toLowerCase();
    const list = cells.filter((c) => (c.name + ' ' + (c.words ?? '')).toLowerCase().includes(words));
    grid.replaceChildren(...(list.length ? list.map((c) => cellOf(c, onPick)) : [make('p', 'off', cells.length ? 'Nada com esse nome.' : 'Nada para escolher agora.')]));
  };
  find.addEventListener('input', draw);
  row.append(find);
  box.append(row, grid);
  draw();
  return box;
}
