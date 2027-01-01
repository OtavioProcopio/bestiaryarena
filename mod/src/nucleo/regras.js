// O que o bot pode fazer sozinho com as suas coisas. É conferido em servidor.js antes de cada pedido,
// então vale para o plano, para os automáticos e para qualquer código novo. Só o que você manda na hora, clicando, passa.
import { cfg } from './config.js';
import { Halt } from './erros.js';
import { estado } from './estado.js';
import { player } from './jogo.js';
import { isSpare } from './principais.js';
import { colorBanned } from './proibicoes.js';

export const ACTIONS = { dice: 'usar dados', evolve: 'consumir cópias', sell: 'vender criaturas', squeeze: 'espremer amarelas', potion: 'beber poção', open: 'abrir pergaminhos', fuse: 'juntar pergaminhos', care: 'mexer na creche' };
const FIELD = { evolve: 'allowEvolve', sell: 'allowSell', squeeze: 'squeezeAuto', potion: 'allowPotion', open: 'allowOpen', fuse: 'allowFuse', care: 'allowCare' };

// O passo do plano só manda enquanto a tarefa dele é a atual: depois do STOP ela ainda leva um instante para sair.
const inStep = () => estado.busy && estado.task?.epoch === estado.epoch;
// Dados só num passo de masterizar em que você escolheu usar, e só com a criatura dele.
export const can = (action) => (action === 'dice' ? inStep() && estado.dice && !!estado.farming : !!cfg[FIELD[action]]);

// Pedido que gasta algo -> a ação. Subir a própria criatura que está sendo masterizada é o passo em si.
const SPENDS = {
  'inventory.diceManipulator': () => 'dice',
  'inventory.upgradeMonsterTier': (x) => (inStep() && x.upgradingMonsterId === estado.farming ? null : 'evolve'),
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

// As criaturas que o pedido gasta. A cor proibida é conferida aqui também, por último: nenhum código passa por cima.
const USES = { 'inventory.diceManipulator': (x) => [x.monsterId], 'inventory.upgradeMonsterTier': (x) => x.sacrificingMonsterIds, 'game.sellMonster': (id) => [id], 'inventory.addToDaycare': (x) => [x.monsterId] };
const ACTION_OF = { 'inventory.diceManipulator': 'dice', 'inventory.upgradeMonsterTier': 'evolve', 'game.sellMonster': 'sell', 'inventory.addToDaycare': 'care' };

// byHand: você clicou para isto acontecer. O que não está em lista nenhuma (loja, runas, forja...) só sai assim.
export function guard(procedure, json, byHand) {
  if (byHand || FREE.test(procedure)) return;
  if (!SPENDS[procedure]) throw new Halt('Isto só pode ser feito quando você clica. Não gastei nada.');
  const action = SPENDS[procedure](json);
  if (action && !can(action)) throw new Halt(action === 'dice' ? 'Dados só saem num passo de masterizar em que você escolheu usar. Não gastei nada.' : 'Você não deixou o bot ' + ACTIONS[action] + '. Não gastei nada. Isso muda nas Configurações.');
  for (const id of USES[procedure]?.(json) ?? []) if (!(ACTION_OF[procedure] === 'evolve' && isSpare({ id })) && colorBanned(ACTION_OF[procedure], player()?.monsters.find((m) => m.id === id))) throw new Halt('Uma regra sua proíbe ' + ACTIONS[ACTION_OF[procedure]] + ' desta cor. Não gastei nada.');
}
