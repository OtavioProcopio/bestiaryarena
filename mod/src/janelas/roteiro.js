// Janelas Dicas, loja de melhorias e despertar.
import { button, confirmAction, make, openPanel, windows } from './base.js';
import { card, reading } from './cartao.js';
import { openAwaken } from './despertar.js';
import { openItems } from './itens.js';
import { openMaps } from './mapas.js';
import { big } from '../nucleo/formato.js';
import { player } from '../nucleo/jogo.js';
import { log } from '../nucleo/registro.js';
import { runQuick } from '../nucleo/tarefas.js';
import { UPGRADES, buyUpgrade, missingUpgrades } from '../roteiro/loja.js';
import { nextSteps } from '../roteiro/passos.js';

const OPEN = { maps: () => openMaps(), shop: () => openShop(), awaken: () => openAwaken(), items: openItems };

export function openTips() {
  if (!player()) return log('Estado do jogo indisponível.', 'bad');
  const steps = reading('Dicas', nextSteps);
  if (!steps) return;
  openPanel('tips', 'Dicas', (body) => {
    const box = make('div', 'list steps');
    const again = () => { if (windows.tips) openTips(); };
    for (const s of steps) {
      let act = null;
      if (s.open) act = button('btn', null, 'Abrir', OPEN[s.open]);
      if (s.action) act = button('btn', null, s.action.label, () => {
        const { run, text, lines } = s.action;
        const go = () => runQuick(s.title, (mine) => run(mine)).then(again);
        if (text) confirmAction(s.title, text, lines, s.action.label, go); else go();
      });
      box.append(card(s.icon, s.title, s.why, act));
    }
    if (!steps.length) box.append(make('div', 'off', 'Tudo em dia.'));
    body.append(box);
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
    body.append(make('p', '', 'Você tem ' + big(player().gold || 0) + ' de gold e ' + UPGRADES.filter((u) => u.have()).length + ' de ' + UPGRADES.length + ' melhorias. Nunca gasta Beast Coins.'), box);
  });
}
