// Runas e despertar: qual criatura está mais perto de ficar com todos os genes em 20.
import { Halt } from '../nucleo/erros.js';
import { act } from '../historico/batalhas.js';
import { GENES, RUNE_NAMES } from '../nucleo/constantes.js';
import { contextOf, genesOf, inDaycareNow, isGazer, player, speciesName, stock, updatePlayer } from '../nucleo/jogo.js';
import { api } from '../nucleo/servidor.js';
import { planOf } from '../treino/maestria.js';
import { quests, receive } from './conta.js';

export const GENE_RUNES = { hp: 'runeHp', ad: 'runeAd', ap: 'runeAp', armor: 'runeAr', magicResist: 'runeMr' };
const STONES = [0, 1e4, 2e4, 5e4, 1e5, 5e5]; // XP de cada pedra do saber

// Pesos em stamina, aproximados: uma runa cai a cada 480 (wiki) e o treino em grupo rende uns 9 mil de XP por stamina.
const RUNE_COST = 480;
const XP_PER_STAMINA = 9000;
const COPY_COST = [0, 0, 5, 15, 50, 150];
const PATH_BONUS = 3000; // a trilha de quests do despertar só aceita o Bear e devolve 50 mil de gold, 20 runas, pedras e Gazers

export const sealedFor = (gameId) => player().monsters.filter((m) => m.tier === 5 && (m.gameId === gameId || isGazer(m)));

function outlook(m) {
  const tier = m.tier ?? 0;
  const utils = globalThis.state.utils;
  const runes = GENES.map((g) => ({ gene: g, need: Math.max(0, 20 - m[g]), have: stock(GENE_RUNES[g]) })).filter((x) => x.need);
  const buy = runes.reduce((sum, x) => sum + Math.max(0, x.need - x.have), 0);
  const xp = Math.max(0, utils.expAtLevel(50) - m.exp);
  let copies = 0;
  for (let t = tier; t < 4; t++) copies += (5 - t) * COPY_COST[t + 2];
  const path = speciesName(m) === 'Bear' && quests().tutorial && quests().tutorial.step <= 24;
  return { m, tier, runes, runesNeeded: runes.reduce((s, x) => s + x.need, 0), runesMissing: buy, xp, path, effort: buy * RUNE_COST + xp / XP_PER_STAMINA + copies - (path ? PATH_BONUS : 0) };
}

// Do mais perto para o mais longe, uma por espécie.
export function awakenList() {
  const best = new Map();
  for (const m of player().monsters) {
    if (genesOf(m) === null || (m.tier ?? 0) > 4 || isGazer(m)) continue;
    const x = outlook(m);
    if (!best.has(m.gameId) || best.get(m.gameId).effort > x.effort) best.set(m.gameId, x);
  }
  return [...best.values()].sort((a, b) => a.effort - b.effort);
}

// Cada ponto de gene absorvido custa 1.000 de gold, no despertar e no Dr. Mefistófeles.
export const POINT_GOLD = 1000;
// Despertadas com genes por completar e o que cada selada ou Gazer que você tem acrescentaria. Fica o maior valor de cada gene.
export function injections() {
  return player().monsters.filter((m) => m.tier === 6 && genesOf(m) !== null && genesOf(m) < 100).map((m) => ({
    m, missing: GENES.filter((g) => m[g] < 20).map((g) => ({ gene: g, need: 20 - m[g] })),
    options: sealedFor(m.gameId).map((s) => ({ s, gain: GENES.reduce((sum, g) => sum + Math.max(0, s[g] - m[g]), 0) })).filter((x) => x.gain).sort((a, b) => Number(isGazer(a.s)) - Number(isGazer(b.s)) || b.gain - a.gain)
  }));
}

// Runas que já dão para usar nela: [{ gene, amount }]
export const usableRunes = (x) => x.runes.map((r) => ({ gene: r.gene, amount: Math.min(r.need, r.have) })).filter((r) => r.amount);

