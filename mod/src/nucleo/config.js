// Configurações: campos da janela, padrões e o que fica salvo no navegador.
import { DICE_NAMES, RARITY_MANY, SCROLL_NAMES, STORE_KEY, YES_NO } from './constantes.js';

const PHONE = innerWidth <= 640 || innerHeight <= 500; // no celular começa encolhido na lateral, para o jogo aparecer, e procura time por mais tempo, porque simula menos por segundo

// [chave, rótulo, padrão, mínimo, máximo]
export const FIELDS = {
  allow: [
    ['allowSell', 'Vender as sobras', 1, 0, 1],
    ['allowEvolve', 'Consumir cópias para subir o tier', 1, 0, 1],
    ['squeezeAuto', 'Espremer amarelas', 0, 0, 1],
    ['allowPotion', 'Beber poção de stamina', 1, 0, 1],
    ['allowFuse', 'Juntar pergaminhos', 1, 0, 1],
    ['allowOpen', 'Abrir pergaminhos', 1, 0, 1],
    ['allowCare', 'Cuidar da creche', 1, 0, 1]
  ],
  potion: [
    ['potionBelow', 'Beber quando a stamina for menor que', 30, 1, 360],
    ['potionKeep', 'Guardar de cada tipo', 5, 0, 99999],
    ['supremeLeft', 'Supreme que ainda posso usar', 0, 0, 999],
    ['potionLimit', 'Máximo de poções por ativação', 10, 1, 1000]
  ],
  fuse: [
    ['fuseKeep', 'Guardar de cada tipo', 0, 0, 99999]
  ],
  scroll: [
    ['scrollTier', 'Tipo do pergaminho', 1, 1, 5],
    ['scrollCount', 'Quantos usar', 5, 1, 500],
    ['openMax', 'Máximo aberto por ativação', 30, 1, 1000]
  ],
  sell: [
    ['sellAt', 'Só vender com o bestiário a partir de (% ocupado)', 90, 0, 100],
    ['sellBelow', 'Enquanto não enche, só sai com genes abaixo de (%)', 50, 1, 100],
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
    ['skip', 'Pular as batalhas (2 de stamina cada)', 0, 0, 1],
    ['skipPotions', 'Pulando: máximo de poções cada vez que você começa', 10, 0, 999]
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
    ['queueRefill', 'Quando a fila acabar, o bot põe mais coisas sozinho', 0, 0, 1]
  ],
  master: [
    ['masterChance', 'Só treinar onde vence pelo menos (%)', 85, 10, 100],
    ['copyChance', 'Para juntar cópias, aceitar a partir de (%)', 60, 10, 100]
  ],
  dice: [
    ['diceCopyTier', 'Nas cópias, gastar dados até o tipo', 1, 1, 5],
    ['diceMax', 'Máximo de dados por ativação', 100, 1, 5000]
  ],
  screen: [
    ['slotPercent', 'Mostrar no slot a porcentagem do nível', 1, 0, 1]
  ],
  care: [
    ['careSwap', 'Trocar por outra quando chegar ao máximo', 1, 0, 1]
  ],
  team: [
    ['teamSeconds', 'Segundos procurando o melhor time', PHONE ? 90 : 40, 1, 600]
  ]
};
// Campos que viram uma lista com os nomes do jogo, em vez de um número solto.
export const CHOICES = { skip: YES_NO, slotPercent: YES_NO, scrollTier: SCROLL_NAMES, allowSell: YES_NO, allowEvolve: YES_NO, allowPotion: YES_NO, allowFuse: YES_NO, allowOpen: YES_NO, allowCare: YES_NO, queueRefill: YES_NO, careSwap: YES_NO, squeezeAuto: YES_NO, diceCopyTier: DICE_NAMES, accountRarity: RARITY_MANY };
export const defaults = { sellNever: '', bans: '', mains: '', spares: '', noRooms: '', scrollWanted: '', left: 80, top: PHONE ? 99999 : 80, rolled: Number(PHONE), panel: 1, nubLeft: 0, nubY: 620, tab: 'cacar', huntRoom: '', huntAt: -1, huntTeam: 'xp', huntWho: '', huntOnly: 0, huntAmount: 0, textSize: 0, planDice: 0, herdShow: 'evoluindo' };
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
    // Até a 0.31 os tipos de poção e de pergaminho eram um limite. Viram as caixinhas das Configurações.
    if (typeof saved.bans !== 'string') {
      const bans = [];
      const limit = (key, action, allowed) => { if (Number.isInteger(saved[key])) for (let t = 1; t <= 5; t++) if (action !== 'fuse' && action !== 'potion' || t < 5) bans.push(action + ':tipo' + t + '=' + Number(!allowed(t, saved[key]))); };
      limit('potionMaxTier', 'potion', (t, n) => t <= n);
      limit('fuseMaxTier', 'fuse', (t, n) => t < n);
      limit('openTier', 'open', (t, n) => t >= n);
      if (saved.sellRare === 1) bans.push('sell:fechado=0');
      cfg.bans = bans.join(',');
      cfg.squeezeAuto = defaults.squeezeAuto; // espremer volta desligado: quem quiser liga de novo nas Configurações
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
