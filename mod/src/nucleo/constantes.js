// Nomes e números fixos do jogo e do bot.
// A versão vem do package.json.
export const VERSION = __VERSAO__;
export const HOST_ID = 'bestiarybot-ng';
export const OWNER = 'BestiaryBot NG';
export const STORE_KEY = 'bestiarybot-ng';
export const TICK_MS = 1000;
export const WAIT_MS = 5000;
// Intervalo mínimo entre pedidos. É mais lento que os mods da comunidade, de propósito.
export const API_GAP_MS = 1500;
export const POTION_GAP_MS = 3000;
export const FUSE_RATIO = { 1: 4, 2: 3, 3: 2, 4: 2 }; // wiki: Summon Scroll
export const SCROLL_NAMES = ['', 'Crude', 'Ordinary', 'Refined', 'Special', 'Exceptional'];
export const DICE_NAMES = ['', 'Common', 'Uncommon', 'Rare', 'Epic', 'Legendary'];
export const TEAM_GOALS = [['rank', 'Mais pontos de rank'], ['velocidade', 'Vencer mais rápido (farm)'], ['seguranca', 'Vencer com mais folga'], ['xp', 'Mais XP para todas as criaturas']];
export const YES_NO = ['Não', 'Sim'];
export const POTION_NAMES = ['', 'Mini', 'Strong', 'Great', 'Ultimate', 'Supreme'];
export const POTION_POINTS = [0, 12, 24, 48, 96]; // a Supreme enche até o máximo e não cai em batalha
export const MAX_SELL_EXP = 52251; // mesmo limite do Autoseller: acima disso a criatura já foi treinada
export const GENES = ['hp', 'ad', 'ap', 'armor', 'magicResist'];
export const GENE_NAMES = { hp: 'vida', ad: 'ataque', ap: 'habilidade', armor: 'armadura', magicResist: 'resist. mágica' };
export const GENE_ICONS = { hp: 'heal', ad: 'attackdamage', ap: 'abilitypower', armor: 'armor', magicResist: 'magicresist' };
export const AUTO_NAMES = { potion: 'Poção automática', fuse: 'Juntar pergaminhos', sell: 'Venda automática', care: 'Creche automática', evolve: 'Evolução automática', open: 'Abrir pergaminhos', quest: 'Quests automáticas' };
// Nomes para contar no log o que entrou no inventário.
export const STOCK_NAMES = { stamina: 'poção', summonScroll: 'pergaminho', diceManipulator: 'dado', insightStone: 'pedra do saber', surpriseCube: 'cubo surpresa' };
export const RUNE_NAMES = { runeAvarice: 'runa Avarenta', runeBlank: 'runa em branco', runeHp: 'runa de vida', runeAd: 'runa de ataque', runeAp: 'runa de habilidade', runeAr: 'runa de armadura', runeMr: 'runa de resist. mágica', xmasTokens: 'tokens de Natal' };
export const STAT_NAMES = { ad: 'ataque', hp: 'vida', ap: 'habilidade' };

// Regra do jogo (Mountain Fortress): no nível máximo do tier, consome cópias da mesma espécie
// com a raridade exata: 5 verdes, 4 azuis, 3 roxas e 2 amarelas, do tier 0 ao 3.
export const LEVEL_CAPS = [30, 35, 40, 45, 50, 50, 99]; // nível máximo em cada tier
export const RARITY_NAMES = ['', 'cinza', 'verde', 'azul', 'roxa', 'amarela'];
export const RARITY_MANY = ['', 'cinzas', 'verdes', 'azuis', 'roxas', 'amarelas'];
export const RARITY_FROM = [0, 40, 50, 60, 70, 80];
