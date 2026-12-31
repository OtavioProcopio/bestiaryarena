// Janela Rodar stats. A aba de uma criatura fica em dados-criatura.js.
import { Halt } from '../nucleo/erros.js';
import { bestRoll, copyTiers, dicePower, rarityTop, rollCopies, rollable } from '../inventario/dados-stats.js';
import { confirmAction, creatureLine, face, ico, make, openPanel, tabs } from './base.js';
import { oneCreature } from './dados-criatura.js';
import { cfg } from '../nucleo/config.js';
import { DICE_NAMES, RARITY_FROM, RARITY_NAMES } from '../nucleo/constantes.js';
import { big, pct } from '../nucleo/formato.js';
import { genesOf, speciesName, stock } from '../nucleo/jogo.js';
import { log } from '../nucleo/registro.js';
import { runQuick } from '../nucleo/tarefas.js';
import { masteryList, title } from '../treino/maestria.js';

const ENDS = { pronta: 'pronta', guardada: 'guardada para um tier mais alto', faltou: 'ainda não serve' };
let lastTab = 'uma';

// Repetidas até a cor que a principal pede. A lista e os resultados se atualizam no lugar.
function copies(refreshStock) {
  const list = make('div', 'list teams');
  const now = make('div', 'result', 'O resultado de cada cópia aparece aqui.');
  const done = make('div', 'list rolls');
  done.hidden = true;
  let rolling = false;
  const draw = () => {
    list.replaceChildren();
    let plans = [];
    try { plans = masteryList().filter((x) => x.missing && rollable(x, true).length); } catch (error) { log('Dados: ' + (error instanceof Halt ? error.message : 'erro ao ler as criaturas.'), 'bad'); }
    if (!plans.length) list.append(make('div', 'off', 'Nenhuma repetida para rolar agora.'));
    for (const x of plans) {
      const spare = rollable(x, true);
      const uses = Math.min(spare.length, x.missing);
      const roll = bestRoll(spare[0], RARITY_FROM[x.rarity], rarityTop(x.rarity), copyTiers(true));
      const row = make('button', 'near', null, () => {
        if (!roll) return log('Você não tem dados do tipo permitido em Configurações > Dados.', 'warn');
        confirmAction('Rodar cópias', 'Vou rolar ' + speciesName(x.m) + ' até ' + uses + ' ficar(em) ' + RARITY_NAMES[x.rarity] + '. Gasta em média ' + big(Math.ceil(uses / roll.chance)) + ' dados, no máximo ' + cfg.diceMax + '. Os genes antigos se perdem. A principal (' + genesOf(x.m) + '%) não é rolada.',
          spare.slice(0, uses).map((c) => creatureLine(c, speciesName(c) + ' - ' + genesOf(c) + '% de genes')), 'Rodar', () => start(x));
      });
      row.disabled = rolling;
      row.append(face(x.m.gameId, genesOf(x.m), x.m.shiny), title(x) + ': ' + uses + ' de ' + x.missing + ' ' + RARITY_NAMES[x.rarity] + '(s) que faltam, ' + (roll ? pct(roll.chance) + ' por dado' : 'sem dados'));
      list.append(row);
    }
  };
  async function start(x) {
    if (rolling) return;
    rolling = true;
    let used = 0;
    done.replaceChildren();
    now.className = 'result';
    now.textContent = 'Começando...';
    draw();
    const ok = await runQuick('Dados', (mine) => rollCopies(x.m.id, cfg.diceMax, mine, {
      onRoll: ({ before, after }) => { used++; refreshStock(); now.textContent = 'Dado ' + used + ': ' + speciesName(after) + ' de ' + genesOf(before) + '% para ' + genesOf(after) + '%'; },
      onCopy: (c) => { done.hidden = false; done.prepend(creatureLine(c.m, speciesName(c.m) + ': ' + c.from + '% para ' + c.to + '% com ' + c.used + ' dado(s), ' + ENDS[c.how])); }
    }));
    rolling = false;
    now.className = 'result ' + (ok ? 'good' : 'bad');
    now.textContent = (ok ? 'Terminou. ' : 'Parou. ') + used + ' dado(s) usado(s).';
    draw();
  }
  draw();
  return [make('p', '', 'Rola as repetidas fracas até ficarem na cor que a principal pede para subir de tier. Assim quase toda cópia que cai serve.'), now, done, list];
}

export function openDice(selected) {
  openPanel('dice', 'Rodar stats', (body) => {
    const have = make('div', 'gauges');
    const refreshStock = () => {
      have.replaceChildren();
      for (let t = 1; t <= 5; t++) { const g = make('span'); g.title = DICE_NAMES[t] + ': rola ' + dicePower(t) + (t < 5 ? ' genes' : ' gene'); g.append(ico('mini-dicemanipulator'), DICE_NAMES[t] + ' ' + stock('diceManipulator' + t)); have.append(g); }
    };
    const area = make('div');
    const nav = tabs([['uma', 'creature', 'Uma criatura'], ['copias', 'star-tier-4', 'Cópias para o tier']], (key) => {
      lastTab = key;
      have.hidden = key === 'uma'; // nesta aba os botões dos dados já mostram o estoque
      refreshStock();
      area.replaceChildren(...(key === 'uma' ? oneCreature(selected) : copies(refreshStock)));
    });
    body.append(nav.bar, have, area);
    nav.pick(selected ? 'uma' : lastTab);
  });
}
