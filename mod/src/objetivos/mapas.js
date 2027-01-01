// Quais mapas rendem mais gold ou poeira por stamina. São estimativas: melhoram com as batalhas que você já fez.
import { geneOdds } from '../historico/chances.js';
import { data, roomStats, seenIn } from '../historico/batalhas.js';
import { dustOf } from '../inventario/itens.js';
import { contextOf } from '../nucleo/jogo.js';
import { huntRooms } from '../nucleo/proibicoes.js';

const SELL = 65; // gold médio de uma criatura vendida, visto nas vendas do bot
const SQUEEZE = 10; // poeira de espremer uma amarela
const GOLD_GUESS = 100; // gold por vitória num mapa de 12 de stamina, até você ter números próprios

const perWin = (pick) => { const won = data.batalhas.filter((b) => b.w); return won.length >= 20 ? won.reduce((n, b) => n + pick(b), 0) / won.length : null; };

export function goldSpots() {
  const stats = roomStats();
  const drops = perWin((b) => (b.d ? 1 : 0)) ?? 1;
  const perStamina = (perWin((b) => (b.c ? b.o / b.c : 0)) ?? GOLD_GUESS / 12);
  return huntRooms().map((room) => {
    const seen = seenIn(room.id, stats);
    const each = (seen?.wins >= 3 ? seen.gold / seen.wins : perStamina * room.staminaCost) + drops * SELL;
    return { room, each: Math.round(each), value: each / room.staminaCost };
  }).sort((a, b) => b.value - a.value);
}

// Poeira vem de desencantar os itens que caem (stamina / 720 por vitória, o dobro no boosted) e de espremer as amarelas.
export function dustSpots() {
  const boosted = contextOf('daily')?.boostedMap?.roomId;
  return huntRooms().map((room) => {
    let foes = [];
    try { foes = globalThis.state.utils.getBoardMonstersFromRoomId(room.id).filter((v) => v.villain !== false); } catch (_) { /* mapa sem inimigos agora */ }
    const mine = room.id === boosted;
    const item = mine || foes.some((v) => v.equip) ? room.staminaCost * (mine ? 2 : 1) / 720 : 0;
    const amber = foes.reduce((sum, v) => sum + geneOdds(v.level || 0, mine)[5], 0) / (foes.length || 1);
    const each = item * dustOf(1) + amber * SQUEEZE;
    return { room, each, value: each / room.staminaCost };
  }).filter((x) => x.each > 0).sort((a, b) => b.value - a.value);
}
