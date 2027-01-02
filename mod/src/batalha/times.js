// Procura do melhor time e times lembrados.
import { counting } from '../nucleo/conta.js';
import { Halt } from '../nucleo/erros.js';
import { TEAMS_KEY, boardSetup, knownSetups, loadTeams, rebuild } from './formacoes.js';
import { engine } from './motor.js';
import { forgetNotes, keepNote, keepSearch, noteOf, searchOf } from './notas.js';
import { cfg } from '../nucleo/config.js';
import { STORE_KEY } from '../nucleo/constantes.js';
import { genesOf, player, roomNow, speciesName, roomName } from '../nucleo/jogo.js';
import { checkEpoch, pause } from '../nucleo/tarefas.js';

const SEARCH_GOALS = {
  rank: (f, a) => 20 * f.rank + 10 * (1 - f.ticks / a.maxTicks),
  velocidade: (f, a) => 300 * (1 - f.ticks / a.maxTicks),
  seguranca: (f, a) => 100 * f.alive / a.maxTeam + 10 * (1 - f.ticks / a.maxTicks)
};
const SCREEN_SEEDS = 3;
const CLOSE = 25; // quem fica mais longe que isto na primeira luta nem faz as outras
const STALE = 0.2; // parte do tempo sem melhorar que já basta para parar
const RACE_SEEDS = 12; // quem vence todas as primeiras é posto à prova em mais batalhas, para não ser só sorte
// O que o bot já sabe de cada mapa: { v: % de vitória, t: ticks, em: quando, falta: [linhas da análise] }
const MAPS_KEY = STORE_KEY + '-mapas';
export const loadMaps = () => { try { return JSON.parse(localStorage.getItem(MAPS_KEY)) || {}; } catch (_) { return {}; } };
export function noteMap(roomId, info) {
  const all = loadMaps();
  try { localStorage.setItem(MAPS_KEY, JSON.stringify({ ...all, [roomId]: { p: all[roomId]?.p, ...info, em: Date.now() } })); } catch (_) { /* sem espaço: só não lembra */ }
}
// Força da conta em um número: níveis das 15 melhores e tiers dos 15 melhores itens. Só cresce quando algo melhora de verdade.
const STRONGER = 30; // quanto precisa crescer para valer procurar outro time num mapa já calculado
function power() {
  const { monsters, equips } = player();
  const top = (list) => list.filter(Number.isFinite).sort((a, b) => b - a).slice(0, 15).reduce((a, b) => a + b, 0);
  return top(monsters.map((m) => globalThis.state.utils.expToCurrentLevel(m.exp))) + 3 * top((equips || []).map((e) => e.tier || 0));
}
// O time deste mapa já foi procurado com a conta deste tamanho? Então o guardado é o que há de melhor.
export const settled = (roomId) => { const p = loadMaps()[roomId]?.p; return Number.isFinite(p) && power() - p < STRONGER; };
// Muda quando a conta fica mais forte o bastante para valer tentar de novo.
export const forceNow = () => Math.floor(power() / STRONGER);
export function forgetMaps() {
  try { localStorage.setItem(MAPS_KEY, JSON.stringify(Object.fromEntries(Object.entries(loadMaps()).map(([id, x]) => [id, { ...x, p: undefined }])))); } catch (_) { /* sem espaço */ }
  forgetNotes();
}
export const FINAL_SEEDS = 20;
export const randomSeed = () => Math.floor(Math.random() * 2147483647);

// Resumo de um time depois das batalhas, no formato que as janelas e o tabuleiro usam.
function tallyOf(all) {
  const won = all.filter((f) => f.won);
  return {
    n: all.length, won: won.length / all.length, rank: won.length ? Math.min(...won.map((f) => f.rank)) : 0,
    ticks: won.length ? Math.round(won.reduce((sum, f) => sum + f.ticks, 0) / won.length) : null, left: all.reduce((sum, f) => sum + f.foesLeft, 0) / all.length
  };
}
const summary = (team, all) => described(team, tallyOf(all));
const described = (team, x) => ({
  pecas: team, vitoria: x.won, rank: x.rank, ticks: x.ticks, sobra: x.left, casas: team.map((x) => x.tile), presas: 0,
  criaturas: team.map(({ m, e }) => ({
    id: m.id, nome: speciesName(m), nivel: globalThis.state.utils.expToCurrentLevel(m.exp), genes: genesOf(m),
    item: e ? { id: e.id, nome: globalThis.state.utils.getEquipment(e.gameId).metadata.name, tier: e.tier, atributo: e.stat } : null
  }))
});

