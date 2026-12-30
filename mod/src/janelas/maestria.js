// Janela Masterizar criatura.
import { Halt } from '../nucleo/erros.js';
import { engine } from '../batalha/motor.js';
import { dropSpots } from '../historico/chances.js';
import { copyTiers, rollable } from '../inventario/dados-stats.js';
import { leftovers, sellCreatures } from '../inventario/venda.js';
import { confirmAction, creatureLine, face, make, openPanel } from './base.js';
import { cfg } from '../nucleo/config.js';
import { RARITY_NAMES } from '../nucleo/constantes.js';
import { big, pct } from '../nucleo/formato.js';
import { genesOf, player, roomName, speciesName } from '../nucleo/jogo.js';
import { log } from '../nucleo/registro.js';
import { runQuick, runTask } from '../nucleo/tarefas.js';
import { masteryList, missingText, title, upgradeTier } from '../treino/maestria.js';
import { lockedText, masterFully, train } from '../treino/treino.js';

// Onde caem as cópias que faltam e quanto deve custar, em média.
function copyOdds(x) {
  if (!x.missing) return x.done ? '' : 'Não falta nenhuma cópia.';
  const name = RARITY_NAMES[x.rarity];
  const better = player().monsters.some((m) => m.gameId === x.m.gameId && m.id !== x.m.id && genesOf(m) > genesOf(x.m)) ? ' Você tem outra com genes melhores que esta.' : '';
  const dice = copyTiers().length > 0;
  const [best] = dropSpots(x.m.gameId, dice ? null : x.rarity);
  const spare = dice ? Math.min(x.missing, rollable(x).length) : 0;
  if (spare === x.missing) return 'Os dados resolvem as cópias que faltam com as repetidas que você já tem.' + better;
  if (!best?.open) return 'Nenhum mapa aberto dá cópias.' + lockedText(x) + better;
  const wins = (x.missing - spare) / best.chance;
  return (dice ? 'Com dados, qualquer uma que cair serve' + (spare ? ' e ' + spare + ' já dá(ão) para rolar' : '') + ': ' : 'Cópia ' + name + ': ') + pct(best.chance) + ' a cada vitória em ' + roomName(best.room.id) + (best.boosted ? ' (boosted)' : '') + '. Em média ' + big(Math.ceil(wins)) + ' vitórias, ' + big(Math.ceil(wins * best.room.staminaCost)) + ' de stamina.' + better;
}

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
    const list = make('div', 'list teams');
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
    const go = make('button', 'btn', 'Treinar', () => start('Treinar', train));
    const all = make('button', 'btn', 'Até o máximo', () => {
      const x = current();
      confirmAction('Masterizar até o máximo', 'Vou treinar ' + speciesName(x.m) + ', juntar cópias e subir o tier em sequência, até o nível 50. Gasta stamina' + (cfg.diceCopies ? ', dados (até ' + cfg.diceMax + ') nas repetidas' : '') + ' e CONSOME cópias de ' + speciesName(x.m) + ' sem perguntar de novo. Não entram: travadas, shiny, equipadas, treinadas, em time salvo, na creche ou com ' + cfg.protectGenes + '% de genes ou mais.',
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
      odds.textContent = copyOdds(x);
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
      confirmAction('Masterizar em fila', 'Vou sempre na criatura mais perto de evoluir: treino, junto cópias e subo o tier, uma depois da outra. Gasta stamina' + (cfg.diceCopies ? ', dados (até ' + cfg.diceMax + ') nas repetidas' : '') + ' e CONSOME cópias repetidas sem perguntar de novo. Não entram: travadas, shiny, equipadas, treinadas, em time salvo, na creche ou com ' + cfg.protectGenes + '% de genes ou mais.',
        [...plans.slice(0, 6).map((x) => creatureLine(x.m, title(x) + ': ' + missingText(x))), 'Limite: ' + cfg.masterBattles + ' batalhas'], 'Começar', () => runTask('Masterizar em fila', (mine) => masterFully(null, say, mine)).then(() => say('Parou. Veja o log.')));
    });
    end.append(extra, up, go, all, queue);
    body.append(row, hero, meter, odds, list, status, end);
    show();
  });
}
