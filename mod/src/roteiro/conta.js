// Junta na conta o que o servidor devolve de cada ação do roteiro.
import { creatureText, itemName, player, stockText, updatePlayer } from '../nucleo/jogo.js';

const plus = (a, b) => (Number(a) || 0) + (Number(b) || 0);

// Só soma o que veio na resposta. Os nomes são os que o próprio jogo usa.
export function receive(reply, extra) {
  updatePlayer((prev) => {
    const inventory = { ...prev.inventory };
    for (const [key, change] of Object.entries(reply.inventoryDiff || {})) inventory[key] = Math.max(0, plus(inventory[key], change));
    const next = {
      ...prev,
      inventory,
      gold: plus(prev.gold, reply.goldDiff),
      dust: plus(prev.dust, reply.dustDiff),
      shards: plus(prev.shards, reply.shardsDiff),
      exp: plus(prev.exp, reply.expDiff),
      questLog: { ...prev.questLog, ...reply.questLogDiff }
    };
    const born = [...(reply.addedMonsters || []), ...(reply.gazers || [])];
    if (born.length) next.monsters = [...prev.monsters, ...born];
    if (reply.nextEquip?.id) next.equips = [...prev.equips, reply.nextEquip];
    return extra ? extra(next) : next;
  });
}

// O que veio na resposta, por extenso. '' se não veio nada que dê para somar.
export function gains(reply) {
  return [
    ...[['goldDiff', 'gold'], ['dustDiff', 'de poeira'], ['shardsDiff', 'fragmentos'], ['expDiff', 'de experiência'], ['xmasTokensDiff', 'tokens de Natal'], ['monsterContainerTierGoldDiff', 'melhoria(s) de vagas']].filter(([k]) => Number(reply[k]) > 0).map(([k, name]) => '+' + reply[k] + ' ' + name),
    ...Object.entries(reply.inventoryDiff || {}).filter(([, n]) => Number(n) > 0).map(([key, n]) => stockText(key, n)),
    ...[...(reply.addedMonsters || []), ...(reply.gazers || [])].map(creatureText), ...(reply.nextEquip?.id ? [itemName(reply.nextEquip)] : [])
  ].join(', ');
}

export const quests = () => player()?.questLog || {};
export const setQuest = (name, value) => (next) => ({ ...next, questLog: { ...next.questLog, [name]: value } });
