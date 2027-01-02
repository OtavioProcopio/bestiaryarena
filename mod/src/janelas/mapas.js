// Janela Meus mapas: a chance em cada mapa aberto e o que falta onde ainda não dá para vencer.
import { inSeries } from '../nucleo/conta.js';
import { whatIsMissing } from '../batalha/analise.js';
import { loadMaps, searchTeams } from '../batalha/times.js';
import { button, closeWindow, goTab, ico, make, openPanel, restore, windows } from './base.js';
import { cfg } from '../nucleo/config.js';
import { Halt } from '../nucleo/erros.js';
import { gotoRoom, openRooms, player, roomName } from '../nucleo/jogo.js';
import { log } from '../nucleo/registro.js';
import { runTask } from '../nucleo/tarefas.js';

const EACH_SECONDS = 8;
const known = (room, maps) => maps[room.id]?.v ?? null;

export function resultText({ agora, chance, falta }) {
  if (falta === null) return ['Nem com tudo no máximo e as criaturas despertadas o bot achou um time que vença. Aqui a posição decide: vale testar à mão ou ver um vídeo.'];
  if (!falta.length) return ['Já dá para vencer: ' + agora + '%.'];
  return ['Para passar de ' + agora + '% para cerca de ' + chance + '%:', ...falta];
}

function goFight(room) {
  try { gotoRoom(room.id); } catch (error) { return log(error instanceof Halt ? error.message : 'Não consegui abrir o mapa.', 'warn'); }
  cfg.huntRoom = '';
  closeWindow('maps');
  goTab('cacar');
}

let quit = false; // fechou a janela: termina o mapa de agora e para
export function openMaps() {
  if (!player()) return log('Estado do jogo indisponível.', 'bad');
  if (restore('maps')) return;
  openPanel('maps', 'Meus mapas', (body) => {
    const maps = loadMaps();
    // Primeiro os que travam, depois os que faltam calcular, e por fim os que já vencem.
    const order = (room) => { const v = known(room, maps); return v === null ? 1 : v < cfg.clearChance ? 0 : 2; };
    const rooms = openRooms().sort((a, b) => order(a) - order(b) || (known(a, maps) ?? 0) - (known(b, maps) ?? 0));
    const missing = rooms.filter((room) => known(room, maps) === null);
    const hard = rooms.filter((room) => order(room) === 0).length;
    const status = make('p', '', (rooms.length - missing.length) + ' de ' + rooms.length + ' mapas calculados.' + (hard ? ' Em ' + hard + ' você ainda não vence ' + cfg.clearChance + '%.' : ''));
    const box = make('div', 'list steps');
    const redraw = () => { if (!windows.maps) return; const away = windows.maps.classList.contains('mini'); closeWindow('maps'); if (!away) openMaps(); };
    const analyse = (room) => runTask('O que falta em ' + roomName(room.id), async (mine) => {
      const r = await whatIsMissing(room.id, (text) => { status.textContent = roomName(room.id) + ': ' + text; }, mine);
      for (const line of resultText(r)) log(roomName(room.id) + ': ' + line, r.falta?.length === 0 ? 'good' : 'warn');
    }).then(redraw);
    for (const room of rooms) {
      const info = maps[room.id];
      const row = make('div', 'step');
      const text = make('div');
      const state = order(room);
      text.append(make('b', '', roomName(room.id) + (player().rooms?.[room.id] ? '' : ' (não zerado)')),
        make('p', '', info ? 'Vence ' + info.v + '%' + (info.t ? ', em ' + info.t + ' ticks' : '') + '. ' + room.staminaCost + ' de stamina. Calculado em ' + new Date(info.em).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) + '.' : 'Ainda não calculado.'));
      if (info && 'falta' in info && state === 0) for (const line of resultText({ agora: info.v, chance: info.com, falta: info.falta })) text.append(make('p', 'need', line));
      row.append(make('i', 'dot ' + ['bad', '', 'good'][state]), text, state === 0 ? button('btn', null, 'O que falta', () => analyse(room)) : button('btn', 'fight', 'Lutar', () => goFight(room)));
      box.append(row);
    }
    const all = button('btn', 'refresh', missing.length ? 'Calcular os ' + missing.length + ' que faltam' : 'Calcular todos de novo', () => {
      const list = missing.length ? missing : rooms;
      quit = false;
      runTask('Calcular mapas', async (mine) => {
        for (const [i, room] of inSeries(list)) { if (quit) return; await searchTeams(room.id, 'seguranca', () => { status.textContent = (i + 1) + ' de ' + list.length + ', ' + roomName(room.id) + '. STOP para, e o que já foi fica guardado.'; }, mine, { seconds: EACH_SECONDS, enough: () => quit }); }
        log(list.length + ' mapa(s) calculado(s).', 'good');
      }).then(redraw);
    });
    const end = make('div', 'end');
    end.append(make('span', 'off grow', 'Cerca de ' + Math.max(1, Math.ceil((missing.length || rooms.length) * (EACH_SECONDS + 1) / 60)) + ' min. Não gasta stamina.'), all);
    body.append(status, box, end);
    if (!rooms.length) box.append(ico('map'), 'Nenhum mapa aberto.');
  }, () => { quit = true; }, { calc: true });
}
