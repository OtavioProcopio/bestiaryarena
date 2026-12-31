// O que cada função NÃO pode fazer enquanto está rodando. É conferido em servidor.js antes de cada pedido,
// então vale para o objetivo, para os automáticos e para qualquer código novo. Só o que você manda na hora, clicando, passa.
import { cfg } from './config.js';
import { Halt } from './erros.js';
import { estado } from './estado.js';

export const MODES = { livre: 'Batalha normal', upar: 'Upar', masterizar: 'Masterizar', farmar: 'Farmar', zerar: 'Zerar mapas', conta: 'Evoluir a conta' };
export const ACTIONS = { dice: 'usar dados', evolve: 'consumir cópias', sell: 'vender criaturas', squeeze: 'espremer amarelas', potion: 'beber poção', open: 'abrir pergaminhos', fuse: 'juntar pergaminhos', care: 'mexer na creche' };

// A função que manda agora. Sem objetivo rodando, com ou sem batalha, vale a lista da batalha normal.
// Depois do STOP o objetivo ainda leva um instante para sair, mas a licença dele já acabou.
export const modeNow = () => (estado.busy && estado.task?.epoch === estado.epoch && (estado.task?.mode ?? estado.task?.goal?.kind)) || 'livre';

const list = () => cfg.blocked.split(',').filter(Boolean);
// Em Masterizar, os dados são a escolha "Com dados" ou "Sem dados" da tela dele.
export const blocked = (mode, action) => (mode === 'masterizar' && action === 'dice' ? !cfg.diceCopies : list().includes(mode + ':' + action));
export function setBlocked(mode, action, on) {
  if (mode === 'masterizar' && action === 'dice') cfg.diceCopies = Number(!on);
  else cfg.blocked = [...list().filter((x) => x !== mode + ':' + action), ...(on ? [mode + ':' + action] : [])].join(',');
}
// Em Masterizar, dados só com uma criatura escolhida na mão do objetivo: nunca com outra.
export const can = (action) => !blocked(modeNow(), action) && !(action === 'dice' && modeNow() === 'masterizar' && !estado.farming);
export const blockedText = (mode) => Object.keys(ACTIONS).filter((action) => blocked(mode, action)).map((action) => ACTIONS[action]).join(', ');

// Pedido que gasta algo -> a ação da lista. Subir a própria criatura que está sendo masterizada é o objetivo em si.
const SPENDS = {
  'inventory.diceManipulator': () => 'dice',
  'inventory.upgradeMonsterTier': (x) => (['masterizar', 'conta'].includes(modeNow()) && x.upgradingMonsterId === estado.farming ? null : 'evolve'),
  'game.sellMonster': () => 'sell',
  'inventory.monsterSqueezer': () => 'squeeze',
  'inventory.staminaPotion': () => 'potion',
  'inventory.summonScroll': () => 'open',
  'inventory.useGenie': () => 'fuse',
  'inventory.fuseSummonScrolls': () => 'fuse',
  'inventory.levelUpAtDaycare': () => 'care',
  'inventory.removeFromDaycare': () => 'care',
  'inventory.addToDaycare': () => 'care'
};
// Só recebem ou trocam de task: não gastam nada seu.
const FREE = /^(quest\.|account\.redeemPlayerLevelReward$)/;

// byHand: você clicou para isto acontecer. O que não está em lista nenhuma (loja, runas, forja...) só sai assim.
export function guard(procedure, json, byHand) {
  if (byHand || FREE.test(procedure)) return;
  if (!SPENDS[procedure]) throw new Halt('Isto só pode ser feito quando você clica. Não gastei nada.');
  const action = SPENDS[procedure](json);
  if (action && !can(action)) throw new Halt(MODES[modeNow()] + ' está proibido de ' + ACTIONS[action] + '. Não gastei nada. A lista fica em Bot > O que não pode.');
}
