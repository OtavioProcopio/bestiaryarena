// O que falta para vencer um mapa: imagina criaturas e itens melhores, luta em memória e
// desfaz cada melhora que não faz diferença. O que sobra é o que você precisa conseguir.
import { inSeries } from '../nucleo/conta.js';
import { engine } from './motor.js';
import { noteMap, percentOf, rateTeam, searchTeams, setupOf } from './times.js';
import { dropSpots } from '../historico/chances.js';
import { cfg } from '../nucleo/config.js';
import { GENES } from '../nucleo/constantes.js';
import { shortExp } from '../nucleo/formato.js';
import { itemName, openRooms, player, roomName, speciesName } from '../nucleo/jogo.js';

const SECONDS = 12;
const FLOOR_SECONDS = 30; // nos andares altos o time certo é mais raro
const NEW_GENES = 16; // 80%, o que sai do pergaminho Exceptional
const PROOF = 30;
const AWAKEN = 6; // o tier 5 é o das seladas


// Cada criatura e cada item viram uma escada: do que você tem hoje até o máximo.
function creatureSteps(m) {
  const { expAtLevel } = globalThis.state.utils;
  const { caps } = engine();
  const steps = [m];
  for (let tier = m.tier ?? 0; tier <= 4; tier++) {
    const exp = Math.max(m.exp, expAtLevel(caps[tier]));
    if (exp > steps[steps.length - 1].exp) steps.push({ ...m, tier, exp });
  }
  return steps;
}
// Despertada, ainda no nível 50 e já com os genes repostos.
const awakened = (m) => ({ ...m, ...Object.fromEntries(GENES.map((g) => [g, 20])), tier: AWAKEN, exp: Math.max(m.exp, globalThis.state.utils.expAtLevel(50)) });
const itemSteps = (e) => Array.from({ length: Math.max(1, 6 - e.tier) }, (_, i) => ({ ...e, tier: e.tier + i }));

// Espécies que caem em mapa aberto e que você ainda não tem.
function newCreatures() {
  const { getBoardMonstersFromRoomId, expAtLevel, getMonster } = globalThis.state.utils;
  const have = new Set(player().monsters.map((m) => m.gameId));
  const found = new Map();
  for (const room of openRooms()) for (const v of getBoardMonstersFromRoomId(room.id)) {
    const kind = getMonster(v.gameId).metadata.codexAvailability;
    if (v.villain === false || have.has(v.gameId) || (kind && kind !== 'obtainable')) continue;
    found.set(v.gameId, { id: 'nova-' + v.gameId, gameId: v.gameId, nova: true, hp: NEW_GENES, ad: NEW_GENES, ap: NEW_GENES, armor: NEW_GENES, magicResist: NEW_GENES, tier: 4, exp: expAtLevel(50) });
  }
  return [...found.values()];
}

const last = (list) => list[list.length - 1];
// Do mais barato para o mais caro. Para no primeiro em que dá para vencer.
const STAGES = [
  { name: 'subindo os níveis', creature: (s) => s[Math.min(1, s.length - 1)], item: (s) => s[0] },
  { name: 'subindo um tier e melhorando itens', creature: (s) => s[Math.min(2, s.length - 1)], item: (s) => s[Math.min(1, s.length - 1)] },
  { name: 'com tudo no máximo', creature: last, item: last },
  { name: 'com criaturas novas', creature: last, item: last, extra: newCreatures },
  { name: 'despertando suas criaturas', awaken: true, creature: (s) => awakened(s[0]), item: last }
];