const PROOF_FROM = 0.9; // do total da procura, quanto é procurar; o resto é a prova final
// Luta em memória com um time pronto. team: [{ m, e, tile }]. min: para assim que não dá mais para chegar nesta chance (%).
// A nota fica guardada (batalha/notas.js): o mesmo time no mesmo mapa não luta de novo, nem depois de recarregar a página.
export async function rateTeam(roomId, team, mine, fights = FINAL_SEEDS, floor = 0, min = 0) {
  const sim = engine();
  const place = sim.arena(roomId, floor);
  const key = [roomId, floor, place.villains.map((v) => v.gameId + ':' + v.tileIndex + ':' + v.level), ...team.map((x) => [x.m.id, x.e ? x.e.id + ':' + x.e.tier : '', x.tile].join('/')).sort()].join('|');
  const now = [...team].sort((a, b) => (String(a.m.id) < String(b.m.id) ? -1 : 1)).map(({ m }) => [globalThis.state.utils.expToCurrentLevel(m.exp), m.tier ?? 0, genesOf(m)]);
  const old = noteOf(key, { now, fights, min });
  if (old) return described(team, old);
  const all = [];
  const lose = Math.floor(fights * (100 - min) / 100); // quantas pode perder e ainda chegar ao mínimo
  await counting('Testando o time em ' + roomName(roomId) + onFloor(floor), async (report) => {
    for (let i = 0; i < fights && all.filter((f) => !f.won).length <= lose; i++) { if (i % 2 === 0) { report(i / fights); await pause(); checkEpoch(mine); } all.push(sim.fight(place, team, randomSeed())); }
  }, { light: true });
  keepNote(key, { ...tallyOf(all), at: now, ...(all.length < fights && { min }) });
  return summary(team, all);
}

// Uma formação que já se conhece neste mapa e ainda vence, sem procurar nada: usa a primeira que passa com folga, ou a melhor delas.
// min: abaixo disto não serve, e nem vale terminar de testar. Sem min, devolve a melhor mesmo fraca. null = nenhuma.
const KNOWN_GOOD = 90;
const MOST_KNOWN = 8;
export const readyTeam = (roomId, mine, { floor = 0, min = 0 } = {}) => counting('Conferindo os times de ' + roomName(roomId) + onFloor(floor), async (report) => {
  const place = engine().arena(roomId, floor);
  const tried = new Set();
  let best = null;
  for (const { setup, from, proven } of knownSetups(roomId, floor)) {
    const team = rebuild(setup);
    if (!team || team.length > place.maxTeam || !team.every((x) => place.tiles.includes(x.tile)) || new Set(team.map((x) => x.m.gameId)).size < team.length) continue;
    const key = team.map((x) => x.m.id + '/' + (x.e?.id ?? '') + '/' + x.tile).sort().join();
    if (tried.has(key)) continue;
    report(tried.size / MOST_KNOWN);
    tried.add(key);
    const now = { ...await rateTeam(roomId, team, mine, FINAL_SEEDS, floor, min), from };
    if (percentOf(now) >= (proven && min ? min : Math.max(min, KNOWN_GOOD))) return now; // o que já venceu aqui de verdade só precisa do mínimo
    if (percentOf(now) >= min && (!best || now.vitoria > best.vitoria)) best = now;
    if (tried.size >= MOST_KNOWN) break;
  }
  return best;
}, { light: true });
// Já foi procurado com a conta deste tamanho e nem chegou perto: procurar de novo daria no mesmo.
export const hopeless = (roomId, min) => settled(roomId) && loadMaps()[roomId].v < min - 10;

