// Melhorar e buscar itens.
import { counting } from '../nucleo/conta.js';
import { Halt } from '../nucleo/erros.js';
import { fightUntil } from '../batalha/farmar.js';
import { engine } from '../batalha/motor.js';
import { savedItems } from '../batalha/memoria.js';
import { TEAMS_KEY, loadTeams } from '../batalha/formacoes.js';
import { FINAL_SEEDS, randomSeed } from '../batalha/times.js';
import { act } from '../historico/batalhas.js';
import { estado } from '../nucleo/estado.js';
import { contextOf, hasFlag, itemName, openRooms, player, roomName, updatePlayer } from '../nucleo/jogo.js';
import { log } from '../nucleo/registro.js';
import { api } from '../nucleo/servidor.js';
import { checkEpoch, pause } from '../nucleo/tarefas.js';

// Regra do jogo (forja): dois itens iguais do mesmo tier viram um do tier seguinte, por 50 de poeira x tier.
// Se os atributos forem diferentes, o resultado fica com um dos dois, no sorteio.
export const forgeCost = (tier) => 50 * Math.max(tier, 1);
// Em cada time que o bot já achou, repete as mesmas batalhas com um item um tier acima e soma o que melhora.
export async function rankItems(status, mine) {
  const sim = engine();
  const p = player();
  const byId = (all, id) => all.find((x) => String(x.id) === String(id));
  const known = Object.entries(loadTeams()).filter(([roomId]) => openRooms().some((x) => x.id === roomId));
  const jobs = [];
  for (const [roomId, teams] of known) {
    const team = (teams[0] || []).map((b) => ({ m: byId(p.monsters, b.monsterId), e: b.equipId ? byId(p.equips, b.equipId) ?? null : null, tile: b.tileIndex }));
    if (team.length && team.every((x) => x.m)) jobs.push({ roomId, team });
  }
  if (!jobs.length) throw new Halt('Ainda não conheço nenhum time seu. Use Melhor time em um ou mais mapas antes.');
  const found = new Map();
  let sliceEnd = 0;
  await counting('Testando os itens', async (report) => {
    for (const [i, { roomId, team }] of jobs.entries()) {
      status('Testando os itens em ' + roomName(roomId) + ' (' + (i + 1) + ' de ' + jobs.length + ')...');
      report(i / jobs.length, 'Testando os itens em ' + roomName(roomId));
      if (!estado.busy) estado.doing = 'itens: testando em ' + roomName(roomId);
      const place = sim.arena(roomId);
      const seeds = Array.from({ length: FINAL_SEEDS }, randomSeed);
      const test = async (list) => {
        let wins = 0;
        let points = 0;
        for (const seed of seeds) {
          if (performance.now() > sliceEnd) { await pause(); checkEpoch(mine); sliceEnd = performance.now() + 12; }
          const f = sim.fight(place, list, seed);
          wins += f.won ? 1 : 0;
          points += f.won ? 1 + 0.3 * (1 - f.ticks / place.maxTicks) : 0.3 * (1 - f.foesLeft);
        }
        return { wins: wins / seeds.length, points: points / seeds.length };
      };
      const base = await test(team);
      for (const x of team) {
        if (!x.e || x.e.tier >= 5) continue;
        const better = await test(team.map((y) => (y === x ? { ...y, e: { ...y.e, tier: y.e.tier + 1 } } : y)));
        const item = found.get(x.e.id) || { e: x.e, gain: 0, rooms: 0, best: null };
        const gain = better.points - base.points;
        item.gain += gain;
        item.rooms++;
        if (!item.best || gain > item.best.gain) item.best = { gain, roomId, from: base.wins, to: better.wins };
        found.set(x.e.id, item);
      }
    }
  });
  return [...found.values()].sort((a, b) => b.gain - a.gain);
}

// Itens iguais que servem de par; o do mesmo atributo vem primeiro. Item de time salvo ou equipado não é gasto.
export function forgePair(e) {
  const p = player();
  const used = new Set(p.monsters.map((m) => m.equipId).filter(Boolean).map(String));
  for (const setup of Object.values(p.boardConfigs || {})) for (const b of setup || []) if (b?.equipId) used.add(String(b.equipId));
  const inTeams = new Set([...savedItems(), ...Object.values(loadTeams()).flat(2).map((x) => String(x.equipId))]); // sai primeiro o que nenhum time do bot usa
  return p.equips.filter((x) => x.id !== e.id && x.gameId === e.gameId && x.tier === e.tier && !used.has(String(x.id)))
    .sort((a, b) => Number(b.stat === e.stat) - Number(a.stat === e.stat) || Number(inTeams.has(String(a.id))) - Number(inTeams.has(String(b.id))))[0] ?? null;
}

// Mapas onde o item cai. Conta do painel de chances do jogo: stamina / 720 por vitória, dobro no boosted, dividido entre os itens do mapa.
export function itemSpots(gameId) {
  const boosted = contextOf('daily')?.boostedMap;
  return openRooms().map((room) => {
    if (room.id === boosted?.roomId) return { room, boosted: true, stat: boosted.equipStat, chance: boosted.equipId === gameId ? room.staminaCost * 2 / 720 : 0 };
    const pool = globalThis.state.utils.getBoardMonstersFromRoomId(room.id).filter((v) => v.villain !== false && v.equip).map((v) => v.equip.gameId);
    return { room, chance: pool.length ? room.staminaCost / 720 * pool.filter((x) => x === gameId).length / pool.length : 0 };
  }).filter((x) => x.chance > 0).sort((a, b) => b.chance / b.room.staminaCost - a.chance / a.room.staminaCost);
}

