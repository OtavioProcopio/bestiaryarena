// Janela Dados.
import { data, roomStats } from '../historico/batalhas.js';
import { geneOdds } from '../historico/chances.js';
import { exportData } from '../historico/exportar.js';
import { button, face, ico, make, openPanel, tabs } from './base.js';
import { openShiny } from './shiny.js';
import { RARITY_NAMES } from '../nucleo/constantes.js';
import { big, when } from '../nucleo/formato.js';
import { rarityOf, roomName, speciesName } from '../nucleo/jogo.js';

// [tipo, nome no filtro, ícone para o que não tem criatura]
const KINDS = [['venda', 'Vendas', 'goldpile'], ['espremida', 'Espremidas', 'goldpile'], ['consumo', 'Consumidas no tier', 'up'], ['tier', 'Subidas de tier', 'up'], ['dado', 'Dados', 'mini-dicemanipulator'], ['pergaminho', 'Pergaminhos abertos', 'summonscroll5'],
  ['juntou', 'Pergaminhos juntados', 'summonscroll3'], ['poção', 'Poções', 'stamina3'], ['creche', 'Creche', 'daycare'], ['item', 'Itens', 'equips'], ['runa', 'Runas e pedras', 'star-tier-awaken'], ['compra', 'Loja', 'goldpile'], ['recompensa', 'Recompensas', 'quest']];
const OLD_NAMES = { venda: 'Vendeu', consumo: 'Consumiu', pergaminho: 'Pergaminho virou' };
// Os registros antigos não guardavam o texto pronto.
const eventText = (e) => e.x ?? OLD_NAMES[e.tipo] + ' ' + speciesName({ gameId: e.g }) + (e.n ? ' nv ' + e.n : '') + ' ' + (e.q ?? '?') + '%' + (e.s ? ' SHINY' : '');
const averages = (list) => list.reduce((a, b) => a + b, 0) / (list.length || 1);

