// Contas já feitas: o mapa e o time de cada treino, guardados no navegador para o próximo começar na hora.
import { STORE_KEY } from '../nucleo/constantes.js';
import { inDaycareNow, openRooms, player } from '../nucleo/jogo.js';
import { forgetWins, rebuild } from './formacoes.js';
import { FINAL_SEEDS, forgetMaps, percentOf, rateTeam } from './times.js';

const KEY = STORE_KEY + '-treinos';
const MOST = 100;
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (_) { return {}; } };

// O que pede uma conta nova: abrir mapas. Item que cai, nível que sobe e boosted do dia não descartam o que já foi feito.
export const world = () => String(openRooms().length);
const SLACK = 10; // são 20 lutas de teste: um time de 85% às vezes marca 75%, e isso não é motivo para jogar a conta fora

// sign: o que valia quando a conta foi feita. info: números que quem guardou quer de volta.
export function remember(key, roomId, team, sign, info = {}) {
  const setup = team.criaturas.map((c, i) => ({ monsterId: c.id, equipId: c.item?.id ?? null, equipGame: team.pecas[i].e?.gameId, tileIndex: team.casas[i] }));
  const all = { ...load(), [key]: { roomId, setup, sign, info, em: Date.now() } };
  const kept = Object.entries(all).sort((a, b) => b[1].em - a[1].em).slice(0, MOST);
  try { localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(kept))); } catch (_) { /* sem espaço: só não lembra */ }
}
export const setupsOf = (prefix) => Object.entries(load()).filter(([key]) => key.startsWith(prefix)).map(([, x]) => x);

// O resultado guardado, com o time posto à prova de novo se alguma coisa mudou nele. null = não serve mais.
export async function recall(key, min, mine) {
  const x = load()[key];
  const room = x && !x.no && openRooms().find((r) => r.id === x.roomId);
  if (!room) return null;
  if (!x.setup.every((b) => player().monsters.some((m) => m.id === b.monsterId) && !inDaycareNow(b.monsterId))) return null;
  const now = await rateTeam(room.id, rebuild(x.setup), mine, FINAL_SEEDS, x.info?.floor ?? 0, min - SLACK);
  return percentOf(now) >= min - SLACK ? { room, team: now, sign: x.sign, info: x.info } : null;
}
// Já procurei isto há pouco e não deu. sign: o que valia na hora; mudou, vale procurar de novo.
const NO_FOR = 6 * 3600000;
export function giveUp(key, roomId, sign) {
  try { localStorage.setItem(KEY, JSON.stringify({ ...load(), [key]: { roomId, setup: [], sign, no: 1, em: Date.now() } })); } catch (_) { /* sem espaço: só não lembra */ }
}
export const gaveUp = (key, sign) => { const x = load()[key]; return !!x?.no && x.sign === sign && Date.now() - x.em < NO_FOR; };
// Quem está nos últimos treinos guardados: a creche não leva, para o próximo começar sem refazer a conta.
export const lastTrained = () => new Set(Object.entries(load()).filter(([key, x]) => !x.no && !/^(grupo|quase):/.test(key)).sort((a, b) => b[1].em - a[1].em).slice(0, 3).flatMap(([, x]) => x.setup.map((b) => String(b.monsterId))));
export const savedItems = () => Object.values(load()).flatMap((x) => x.setup.map((b) => String(b.equipId)));
export function forgetAll() { try { localStorage.removeItem(KEY); } catch (_) { /* sem acesso */ } forgetMaps(); forgetWins(); }

