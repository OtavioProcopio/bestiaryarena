// O que se escolhe em Batalhar para masterizar: a criatura, com ou sem dados, e o caminho até o máximo.
import { Halt } from '../nucleo/erros.js';
import { engine } from '../batalha/motor.js';
import { leftovers, sellCreatures } from '../inventario/venda.js';
import { mapPicker } from './mapa.js';
import { confirmAction, creatureLine, face, ico, make, windows } from './base.js';
import { cfg, saveConfig } from '../nucleo/config.js';
import { RARITY_MANY, RARITY_NAMES } from '../nucleo/constantes.js';
import { big, pct, shortExp } from '../nucleo/formato.js';
import { genesOf, player, roomName, speciesName, stock } from '../nucleo/jogo.js';
import { runQuick } from '../nucleo/tarefas.js';
import { masteryList, missingText, title, upgradeTier } from '../treino/maestria.js';
import { copyCost, lockedText, pathCost, pathOf } from '../treino/copias.js';

// Onde caem as cópias que faltam e quanto deve custar, em média.
function copyOdds(x) {
  if (!x.missing) return x.done ? '' : 'Não falta nenhuma cópia.';
  const name = RARITY_NAMES[x.rarity];
  const better = player().monsters.some((m) => m.gameId === x.m.gameId && m.id !== x.m.id && genesOf(m) > genesOf(x.m)) ? ' Você tem outra com genes melhores que esta.' : '';
  const { dice, spare, best, wins, stamina } = copyCost(x);
  if (spare === x.missing) return 'Os dados resolvem as cópias que faltam com as repetidas que você já tem.' + better;
  if (!best) return 'Nenhum mapa aberto dá cópias.' + lockedText(x) + better;
  return (dice ? 'Com dados, qualquer uma que cair serve' + (spare ? ' e ' + spare + ' já dá(ão) para rolar' : '') + ': ' : 'Cópia ' + name + ': ') + pct(best.chance) + ' a cada vitória em ' + roomName(best.room.id) + (best.boosted ? ' (boosted)' : '') + '. Em média ' + big(wins) + ' vitórias, ' + big(stamina) + ' de stamina.' + better;
}

// Os dois jeitos de juntar as cópias, cada um com o custo médio do caminho inteiro.
function wayText(c, dice) {
  if (!c.missing) return 'Você já tem todas as cópias.';
  if (dice && c.dice === null) return 'Você não tem dados que sirvam.';
  if (c.stamina === null) return 'Nenhum mapa aberto dá esta criatura.';
  return (c.wins ? '~' + big(c.wins) + ' vitórias, ~' + big(c.stamina) + ' de stamina' : 'Sem gastar stamina') + (dice ? ', ~' + big(c.dice) + ' dados.' : ', nenhum dado.');
}
const pathLine = (s) => (s.need ? 'Tier ' + s.tier + ' para ' + (s.tier + 1) + ': ' : 'Tier 4: ') + (s.xp ? shortExp(s.xp) + ' de XP até o nível ' + s.cap : 'nível ' + s.cap + ' ok') +
  (s.need ? ', ' + s.have + ' de ' + s.need + ' cópias ' + RARITY_MANY[s.rarity] : '');

