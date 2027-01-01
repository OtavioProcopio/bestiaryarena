// Formações prontas de cada mapa: a que você salvou no jogo, as que já venceram de verdade e as que o bot calculou.
import { STORE_KEY } from '../nucleo/constantes.js';
import { contextOf, genesOf, player, speciesName } from '../nucleo/jogo.js';

export const TEAMS_KEY = STORE_KEY + '-times'; // melhores times já calculados, por mapa
const WINS_KEY = STORE_KEY + '-vitorias'; // times que venceram batalhas de verdade: { mapa: [{ f: andar, s: formação, em }] }
const read = (key) => { try { return JSON.parse(localStorage.getItem(key)) || {}; } catch (_) { return {}; } };
export const loadTeams = () => read(TEAMS_KEY);
const PER_ROOM = 6;
const FRESH = 600000; // a mesma formação vencendo de novo só é regravada depois disto

// O que está no tabuleiro agora, no formato das formações salvas. gameId vai junto para achar outra igual se ela sair do bestiário.
export const boardSetup = () => (contextOf('board')?.boardConfig || []).filter((b) => b.type === 'player')
  .map((b) => ({ monsterId: b.databaseId, equipId: b.equipId ?? null, tileIndex: b.tileIndex, gameId: player()?.monsters?.find((m) => m.id === b.databaseId)?.gameId, ...(b.equipId && { equipGame: player()?.equips?.find((e) => e.id === b.equipId)?.gameId }) }));
const sameTeam = (a, b) => a.length === b.length && a.every((x) => b.some((y) => y.monsterId === x.monsterId && y.tileIndex === x.tileIndex && y.equipId === x.equipId));

// Chamado em cada vitória de verdade, do bot ou sua.
export function noteWin(roomId, floor, setup) {
  if (!setup?.length || setup.some((b) => b.monsterId == null || !Number.isInteger(b.tileIndex))) return;
  const all = read(WINS_KEY);
  const list = all[roomId] || [];
  const old = list.find((x) => x.f === floor && sameTeam(x.s, setup));
  if (old && old === list[0] && Date.now() - old.em < FRESH) return;
  all[roomId] = [{ f: floor, s: setup, em: Date.now() }, ...list.filter((x) => x !== old)].slice(0, PER_ROOM);
  try { localStorage.setItem(WINS_KEY, JSON.stringify(all)); } catch (_) { /* sem espaço: só não lembra */ }
}
// Quem venceu alguma batalha nas últimas horas: está em uso, mesmo que não esteja no tabuleiro agora.
export const wonSince = (ms) => new Set(Object.values(read(WINS_KEY)).flat().filter((x) => Date.now() - x.em < ms).flatMap((x) => x.s.map((b) => String(b.monsterId))));
export function forgetWins() { try { localStorage.removeItem(WINS_KEY); } catch (_) { /* sem acesso */ } }

// As formações conhecidas deste mapa, na ordem em que vale experimentar: [{ setup, from, proven }]
// Primeiro as que já venceram neste andar ou acima (proven), da mais recente; depois as que venceram logo abaixo; por fim as calculadas.
// O jogo também guarda a formação de cada vitória, por andar: a chave termina em -andar.
export function knownSetups(roomId, floor = 0) {
  const ofGame = Object.entries(player()?.boardConfigs || {}).filter(([key, list]) => (key === roomId || key.slice(0, key.lastIndexOf('-')) === roomId) && Array.isArray(list) && list.length)
    .map(([key, setup]) => ({ setup, from: 'salva no jogo', f: key === roomId ? 0 : Number(key.slice(key.lastIndexOf('-') + 1)) || 0 }));
  const won = [...(read(WINS_KEY)[roomId] || []).map((x) => ({ setup: x.s, from: 'que já venceu aqui', f: x.f })), ...ofGame];
  const here = won.filter((x) => x.f >= floor).sort((a, b) => a.f - b.f).map((x) => ({ ...x, proven: true }));
  const below = won.filter((x) => x.f < floor).sort((a, b) => b.f - a.f);
  return [...here, ...below, ...(loadTeams()[roomId] || []).map((setup) => ({ setup, from: 'já calculada' }))];
}

const strength = (m) => globalThis.state.utils.expToCurrentLevel(m.exp) * (100 + genesOf(m));
// A formação com as criaturas e itens de hoje: [{ m, e, tile }]. Quem saiu ou está na creche dá o lugar a outra da mesma espécie ou,
// sem outra, à mais forte que sobra. null = não dá para montar. exact: só com as mesmas criaturas.
export function rebuild(setup, exact = false) {
  const p = player();
  const away = new Set((p.daycareSlots || []).map((d) => String(d?.monsterId)));
  const free = p.monsters.filter((m) => genesOf(m) !== null && Number.isFinite(m.exp) && !away.has(String(m.id))).sort((a, b) => strength(b) - strength(a));
  const team = setup.map((b) => ({ m: free.find((m) => String(m.id) === String(b.monsterId)) ?? null, e: b.equipId ? p.equips.find((e) => String(e.id) === String(b.equipId)) ?? null : null, tile: b.tileIndex }));
  const taken = (m) => team.some((t) => t.m && (t.m.id === m.id || speciesName(t.m) === speciesName(m)));
  for (const [i, b] of setup.entries()) {
    if (!team[i].m && exact) return null;
    if (!team[i].m) team[i].m = free.find((m) => m.gameId === b.gameId && !taken(m)) ?? free.find((m) => !taken(m)) ?? null;
    // Item que foi para a forja ou para a poeira: entra o melhor igual que ninguém do time usa. Sem outro, luta sem item.
    if (b.equipId && b.equipGame && !team[i].e) team[i].e = p.equips.filter((e) => e.gameId === b.equipGame && !team.some((t) => t.e === e)).sort((x, y) => y.tier - x.tier)[0] ?? null;
  }
  return team.length && team.every((t) => t.m) ? team : null;
}
