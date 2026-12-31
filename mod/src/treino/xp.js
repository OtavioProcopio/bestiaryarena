// Quanto de XP cada mapa dá.
import { roomStats } from '../historico/batalhas.js';

// Inimigo acima do nível 50 conta como 50 (conferido em 12 batalhas reais: Dragon 500 e Corym 120/170).
export const xpLevels = (roomId) => globalThis.state.utils.getBoardMonstersFromRoomId(roomId).filter((v) => v.villain !== false).reduce((sum, v) => sum + Math.min(50, v.level || 0), 0);
export const XP_PER_LEVEL = 562.5; // wiki, Experience Formula: soma dos níveis vencidos x 562,5, com sorteio de -9% a +10%
// Por vitória, para cada criatura do time: o que você já viu cair ou, sem histórico, a estimativa.
export const xpOf = (roomId) => { const seen = roomStats().get(roomId); return seen?.wins ? seen.xpWon / seen.wins : xpLevels(roomId) * XP_PER_LEVEL; };
