// Janela Caça a shiny.
import { data } from '../historico/batalhas.js';
import { SHINY, dropSpots } from '../historico/chances.js';
import { huntShiny, shinyScrolls } from '../inventario/pergaminhos.js';
import { button, confirmAction, face, make, openPanel } from './base.js';
import { openSettings } from './configuracoes.js';
import { cfg } from '../nucleo/config.js';
import { SCROLL_NAMES } from '../nucleo/constantes.js';
import { big, pct } from '../nucleo/formato.js';
import { bestiary, genesOf, openRooms, player, roomName, speciesName, stock } from '../nucleo/jogo.js';
import { log } from '../nucleo/registro.js';
import { runQuick } from '../nucleo/tarefas.js';

export function openShiny() {
  if (!player() || !globalThis.state.utils?.ROOMS) return log('Estado do jogo indisponível.', 'bad');
  const { getBoardMonstersFromRoomId } = globalThis.state.utils;
  const species = new Map();
  for (const room of openRooms()) try {
    for (const v of getBoardMonstersFromRoomId(room.id)) if (v.villain !== false) species.set(v.gameId, speciesName(v));
  } catch (_) { /* mapa sem dados */ }
  openPanel('shiny', 'Caça a shiny', (body) => {
    const mine = player().monsters.filter((m) => m.shiny);
    const have = make('div', 'hero');
    have.append(...mine.slice(0, 10).map((m) => face(m.gameId, genesOf(m), true)), mine.length ? 'Você tem ' + mine.length + ' shiny. O bot nunca vende nem consome.' : 'Você ainda não tem shiny.');
    const scrolls = shinyScrolls();
    const chance = 1 - (1 - SHINY.scroll) ** scrolls;
    const best = make('p', '', 'Pergaminho é o melhor caminho: 1 em 100 cada, seja qual for o tipo. Você tem ' + scrolls + ' até o tipo ' + SCROLL_NAMES[cfg.shinyTier] + ': ' + pct(chance) + ' de sair pelo menos um. Juntar pergaminhos diminui essa chance.');
    const row = make('label', 'row', 'Procurar uma espécie');
    const pick = make('select', 'pick');
    for (const [id, name] of [...species].sort((a, b) => a[1].localeCompare(b[1]))) { const o = make('option', '', name); o.value = id; pick.append(o); }
    row.append(pick);
    const hero = make('div', 'hero');
    const show = () => {
      const id = Number(pick.value);
      const [spot] = dropSpots(id);
      if (!spot) return hero.replaceChildren();
      const wins = 1 / (spot.chance * SHINY.battle);
      hero.replaceChildren(face(id, 0, true), make('p', '', 'Melhor mapa: ' + roomName(spot.room.id) + ', ' + pct(spot.chance) + ' de cair por vitória. Shiny em batalha é 1 em 100 mil drops: em média ' + big(wins) + ' vitórias e ' + big(wins * spot.room.staminaCost) + ' de stamina. Trate como sorte enquanto você upa.'));
    };
    pick.addEventListener('change', show);
    const won = data.batalhas.filter((b) => b.d);
    const luck = make('p', 'off', 'Até agora: ' + won.length + ' drops e ' + data.eventos.filter((e) => e.tipo === 'pergaminho').length + ' pergaminhos guardados, ' + (won.filter((b) => b.d.s).length + data.eventos.filter((e) => e.tipo === 'pergaminho' && e.s).length) + ' shiny. Raids dão 1 em 10 mil.');
    const go = button('btn', 'mini-summonscroll-shiny', 'Usar pergaminhos até sair', askShiny);
    go.disabled = !scrolls;
    const end = make('div', 'end');
    end.append(button('btn', 'upgrades', 'Configurar', () => openSettings('shiny')), go);
    body.append(have, best, row, hero, luck, end);
    show();
  });
}

function askShiny() {
  const lines = [];
  for (let tier = 1; tier <= cfg.shinyTier; tier++) if (stock('summonScroll' + tier)) lines.push(stock('summonScroll' + tier) + ' ' + SCROLL_NAMES[tier]);
  const total = Math.min(shinyScrolls(), cfg.shinyMax);
  if (!total) return log('Você não tem pergaminhos até o tipo ' + SCROLL_NAMES[cfg.shinyTier] + '.', 'warn');
  const room = bestiary();
  confirmAction('Caça a shiny', 'Usar até ' + total + ' pergaminhos, do menor para o maior, parando no primeiro shiny? A chance total é de ' + pct(1 - (1 - SHINY.scroll) ** total) + '. Pergaminho usado não volta.' +
    (room && room.size - room.have < total ? ' Só há ' + (room.size - room.have) + ' vagas no bestiário; paro quando encher.' : ''), lines, 'Usar', () => runQuick('Caça a shiny', huntShiny));
}