export async function useRunes(id, mine) {
  const target = () => { const m = player().monsters.find((x) => x.id === id); if (!m) throw new Halt('A criatura saiu do deck.'); return m; };
  let used = 0;
  try {
    for (const gene of GENES) {
      while (target()[gene] < 20 && stock(GENE_RUNES[gene]) > 0) {
        const reply = await api('inventory.monsterStatRune', { rune: GENE_RUNES[gene], monsterId: id }, mine);
        if (!(Number(reply.nextStatValue) > target()[gene])) throw new Halt('Resposta inesperada. Recarregue o jogo para conferir.');
        receive({ ...reply, inventoryDiff: reply.inventoryDiff ?? { [GENE_RUNES[gene]]: -1 } });
        updatePlayer((prev) => ({ ...prev, monsters: prev.monsters.map((m) => (m.id === id ? { ...m, [gene]: Number(reply.nextStatValue) } : m)) }));
        used++;
      }
    }
  } finally {
    if (used) act('runa', speciesName(target()) + ' subiu para ' + genesOf(target()) + '% de genes com ' + used + ' runa(s).', { m: target() });
  }
}

// Quantas pedras do saber levar a criatura até o nível máximo do tier. A última só entra se aproveitar metade ou mais.
// Na creche o jogo recusa a pedra, e lá ela já sobe de nível sozinha.
export function stonesFor(id) {
  if (inDaycareNow(id)) return null;
  const plan = planOf(id);
  if (!plan?.expLeft) return null;
  for (const tier of [5, 4, 3, 2, 1]) {
    const amount = Math.min(stock('insightStone' + tier), Math.round(plan.expLeft / STONES[tier]));
    if (amount) return { tier, amount, full: amount * STONES[tier] >= plan.expLeft };
  }
  return null;
}

export async function useStones(id, mine) {
  const first = stonesFor(id);
  if (inDaycareNow(id)) throw new Halt('Ela está na creche, e lá o jogo não aceita pedra. Tire de lá antes.');
  const board = contextOf('board');
  if (board.gameStarted && board.mode !== 'sandbox' && board.boardConfig.some((b) => b.type === 'player' && b.databaseId === id)) throw new Halt('Ela está lutando agora. Use a pedra quando a batalha terminar.');
  if (!first) throw new Halt('Nenhuma pedra do saber cabe agora sem desperdiçar.');
  for (let i = 0; i < first.amount; i++) {
    const reply = await api('inventory.insightStone', { rarity: first.tier, monsterId: id }, mine);
    if (!(Number(reply.addedExp) > 0)) throw new Halt('Resposta inesperada. Recarregue o jogo para conferir.');
    receive(reply);
    updatePlayer((prev) => ({ ...prev, monsters: prev.monsters.map((m) => (m.id === id ? { ...m, exp: m.exp + Number(reply.addedExp) } : m)) }));
  }
  const plan = planOf(id);
  act('runa', first.amount + ' pedra(s) do saber em ' + speciesName(plan.m) + ': nível ' + plan.level + ' de ' + plan.cap + '.', { m: plan.m });
}

export async function useAvarice(mine) {
  let gold = 0;
  while (stock('runeAvarice') > 0) {
    const reply = await api('inventory.useAvariceRune', undefined, mine);
    if (!(Number(reply.goldDiff) > 0)) throw new Halt('Resposta inesperada. Recarregue o jogo para conferir.');
    receive(reply);
    gold += Number(reply.goldDiff);
  }
  act('runa', 'Runas Avarentas viraram ' + gold + ' de gold.');
}

export const BLANK_GOLD = 3000; // o jogo cobra isto para transformar cada runa em branco
export async function useBlank(mine) {
  if (!stock('runeBlank')) throw new Halt('Você não tem runa em branco.');
  if ((player().gold || 0) < BLANK_GOLD) throw new Halt('Falta gold: cada runa em branco custa ' + BLANK_GOLD + '.');
  const reply = await api('inventory.useBlankRune', undefined, mine);
  if (!reply.rune) throw new Halt('Resposta inesperada. Recarregue o jogo para conferir.');
  receive(reply);
  act('runa', 'A runa em branco virou ' + (RUNE_NAMES[reply.rune] ?? reply.rune) + ' e custou ' + BLANK_GOLD + ' de gold.');
}
