// Janelas do roteiro: o que fazer agora, loja de melhorias e despertar.
import { GENE_NAMES } from '../nucleo/constantes.js';
import { setAuto } from '../automaticos.js';
import { closeWindow, button, confirmAction, face, ico, make, openPanel, windows } from './base.js';
import { openGoal, openMastery } from './batalhar.js';
import { openDice } from './dados-stats.js';
import { openItems } from './itens.js';
import { openMaps } from './mapas.js';
import { openRanking } from './ranking.js';
import { startOrSwap } from './trocar.js';
import { Halt } from '../nucleo/erros.js';
import { auto } from '../nucleo/estado.js';
import { big } from '../nucleo/formato.js';
import { genesOf, hasFlagB, player, speciesName } from '../nucleo/jogo.js';
import { log } from '../nucleo/registro.js';
import { runQuick } from '../nucleo/tarefas.js';
import { launch } from '../objetivos/objetivos.js';
import { awakenList, sealedFor, usableRunes, useRunes } from '../roteiro/despertar.js';
import { UPGRADES, buyUpgrade, missingUpgrades } from '../roteiro/loja.js';
import { nextSteps } from '../roteiro/passos.js';

const reading = (name, fn) => {
  try { return fn(); } catch (error) {
    if (!(error instanceof Halt)) console.error('[BestiaryBot NG]', error);
    log(name + ': ' + (error instanceof Halt ? error.message : 'não consegui ler a sua conta.'), 'bad');
    return null;
  }
};
const OPEN = { ranking: () => openRanking(), maps: () => openMaps(), shop: () => openShop(), awaken: () => openAwaken(), group: () => openGoal('upar'), items: openItems, clear: () => openGoal('zerar'), dice: () => openDice() };

function card(icon, title, why, action) {
  const row = make('div', 'step');
  const text = make('div');
  text.append(make('b', '', title), make('p', '', why));
  row.append(ico(icon), text);
  if (action) row.append(action);
  return row;
}

export function openPlan() {
  if (!player()) return log('Estado do jogo indisponível.', 'bad');
  const steps = reading('Roteiro', nextSteps);
  if (!steps) return;
  openPanel('plan', 'Roteiro', (body) => {
    const status = make('p', '', 'O que mais vale a pena agora na sua conta, em ordem.');
    const box = make('div', 'list steps');
    const again = () => { if (windows.plan) openPlan(); };
    for (const s of steps) {
      let act = null;
      if (s.open) act = button('btn', null, 'Abrir', OPEN[s.open]);
      if (s.action) act = button('btn', null, s.action.label, () => {
        const { long, run, text, lines } = s.action;
        const start = () => (long
          ? launch(s.id === 'evoluir' ? 'masterizar' : 'farmar', { name: s.title, run: (say, mine) => run(mine, say) })
          : runQuick(s.title, (mine) => run(mine))).then(again);
        const go = () => (long ? startOrSwap(s.title, start) : start());
        if (text) confirmAction(s.title, text, lines, s.action.label, go); else go();
      });
      box.append(card(s.icon, s.title, s.why, act));
    }
    if (!steps.length) box.append(make('div', 'off', 'Tudo em dia.'));
    const end = make('div', 'end');
    end.append(button('btn', auto.quest ? 'yes' : 'quest', auto.quest ? 'Quests automáticas ligadas' : 'Ligar quests automáticas', () => { setAuto('quest', !auto.quest); openPlan(); }), button('btn', 'goldpile', 'Loja', openShop), button('btn', 'refresh', 'Atualizar', openPlan));
    body.append(status, box, end);
  });
}

export function openShop() {
  if (!player()) return log('Estado do jogo indisponível.', 'bad');
  openPanel('shop', 'Melhorias da loja', (body) => {
    const missing = missingUpgrades();
    const box = make('div', 'list steps');
    for (const [i, u] of missing.entries()) {
      const buy = button('btn', 'goldpile', big(u.price), () => confirmAction('Comprar melhoria', 'Gasta ' + big(u.price) + ' de gold. Você tem ' + big(player().gold || 0) + '. Não dá para desfazer.', [u.name + ': ' + u.why], 'Comprar', () => runQuick('Loja', (mine) => buyUpgrade(u.id, mine)).then(() => { if (windows.shop) openShop(); })));
      buy.disabled = (player().gold || 0) < u.price;
      box.append(card(u.map ? 'map' : 'upgrades', (i + 1) + '. ' + u.name, 'Serve para ' + u.why + '.', buy));
    }
    if (!missing.length) box.append(make('div', 'off', 'Você já tem todas as melhorias que se compram com gold.'));
    body.append(make('p', '', 'Você tem ' + big(player().gold || 0) + ' de gold e ' + UPGRADES.filter((u) => u.have()).length + ' de ' + UPGRADES.length + ' melhorias. A ordem é a que mais ajuda agora. Beast Coins nunca são usadas.'), box);
  });
}

export function openAwaken() {
  const list = reading('Despertar', awakenList);
  if (!list) return;
  openPanel('awaken', 'Despertar e runas', (body) => {
    const box = make('div', 'list steps');
    for (const x of list.slice(0, 12)) {
      const runes = usableRunes(x);
      const row = card('star-tier-awaken', speciesName(x.m) + ' ' + genesOf(x.m) + '%, tier ' + x.tier, [
        x.runes.length ? 'Runas: ' + x.runes.map((r) => GENE_NAMES[r.gene] + ' ' + r.need + ' (tem ' + r.have + ')').join(', ') : 'Genes completos',
        x.xp ? big(x.xp) + ' de XP até o nível 50' : 'nível 50',
        sealedFor(x.m.gameId).length ? 'você já tem selada' : 'falta uma selada'
      ].join('. ') + '.', runes.length ? button('btn', null, 'Usar runas', () => confirmAction('Usar runas', 'As runas são gastas nesta criatura. Não dá para desfazer.', runes.map((r) => r.amount + ' runa(s) de ' + GENE_NAMES[r.gene]), 'Usar', () => { closeWindow('awaken'); runQuick('Runas', (mine) => useRunes(x.m.id, mine)).then(openAwaken); })) : x.xp ? button('btn', null, 'Masterizar', () => openMastery(x.m.id)) : null);
      row.replaceChild(face(x.m.gameId, genesOf(x.m), x.m.shiny), row.firstChild);
      box.append(row);
    }
    body.append(make('p', '', 'Para despertar: nível 50, tier 4, os 5 genes em 20 e uma criatura selada da mesma espécie (ou um Gazer), além do gold.' + (hasFlagB('mountainFortressB') ? '' : ' Ainda falta comprar a melhoria Despertar.') + ' Da mais perto para a mais longe. O bot não desperta sozinho.'), box);
  });
}
