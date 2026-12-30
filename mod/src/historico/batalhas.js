// Batalhas e eventos guardados no navegador.
import { notify } from '../nucleo/avisos.js';
import { RARITY_NAMES, STORE_KEY } from '../nucleo/constantes.js';
import { estado } from '../nucleo/estado.js';
import { contextOf, genesOf, itemName, rarityOf, roomName, speciesName } from '../nucleo/jogo.js';
import { log } from '../nucleo/registro.js';

const DATA_KEY = STORE_KEY + '-dados';
const MAX_BATTLES = 2000;
const MAX_EVENTS = 500;
export const data = (() => {
  try {
    const saved = JSON.parse(localStorage.getItem(DATA_KEY));
    if (Array.isArray(saved?.batalhas) && Array.isArray(saved?.eventos)) return { batalhas: saved.batalhas, eventos: saved.eventos };
  } catch (_) { /* ilegível: começa do zero */ }
  return { batalhas: [], eventos: [] };
})();
function saveData() {
  data.batalhas = data.batalhas.slice(-MAX_BATTLES);
  data.eventos = data.eventos.slice(-MAX_EVENTS);
  const write = () => localStorage.setItem(DATA_KEY, JSON.stringify(data));
  try { write(); } catch (_) {
    data.batalhas = data.batalhas.slice(-Math.ceil(data.batalhas.length / 2)); // sem espaço: solta as mais antigas
    try { write(); } catch (_) { /* fica só na memória */ }
  }
}
// Tudo o que sai do bestiário (vendido ou consumido) e o que sai de pergaminho fica registrado.
export function noteEvent(tipo, m) {
  data.eventos.push({ t: Date.now(), tipo, g: m.gameId, q: genesOf(m), n: globalThis.state.utils.expToCurrentLevel?.(m.exp) ?? null, s: m.shiny ? 1 : 0 });
  saveData();
}

export const tally = { fights: 0, wins: 0 }; // batalhas terminadas desde que o bot abriu
export function recordBattle() {
  const board = contextOf('board');
  if (!board || board.mode === 'sandbox') { estado.pending = null; return; }
  const res = board.serverResults;
  const screen = res?.rewardScreen;
  if (screen?.roomId && res.seed !== undefined && res.seed !== estado.pending?.seed && res.seed !== data.batalhas[data.batalhas.length - 1]?.k) {
    if (estado.pending && board.mode === 'autoplay') commitBattle(); // a seguinte já começou
    const room = globalThis.state.utils.ROOMS.find((x) => x.id === screen.roomId);
    estado.pending = { seed: res.seed, screen, cost: Number(room?.floorRules?.[screen.floor ?? 0]?.staminaCost ?? room?.staminaCost) || 0, boosted: contextOf('daily')?.boostedMap?.roomId === screen.roomId };
  }
  const ended = board.openRewards === true || ['victory', 'defeat'].includes(contextOf('gameTimer')?.state) || (!board.gameStarted && board.mode === 'autoplay');
  if (estado.pending && ended) commitBattle();
}
function commitBattle() {
  const { seed, screen, cost, boosted } = estado.pending;
  estado.pending = null;
  tally.fights++;
  if (screen.victory) tally.wins++;
  const drop = screen.victory && screen.monsterDrop ? screen.monsterDrop : null;
  const genes = drop?.genes ? genesOf(drop.genes) : null;
  data.batalhas.push({
    k: seed, t: Date.now(), m: screen.roomId, f: screen.floor ?? 0, b: boosted ? 1 : 0, w: screen.victory ? 1 : 0, tk: screen.gameTicks ?? null, c: cost,
    x: screen.expReward || 0, o: screen.loot?.goldAmount || 0,
    ...(drop && { d: { g: drop.gameId, q: genes, s: drop.shiny ? 1 : 0 } }),
    ...(screen.victory && screen.equipDrop && { e: [screen.equipDrop.gameId, screen.equipDrop.tier ?? 0, screen.equipDrop.stat ?? ''] }),
    ...(screen.loot?.droppedItems?.length && { i: screen.loot.droppedItems.map((x) => [x.tooltipKey ?? '?', x.rarityLevel ?? 0, x.amount ?? 1]) })
  });
  saveData();
  if (drop) {
    const name = speciesName(drop);
    if (drop.shiny) log('SHINY! Caiu ' + name + ' shiny ' + (genes ?? '?') + '% em ' + roomName(screen.roomId) + '!', 'good');
    else if (genes >= 70) log('Caiu ' + name + ' ' + RARITY_NAMES[rarityOf(genes)] + ' (' + genes + '%).', 'good');
  }
  if (screen.victory && screen.equipDrop) log('Caiu item: ' + itemName(screen.equipDrop) + '.', 'good');
  if (screen.equipContainerIsFull) log('Arsenal cheio: os itens novos estão se perdendo.', 'bad');
  if (screen.monsterContainerIsFull) log('Bestiário cheio: as criaturas novas estão se perdendo. Venda ou use algumas.', 'bad');
  notify('batalha');
}

// Resumo por mapa. O boosted fica separado, porque lá as recompensas são outras.
export function roomStats() {
  const map = new Map();
  for (const b of data.batalhas) {
    const key = b.m + (b.b ? '*' : '');
    const s = map.get(key) || { id: b.m, boosted: !!b.b, n: 0, wins: 0, xp: 0, xpWon: 0, gold: 0, stamina: 0, drops: 0 };
    s.n++; s.wins += b.w; s.xp += b.x; s.xpWon += b.w ? b.x : 0; s.gold += b.o; s.stamina += b.c; s.drops += b.d ? 1 : 0;
    map.set(key, s);
  }
  return map;
}
