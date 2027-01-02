// Janela Melhorar itens.
import { farmItem, forge, forgeCost, forgePair, itemSpots, rankItems } from '../inventario/itens.js';
import { button, closeWindow, confirmAction, ico, make, openPanel, restore } from './base.js';
import { STAT_NAMES } from '../nucleo/constantes.js';
import { big, pct } from '../nucleo/formato.js';
import { hasFlag, itemName, player, roomName } from '../nucleo/jogo.js';
import { log } from '../nucleo/registro.js';
import { runQuick, runTask } from '../nucleo/tarefas.js';

export function openItems() {
  if (!Array.isArray(player()?.equips)) return log('Não consegui ler seus itens.', 'bad');
  if (restore('items')) return;
  openPanel('items', 'Melhorar itens', (body) => {
    const status = make('p', '', 'Qual item, um tier acima, mais ajuda os seus times? Testo todos sem gastar nada.');
    const box = make('div', 'list teams');
    const info = make('p');
    const say = (text) => { status.textContent = text; };
    let ranked = [];
    let current = null;
    const up = button('btn', 'up', 'Melhorar', () => {
      const { e } = current;
      const pair = forgePair(e);
      confirmAction('Melhorar item', 'Os dois itens somem e viram um T' + (e.tier + 1) + ', por ' + forgeCost(e.tier) + ' de poeira (você tem ' + (player().dust || 0) + '). Não dá para desfazer.' +
        (pair.stat !== e.stat ? ' ATENÇÃO: os atributos são diferentes, então o jogo sorteia qual dos dois fica.' : ''), [itemName(e), itemName(pair)], 'Juntar os 2',
        () => runQuick('Melhorar item', (mine) => forge(e.id, pair.id, mine)).then((ok) => { if (ok) { closeWindow('items'); openItems(); } }));
    });
    const farm = button('btn', 'fight', 'Buscar o par', () => runTask('Buscar item', (mine) => farmItem(current.e.gameId, say, mine), { mode: 'farmar' }).then((ok) => say(ok ? 'Pronto. Analise de novo.' : 'Parou. Veja o log.')));
    const pick = (item) => {
      current = item;
      const { e } = item;
      const pair = forgePair(e);
      const cost = forgeCost(e.tier);
      const dust = player().dust || 0;
      const [spot] = itemSpots(e.gameId);
      const wins = spot && Math.ceil(1 / spot.chance);
      info.textContent = itemName(e) + ' para T' + (e.tier + 1) + ': ' + (pair ? 'você já tem o par (' + itemName(pair) + ')' : 'falta outro ' + itemName({ ...e, stat: '' })) + ', e custa ' + cost + ' de poeira (você tem ' + dust + ').' +
        (spot ? ' Cai em ' + roomName(spot.room.id) + (spot.boosted ? ' (boosted' + (spot.stat ? ', sempre com ' + (STAT_NAMES[spot.stat] ?? spot.stat) : '') + ')' : '') + ': ' + pct(spot.chance) + ' por vitória, em média ' + big(wins) + ' vitórias e ' + big(wins * spot.room.staminaCost) + ' de stamina, de qualquer tier.' : ' Nenhum mapa aberto dá este item hoje.');
      up.hidden = farm.hidden = false;
      up.disabled = !pair || dust < cost || !hasFlag('forge');
      farm.disabled = !spot;
      box.querySelectorAll('.near').forEach((n) => n.classList.toggle('on', n.dataset.id === String(e.id)));
    };
    const show = () => {
      box.replaceChildren(make('div', 'head', 'Do que mais ajuda para o que menos ajuda'), ...ranked.map((item) => {
        const { e, best } = item;
        const change = Math.round(best.from * 100) !== Math.round(best.to * 100) ? 'vitória de ' + Math.round(best.from * 100) + '% para ' + Math.round(best.to * 100) + '% em ' + roomName(best.roomId) : item.gain > 0.01 ? 'vence um pouco mais rápido' : 'quase não muda';
        const row = make('button', 'near', null, () => pick(item));
        row.dataset.id = e.id;
        row.append(ico(forgePair(e) ? 'yes' : 'equips'), itemName(e) + ': ' + change + ' (em ' + item.rooms + ' mapa' + (item.rooms > 1 ? 's' : '') + ')');
        return row;
      }));
      if (ranked.length) pick(ranked[0]); else box.append(make('div', 'off', 'Seus times não usam itens que ainda possam subir.'));
    };
    up.hidden = farm.hidden = true;
    const go = button('btn go', 'graph', 'Analisar', async () => {
      const ok = await runQuick('Analisar itens', async (mine) => { ranked = await rankItems(say, mine); });
      say(ok ? 'Pronto. Escolha um item para ver o que falta.' : 'Parou. Veja o log.');
      if (ok) show();
    });
    const end = make('div', 'end');
    end.append(farm, up, go);
    body.append(status, box, info, end);
  }, null, { calc: true });
}
