// Melhorar e buscar itens.
import { Halt } from '../nucleo/erros.js';
import { startBattle } from '../batalha/autoplay.js';
import { engine } from '../batalha/motor.js';
import { ensureStamina, placeTeam, readyToFight, sessionEnd } from '../batalha/preparo.js';
import { FINAL_SEEDS, TEAMS_KEY, loadTeams, percentOf, randomSeed, searchTeams } from '../batalha/times.js';
import { tally } from '../historico/batalhas.js';
import { cfg } from '../nucleo/config.js';
import { estado, run } from '../nucleo/estado.js';
import { contextOf, gotoRoom, hasFlag, itemName, openRooms, player, roomName, updatePlayer } from '../nucleo/jogo.js';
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
  for (const [i, { roomId, team }] of jobs.entries()) {
    status('Testando os itens em ' + roomName(roomId) + ' (' + (i + 1) + ' de ' + jobs.length + ')...');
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
  return [...found.values()].sort((a, b) => b.gain - a.gain);
}

// Itens iguais que servem de par; o do mesmo atributo vem primeiro. Item de time salvo ou equipado não é gasto.
export function forgePair(e) {
  const p = player();
  const used = new Set(p.monsters.map((m) => m.equipId).filter(Boolean).map(String));
  for (const setup of Object.values(p.boardConfigs || {})) for (const b of setup || []) if (b?.equipId) used.add(String(b.equipId));
  return p.equips.filter((x) => x.id !== e.id && x.gameId === e.gameId && x.tier === e.tier && !used.has(String(x.id)))
    .sort((a, b) => Number(b.stat === e.stat) - Number(a.stat === e.stat))[0] ?? null;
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
  log('Item melhorado: ' + itemName(next) + '!', 'good');
}

// Luta no mapa que dá o item até cair um.
export async function farmItem(gameId, status, mine) {
  const count = () => player().equips.filter((e) => e.gameId === gameId).length;
  const start = count();
  const [spot] = itemSpots(gameId);
  if (!spot) throw new Halt('Nenhum mapa aberto dá este item.');
  status('Procurando um time para ' + roomName(spot.room.id) + '...');
  const { teams: [team] } = await searchTeams(spot.room.id, 'velocidade', () => {}, mine, { quick: true });
  if (percentOf(team) < cfg.copyChance) throw new Halt('O melhor time vence só ' + percentOf(team) + '% em ' + roomName(spot.room.id) + '. Não vou gastar stamina.');
  let battles = 0;
  let failed = 0;
  while (count() === start) {
    if (battles >= cfg.masterBattles) throw new Halt('Limite de ' + cfg.masterBattles + ' batalhas atingido, e o item ainda não caiu.');
    await ensureStamina(spot.room.staminaCost, mine, true);
    gotoRoom(spot.room.id);
    placeTeam(team, 'autoplay');
    status('Lutando em ' + roomName(spot.room.id) + ' até cair. STOP pausa.');
    estado.doing = 'buscar item em ' + roomName(spot.room.id);
    await readyToFight(spot.room.id, team, mine);
    const before = { ...tally };
    await startBattle(() => count() > start, cfg.masterBattles - battles);
    if (run.phase === 'idle') throw new Halt('A batalha não começou.');
    await sessionEnd(spot.room.staminaCost, mine);
    const fought = tally.fights - before.fights || run.runs;
    battles += Math.max(1, fought);
    failed = tally.wins > before.wins || run.runs && tally.fights === before.fights ? 0 : failed + Math.max(1, fought);
    if (failed >= 5) throw new Halt('Foram 5 batalhas sem vencer. Parei para não gastar mais stamina.');
  }
  log('O item caiu depois de ' + battles + ' batalha(s)!', 'good');
}