// Procura o melhor time lutando de verdade no motor do jogo: muda criatura, item e casa e guarda o que melhora.
// learners: ids das que precisam de XP; aí vale o time que vence levando o máximo delas.
// deck: { monsters, equips } imaginados, para saber o que mudaria o resultado; nada disso é guardado.
// starts: times já conhecidos, de onde a procura também parte.
// floor: andar do mapa. O que se acha acima do primeiro não entra nos times guardados do mapa.
// again: procura de novo mesmo já tendo resposta, partindo dela. enough: quando devolver true, para de procurar e prova o que já achou.
// must: criatura obrigatória no time, ou uma lista. only: o time são só elas. quick: para assim que um time vencer todas as batalhas de triagem; 'calma' ainda procura um mais rápido, e para quando deixa de melhorar.
const onFloor = (floor) => (floor ? ', dificuldade ' + (100 + 20 * floor) + '%' : '');
export const searchTeams = (roomId, goal, onProgress, mine, opts = {}) => counting(opts.label ?? 'Procurando time em ' + roomName(roomId) + onFloor(opts.floor), async (report) => {
  // A mesma pergunta já respondida há pouco: devolve os times de antes, só conferindo a nota com as criaturas de hoje.
  const key = opts.quick && !opts.deck ? askedOf(roomId, goal, opts) : null;
  const old = key && searchOf(key, power() - STRONGER);
  const teams = [];
  for (const setup of old?.teams ?? []) { const team = rebuild(setup, true); if (team) teams.push(await rateTeam(roomId, team, mine, FINAL_SEEDS, opts.floor)); }
  if (!opts.again && teams.length && (old.fresh || percentOf(teams[0]) >= KNOWN_GOOD)) return { fights: 0, maxRank: 2 * engine().arena(roomId, opts.floor).maxTeam - 1, teams };
  const found = await search(roomId, goal, onProgress, mine, { ...opts, starts: [...(opts.starts ?? []), ...teams.map(setupOf)] }, report);
  if (key) keepSearch(key, found.teams.map(setupOf), power());
  return found;
});
// O que faz duas procuras serem a mesma. A criatura fixa que cresceu 5 níveis ou a conta bem mais forte pedem outra.
const askedOf = (roomId, goal, { floor = 0, must, only = false, learners }) => [roomId, goal, floor, Number(only),
  [].concat(must ?? []).map((m) => m.id + ':' + Math.floor(globalThis.state.utils.expToCurrentLevel(m.exp) / 5) + ':' + (m.tier ?? 0)).sort().join('+'), learners ? [...learners.keys()].sort().join('+') : ''].join('|');
