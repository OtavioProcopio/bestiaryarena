// A lista de mapas dos objetivos de treino e o teste do time, sem gastar stamina.
import { button, make } from './base.js';
import { cfg, saveConfig } from '../nucleo/config.js';
import { openRooms, roomName } from '../nucleo/jogo.js';
import { runTask } from '../nucleo/tarefas.js';
import { BOOSTED, boostedRoom, tryPicked } from '../treino/escolhido.js';

// key: onde a escolha fica guardada. idNow: a criatura fixa do momento, ou null.
// canTest: dá para testar esta escolha?
export function mapPicker(key, idNow, onChange, canTest = () => true) {
  const row = make('label', 'row');
  const select = make('select', 'pick-map');
  select.name = key;
  const today = boostedRoom();
  const text = (r) => roomName(r.id) + ' (' + r.staminaCost + ' de stamina)';
  const options = [['', 'O bot escolhe'], ...(today || cfg[key] === BOOSTED ? [[BOOSTED, 'Boosted de hoje' + (today ? ': ' + roomName(today.id) : ' (fechado para você)')]] : []),
    ...openRooms().map((r) => [r.id, text(r)]).sort((a, b) => a[1].localeCompare(b[1]))];
  for (const [value, label] of options) { const o = make('option', '', label); o.value = value; select.append(o); }
  if (!options.some(([value]) => value === cfg[key])) cfg[key] = '';
  select.value = cfg[key];
  row.append(make('span', '', 'Mapa'), select);
  const result = make('p', 'here tested');
  const say = (t) => { result.textContent = t; };
  const test = button('btn', 'sandbox', 'Testar sem gastar stamina', async () => {
    test.disabled = true;
    result.hidden = false;
    const ok = await runTask('Testar time', async (mine) => say(await tryPicked({ where: cfg[key], id: idNow() }, say, mine)));
    if (!ok) say('Não deu para testar. Veja o motivo no log.');
    test.disabled = false;
  });
  const refresh = () => { test.hidden = !cfg[key] || !canTest(); result.hidden = true; };
  select.addEventListener('change', () => { cfg[key] = select.value; saveConfig(); refresh(); onChange?.(); });
  refresh();
  return { row, test, result, refresh };
}