export function openData(first = 'mapas') {
  let current = first;
  let kind = '';
  const win = openPanel('data', 'Histórico', (body) => {
    const sum = make('div', 'sum');
    const list = make('div', 'list wide');
    const note = make('p', 'off');
    const draw = () => {
      const all = data.batalhas;
      const drops = all.filter((b) => b.d && b.d.q !== null);
      const box = (value, label) => { const d = make('div'); d.append(make('b', '', value), label); return d; };
      const stamina = all.reduce((n, b) => n + b.c, 0);
      sum.replaceChildren(
        box(big(all.length), 'batalhas'), box(all.length ? Math.round(100 * averages(all.map((b) => b.w))) + '%' : '-', 'vitórias'),
        box(big(stamina), 'de stamina'), box(drops.length ? Math.round(averages(drops.map((b) => b.d.q))) + '%' : '-', 'genes, em média'));
      const top = list.scrollTop;
      list.replaceChildren(...(all.length || current === 'historico' ? views[current](drops) : [make('div', 'off', 'Nada guardado ainda. Cada batalha que terminar com o bot aberto entra aqui, mesmo as que você jogar na mão.')]));
      list.scrollTop = top;
      note.textContent = { mapas: 'Ordenado por XP por stamina. A XP é por criatura do time.', genes: 'O esperado vem da regra de genes do jogo para os mapas onde você lutou.', historico: 'Tudo o que o bot gastou, vendeu, consumiu ou ganhou neste aparelho.' }[current];
    };
    const views = {
      mapas: () => {
        const table = make('table');
        const row = (cells, tag) => { const tr = make('tr'); tr.append(...cells.map((c) => make(tag, '', c))); return tr; };
        table.append(row(['Mapa', 'Lutas', 'Vitórias', 'XP/st.', 'Gold/st.', 'Criaturas'], 'th'));
        const per = (value, s) => (s.stamina ? big(value / s.stamina) : '-');
        for (const s of [...roomStats().values()].sort((a, b) => b.xp / (b.stamina || 1) - a.xp / (a.stamina || 1))) {
          table.append(row([roomName(s.id) + (s.floor ? ' andar ' + s.floor : '') + (s.boosted ? ' (boosted)' : ''), s.n, Math.round(100 * s.wins / s.n) + '%', per(s.xp, s), per(s.gold, s), s.drops], 'td'));
        }
        return [table];
      },
      genes: (drops) => {
        const got = [0, 0, 0, 0, 0, 0];
        const hoped = [0, 0, 0, 0, 0, 0];
        for (const b of drops) {
          got[rarityOf(b.d.q)]++;
          // Nível do inimigo daquela espécie no mapa; com vários níveis, a média das chances.
          let foes = [];
          try { foes = globalThis.state.utils.getBoardMonstersFromRoomId(b.m).filter((v) => v.gameId === b.d.g && v.villain !== false); } catch (_) { /* mapa sumiu */ }
          for (const v of foes.length ? foes : [{ level: 0 }]) geneOdds(v.level || 0, !!b.b).forEach((p, i) => { hoped[i] += p / (foes.length || 1); });
        }
        const most = Math.max(1, ...got, ...hoped);
        const box = make('div', 'bars');
        ['abaixo de 40%', ...RARITY_NAMES.slice(1)].forEach((name, i) => {
          const line = make('div');
          const meter = make('span', 'meter');
          const fill = make('i');
          fill.style.width = 100 * got[i] / most + '%';
          meter.append(fill);
          line.append(make('span', '', name), meter, make('span', '', got[i] + ' (esperado: ' + hoped[i].toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + ')'));
          box.append(line);
        });
        const best = [...drops].sort((a, b) => b.d.s - a.d.s || b.d.q - a.d.q).slice(0, 20);
        return [box, make('div', 'head', 'Melhores que caíram'), ...best.map((b) => {
          const line = make('div', 'line');
          line.append(face(b.d.g, b.d.q, b.d.s), speciesName({ gameId: b.d.g }) + ' ' + b.d.q + '%' + (b.d.s ? ' SHINY' : '') + ', ' + roomName(b.m) + ', ' + when(b.t));
          return line;
        })];
      },
      historico: () => {
        const today = data.eventos.filter((e) => new Date(e.t).toDateString() === new Date().toDateString());
        const sold = today.filter((e) => e.tipo === 'venda');
        const gold = sold.reduce((n, e) => n + (e.o || 0), 0);
        const pick = make('select');
        pick.setAttribute('aria-label', 'O que mostrar');
        for (const [key, name] of [['', 'Tudo'], ...KINDS]) { const o = make('option', '', name); o.value = key; pick.append(o); }
        pick.value = kind;
        pick.addEventListener('change', () => { kind = pick.value; draw(); });
        const head = make('div', 'row');
        head.append(make('b', 'head', 'Hoje: ' + sold.length + ' vendida(s)' + (gold ? ' por ' + big(gold) + ' gold' : '') + ', ' + today.filter((e) => e.tipo === 'consumo').length + ' consumida(s)'), pick);
        const lines = data.eventos.filter((e) => !kind || e.tipo === kind).reverse().slice(0, 300).map((e) => {
          const line = make('div', 'line');
          line.append(e.g ? face(e.g, e.q, e.s) : ico(KINDS.find(([k]) => k === e.tipo)?.[2] ?? 'info'), when(e.t) + ' ' + eventText(e));
          return line;
        });
        return [head, ...(lines.length ? lines : [make('div', 'off', 'Nada disso ainda.')])];
      }
    };
    const nav = tabs([['mapas', 'map', 'Mapas'], ['genes', 'grade', 'Genes'], ['historico', 'hourglass', 'Histórico']], (key) => { current = key; draw(); });
    const end = make('div', 'end');
    end.append(button('btn', 'shiny-star', 'Caça a shiny', () => openShiny()), button('btn', 'graph', 'Exportar CSV', exportData));
    body.append(nav.bar, sum, list, note, end);
    nav.pick(first);
    body.draw = draw;
  });
  win.redraw = win.querySelector('.body').draw;
}
