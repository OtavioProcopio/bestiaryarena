// Dados que rodam os stats (Dice Manipulators).
import { Halt } from '../nucleo/erros.js';
import { act } from '../historico/batalhas.js';
import { cfg } from '../nucleo/config.js';
import { DICE_NAMES, GENE_NAMES, GENES, MAX_SELL_EXP, RARITY_FROM, RARITY_NAMES } from '../nucleo/constantes.js';
import { count, estado } from '../nucleo/estado.js';
import { applyInventory, genesOf, inUseIds, player, rarityOf, speciesName, stock, updatePlayer } from '../nucleo/jogo.js';
import { colorBanned } from '../nucleo/proibicoes.js';
import { isMain, isSpare } from '../nucleo/principais.js';
import { can } from '../nucleo/regras.js';
import { log } from '../nucleo/registro.js';
import { api } from '../nucleo/servidor.js';
import { planOf } from '../treino/maestria.js';

// O dado Common rola os 5 genes, o Uncommon 4, o Rare 3, o Epic 2 e o Legendary 1. O jogo sempre fica com
// o resultado novo, mesmo pior. SUPOSIÇÃO: cada gene sai de 1 a 20 com a mesma chance.
const rollCache = [[1]];
function rollOdds(dice) { // chance de cada soma com N dados de 20
  for (let n = rollCache.length; n <= dice; n++) {
    const next = Array(20 * n + 1).fill(0);
    rollCache[n - 1].forEach((p, sum) => { for (let k = 1; k <= 20; k++) next[sum + k] += p / 20; });
    rollCache[n] = next;
  }
  return rollCache[dice];
}
export const dicePower = (tier) => 6 - tier; // quantos genes o dado rola
const range = (dice, lo, hi) => rollOdds(dice).reduce((sum, p, i) => sum + (i >= lo && i <= hi ? p : 0), 0);

// Melhor jogada para a soma cair entre lo e hi: rola os genes mais baixos (ou os mais altos, se for para descer),
// e entre os tipos prefere o que tem mais chance pelo quanto você tem dele.
// chosen: os genes que você marcou à mão, no lugar dos mais baixos.
export function bestRoll(m, lo, hi, tiers, chosen) {
  const genes = GENES.map((g) => ({ g, v: m[g] })).sort((a, b) => a.v - b.v);
  const total = genesOf(m);
  let best = null;
  for (const tier of tiers) {
    const have = stock('diceManipulator' + tier);
    if (!have) continue;
    const n = dicePower(tier);
    const picked = chosen ? genes.filter((x) => chosen.includes(x.g)) : total > hi ? genes.slice(-n) : genes.slice(0, n);
    const kept = total - picked.reduce((sum, x) => sum + x.v, 0);
    const chance = range(n, lo - kept, hi - kept);
    const better = range(n, total + 1 - kept, 100);
    if (chance > 0 && !(best && best.chance * best.have >= chance * have)) best = { tier, stats: picked.map((x) => x.g), chance, better, have };
  }
  return best;
}

export const canRoll = (m) => m && !m.shiny && !m.locked && !((m.tier ?? 0) > 4) && !m.awaken && genesOf(m) !== null && genesOf(m) < 100;

// Um dado. Devolve a criatura como ficou.
// quiet: numa sequência de cópias, só o resumo vai para o log.
async function rollOnce(m, roll, mine, quiet) {
  const reply = await api('inventory.diceManipulator', { rarity: roll.tier, manipStats: roll.stats, monsterId: m.id }, mine);
  const next = reply.manipulatingMonster;
  if (!next || next.id !== m.id || genesOf(next) === null) throw new Halt('Resposta inesperada do dado. Recarregue o jogo.');
  updatePlayer((prev) => ({ ...applyInventory(prev, reply.inventoryDiff, reply.questLogDiff), monsters: prev.monsters.map((x) => (x.id === m.id ? { ...x, ...next } : x)) }));
  count.dice++;
  const after = { ...m, ...next };
  if (!quiet) act('dado', 'Dado ' + DICE_NAMES[roll.tier] + ' em ' + speciesName(m) + ': genes de ' + genesOf(m) + '% para ' + genesOf(after) + '% (' + roll.stats.map((g) => GENE_NAMES[g] + ' ' + m[g] + '→' + after[g]).join(', ') + ').', { m: after, level: '' });
  return after;
}

