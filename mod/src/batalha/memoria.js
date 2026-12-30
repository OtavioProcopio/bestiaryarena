// Contas já feitas: o mapa e o time de cada treino, guardados no navegador para o próximo começar na hora.
import { STORE_KEY } from '../nucleo/constantes.js';
import { inDaycareNow, openRooms, player } from '../nucleo/jogo.js';
import { FINAL_SEEDS, forgetMaps, percentOf, rateTeam } from './times.js';

const KEY = STORE_KEY + '-treinos';
const MOST = 60;
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (_) { return {}; } };

// O que pede uma conta nova: abrir mapas. Item que cai, nível que sobe e boosted do dia não descartam o que já foi feito.
export const world = () => String(openRooms().length);
const SLACK = 10; // são 20 lutas de teste: um time de 85% às vezes marca 75%, e isso não é motivo para jogar a conta fora

// sign: o que valia quando a conta foi feita. info: números que quem guardou quer de volta.
export function remember(key, roomId, team, sign, info = {}) {
  const setup = team.criaturas.map((c, i) => ({ monsterId: c.id, equipId: c.item?.id ?? null, tileIndex: team.casas[i] }));
  const all = { ...load(), [key]: { roomId, setup, sign, info, em: Date.now() } };
  const kept = Object.entries(all).sort((a, b) => b[1].em - a[1].em).slice(0, MOST);
  try { localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(kept))); } catch (_) { /* sem espaço: só não lembra */ }
}
export const setupsOf = (prefix) => Object.entries(load()).filter(([key]) => key.startsWith(prefix)).map(([, x]) => x);

// O resultado guardado, com o time posto à prova de novo com as criaturas de hoje (um segundo). null = não serve mais.
export async function recall(key, min, mine) {
  const x = load()[key];
  const room = x && openRooms().find((r) => r.id === x.roomId);
  if (!room) return null;
  const p = player();
  const team = x.setup.map((b) => ({ m: p.monsters.find((m) => m.id === b.monsterId), e: b.equipId ? p.equips.find((e) => e.id === b.equipId) : null, tile: b.tileIndex }));
  if (!team.every((t) => t.m && t.e !== undefined && !inDaycareNow(t.m.id))) return null;
  const rated = await rateTeam(room.id, team, mine, FINAL_SEEDS);
  return percentOf(rated) >= min - SLACK ? { room, team: rated, sign: x.sign, info: x.info } : null;
}
export function forgetAll() { try { localStorage.removeItem(KEY); } catch (_) { /* sem acesso */ } forgetMaps(); }
// Em que mapa este treino vai começar, se já houver conta guardada.
export const lastRoom = (key) => load()[key]?.roomId ?? null;
