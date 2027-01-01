// O que falta para cada criatura evoluir, e a subida de tier.
import { Halt } from '../nucleo/erros.js';
import { engine } from '../batalha/motor.js';
import { act } from '../historico/batalhas.js';
import { cfg } from '../nucleo/config.js';
import { estado } from '../nucleo/estado.js';
import { MAX_SELL_EXP, RARITY_FROM, RARITY_NAMES } from '../nucleo/constantes.js';
import { shortExp } from '../nucleo/formato.js';
import { banned, colorBanned, trained } from '../nucleo/proibicoes.js';
import { openSpecies } from '../historico/chances.js';
import { chosenMain, isMain, isSpare, spareFree } from '../nucleo/principais.js';
import { creatureText, genesOf, inUseIds, isGazer, player, speciesName, updatePlayer } from '../nucleo/jogo.js';
import { api } from '../nucleo/servidor.js';

const COPY_EFFORT = [0, 1, 2, 5, 12, 30]; // peso aproximado de achar uma cópia, só para ordenar as sugestões

// Genes completos: você já investiu nela, então ela passa na frente e as cópias dela são guardadas.
export const complete = (m) => genesOf(m) === 100;
// Vale investir: shiny, genes a partir da cor escolhida ou uma que você colocou no plano.
export const invest = (m) => !!m.shiny || genesOf(m) >= RARITY_FROM[cfg.accountRarity] || !!estado.focus?.has(m.id);

// Repetidas desta cor que podem ser consumidas, das piores para as melhores. A treinada que você liberou fica por último.
export const copiesOf = (m, rarity, inUse = inUseIds(player())) => (banned('evolve', 'fechado') && openSpecies().size && !openSpecies().has(m.gameId) ? [] : player().monsters).filter((x) => x.gameId === m.gameId && x.id !== m.id && !isMain(x) && !((x.tier ?? 0) > 4) && genesOf(x) !== null && engine().rarity(genesOf(x)) === rarity &&
  !(m.shiny && ((x.tier ?? 0) > (m.tier ?? 0) || x.exp > m.exp)) && // a shiny nunca consome a que está mais avançada que ela
  !x.locked && !x.shiny && !isGazer(x) && !x.equipId &&
  (spareFree(x) || (!isSpare(x) && !colorBanned('evolve', x) && !(banned('evolve', 'treinada') && trained(x)) && genesOf(x) < cfg.protectGenes && !(Number(x.exp) >= MAX_SELL_EXP) && !inUse.has(String(x.id)))))
  .sort((a, b) => Number(isSpare(a)) - Number(isSpare(b)) || genesOf(a) - genesOf(b));

function mastery(m, inUse = inUseIds(player())) {
  const sim = engine();
  const tier = m.tier ?? 0;
  if (tier > 4 || genesOf(m) === null) return null;
  const utils = globalThis.state.utils;
  const goalExp = utils.expAtLevel(sim.caps[tier]);
  const expLeft = Math.max(0, goalExp - m.exp);
  const plan = { m, tier, level: utils.expToCurrentLevel(m.exp), cap: sim.caps[tier], expLeft, rarity: 0, need: 0, copies: [] };
  if (tier < 4) {
    plan.rarity = tier + 2;
    plan.need = 5 - tier;
    plan.copies = copiesOf(m, plan.rarity, inUse).slice(0, plan.need);
  }
  plan.missing = plan.need - plan.copies.length;
  plan.done = tier === 4 && !expLeft;
  plan.ready = tier < 4 && !expLeft && !plan.missing;
  plan.effort = (expLeft / 100000 + plan.missing * COPY_EFFORT[plan.rarity]) * (complete(m) ? 0.3 : 1);
  return plan;
}