function describe(x, base) {
  const lines = [];
  const { expToCurrentLevel } = globalThis.state.utils;
  if (x.m.nova) {
    const [spot] = dropSpots(x.m.gameId);
    lines.push('Conseguir ' + speciesName(x.m) + ' e levar ao nível 50' + (spot ? '. Cai em ' + roomName(spot.room.id) : ''));
  } else if (x.m.tier === AWAKEN) {
    lines.push('Despertar ' + speciesName(x.m) + ' e deixar com 100% de genes de novo' + (x.m.exp > base.m.exp ? '. Antes, levar ao nível 50 (' + shortExp(x.m.exp - base.m.exp) + ' de XP)' : ''));
  } else if (x.m.exp > base.m.exp) {
    lines.push(speciesName(x.m) + ': do nível ' + expToCurrentLevel(base.m.exp) + ' ao ' + expToCurrentLevel(x.m.exp) + (x.m.tier > (base.m.tier ?? 0) ? ', do tier ' + (base.m.tier ?? 0) + ' ao ' + x.m.tier : '') + ' (' + shortExp(x.m.exp - base.m.exp) + ' de XP)');
  }
  if (x.e && x.e.tier > base.e.tier) lines.push(itemName(base.e) + ': melhorar até T' + x.e.tier);
  return lines;
}

// Devolve { agora, chance, falta, time }. falta vazio = já dá para vencer; null = nem com tudo no máximo e despertado.
// floor e goal: outro andar e outra chance mínima. known: o melhor time de hoje, se já foi procurado.
export async function whatIsMissing(roomId, status, mine, { floor = 0, goal = cfg.clearChance, known = null } = {}) {
  const note = (info) => { if (!floor) noteMap(roomId, info); };
  const starts = known ? [setupOf(known)] : [];
  const search = (label, deck) => searchTeams(roomId, 'seguranca', (percent) => status(label + ': ' + percent + '%', percent), mine, { label: label + ', ' + roomName(roomId), seconds: Math.min(floor ? FLOOR_SECONDS : SECONDS, cfg.teamSeconds), deck, floor, starts, quick: !!floor });
  const now = known ?? (await search('Com o que você tem', null)).teams[0];
  const agora = percentOf(now);
  if (agora >= goal) return { agora, chance: agora, falta: [], time: now };

  const p = player();
  const creatures = new Map(p.monsters.filter((m) => Number.isFinite(m.exp) && !((m.tier ?? 0) > 4)).map((m) => [m.id, creatureSteps(m)]));
  const items = new Map(p.equips.map((e) => [e.id, itemSteps(e)]));
  // Quem procura a selada ainda não tem como despertar: nos andares altos essa saída não ajuda.
  for (const [, stage] of inSeries(floor ? STAGES.filter((s) => !s.awaken) : STAGES)) {
    const deck = {
      monsters: [...p.monsters.map((m) => (creatures.has(m.id) ? stage.creature(creatures.get(m.id)) : m)), ...(stage.extra?.() ?? [])],
      equips: p.equips.map((e) => stage.item(items.get(e.id)))
    };
    const { teams: [found] } = await search('Imaginando ' + stage.name, deck);
    if (percentOf(found) < goal) continue;
    // Volta cada peça ao mais perto possível do que você tem hoje, sem deixar de vencer.
    let team = found.pecas;
    let best = found;
    const spots = team.flatMap((x, i) => [[i, 'e', x.e && items.get(x.e.id)], [i, 'm', creatures.get(x.m.id)]]).filter(([i, part, steps]) => steps && (steps.length > 1 || team[i][part].tier === AWAKEN));
    for (const [n, [i, part, steps]] of spots.entries()) {
      status('Tirando o que não faz falta...', Math.round(n / spots.length * 100));
      for (const step of steps) {
        const wanted = team[i][part];
        if (step.tier === wanted.tier && step.exp === wanted.exp) break;
        const trial = team.map((x, k) => (k === i ? { ...x, [part]: step } : x));
        const rated = await rateTeam(roomId, trial, mine, PROOF, floor);
        if (percentOf(rated) >= goal) { team = trial; best = rated; break; }
      }
    }
    const falta = team.flatMap((x) => describe(x, { m: creatures.get(x.m.id)?.[0], e: x.e && items.get(x.e.id)[0] }));
    const result = { agora, chance: percentOf(best), falta, time: best };
    note({ v: agora, falta, com: result.chance, time: best.criaturas.map((c) => c.nome) });
    return result;
  }
  note({ v: agora, falta: null });
  return { agora, chance: agora, falta: null, time: now };
}
