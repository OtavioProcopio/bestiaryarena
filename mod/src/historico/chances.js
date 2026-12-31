// Chances de genes, drops e shiny.
import { data } from './batalhas.js';
import { RED } from '../batalha/andares.js';
import { contextOf, openRooms, player, rarityOf } from '../nucleo/jogo.js';

// Genes de um drop: 5 dados de 20. Em cada um valem dois lançamentos e fica o menor, menos em N deles.
// N é 5 no boosted; fora dele, 1 a 5 conforme o nível do inimigo passa de 30, 35, 40, 45 e 50.
// Fonte: código do jogo e lógica do servidor documentada pela comunidade.
const geneTables = [];
export function geneOdds(level, boosted) {
  const best = boosted ? 5 : level < 30 ? 0 : Math.min(5, Math.floor((level - 30) / 5) + 1);
  if (geneTables[best]) return geneTables[best];
  let sum = [1];
  for (let n = 0; n < 5; n++) {
    const next = Array(sum.length + 20).fill(0);
    sum.forEach((p, total) => { for (let k = 1; k <= 20; k++) next[total + k] += p * (n < best ? 1 / 20 : (41 - 2 * k) / 400); });
    sum = next;
  }
  const byRarity = [0, 0, 0, 0, 0, 0];
  sum.forEach((p, total) => { byRarity[rarityOf(total)] += p; });
  return (geneTables[best] = byRarity);
}

// Fração das vitórias que dão criatura; com poucos dados, supõe que todas dão.
function dropRate() {
  const wins = data.batalhas.filter((b) => b.w && !(b.f >= RED)); // nos andares vermelhos quase nada cai
  return wins.length >= 20 ? wins.filter((b) => b.d).length / wins.length : 1;
}

// SUPOSIÇÃO: o jogo sorteia por igual entre os inimigos do mapa.
// rarity null = qualquer raridade. Vêm primeiro os abertos com mais chance por stamina.
export function dropSpots(gameId, rarity = null) {
  const { ROOMS, getBoardMonstersFromRoomId } = globalThis.state.utils;
  const boostedId = contextOf('daily')?.boostedMap?.roomId;
  const open = new Set(openRooms().map((x) => x.id));
  const rate = dropRate();
  const spots = [];
  for (const room of ROOMS || []) {
    if (room.type !== 'single' || room.raid || !(room.staminaCost > 0)) continue;
    let pool;
    try { if (room.hidden?.(player())) continue; pool = getBoardMonstersFromRoomId(room.id).filter((v) => v.villain !== false); } catch (_) { continue; }
    const boosted = room.id === boostedId;
    const all = [...pool, ...(room.extraMonsterDrops || [])];
    const same = all.filter((v) => v.gameId === gameId);
    if (!same.length) continue;
    const chance = rate * same.reduce((sum, v) => sum + (rarity === null ? 1 : geneOdds(v.level || 0, boosted)[rarity]), 0) / all.length;
    if (chance > 0) spots.push({ room, open: open.has(room.id), boosted, chance, share: same.length / all.length, perStamina: chance / room.staminaCost });
  }
  return spots.sort((a, b) => Number(b.open) - Number(a.open) || b.perStamina - a.perStamina);
}

// Espécies que caem neste mapa.
export function speciesIn(roomId) {
  const room = (globalThis.state.utils.ROOMS || []).find((r) => r.id === roomId);
  return new Set([...globalThis.state.utils.getBoardMonstersFromRoomId(roomId).filter((v) => v.villain !== false), ...(room?.extraMonsterDrops || [])].map((v) => v.gameId));
}
// Espécies que algum mapa aberto dá. As outras só vêm de baú, pergaminho ou de mapas mais à frente.
export function openSpecies() {
  const all = new Set();
  for (const room of openRooms()) try { for (const id of speciesIn(room.id)) all.add(id); } catch (_) { /* mapa sem inimigos agora */ }
  return all;
}

export const SHINY = { battle: 1e-5, raid: 1e-4, scroll: 0.01 }; // código do jogo (batalha no 1º andar) e loja/wiki (pergaminho)