// Um dado nos genes que você escolheu, aceitando o que sair.
export async function rollSingle(id, tier, stats, mine) {
  const before = player().monsters.find((x) => String(x.id) === String(id));
  if (!canRoll(before)) throw new Halt('Esta criatura não pode ser rolada agora.');
  if (!stock('diceManipulator' + tier)) throw new Halt('Acabaram os dados deste tipo.');
  return { before, after: await rollOnce(before, { tier, stats }, mine), tier, stats };
}

// Rola até a soma dos genes cair entre lo e hi. Devolve quantos dados gastou.
// allowed: se devolver false, para e guarda a criatura como está. onRoll recebe cada resultado: { before, after, tier, stats }.
export async function rollUntil(id, lo, hi, tiers, max, mine, { allowed = () => true, onRoll, chosen, quiet } = {}) {
  let used = 0;
  for (;;) {
    const m = player().monsters.find((x) => x.id === id);
    const genes = m && genesOf(m);
    if (!canRoll(m)) throw new Halt('A criatura mudou no meio. Parei de usar dados.');
    if (genes >= lo && genes <= hi) return { used, done: true, genes };
    if (!allowed(m)) return { used, done: false, kept: true, genes };
    if (used >= max) return { used, done: false, genes, why: 'Limite de ' + max + ' dados atingido.' };
    const roll = bestRoll(m, lo, hi, tiers, chosen);
    if (!roll) return { used, done: false, genes, why: 'Acabaram os dados que servem.' };
    const after = await rollOnce(m, roll, mine, quiet);
    used++;
    onRoll?.({ before: m, after, tier: roll.tier, stats: roll.stats });
  }
}

// Média de dados para uma repetida qualquer virar uma cópia desta cor. null = os dados que você tem não chegam lá.
export function dicePerCopy(rarity) {
  const typical = { ...Object.fromEntries(GENES.map((g) => [g, 8])), exp: 0 }; // o que mais cai fora do boosted
  const roll = bestRoll(typical, RARITY_FROM[rarity], rarityTop(rarity), copyTiers());
  return roll ? 1 / roll.chance : null;
}

// A conta média de dados para as cópias que faltam cabe em max e no que você tem?
export function diceFits(plan, max) {
  const roll = copyTiers().length && bestRoll(rollable(plan)[0] ?? { ...Object.fromEntries(GENES.map((g) => [g, 8])) }, RARITY_FROM[plan.rarity], rarityTop(plan.rarity), copyTiers());
  return !!roll && plan.missing / roll.chance <= Math.min(max, roll.have);
}
// Vale rolar agora: além de caber, as repetidas guardadas já bastam para fechar o tier.
export const diceCloses = (plan, max) => rollable(plan).length >= plan.missing && diceFits(plan, max);
const tiersUpTo = (n) => Array.from({ length: n }, (_, i) => i + 1);
// Dados só contam quando o passo do plano manda usar. even: você pediu na janela, clicando.
const diceOn = (even) => even || estado.dice;
export const copyTiers = (even = false) => (diceOn(even) && !estado.diceOver ? tiersUpTo(cfg.diceCopyTier).filter((t) => stock('diceManipulator' + t)) : []);