// A principal de cada espécie, da mais perto de evoluir para a mais longe: a que você escolheu ou, sem escolha, a mais avançada.
// shinies: junta as shiny que não são a melhor da espécie. Elas evoluem por conta própria e ficam no fim.
export function masteryList({ shinies = false } = {}) {
  const p = player();
  const inUse = inUseIds(p);
  const main = new Map();
  const rank = (m) => (m.tier ?? 0) * 1e10 + (complete(m) ? 1e9 : 0) + m.exp + genesOf(m);
  for (const m of p.monsters) if (genesOf(m) !== null && !((m.tier ?? 0) > 4) && !(main.has(m.gameId) && rank(main.get(m.gameId)) >= rank(m))) main.set(m.gameId, m);
  for (const gameId of main.keys()) { const mine = chosenMain(gameId); if (mine) main.set(gameId, mine); }
  const plans = (list) => list.map((m) => mastery(m, inUse)).filter((x) => x && !x.done).sort((a, b) => a.effort - b.effort || genesOf(b.m) - genesOf(a.m));
  return [...plans([...main.values()]), ...(shinies ? plans(p.monsters.filter((m) => m.shiny && main.get(m.gameId) !== m)) : [])];
}
// Outra da mesma espécie com genes bem melhores que a principal de hoje. Para despertar são 100%, e runa é difícil.
const BETTER = 8;
export function betterOf(m) {
  if (m.shiny || complete(m) || chosenMain(m.gameId)) return null;
  const [best] = player().monsters.filter((x) => x.gameId === m.gameId && x.id !== m.id && !((x.tier ?? 0) > 4) && genesOf(x) >= RARITY_FROM[5] && genesOf(x) >= genesOf(m) + BETTER).sort((a, b) => genesOf(b) - genesOf(a) || b.exp - a.exp);
  return best ?? null;
}
// Quantas cópias ainda serão pedidas até o tier 4, sem contar as que já servem para o próximo.
export function copiesToTop(plan) { let sum = -plan.copies.length; for (let t = plan.tier; t < 4; t++) sum += 5 - t; return sum; }
export const title = (x) => speciesName(x.m) + (x.m.shiny ? ' SHINY' : '') + ' nv ' + x.level + ' ★' + x.tier + ' (' + genesOf(x.m) + '%)';
export function missingText(x) {
  if (x.done) return 'já está no máximo antes de despertar';
  if (x.ready) return 'PRONTA para o tier ' + (x.tier + 1);
  const parts = [];
  if (x.expLeft) parts.push(shortExp(x.expLeft) + ' de XP até o nível ' + x.cap);
  if (x.missing) parts.push(x.missing + (x.missing > 1 ? ' cópias ' + RARITY_NAMES[x.rarity] + 's' : ' cópia ' + RARITY_NAMES[x.rarity]));
  return (!x.expLeft && x.missing > 1 ? 'faltam ' : 'falta ') + parts.join(' e ');
}

export async function upgradeTier(id, ids, mine) {
  // Confere tudo de novo: a lista mostrada tem de ser exatamente a que o jogo vai consumir.
  const m = player().monsters.find((x) => x.id === id);
  const plan = m && mastery(m);
  if (!plan?.ready || plan.copies.map((x) => x.id).join() !== ids.join()) throw new Halt('Suas criaturas mudaram. Abra a janela de novo.');
  const consumed = plan.copies;
  const data = await api('inventory.upgradeMonsterTier', { upgradingMonsterId: id, sacrificingMonsterIds: ids }, mine);
  if (!Array.isArray(data.sacrificedIds) || data.nextTier == null) throw new Halt('Resposta inesperada. Recarregue o jogo para conferir.');
  updatePlayer((prev) => ({
    ...prev,
    gold: (prev.gold || 0) + Number(data.goldDiff || 0),
    monsters: prev.monsters.filter((x) => !data.sacrificedIds.includes(x.id)).map((x) => (x.id === id ? { ...x, tier: data.nextTier } : x)),
    questLog: { ...prev.questLog, ...data.questLogDiff }
  }));
  for (const x of consumed) if (data.sacrificedIds.includes(x.id)) act('consumo', 'Consumiu ' + creatureText(x) + ' para subir ' + speciesName(m) + ' ao tier ' + data.nextTier + '.', { m: x, level: '' });
  act('tier', speciesName(m) + ' subiu para o tier ' + data.nextTier + '! Novo nível máximo: ' + (engine().caps[data.nextTier] ?? '?') + '.' + (Number(data.goldDiff) < 0 ? ' Custou ' + -data.goldDiff + ' gold.' : ''), { m });
}

export const planOf = (id) => { const m = player()?.monsters.find((x) => x.id === id); return m ? mastery(m) : null; };