async function search(roomId, goal, onProgress, mine, { seconds = cfg.teamSeconds, must: wanted = null, only = false, quick = false, learners = null, deck = null, starts = [], floor = 0, enough = null }, report) {
  const musts = [].concat(wanted ?? []);
  const must = musts.length > 0;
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
  for (const m of musts) strongest.set(speciesName(m).replace('Barrel ', ''), m);
  const creatures = only && must ? musts : [...strongest.values()];
  const students = learners ? creatures.filter((m) => learners.has(m.id)) : [];
  const items = [null, ...new Map(p.equips.map((e) => [e.gameId + '|' + e.tier + '|' + e.stat, e])).values()];
  if (musts.length > place.maxTeam) throw new Halt('Neste mapa cabem ' + place.maxTeam + ' criaturas. Tire ' + (musts.length - place.maxTeam) + '.');
  if (!creatures.length || !place.tiles.length) throw new Halt('Não há criaturas ou casas livres para calcular.');

  const any = (list) => list[Math.floor(Math.random() * list.length)];
  const legal = (t) => t.length > 0 && musts.every((m) => t.some((x) => x.m === m)) && t.length <= place.maxTeam && (!only || t.length === musts.length) && new Set(t.map((x) => x.m)).size === t.length &&
    new Set(t.map((x) => x.tile)).size === t.length && new Set(t.map((x) => x.e).filter(Boolean)).size === t.filter((x) => x.e).length;
  const anyone = () => (students.length && Math.random() < 0.7 ? any(students) : likely());
  // Quem tem mais nível entra mais vezes no sorteio; as outras ainda têm vez.
  const weights = creatures.map((m) => globalThis.state.utils.expToCurrentLevel(m.exp) ** 3);
  const weight = weights.reduce((a, b) => a + b, 0);
  function likely() { let x = Math.random() * weight; return creatures.find((_, i) => (x -= weights[i]) <= 0) ?? creatures[0]; }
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
      else if (kind < 0.55) { if (!musts.includes(a.m)) a.m = anyone(); }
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
  let improved = Date.now(); // última vez que o primeiro lugar melhorou
  const group = (t) => t.map((x) => x.m.id).sort().join('+');
  const keyOf = (t) => t.map((x) => x.m.id + '/' + (x.e?.id ?? '') + '/' + x.tile).sort().join('+');
  const tried = new Set();
  async function consider(team) {
    if (!legal(team) || tried.has(keyOf(team))) return;
    tried.add(keyOf(team));
    const first = await score(team, seeds.slice(0, 1));
    const bar = best.find((x) => x.group === group(team))?.points ?? (best.length < KEEP ? -1 : best[best.length - 1].points);
    if (first.points < bar - CLOSE) return;
    let { points, all } = await score(team, seeds.slice(0, SCREEN_SEEDS));
    if (points <= bar) return;
    if (all.every((f) => f.won)) ({ points } = await score(team, seeds));
    if (points <= bar) return;
    if (!(points <= best[0]?.points)) improved = Date.now();
    best = [...best.filter((x) => x.group !== group(team)), { team, points, group: group(team) }].sort((a, b) => b.points - a.points).slice(0, KEEP);
  }
  // Começa também pelos times que já existem: o que está no mapa, o que você salvou e os que o bot já achou aqui.
  const byId = (list, id) => list.find((x) => String(x.id) === String(id));
  const given = []; // os recebidos em starts vão sempre à prova final: azar na triagem não pode apagar o melhor de ontem
  for (const setup of [roomNow()?.id === roomId ? boardSetup() : [], ...knownSetups(roomId, floor).map((x) => x.setup), ...starts]) {
    const team = setup.map((b) => ({ m: byId(p.monsters, b.monsterId), e: b.equipId ? byId(p.equips, b.equipId) ?? null : null, tile: b.tileIndex }));
    if (team.length && team.every((x) => x.m && !inDaycare.has(String(x.m.id)) && place.tiles.includes(x.tile))) { await consider(team); if (starts.includes(setup) && legal(team)) given.push({ team }); }
  }

  const begin = Date.now();
  const limit = seconds * 1000;
  // quick também para quando já há um time que vence e faz tempo que nada melhora: o resto da espera não mudaria quase nada.
  const winning = learners ? 200 : 1000;
  const settledDown = () => best[0]?.points >= winning && Date.now() - improved > limit * STALE;
  const tell = (part) => { report(part); onProgress(Math.min(99, Math.floor(100 * part)), fights); }; // o mesmo número em todo lugar
  while (Date.now() - begin < limit && !(best.length && enough?.()) && !(quick && settledDown()) && !(quick === true && best[0]?.points >= (learners ? 200 + 800 * Math.min(1, students.length / place.maxTeam) : 1000))) {
    // No começo sorteia mais; depois refina os melhores.
    const wild = !best.length || Math.random() < (Date.now() - begin < limit / 5 ? 0.6 : 0.08);
    const team = wild ? Array.from({ length: Math.min(place.maxTeam, creatures.length) }, (_, i) => (musts[i] ? { ...fresh(), m: musts[i] } : fresh())) : mutate(best[Math.floor(Math.random() ** 2 * best.length)].team);
    await consider(team);
    if (performance.now() > sliceEnd) { await pause(); checkEpoch(mine); sliceEnd = performance.now() + 12; }
    tell(PROOF_FROM * Math.min(1, (Date.now() - begin) / limit));
  }
  // Sementes novas: a nota final não pode vir das mesmas batalhas que escolheram o time.
  const finalSeeds = Array.from({ length: FINAL_SEEDS }, randomSeed);
  const checked = [];
  const last = [...best.slice(0, floor ? 12 : 6), ...given.filter((x) => !best.some((y) => keyOf(y.team) === keyOf(x.team)))];
  for (const { team } of last) { tell(PROOF_FROM + (1 - PROOF_FROM) * checked.length / last.length); checked.push({ team, ...(await score(team, finalSeeds)) }); }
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

export const setupOf = (team) => team.pecas.map(({ m, e, tile }) => ({ monsterId: m.id, equipId: e?.id ?? null, tileIndex: tile }));
export const percentOf = (team) => Math.round(team.vitoria * 100);