// Repetidas que podem ser roladas: nunca a principal nem as protegidas, e nunca uma que já tem a raridade certa
// para este tier ou para os próximos.
// even: conta mesmo sem os dados ligados agora: a venda guarda as que um passo com dados vai rolar, e a janela Rodar stats é você quem manda.
export function rollable(plan, even = false) {
  if (plan.tier >= 4 || !diceOn(even)) return [];
  const inUse = inUseIds(player());
  const free = player().monsters.filter((x) => x.gameId === plan.m.gameId && x.id !== plan.m.id && !isMain(x) && !isSpare(x) && canRoll(x) && !colorBanned('dice', x) && !x.equipId && !((x.tier ?? 0) > 0) &&
    genesOf(x) < cfg.protectGenes && genesOf(x) <= genesOf(plan.m) && !(Number(x.exp) >= MAX_SELL_EXP) && !inUse.has(String(x.id)));
  const kept = new Set();
  for (let tier = plan.tier; tier < 4; tier++) free.filter((x) => rarityOf(genesOf(x)) === tier + 2).sort((a, b) => genesOf(a) - genesOf(b)).slice(0, 5 - tier).forEach((x) => kept.add(x.id));
  return free.filter((x) => !kept.has(x.id)).sort((a, b) => genesOf(b) - genesOf(a));
}
export const rarityTop = (rarity) => Math.min(rarity === 5 ? 100 : RARITY_FROM[rarity] + 9, cfg.protectGenes - 1);
// Quantas cópias ainda precisam cair, já contando as que os dados conseguem acertar.
export const bodiesMissing = (plan) => Math.max(0, plan.missing - (copyTiers().length ? rollable(plan).length : 0));

// Rola as repetidas até terem a raridade que a principal pede agora. Devolve quantos dados gastou.
// onRoll recebe cada dado, e onCopy cada cópia terminada: { m, from, to, used, how: 'pronta' | 'guardada' | 'faltou' }.
export async function rollCopies(id, max, mine, { onRoll, onCopy } = {}) {
  const byHand = !!mine?.byHand;
  const free = () => byHand || can('dice'); // você pode mudar o passo no meio
  let used = 0;
  let made = 0;
  try {
    for (;;) {
      const plan = planOf(id);
      const target = plan?.missing ? rollable(plan, byHand)[0] : null;
      if (!target || !copyTiers(byHand).length || used >= max || !free()) return used;
      const from = genesOf(target);
      if (!estado.busy) estado.doing = 'dados: ' + speciesName(target) + ' até ficar ' + RARITY_NAMES[plan.rarity];
      const r = await rollUntil(target.id, RARITY_FROM[plan.rarity], rarityTop(plan.rarity), copyTiers(byHand), max - used, mine, { onRoll, quiet: true, allowed: (m) => free() && rollable(planOf(id), byHand).some((x) => x.id === m.id) });
      used += r.used;
      const now = () => player().monsters.find((x) => x.id === target.id) ?? target;
      onCopy?.({ m: player().monsters.find((x) => x.id === target.id) ?? target, from, to: r.genes, used: r.used, how: r.kept ? 'guardada' : r.done ? 'pronta' : 'faltou' });
      if (!free()) return used;
      // Saiu numa cor que ainda vai servir (ou melhor que a principal): guarda e segue com outra repetida.
      if (r.kept) { act('dado', speciesName(target) + ' foi de ' + from + '% para ' + r.genes + '% (' + RARITY_NAMES[rarityOf(r.genes)] + ') com ' + r.used + ' dado(s). Guardei, porque serve para um tier mais alto.', { m: now() }); continue; }
      if (!r.done) { act('dado', speciesName(target) + ' foi de ' + from + '% para ' + r.genes + '%, ainda sem ficar ' + RARITY_NAMES[plan.rarity] + '. ' + r.why, { m: now(), level: 'warn' }); return used; }
      made++;
      act('dado', speciesName(target) + ' foi de ' + from + '% para ' + r.genes + '% (' + RARITY_NAMES[plan.rarity] + ') com ' + r.used + ' dado(s).', { m: now() });
    }
  } finally {
    if (used) log('Dados: ' + used + ' usado(s), ' + made + ' cópia(s) pronta(s).');
  }
}
