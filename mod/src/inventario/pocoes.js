// Poções de stamina.
import { Halt } from '../nucleo/erros.js';
import { cfg, saveConfig } from '../nucleo/config.js';
import { POTION_GAP_MS, POTION_NAMES } from '../nucleo/constantes.js';
import { count, estado } from '../nucleo/estado.js';
import { applyInventory, stock, updatePlayer } from '../nucleo/jogo.js';
import { banned } from '../nucleo/proibicoes.js';
import { act } from '../historico/batalhas.js';
import { api } from '../nucleo/servidor.js';

const SUPREME = 5;
// As menores primeiro. A Supreme só sai quando não há outra, e só quantas você liberou.
export function nextPotion() {
  for (let tier = 1; tier < SUPREME; tier++) if (!banned('potion', 'tipo' + tier) && stock('stamina' + tier) > cfg.potionKeep) return tier;
  return cfg.supremeLeft > 0 && stock('stamina' + SUPREME) > 0 ? SUPREME : null;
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
  if (tier === SUPREME) { cfg.supremeLeft = Math.max(0, cfg.supremeLeft - 1); saveConfig(); }
  act('poção', 'Poção ' + POTION_NAMES[tier] + ' usada' + (data.pointsRestored ? ': +' + data.pointsRestored + ' de stamina' : '') + '. Restam ' + stock('stamina' + tier) + (tier === SUPREME ? ', e posso usar mais ' + cfg.supremeLeft : '') + '.');
}
