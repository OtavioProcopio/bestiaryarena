// Onde caem as cópias de uma criatura e quanto deve custar juntá-las.
import { dropSpots } from '../historico/chances.js';
import { copyTiers, rollable } from '../inventario/dados-stats.js';
import { roomName } from '../nucleo/jogo.js';

// Conta das cópias que faltam, em média. spare: as que os dados já resolvem. best null = nenhum mapa aberto.
export function copyCost(plan) {
  const dice = copyTiers().length > 0;
  const spare = dice ? Math.min(plan.missing, rollable(plan).length) : 0;
  const [best] = dropSpots(plan.m.gameId, dice ? null : plan.rarity);
  if (!best?.open) return { dice, spare, best: null };
  const wins = Math.ceil((plan.missing - spare) / best.chance);
  return { dice, spare, best, wins, stamina: wins * best.room.staminaCost };
}

// Diz onde a espécie cai entre os mapas ainda fechados.
export function closedText(gameId, rarity = null) {
  const closed = dropSpots(gameId, rarity).filter((x) => !x.open).slice(0, 3).map((x) => roomName(x.room.id));
  return closed.length ? ' Cai também em: ' + closed.join(', ') + ' (ainda fechado). Use Zerar fases para abrir.' : '';
}
export const lockedText = (plan) => closedText(plan.m.gameId, plan.rarity || null);
