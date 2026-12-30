// Janela Masterizar criatura.
import { Halt } from '../nucleo/erros.js';
import { engine } from '../batalha/motor.js';
import { leftovers, sellCreatures } from '../inventario/venda.js';
import { button, confirmAction, creatureLine, face, ico, make, openPanel } from './base.js';
import { cfg, saveConfig } from '../nucleo/config.js';
import { RARITY_NAMES } from '../nucleo/constantes.js';
import { big, pct, shortExp } from '../nucleo/formato.js';
import { genesOf, player, roomName, speciesName, stock } from '../nucleo/jogo.js';
import { log } from '../nucleo/registro.js';
import { runQuick, runTask } from '../nucleo/tarefas.js';
import { masteryList, missingText, title, upgradeTier } from '../treino/maestria.js';
import { copyCost, lockedText, pathCost, pathOf } from '../treino/copias.js';
import { sequence } from '../treino/ranking.js';
import { masterFully, train } from '../treino/treino.js';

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
  (s.need ? ', ' + s.have + ' de ' + s.need + ' cópias ' + RARITY_NAMES[s.rarity] + 's' : '');

export function openMastery(selected) {
  let plans;
  try { plans = masteryList(); } catch (error) { return log('Masterizar: ' + (error instanceof Halt ? error.message : 'erro ao ler as criaturas.'), 'bad'); }
  if (!plans.length) return log('Nenhuma criatura para masterizar.', 'warn');
  openPanel('mastery', 'Masterizar criatura', (body) => {
    const row = make('label', 'row', 'Criatura');
    const pick = make('select', 'pick');
    for (const x of plans) { const o = make('option', '', title(x)); o.value = x.m.id; pick.append(o); }
    if (plans.some((x) => x.m.id === selected)) pick.value = selected;
    row.append(pick);
    const hero = make('div', 'hero');
    const info = make('p');
    const meter = make('div', 'meter');
    const odds = make('p', 'off');
    const status = make('p', 'off');
    const list = make('div', 'list teams near-list');
    const path = make('div', 'here path');
    const ways = make('div', 'cards');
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
    const up = make('button', 'btn', 'Subir tier', () => {
      const x = current();
      const ids = x.copies.map((c) => c.id);
      confirmAction('Subir tier', speciesName(x.m) + ' vai para o tier ' + (x.tier + 1) + '. Estas criaturas serão consumidas e não voltam:',
        x.copies.map((c) => creatureLine(c, speciesName(c) + ' nv ' + globalThis.state.utils.expToCurrentLevel(c.exp) + ' - ' + genesOf(c) + '% de genes')), 'Consumir ' + ids.length,
        () => runQuick('Subir tier', (mine) => upgradeTier(x.m.id, ids, mine)).then(() => openMastery(x.m.id)));
    });
    const say = (text) => { status.textContent = text; };
    const start = async (name, fn) => {
      const id = pick.value;
      const ok = await runTask(name, (mine) => fn(id, say, mine));
      if (!ok) say('Parou. Veja o log.');
      return ok;
    };
    const go = make('button', 'btn', 'Só treinar', () => start('Treinar', train));
    const all = button('btn go', 'star-tier-4', 'Focar nela', () => {
      const x = current();
      confirmAction('Focar em ' + speciesName(x.m), 'Vou treinar ' + speciesName(x.m) + ' com vaga fixa no time, caçar as cópias dela e subir o tier em sequência, até o nível 50. As outras vagas treinam quem precisa de XP. Gasta stamina' + (cfg.diceCopies ? ', dados (até ' + cfg.diceMax + ') nas repetidas' : '') + ' e CONSOME cópias de ' + speciesName(x.m) + ' sem perguntar de novo. Não entram: travadas, shiny, equipadas, treinadas, em time salvo, na creche ou com ' + cfg.protectGenes + '% de genes ou mais.',
        ['Agora: ' + missingText(x), 'Limite: ' + cfg.masterBattles + ' batalhas'], 'Começar', () => start('Masterizar', masterFully).then((ok) => { if (ok) openMastery(x.m.id); }));
    });
    const extra = make('button', 'btn', 'Vender sobras', () => {
      const x = current();
      const list = leftovers(x);
      const ids = list.map((c) => String(c.id));
      confirmAction('Vender sobras', 'Estas ' + speciesName(x.m) + ' não servem mais para subir o tier da principal:',
        list.map((c) => creatureLine(c, speciesName(c) + ' nv ' + globalThis.state.utils.expToCurrentLevel(c.exp) + ' - ' + genesOf(c) + '% de genes')), 'Vender ' + ids.length,
        () => runQuick('Venda', (mine) => sellCreatures(ids, ids.length, mine, 101)).then(() => openMastery(x.m.id)));
    });
    const current = () => plans.find((x) => x.m.id === pick.value);
    const show = () => {
      const x = current();
      const { m } = x;
      const floor = x.tier ? globalThis.state.utils.expAtLevel(engine().caps[x.tier - 1]) : 0;
      const goalExp = m.exp + x.expLeft;
      const fill = make('i');
      fill.style.width = Math.round(100 * Math.min(1, Math.max(0, (m.exp - floor) / Math.max(1, goalExp - floor)))) + '%';
      meter.replaceChildren(fill);
      hero.replaceChildren(face(m.gameId, genesOf(m), m.shiny), info);
      odds.textContent = 'Agora: ' + copyOdds(x);
      const costs = wayNotes.map(([note, dice]) => { const c = pathCost(x, dice); note.textContent = wayText(c, dice); return c; });
      const short = cfg.diceCopies && costs[0].dice > Math.min(cfg.diceMax, diceHave());
      path.replaceChildren(...pathOf(x).map((s) => make('div', '', pathLine(s))), ...(short ? [make('div', 'off', 'Você tem ' + big(diceHave()) + ' dados que servem, e o limite por vez é ' + cfg.diceMax + ' (Configurações, Dados). Quando acabar, sigo sem dados.')] : []));
      info.textContent = title(x) + ': ' + missingText(x) + '.' + (x.need ? ' Cópias ' + RARITY_NAMES[x.rarity] + 's: ' + x.copies.length + ' de ' + x.need + '.' : '');
      up.disabled = !x.ready;
      go.disabled = x.ready;
      extra.disabled = !leftovers(x).length;
    };
    pick.addEventListener('change', show);
    list.append(make('div', 'head', 'Mais perto de evoluir'));
    for (const x of plans.slice(0, 12)) {
      const near = make('button', 'near ' + (x.ready ? 'on' : ''), null, () => { pick.value = x.m.id; show(); });
      near.append(face(x.m.gameId, genesOf(x.m), x.m.shiny), title(x) + ': ' + missingText(x));
      list.append(near);
    }
    const end = make('div', 'end');
    const queue = make('button', 'btn', 'Todas em fila', () => {
      confirmAction('Masterizar em fila', 'Vou na ordem da sequência das melhores criaturas: treino, junto cópias e subo o tier, uma depois da outra. Gasta stamina' + (cfg.diceCopies ? ', dados (até ' + cfg.diceMax + ') nas repetidas' : '') + ' e CONSOME cópias repetidas sem perguntar de novo. Não entram: travadas, shiny, equipadas, treinadas, em time salvo, na creche ou com ' + cfg.protectGenes + '% de genes ou mais.',
        [...sequence().filter((x) => x.plan && !x.blocked).slice(0, 6).map(({ plan }) => creatureLine(plan.m, title(plan) + ': ' + missingText(plan))), 'Limite: ' + cfg.masterBattles + ' batalhas'], 'Começar', () => runTask('Masterizar em fila', (mine) => masterFully(null, say, mine)).then(() => say('Parou. Veja o log.')));
    });
    end.append(extra, up, queue, go, all);
    body.append(row, hero, meter, path, make('p', 'off', 'Como juntar as cópias (custo médio até o tier 4; vale também para a evolução automática):'), ways, odds, list, status, end);
    show();
  });
}
