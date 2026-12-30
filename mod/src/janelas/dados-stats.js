// Janela Rodar stats.
import { Halt } from '../nucleo/erros.js';
import { bestRoll, canRoll, copyTiers, rarityTop, rollCopies, rollUntil, rollable } from '../inventario/dados-stats.js';
import { button, confirmAction, creatureLine, face, ico, make, openPanel, tabs } from './base.js';
import { cfg } from '../nucleo/config.js';
import { DICE_NAMES, RARITY_FROM, RARITY_NAMES } from '../nucleo/constantes.js';
import { big, pct } from '../nucleo/formato.js';
import { genesOf, player, speciesName, stock } from '../nucleo/jogo.js';
import { log } from '../nucleo/registro.js';
import { runQuick } from '../nucleo/tarefas.js';
import { masteryList, title } from '../treino/maestria.js';

export function openDice(selected) {
  let plans;
  try { plans = masteryList().filter((x) => x.missing && rollable(x).length); } catch (error) { return log('Dados: ' + (error instanceof Halt ? error.message : 'erro ao ler as criaturas.'), 'bad'); }
  openPanel('dice', 'Rodar stats', (body) => {
    const have = make('div', 'gauges');
    for (let t = 1; t <= 5; t++) { const g = make('span'); g.title = DICE_NAMES[t] + ': rola ' + (6 - t) + (t < 5 ? ' genes' : ' gene'); g.append(ico('mini-dicemanipulator'), DICE_NAMES[t] + ' ' + stock('diceManipulator' + t)); have.append(g); }
    const area = make('div');
    const showCopies = () => {
      area.replaceChildren(make('p', '', 'Rola as repetidas fracas até ficarem na cor que a principal pede para subir de tier. Assim quase toda cópia que cai serve.'));
      const list = make('div', 'list teams');
      if (!plans.length) list.append(make('div', 'off', 'Nenhuma repetida para rolar agora.'));
      for (const x of plans) {
        const spare = rollable(x);
        const uses = Math.min(spare.length, x.missing);
        const roll = bestRoll(spare[0], RARITY_FROM[x.rarity], rarityTop(x.rarity), copyTiers());
        const row = make('button', 'near', null, () => {
          if (!roll) return log('Você não tem dados do tipo permitido em Configurações > Dados.', 'warn');
          confirmAction('Rodar cópias', 'Vou rolar ' + speciesName(x.m) + ' até ' + uses + ' ficar(em) ' + RARITY_NAMES[x.rarity] + '. Gasta em média ' + big(Math.ceil(uses / roll.chance)) + ' dados, no máximo ' + cfg.diceMax + '. Os genes antigos se perdem. A principal (' + genesOf(x.m) + '%) não é rolada.',
            spare.slice(0, uses).map((c) => creatureLine(c, speciesName(c) + ' - ' + genesOf(c) + '% de genes')), 'Rodar', () => runQuick('Dados', (mine) => rollCopies(x.m.id, cfg.diceMax, mine)).then(() => openDice()));
        });
        row.append(face(x.m.gameId, genesOf(x.m), x.m.shiny), title(x) + ': ' + uses + ' de ' + x.missing + ' ' + RARITY_NAMES[x.rarity] + '(s) que faltam, ' + (roll ? pct(roll.chance) + ' por dado' : 'sem dados'));
        list.append(row);
      }
      area.append(list);
    };
    const showOne = () => {
      const inCare = new Set(player().daycareSlots?.map((d) => String(d?.monsterId)));
      const all = player().monsters.filter((m) => canRoll(m) && !inCare.has(String(m.id))).sort((a, b) => speciesName(a).localeCompare(speciesName(b)) || genesOf(b) - genesOf(a));
      const pick = make('select', 'pick');
      for (const m of all) { const o = make('option', '', speciesName(m) + ' nv ' + globalThis.state.utils.expToCurrentLevel(m.exp) + ' (' + genesOf(m) + '%)'); o.value = m.id; pick.append(o); }
      if (all.some((m) => m.id === selected)) pick.value = selected;
      const goal = make('input');
      Object.assign(goal, { type: 'number', min: 1, max: 100, name: 'diceGoal' });
      const rows = [make('label', 'row', 'Criatura'), make('label', 'row', 'Parar com genes a partir de (%)'), make('label', 'row', 'Tipo de dado')];
      const top = make('select');
      for (let t = 1; t <= 5; t++) { const o = make('option', '', DICE_NAMES[t] + ': rola ' + (6 - t) + ', você tem ' + stock('diceManipulator' + t)); o.value = t; o.disabled = !stock('diceManipulator' + t); top.append(o); }
      top.value = [5, 4, 3, 2, 1].find((t) => stock('diceManipulator' + t)) ?? 5;
      rows[0].append(pick); rows[1].append(goal); rows[2].append(top);
      const info = make('p');
      const now = () => player().monsters.find((m) => String(m.id) === pick.value);
      const rollNow = () => (now() ? bestRoll(now(), Number(goal.value), 100, [Number(top.value)]) : null);
      const show = () => {
        const m = now();
        if (!m) return;
        const roll = rollNow();
        info.textContent = 'Genes: vida ' + m.hp + ', ataque ' + m.ad + ', habilidade ' + m.ap + ', armadura ' + m.armor + ', resistência ' + m.magicResist + '. ' +
          (genesOf(m) >= Number(goal.value) ? 'Já chegou nesse valor.' : roll ? 'Próximo dado: ' + DICE_NAMES[roll.tier] + ', ' + pct(roll.chance) + ' de chegar lá e ' + pct(roll.better) + ' de melhorar.' : 'Com este dado não dá para chegar lá.');
      };
      const restart = () => { goal.value = Math.min(100, genesOf(now()) + 5); show(); };
      if (all.length) { pick.addEventListener('change', restart); goal.addEventListener('input', show); top.addEventListener('change', show); restart(); }
      const go = button('btn', 'mini-dicemanipulator', 'Rodar até chegar', () => {
        const m = now();
        const want = Number(goal.value);
        const tier = Number(top.value); // só o tipo escolhido: se acabar, para, sem passar para um dado que rola mais genes
        const roll = rollNow();
        if (!Number.isInteger(want) || want > 100 || !roll || genesOf(m) >= want) return log('Escolha um valor de genes acima do atual e que os dados alcancem.', 'warn');
        confirmAction('Rodar stats', speciesName(m) + ' tem ' + genesOf(m) + '%. Vou rolar até ' + want + '% ou mais, só com dados ' + DICE_NAMES[tier] + ', no máximo ' + Math.min(cfg.diceMax, roll.have) + '. ATENÇÃO: cada dado troca os genes na hora, e não dá para voltar. Se os dados acabarem antes, ela pode ficar pior do que está.',
          [creatureLine(m, 'Primeiro dado: ' + pct(roll.chance) + ' de chegar lá, ' + pct(1 - roll.better) + ' de não melhorar')], 'Rodar', () => runQuick('Dados', async (mine) => {
            const from = genesOf(m);
            const r = await rollUntil(m.id, want, 100, [tier], cfg.diceMax, mine);
            log(speciesName(m) + ' foi de ' + from + '% para ' + r.genes + '% com ' + r.used + ' dado(s).' + (r.why ? ' ' + r.why : ''), r.done ? 'good' : 'warn');
          }).then(() => openDice(m.id)));
      });
      const end = make('div', 'end');
      end.append(go);
      area.replaceChildren(...rows, info, end);
    };
    const nav = tabs([['copias', 'star-tier-4', 'Cópias para o tier'], ['uma', 'creature', 'Uma criatura']], (key) => (key === 'uma' ? showOne() : showCopies()));
    body.append(have, make('p'), nav.bar, area);
    nav.pick(selected ? 'uma' : 'copias');
  });
}