const QUEUE = 'fila';
export function masterForm(selected) {
  const plans = masteryList({ shinies: true });
  if (!plans.length) throw new Halt('Nenhuma criatura para masterizar.');
  const row = make('label', 'row', 'Qual');
  const pick = make('select', 'pick');
  for (const [value, text] of [...plans.map((x) => [x.m.id, title(x)]), [QUEUE, 'Todas, na ordem das melhores']]) { const o = make('option', '', text); o.value = value; pick.append(o); }
  if (plans.some((x) => x.m.id === selected)) pick.value = selected;
  row.append(pick);
  const hero = make('div', 'hero');
  const info = make('p');
  const meter = make('div', 'meter');
  const path = make('div', 'here path');
  const ways = make('div', 'cards');
  const odds = make('p', 'off');
  const warn = make('p', 'off');
  const near = make('div', 'nears');
  const one = make('div');
  const wayNotes = [1, 0].map((dice) => {
    const card = make('label', 'card');
    const input = make('input');
    Object.assign(input, { type: 'radio', name: 'dados', value: dice, checked: cfg.diceCopies === dice });
    input.addEventListener('change', () => { cfg.diceCopies = dice; saveConfig(); show(); });
    const note = make('span');
    card.append(input, ico(dice ? 'mini-dicemanipulator' : 'monster-list'), make('b', '', dice ? 'Com dados' : 'Sem dados'), note);
    ways.append(card);
    return [note, dice];
  });
  const diceHave = () => Array.from({ length: cfg.diceCopyTier }, (_, i) => stock('diceManipulator' + (i + 1))).reduce((a, b) => a + b, 0);
  const current = () => plans.find((x) => x.m.id === pick.value);
  const again = () => { if (windows.goal) windows.goal.reopen?.(pick.value); };
  const up = make('button', 'btn', 'Subir tier agora', () => {
    const x = current();
    const ids = x.copies.map((c) => c.id);
    confirmAction('Subir tier', speciesName(x.m) + ' vai para o tier ' + (x.tier + 1) + '. Estas criaturas serão consumidas e não voltam:',
      x.copies.map((c) => creatureLine(c, speciesName(c) + ' nv ' + globalThis.state.utils.expToCurrentLevel(c.exp) + ' - ' + genesOf(c) + '% de genes')), 'Consumir ' + ids.length,
      () => runQuick('Subir tier', (mine) => upgradeTier(x.m.id, ids, mine)).then(again));
  });
  const extra = make('button', 'btn', 'Vender sobras dela', () => {
    const x = current();
    const list = leftovers(x);
    const ids = list.map((m) => String(m.id));
    confirmAction('Vender sobras', 'Repetidas de ' + speciesName(x.m) + ' que não servem de cópia para os próximos tiers. Confira a lista:',
      list.map((m) => creatureLine(m, speciesName(m) + ' nv ' + globalThis.state.utils.expToCurrentLevel(m.exp) + ' - ' + genesOf(m) + '% de genes')), 'Vender ' + ids.length,
      () => runQuick('Venda', (mine) => sellCreatures(ids, ids.length, mine, 101)).then(again));
  });
  const map = mapPicker('masterRoom', () => current()?.m.id ?? null, () => show());
  const mapNote = make('p', 'off');
  function show() {
    const x = current();
    map.refresh();
    mapNote.hidden = !cfg.masterRoom;
    mapNote.textContent = (x ? 'Ela fica fixa no time, e as' : 'As') + ' outras vagas vão para quem também ganha XP. As cópias que não caem neste mapa eu busco em outro.';
    one.hidden = !x;
    up.hidden = !x?.ready;
    extra.hidden = !x || !leftovers(x).length;
    const costs = x ? wayNotes.map(([note, dice]) => { const c = pathCost(x, dice); note.textContent = wayText(c, dice); return c; }) : (wayNotes.forEach(([note, dice]) => { note.textContent = dice ? 'Fecham as cópias por último.' : 'Só cópia que cair na cor certa.'; }), null);
    warn.textContent = (x ? 'Consome cópias de ' + speciesName(x.m) : 'Uma depois da outra: primeiro quem já está pronta, depois a sequência das melhores. Consome cópias') + ' sem perguntar de novo. Ficam de fora: travadas, shiny, equipadas, treinadas, em time salvo, na creche ou com ' + cfg.protectGenes + '% de genes ou mais.';
    for (const n of near.children) n.classList.toggle('on', n.dataset.id === pick.value);
    if (!x) return;
    const { m } = x;
    const floor = x.tier ? globalThis.state.utils.expAtLevel(engine().caps[x.tier - 1]) : 0;
    const fill = make('i');
    fill.style.width = Math.round(100 * Math.min(1, Math.max(0, (m.exp - floor) / Math.max(1, m.exp + x.expLeft - floor)))) + '%';
    meter.replaceChildren(fill);
    hero.replaceChildren(face(m.gameId, genesOf(m), m.shiny), info);
    info.textContent = 'Agora ' + missingText(x) + '.';
    odds.textContent = copyOdds(x);
    const short = cfg.diceCopies && costs[0].dice > Math.min(cfg.diceMax, diceHave());
    path.replaceChildren(...pathOf(x).map((s) => make('div', '', pathLine(s))), ...(short ? [make('div', 'off', 'Dados que servem: ' + big(diceHave()) + ', até ' + cfg.diceMax + ' por vez. Quando acabarem, sigo sem dados.')] : []));
  }
  pick.addEventListener('change', show);
  // As que estão mais perto de evoluir, a um toque.
  const shinies = plans.filter((x) => x.m.shiny && !plans.slice(0, 4).includes(x)).slice(0, 2); // shiny sempre à mão
  for (const x of [...plans.slice(0, 4), ...shinies]) {
    const b = make('button', 'near', null, () => { pick.value = x.m.id; show(); });
    b.dataset.id = x.m.id;
    b.title = title(x) + ': ' + missingText(x);
    b.append(face(x.m.gameId, genesOf(x.m), x.m.shiny), speciesName(x.m) + (x.m.shiny ? ' shiny' : ''));
    near.append(b);
  }
  one.append(hero, meter, path);
  show();
  return {
    nodes: [make('p', 'label', 'Mais perto de evoluir'), near, row, map.row, mapNote, map.test, map.result, one, ways, warn],
    more: [odds, up, extra],
    goal: () => ({ kind: 'masterizar', id: pick.value === QUEUE ? null : pick.value, where: cfg.masterRoom })
  };
}
