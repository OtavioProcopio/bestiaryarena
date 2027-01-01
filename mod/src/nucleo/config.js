// Configurações: campos da janela, padrões e o que fica salvo no navegador.
import { DICE_NAMES, POTION_NAMES, RARITY_MANY, SCROLL_NAMES, STORE_KEY, YES_NO } from './constantes.js';

const PHONE = innerWidth <= 640; // no celular começa recolhido, embaixo, para o jogo aparecer, e procura time por mais tempo, porque simula menos por segundo

// [chave, rótulo, padrão, mínimo, máximo]
export const FIELDS = {
  allow: [
    ['allowSell', 'Vender as sobras', 1, 0, 1],
    ['allowEvolve', 'Consumir cópias para subir o tier', 1, 0, 1],
    ['squeezeAuto', 'Espremer amarelas de espécies que já estão no tier máximo', 1, 0, 1],
    ['allowPotion', 'Beber poção de stamina', 1, 0, 1],
    ['allowFuse', 'Juntar pergaminhos', 1, 0, 1],
    ['allowOpen', 'Abrir pergaminhos', 1, 0, 1],
    ['allowCare', 'Cuidar da creche', 1, 0, 1]
  ],
  potion: [
    ['potionBelow', 'Beber quando a stamina for menor que', 30, 1, 360],
    ['potionMaxTier', 'Usar poções até o tipo', 3, 1, 4],
    ['potionKeep', 'Guardar de cada tipo', 5, 0, 99999],
    ['supremeLeft', 'Supreme que ainda posso usar', 0, 0, 999],
    ['potionLimit', 'Máximo de poções por ativação', 10, 1, 1000]
  ],
  fuse: [
    ['fuseMaxTier', 'Juntar até criar o tipo', 5, 2, 5],
    ['fuseKeep', 'Guardar de cada tipo', 0, 0, 99999]
  ],
  scroll: [
    ['scrollTier', 'Tipo do pergaminho', 1, 1, 5],
    ['scrollCount', 'Quantos usar', 5, 1, 500],
    ['openTier', 'Abrir sozinho a partir do tipo', 5, 1, 5],
    ['openMax', 'Máximo aberto por ativação', 30, 1, 1000]
  ],
  sell: [
    ['sellAt', 'Só vender com o bestiário a partir de (% ocupado)', 90, 0, 100],
    ['sellBelow', 'Vender com genes abaixo de (%)', 50, 1, 100],
    ['sellMastered', 'Vender as repetidas de espécie já no tier 4', 1, 0, 1],
    ['sellRare', 'Vender repetidas que nenhum mapa aberto dá', 0, 0, 1],
    ['sellKeep', 'Guardar as melhores de cada espécie', 1, 0, 999],
    ['freeSlots', 'Deixar vagas livres no bestiário', 5, 0, 50],
    ['sellLimit', 'Máximo de vendas por ativação', 50, 1, 1000],
    ['protectGenes', 'Nunca vender nem consumir com genes a partir de (%)', 90, 50, 101]
  ],
  shiny: [
    ['shinyMax', 'Máximo de pergaminhos por ativação', 50, 1, 500]
  ],
  battle: [
    ['battleMax', 'Máximo de batalhas (autoplay)', 20, 1, 1000],
    ['battleReserve', 'Reserva de stamina', 0, 0, 9999],
    ['battleChance', 'Melhor time: só lutar se vencer pelo menos (%)', 60, 0, 100]
  ],
  clear: [
    ['climbTo', 'Subir a porcentagem até o andar', 15, 1, 15],
    ['clearChance', 'Só tentar se vencer pelo menos (%)', 60, 10, 100],
    ['clearTries', 'Tentativas por fase', 3, 1, 20],
    ['clearBattles', 'Máximo de batalhas por ativação', 15, 1, 200]
  ],
  account: [
    ['accountRarity', 'Vale investir em criaturas a partir da cor', 5, 2, 5],
    ['accountBattles', 'Máximo de batalhas cada vez que você começa', 300, 1, 5000],
    ['planRefill', 'Quando o plano acabar, seguir com o que mais rende', 1, 0, 1]
  ],
  master: [
    ['masterChance', 'Só treinar onde vence pelo menos (%)', 85, 10, 100],
    ['copyChance', 'Para juntar cópias, aceitar a partir de (%)', 60, 10, 100]
  ],
  dice: [
    ['diceCopyTier', 'Nas cópias, gastar dados até o tipo', 1, 1, 5],
    ['diceMax', 'Máximo de dados por ativação', 100, 1, 5000]
  ],
  care: [
    ['careSwap', 'Trocar por outra quando chegar ao máximo', 1, 0, 1]
  ],
  team: [
    ['teamSeconds', 'Segundos procurando o melhor time', PHONE ? 90 : 40, 1, 600]
  ]
};
// Campos que viram uma lista com os nomes do jogo, em vez de um número solto.
export const CHOICES = { potionMaxTier: POTION_NAMES, fuseMaxTier: SCROLL_NAMES, scrollTier: SCROLL_NAMES, allowSell: YES_NO, allowEvolve: YES_NO, allowPotion: YES_NO, allowFuse: YES_NO, allowOpen: YES_NO, allowCare: YES_NO, planRefill: YES_NO, careSwap: YES_NO, sellMastered: YES_NO, sellRare: YES_NO, squeezeAuto: YES_NO, openTier: SCROLL_NAMES, diceCopyTier: DICE_NAMES, accountRarity: RARITY_MANY };
export const defaults = { sellNever: '', scrollWanted: '', left: 80, top: PHONE ? 99999 : 80, rolled: Number(PHONE), startBest: 1, startAuto: 1, startGoal: 'velocidade', tab: 'plano', planDice: 0, logOpen: 0, herdShow: 'vale', herdSort: 'forca' };
for (const list of Object.values(FIELDS)) for (const [key, , value] of list) defaults[key] = value;

function loadConfig() {
  const cfg = { ...defaults };
  try {
    const saved = JSON.parse(localStorage.getItem(STORE_KEY)) || {};
    for (const key of Object.keys(defaults)) if (typeof saved[key] === typeof defaults[key]) cfg[key] = saved[key];
    // Até a 0.27 as proibições eram uma lista por função. O que estava proibido em todas continua proibido.
    if (typeof saved.blocked === 'string') {
      const off = saved.blocked.split(',');
      const everywhere = (action) => ['livre', 'upar', 'masterizar', 'farmar', 'zerar', 'conta'].every((mode) => off.includes(mode + ':' + action));
      for (const [action, key] of [['sell', 'allowSell'], ['evolve', 'allowEvolve'], ['squeeze', 'squeezeAuto'], ['potion', 'allowPotion'], ['fuse', 'allowFuse'], ['open', 'allowOpen'], ['care', 'allowCare']]) if (typeof saved[key] !== 'number' && everywhere(action)) cfg[key] = 0;
    }
    for (const [key, , value, min, max] of Object.values(FIELDS).flat()) {
      if (!Number.isInteger(cfg[key]) || cfg[key] < min || cfg[key] > max) cfg[key] = value;
    }
  } catch (_) { /* configuração ilegível: usa o padrão */ }
  return cfg;
}
export const cfg = loadConfig();
export const saveConfig = () => { try { localStorage.setItem(STORE_KEY, JSON.stringify(cfg)); } catch (_) { /* sem espaço */ } };

export const splitNames = (text) => text.split(',').map((x) => x.trim().toLowerCase()).filter(Boolean);
