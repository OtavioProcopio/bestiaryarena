// Junta na conta o que o servidor devolve de cada ação do roteiro.
import { player, updatePlayer } from '../nucleo/jogo.js';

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

export const quests = () => player()?.questLog || {};
export const setQuest = (name, value) => (next) => ({ ...next, questLog: { ...next.questLog, [name]: value } });
