// Procura do melhor time e times lembrados.
import { Halt } from '../nucleo/erros.js';
import { engine } from './motor.js';
import { cfg } from '../nucleo/config.js';
import { STORE_KEY } from '../nucleo/constantes.js';
import { contextOf, genesOf, player, roomNow, speciesName } from '../nucleo/jogo.js';
import { checkEpoch, pause } from '../nucleo/tarefas.js';

const SEARCH_GOALS = {
  rank: (f, a) => 20 * f.rank + 10 * (1 - f.ticks / a.maxTicks),
  velocidade: (f, a) => 300 * (1 - f.ticks / a.maxTicks),
  seguranca: (f, a) => 100 * f.alive / a.maxTeam + 10 * (1 - f.ticks / a.maxTicks)
};
const SCREEN_SEEDS = 3;
const RACE_SEEDS = 12; // quem vence todas as primeiras é posto à prova em mais batalhas, para não ser só sorte
export const TEAMS_KEY = STORE_KEY + '-times'; // melhores times já achados, por mapa
export const loadTeams = () => { try { return JSON.parse(localStorage.getItem(TEAMS_KEY)) || {}; } catch (_) { return {}; } };
// O que o bot já sabe de cada mapa: { v: % de vitória, t: ticks, em: quando, falta: [linhas da análise] }
const MAPS_KEY = STORE_KEY + '-mapas';
export const loadMaps = () => { try { return JSON.parse(localStorage.getItem(MAPS_KEY)) || {}; } catch (_) { return {}; } };
export function noteMap(roomId, info) {
  const all = loadMaps();
  try { localStorage.setItem(MAPS_KEY, JSON.stringify({ ...all, [roomId]: { p: all[roomId]?.p, ...info, em: Date.now() } })); } catch (_) { /* sem espaço: só não lembra */ }
}
// Força da conta em um número: níveis das 15 melhores e tiers dos 15 melhores itens. Só cresce quando algo melhora de verdade.
const STRONGER = 15; // quanto precisa crescer para valer procurar outro time num mapa já calculado
function power() {
  const { monsters, equips } = player();
  const top = (list) => list.filter(Number.isFinite).sort((a, b) => b - a).slice(0, 15).reduce((a, b) => a + b, 0);
  return top(monsters.map((m) => globalThis.state.utils.expToCurrentLevel(m.exp))) + 3 * top((equips || []).map((e) => e.tier || 0));
}
// O time deste mapa já foi procurado com a conta deste tamanho? Então o guardado é o que há de melhor.
export const settled = (roomId) => { const p = loadMaps()[roomId]?.p; return Number.isFinite(p) && power() - p < STRONGER; };
export function forgetMaps() {
  try { localStorage.setItem(MAPS_KEY, JSON.stringify(Object.fromEntries(Object.entries(loadMaps()).map(([id, x]) => [id, { ...x, p: undefined }])))); } catch (_) { /* sem espaço */ }
}
export const FINAL_SEEDS = 20;
export const randomSeed = () => Math.floor(Math.random() * 2147483647);

// Resumo de um time depois das batalhas, no formato que as janelas e o tabuleiro usam.
function summary(team, all) {
  const won = all.filter((f) => f.won);
  return {
    pecas: team, vitoria: won.length / all.length, rank: won.length ? Math.min(...won.map((f) => f.rank)) : 0,
    ticks: won.length ? Math.round(won.reduce((sum, f) => sum + f.ticks, 0) / won.length) : null,
    sobra: all.reduce((sum, f) => sum + f.foesLeft, 0) / all.length, casas: team.map((x) => x.tile), presas: 0,
    criaturas: team.map(({ m, e }) => ({
      id: m.id, nome: speciesName(m), nivel: globalThis.state.utils.expToCurrentLevel(m.exp), genes: genesOf(m),
      item: e ? { id: e.id, nome: globalThis.state.utils.getEquipment(e.gameId).metadata.name, tier: e.tier, atributo: e.stat } : null
    }))
  };
}

// Luta em memória com um time pronto. team: [{ m, e, tile }]
export async function rateTeam(roomId, team, mine, fights = FINAL_SEEDS, floor = 0) {
  const sim = engine();
  const place = sim.arena(roomId, floor);
  const all = [];
  for (let i = 0; i < fights; i++) { if (i % 2 === 0) { await pause(); checkEpoch(mine); } all.push(sim.fight(place, team, randomSeed())); }
  return summary(team, all);
}

// Times guardados deste mapa que ainda dão para montar, com as criaturas como elas estão hoje.
function savedTeams(roomId, p) {
  const inDaycare = new Set((p.daycareSlots || []).map((d) => String(d?.monsterId)));
  const byId = (list, id) => list.find((x) => String(x.id) === String(id));
  return (loadTeams()[roomId] || [])
    .map((setup) => setup.map((b) => ({ m: byId(p.monsters, b.monsterId), e: b.equipId ? byId(p.equips, b.equipId) : null, tile: b.tileIndex })))
    .filter((team) => team.length && team.every((x) => x.m && x.e !== undefined && !inDaycare.has(String(x.m.id))));
}
// O melhor time guardado, posto à prova de novo. null = nenhum serve mais.
export async function bestSaved(roomId, mine) {
  const teams = [];
  for (const team of savedTeams(roomId, player())) teams.push(await rateTeam(roomId, team, mine));
  teams.sort((a, b) => b.vitoria - a.vitoria || (a.ticks ?? Infinity) - (b.ticks ?? Infinity));
  return teams[0] ?? null;
}