export async function forge(idA, idB, mine) {
  const p = player();
  const a = p.equips.find((x) => x.id === idA);
  const b = a && forgePair(a);
  if (!b || b.id !== idB || a.tier >= 5) throw new Halt('Seus itens mudaram. Abra a janela de novo.');
  if (!hasFlag('forge')) throw new Halt('A forja ainda não está liberada na sua conta.');
  if ((p.dust || 0) < forgeCost(a.tier)) throw new Halt('Falta poeira: ' + (p.dust || 0) + ' de ' + forgeCost(a.tier) + '.');
  const reply = await api('inventory.forgeEquips', { equipA: idA, equipB: idB }, mine);
  if (!reply.nextEquip?.id || !Number.isFinite(Number(reply.dustDiff))) throw new Halt('Resposta inesperada da forja. Recarregue o jogo para conferir.');
  const gone = [idA, idB];
  const next = reply.nextEquip;
  updatePlayer((prev) => ({
    ...prev,
    dust: Math.max(0, (prev.dust || 0) + Number(reply.dustDiff)),
    equips: [...prev.equips.filter((x) => !gone.includes(x.id)), next],
    // Como o jogo faz: os times salvos perdem o item que não existe mais.
    boardConfigs: Object.fromEntries(Object.entries(prev.boardConfigs || {}).map(([k, list]) => [k, Array.isArray(list) ? list.map((x) => (gone.includes(x?.equipId) ? { ...x, equipId: undefined } : x)) : list]))
  }));
  // Os times que o bot lembra passam a usar o item novo.
  try {
    const teams = loadTeams();
    for (const list of Object.values(teams)) for (const team of list) for (const x of team) if (x.equipId === idA) x.equipId = next.id;
    localStorage.setItem(TEAMS_KEY, JSON.stringify(teams));
  } catch (_) { /* só não lembra */ }
  act('item', 'Item melhorado: 2x ' + itemName(a) + ' viraram ' + itemName(next) + ' por ' + -reply.dustDiff + ' de poeira.');
}

// Luta no mapa que dá o item até cair um.
export async function farmItem(gameId, status, mine) {
  const count = () => player().equips.filter((e) => e.gameId === gameId).length;
  const start = count();
  const [spot] = itemSpots(gameId);
  if (!spot) throw new Halt('Nenhum mapa aberto dá este item.');
  const battles = await fightUntil({ room: spot.room, done: () => count() > start, what: 'buscar item', status, mine });
  log('O item caiu depois de ' + battles + ' batalha(s)!', 'good');
}

// Poeira que cada item devolve ao ser desencantado (conta do jogo).
export const dustOf = (tier) => (tier === 1 ? 25 : Math.round(20 * tier * (tier - 1)));

// Itens que não fazem falta: T1 e T2 que ninguém usa, quando você tem outro igual melhor ou do mesmo tier.
// Ficam: equipados, de time salvo ou do bot, par de forja de um item em uso e item de evento (não volta a cair).
export function spareEquips() {
  const p = player();
  const used = new Set(p.monsters.map((m) => m.equipId).filter(Boolean).map(String));
  for (const setup of Object.values(p.boardConfigs || {})) for (const b of setup || []) if (b?.equipId) used.add(String(b.equipId));
  for (const list of Object.values(loadTeams())) for (const team of list) for (const x of team) if (x.equipId) used.add(String(x.equipId));
  for (const id of savedItems()) used.add(id);
  const free = p.equips.filter((e) => !used.has(String(e.id)));
  return free.filter((e) => {
    if (!(e.tier <= 2) || /santa hat/i.test(itemName(e))) return false;
    const same = p.equips.filter((x) => x.gameId === e.gameId && x.id !== e.id);
    if (same.some((x) => used.has(String(x.id)) && x.tier === e.tier)) return false;
    return same.some((x) => x.tier > e.tier || (x.tier === e.tier && String(x.id) > String(e.id)));
  });
}

export async function disenchant(ids, mine) {
  const spare = new Set(spareEquips().map((e) => e.id));
  if (!ids.length || ids.some((id) => !spare.has(id))) throw new Halt('Seus itens mudaram. Abra o roteiro de novo.');
  const names = player().equips.filter((e) => ids.includes(e.id)).map(itemName).join(', ');
  const { dustDiff } = await api('game.equipsToDust', ids, mine);
  if (!Number.isFinite(Number(dustDiff))) throw new Halt('Resposta inesperada. Recarregue o jogo para conferir.');
  updatePlayer((prev) => ({ ...prev, dust: (prev.dust || 0) + Number(dustDiff), equips: prev.equips.filter((e) => !ids.includes(e.id)) }));
  act('item', 'Desencantou ' + ids.length + ' item(ns) por ' + dustDiff + ' de poeira: ' + names + '.');
}
