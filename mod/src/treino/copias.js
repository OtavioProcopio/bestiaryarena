// Onde caem as cópias de uma criatura e quanto deve custar juntá-las.
import { engine } from '../batalha/motor.js';
import { dropSpots, geneOdds } from '../historico/chances.js';
import { copyTiers, dicePerCopy, rollable } from '../inventario/dados-stats.js';
import { cfg } from '../nucleo/config.js';
import { contextOf, roomName } from '../nucleo/jogo.js';
import { copiesOf } from './maestria.js';

// Conta das cópias que faltam, em média. spare: as que os dados já resolvem. best null = nenhum mapa aberto.
export function copyCost(plan) {
  const dice = copyTiers().length > 0;
  const spare = dice ? Math.min(plan.missing, rollable(plan).length) : 0;
  const [best] = dropSpots(plan.m.gameId, dice ? null : plan.rarity);
  if (!best?.open) return { dice, spare, best: null };
  const wins = Math.ceil((plan.missing - spare) / best.chance);
  return { dice, spare, best, wins, stamina: wins * best.room.staminaCost };
}

// O caminho até o tier 4 no nível 50, tier por tier: [{ tier, cap, xp, need, rarity, have }]. No último, need é 0.
export function pathOf(plan) {
  const { caps } = engine();
  const { expAtLevel } = globalThis.state.utils;
  return Array.from({ length: 5 - plan.tier }, (_, i) => {
    const tier = plan.tier + i;
    const xp = Math.max(0, expAtLevel(caps[tier]) - Math.max(plan.m.exp, i ? expAtLevel(caps[tier - 1]) : 0));
    const need = tier < 4 ? 5 - tier : 0;
    return { tier, cap: caps[tier], xp, need, rarity: tier + 2, have: need ? Math.min(need, copiesOf(plan.m, tier + 2).length) : 0 };
  });
}

// Quanto custa, em média, juntar todas as cópias do caminho, com ou sem dados: { missing, room, wins, stamina, dice }.
// dice null = os dados que você tem não resolvem. room null = nenhum mapa aberto dá a espécie.
export function pathCost(plan, withDice) {
  const saved = cfg.diceCopies;
  cfg.diceCopies = Number(withDice); // só durante esta conta
  try {
    const lack = pathOf(plan).filter((x) => x.need > x.have).map((x) => ({ rarity: x.rarity, n: x.need - x.have }));
    const missing = lack.reduce((sum, x) => sum + x.n, 0);
    if (!missing) return { missing, room: null, wins: 0, stamina: 0, dice: 0 };
    let dice = 0;
    if (withDice) for (const x of lack) { const each = dicePerCopy(x.rarity); dice = each === null || dice === null ? null : dice + x.n * each; }
    const boosted = contextOf('daily')?.boostedMap?.roomId;
    const bodies = withDice ? Math.max(0, missing - rollable(plan).length) : 0;
    // Sem dados, cada vitória pode dar qualquer cor, e as guardadas servem mais à frente: manda a cor que mais demora.
    const spots = dropSpots(plan.m.gameId).filter((x) => x.open).map((x) => {
      const foes = globalThis.state.utils.getBoardMonstersFromRoomId(x.room.id).filter((v) => v.villain !== false && v.gameId === plan.m.gameId);
      const color = (rarity) => foes.reduce((sum, v) => sum + geneOdds(v.level || 0, x.room.id === boosted)[rarity], 0) / (foes.length || 1);
      const wins = withDice ? bodies / x.chance : Math.max(...lack.map((l) => l.n / (x.chance * color(l.rarity))));
      return { room: x.room, wins: Math.ceil(wins), stamina: Math.ceil(wins) * x.room.staminaCost };
    }).filter((x) => Number.isFinite(x.wins)).sort((a, b) => a.stamina - b.stamina);
    return { missing, room: null, wins: null, stamina: bodies || !withDice ? null : 0, ...spots[0], dice: dice === null ? null : Math.ceil(dice) };
  } finally { cfg.diceCopies = saved; }
}

// Diz onde a espécie cai entre os mapas ainda fechados.
export function closedText(gameId, rarity = null) {
  const closed = dropSpots(gameId, rarity).filter((x) => !x.open).slice(0, 3).map((x) => roomName(x.room.id));
  return closed.length ? ' Cai também em: ' + closed.join(', ') + ' (ainda fechado). Use Zerar fases para abrir.' : '';
}
export const lockedText = (plan) => closedText(plan.m.gameId, plan.rarity || null);