// Procura o melhor time lutando de verdade no motor do jogo: muda criatura, item e casa e guarda o que melhora.
// learners: ids das que precisam de XP; aí vale o time que vence levando o máximo delas.
// deck: { monsters, equips } imaginados, para saber o que mudaria o resultado; nada disso é guardado.
// starts: times já conhecidos, de onde a procura também parte.
// floor: andar do mapa. O que se acha acima do primeiro não entra nos times guardados do mapa.
// must: criatura obrigatória no time. quick: para assim que um time vencer todas as batalhas de triagem.
export async function searchTeams(roomId, goal, onProgress, mine, { seconds = cfg.teamSeconds, must = null, quick = false, learners = null, deck = null, starts = [], floor = 0 } = {}) {
  const sim = engine();
  const p = deck ? { ...player(), ...deck } : player();
  const place = sim.arena(roomId, floor);
  const inDaycare = new Set((p.daycareSlots || []).map((d) => String(d?.monsterId)));
  // O jogo não aceita a mesma espécie duas vezes; de cada uma vai só a mais forte.
  const strongest = new Map();
  for (const m of p.monsters) {
    if (genesOf(m) === null || !Number.isFinite(m.exp) || inDaycare.has(String(m.id))) continue;
    const power = (x) => globalThis.state.utils.expToCurrentLevel(x.exp) * (100 + genesOf(x));
    const name = speciesName(m).replace('Barrel ', '');
    if (!strongest.has(name) || power(m) > power(strongest.get(name))) strongest.set(name, m);
  }
  // Entre duas da mesma espécie que precisam de XP (a principal e uma shiny), vale a primeira da ordem recebida.
  if (learners) for (const m of [...learners.keys()].reverse().map((id) => p.monsters.find((x) => x.id === id))) if (m && !inDaycare.has(String(m.id))) strongest.set(speciesName(m).replace('Barrel ', ''), m);
  if (must) strongest.set(speciesName(must).replace('Barrel ', ''), must);
  const creatures = [...strongest.values()];
  const students = learners ? creatures.filter((m) => learners.has(m.id)) : [];
  const items = [null, ...new Map(p.equips.map((e) => [e.gameId + '|' + e.tier + '|' + e.stat, e])).values()];
  if (!creatures.length || !place.tiles.length) throw new Halt('Não há criaturas ou casas livres para calcular.');

  const any = (list) => list[Math.floor(Math.random() * list.length)];
  const legal = (t) => t.length > 0 && (!must || t.some((x) => x.m === must)) && t.length <= place.maxTeam && new Set(t.map((x) => x.m)).size === t.length &&
    new Set(t.map((x) => x.tile)).size === t.length && new Set(t.map((x) => x.e).filter(Boolean)).size === t.filter((x) => x.e).length;
  const anyone = () => any(students.length && Math.random() < 0.7 ? students : creatures);
  const fresh = () => ({ m: anyone(), e: any(items), tile: any(place.tiles) });
  // Casas perto da atual, para ajustar a posição aos poucos.
  const near = (tile) => {
    const close = place.tiles.filter((x) => x !== tile && Math.abs(Math.floor(x / 15) - Math.floor(tile / 15)) <= 2 && Math.abs((x % 15) - (tile % 15)) <= 2);
    return close.length ? any(close) : any(place.tiles);
  };
  function mutate(team) {
    const t = team.map((x) => ({ ...x }));
    for (let n = 1 + Math.floor(Math.random() * 2); n > 0; n--) {
      const a = any(t);
      const b = any(t);
      const kind = Math.random();
      if (t.length < place.maxTeam && kind < 0.3) t.push(fresh());
      else if (kind < 0.35 && t.length > 1) t.splice(t.indexOf(a), 1);
      else if (kind < 0.55) a.m = anyone();
      else if (kind < 0.75) a.e = any(items);
      else if (kind < 0.9) a.tile = near(a.tile);
      else if (kind < 0.95) [a.tile, b.tile] = [b.tile, a.tile];
      else [a.e, b.e] = [b.e, a.e];
    }
    return t;
  }
  const seeds = Array.from({ length: RACE_SEEDS }, randomSeed);
  let fights = 0;
  let sliceEnd = 0;
  async function score(team, list) {
    const all = [];
    for (const seed of list) {
      if (performance.now() > sliceEnd) { await pause(); checkEpoch(mine); sliceEnd = performance.now() + 12; }
      all.push(sim.fight(place, team, seed));
      fights++;
    }
    const share = learners ? team.filter((x) => learners.has(x.m.id)).length / place.maxTeam : 0;
    const value = (f) => learners ? (f.won ? 200 + 800 * share + 5 * (1 - f.ticks / place.maxTicks) : 150 * (1 - f.foesLeft)) : (f.won ? 1000 + SEARCH_GOALS[goal](f, place) : 400 * (1 - f.foesLeft));
    return { points: all.reduce((sum, f) => sum + value(f), 0) / all.length, all };
  }

  const KEEP = 12;
  let best = []; // os melhores, um por combinação de espécies
  const group = (t) => t.map((x) => x.m.id).sort().join('+');
  const keyOf = (t) => t.map((x) => x.m.id + '/' + (x.e?.id ?? '') + '/' + x.tile).sort().join('+');
  const tried = new Set();
  async function consider(team) {
    if (!legal(team) || tried.has(keyOf(team))) return;
    tried.add(keyOf(team));
    const first = await score(team, seeds.slice(0, 1));
    const bar = best.find((x) => x.group === group(team))?.points ?? (best.length < KEEP ? -1 : best[best.length - 1].points);
    if (first.points < bar - 60) return;
    let { points, all } = await score(team, seeds.slice(0, SCREEN_SEEDS));
    if (points <= bar - 60) return;
    if (all.every((f) => f.won)) ({ points } = await score(team, seeds));
    if (points <= bar) return;
    best = [...best.filter((x) => x.group !== group(team)), { team, points, group: group(team) }].sort((a, b) => b.points - a.points).slice(0, KEEP);
  }
  // Começa também pelos times que já existem: o que está no mapa, o que você salvou e os que o bot já achou aqui.
  const byId = (list, id) => list.find((x) => String(x.id) === String(id));
  const onBoard = roomNow()?.id === roomId ? (contextOf('board').boardConfig || []).filter((b) => b.type === 'player').map((b) => ({ monsterId: b.databaseId, equipId: b.equipId, tileIndex: b.tileIndex })) : [];
  for (const setup of [onBoard, p.boardConfigs?.[roomId + '-0'] || [], ...(loadTeams()[roomId] || []), ...starts]) {
    const team = setup.map((b) => ({ m: byId(p.monsters, b.monsterId), e: b.equipId ? byId(p.equips, b.equipId) ?? null : null, tile: b.tileIndex }));
    if (team.length && team.every((x) => x.m && !inDaycare.has(String(x.m.id)) && place.tiles.includes(x.tile))) await consider(team);
  }

  const begin = Date.now();
  const limit = seconds * 1000;
  while (Date.now() - begin < limit && !(quick && best[0]?.points >= (learners ? 200 + 800 * Math.min(1, students.length / place.maxTeam) : 1000))) {
    // No começo sorteia mais; depois refina os melhores.
    const wild = !best.length || Math.random() < (Date.now() - begin < limit / 5 ? 0.6 : 0.08);
    const team = wild ? Array.from({ length: Math.min(place.maxTeam, creatures.length) }, (_, i) => (must && !i ? { ...fresh(), m: must } : fresh())) : mutate(best[Math.floor(Math.random() ** 2 * best.length)].team);
    await consider(team);
    if (performance.now() > sliceEnd) { await pause(); checkEpoch(mine); sliceEnd = performance.now() + 12; }
    onProgress(Math.min(99, Math.round((Date.now() - begin) / limit * 100)), fights);
  }
  // Sementes novas: a nota final não pode vir das mesmas batalhas que escolheram o time.
  const finalSeeds = Array.from({ length: FINAL_SEEDS }, randomSeed);
  const checked = [];
  for (const { team } of best.slice(0, 6)) checked.push({ team, ...(await score(team, finalSeeds)) });
  checked.sort((a, b) => b.points - a.points);
  if (!must && !learners && !deck && !floor) try {
    const teams = checked.slice(0, 3).map(({ team }) => team.map((x) => ({ monsterId: x.m.id, equipId: x.e?.id ?? null, tileIndex: x.tile })));
    localStorage.setItem(TEAMS_KEY, JSON.stringify({ ...loadTeams(), [roomId]: teams }));
  } catch (_) { /* sem espaço: só não lembra */ }
  const teams = checked.slice(0, 3).map(({ team, all }) => summary(team, all));
  if (!must && !learners && !deck && !floor && teams.length) {
    const v = percentOf(teams[0]);
    const before = loadMaps()[roomId];
    noteMap(roomId, { v, p: power(), t: teams[0].ticks, ...(v < cfg.clearChance && before?.falta && { falta: before.falta }) });
  }
  return { fights, maxRank: 2 * place.maxTeam - 1, teams };
}

// Refaz uma batalha do sandbox no motor. false = o motor não bate com o jogo; null = não deu para comparar.
export function engineAgrees(roomId, team, result) {
  try {
    const p = player();
    const same = engine().fight(engine().arena(roomId), team.criaturas.map((c, i) => ({
      m: p.monsters.find((m) => m.id === c.id), e: c.item ? p.equips.find((e) => e.id === c.item.id) : null, tile: team.casas[i]
    })), result.seed);
    return same.won === result.vitoria && same.ticks === result.ticks;
  } catch (_) { return null; }
}

export const percentOf = (team) => Math.round(team.vitoria * 100);
