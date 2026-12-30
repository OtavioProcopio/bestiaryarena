// Poções de stamina.
import { Halt } from '../nucleo/erros.js';
import { cfg } from '../nucleo/config.js';
import { POTION_GAP_MS, POTION_NAMES } from '../nucleo/constantes.js';
import { count, estado } from '../nucleo/estado.js';
import { applyInventory, stock, updatePlayer } from '../nucleo/jogo.js';
import { act } from '../historico/batalhas.js';
import { api } from '../nucleo/servidor.js';

export function nextPotion() {
  for (let tier = 1; tier <= cfg.potionMaxTier; tier++) if (stock('stamina' + tier) > cfg.potionKeep) return tier;
  return null;
}

export async function drinkPotion(mine) {
  const tier = nextPotion();
  if (!tier) throw new Halt('Sem poções dentro das suas regras.');
  const data = await api('inventory.staminaPotion', { rarity: tier, amount: 1 }, mine);
  estado.nextCallAt = Date.now() + POTION_GAP_MS;
  updatePlayer((prev) => {
    const next = applyInventory(prev, data.inventoryDiff, data.questLogDiff);
    if (data.nextStaminaWillBeFullAt) next.staminaWillBeFullAt = data.nextStaminaWillBeFullAt;
    if (Number.isFinite(Number(data.staminaExcessMsDiff))) {
      next.staminaExcessMs = Math.max(0, (prev.staminaExcessMs || 0) + Number(data.staminaExcessMsDiff));
    }
    return next;
  });
  count.potion++;
  act('poção', 'Poção ' + POTION_NAMES[tier] + ' usada' + (data.pointsRestored ? ': +' + data.pointsRestored + ' de stamina' : '') + '. Restam ' + stock('stamina' + tier) + '.');
}
