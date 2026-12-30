// O que pode ser vendido, o que tem de ficar, e a venda.
import { Halt } from '../nucleo/erros.js';
import { engine } from '../batalha/motor.js';
import { noteEvent } from '../historico/batalhas.js';
import { copyTiers, rollable } from './dados-stats.js';
import { cfg, splitNames } from '../nucleo/config.js';
import { MAX_SELL_EXP } from '../nucleo/constantes.js';
import { count } from '../nucleo/estado.js';
import { bestiary, genesOf, inUseIds, player, speciesName, updatePlayer } from '../nucleo/jogo.js';
import { log } from '../nucleo/registro.js';
import { api } from '../nucleo/servidor.js';
import { masteryList } from '../treino/maestria.js';

// onlyIds: limita a venda a essas criaturas (usado pela venda automática).
// below: limite de genes; as sobras da maestria usam 101, porque o critério delas é outro.
export function sellable(onlyIds, below = cfg.sellBelow) {
  const p = player();
  if (!p || !Array.isArray(p.monsters)) return [];
  const inUse = inUseIds(p);

  // As N melhores de cada espécie ficam, contando todas as que você tem.
  const best = new Set();
  const bySpecies = new Map();
  for (const m of p.monsters) if (genesOf(m) !== null) bySpecies.set(m.gameId, [...(bySpecies.get(m.gameId) || []), m]);
  for (const list of bySpecies.values()) {
    list.sort((a, b) => genesOf(b) - genesOf(a) || (b.exp || 0) - (a.exp || 0));
    list.slice(0, cfg.sellKeep).forEach((m) => best.add(String(m.id)));
  }
  const never = splitNames(cfg.sellNever);
  return p.monsters.filter((m) => {
    const id = String(m.id);
    const genes = genesOf(m);
    return m.id != null && genes !== null && genes < Math.min(below, cfg.protectGenes) &&
      !m.locked && !m.shiny && !m.metadata?.shiny && !m.awaken && !m.awakened &&
      !(Number(m.tier) >= 5) && !m.equipId && !(Number(m.exp) >= MAX_SELL_EXP) &&
      !inUse.has(id) && !best.has(id) && !never.includes(speciesName(m).toLowerCase()) &&
      (!onlyIds || onlyIds.has(id));
  });
}

// ids: exatamente as criaturas mostradas na prévia (ou as novas, na venda automática).
export async function sellCreatures(ids, limit, mine, below) {
  let sold = 0;
  let gold = 0;
  try {
    for (const id of ids) {
      if (sold >= limit) break;
      // As regras são conferidas de novo antes de cada venda.
      const monster = sellable(new Set([id]), below)[0];
      if (!monster) continue;
      const data = await api('game.sellMonster', monster.id, mine);
      if (data.goldValue == null) throw new Halt('Resposta inesperada na venda. Recarregue o jogo.');
      updatePlayer((prev) => ({
        ...prev,
        gold: (prev.gold || 0) + Number(data.goldValue),
        monsters: prev.monsters.filter((m) => m.id !== monster.id),
        // Mantém a lista de vendidas do jogo, de onde dá para recomprar.
        ...(Array.isArray(prev.soldMonsters) && { soldMonsters: [{ ...monster, soldAt: Date.now() }, ...prev.soldMonsters].slice(0, 100) })
      }));
      noteEvent('venda', monster);
      sold++;
      gold += Number(data.goldValue);
    }
  } finally {
    count.sold += sold;
    count.gold += gold;
    if (sold) log('Vendeu ' + sold + ' criatura(s) por ' + gold + ' gold.', 'good');
  }
  return sold;
}

// Cópias que a venda automática deixa quietas: as que já têm cor útil e, para quem
// só espera cópias, as que os dados ainda podem acertar (se sobrar espaço no bestiário).
export function herdNeeds() {
  const keep = new Set();
  const mastered = new Set();
  for (const m of player().monsters) if ((m.tier ?? 0) >= 4) mastered.add(m.gameId);
  // Quem está no tier 4 ainda pede 1 amarela para despertar: guarda a pior delas, até a espécie ter uma despertada.
  for (const gameId of mastered) {
    const same = player().monsters.filter((m) => m.gameId === gameId);
    if (same.some((m) => (m.tier ?? 0) > 4 || m.awaken)) continue;
    const spare = same.filter((m) => (m.tier ?? 0) < 4 && genesOf(m) >= 80 && !m.locked && !m.shiny).sort((a, b) => genesOf(a) - genesOf(b))[0];
    if (spare) keep.add(String(spare.id));
  }
  const room = bestiary();
  const roomy = !room || room.size - room.have > 5;
  let plans;
  try { plans = masteryList(); } catch (_) { // sem o motor do jogo: guarda tudo que tem cor útil
    for (const m of player().monsters) if (!mastered.has(m.gameId) && genesOf(m) >= 50) keep.add(String(m.id));
    return { keep, mastered };
  }
  for (const plan of plans) {
    if (plan.tier >= 4) continue;
    for (const c of plan.copies) keep.add(String(c.id));
    if ((plan.tier || roomy && !plan.expLeft) && plan.missing && copyTiers().length) rollable(plan).slice(0, plan.missing).forEach((c) => keep.add(String(c.id)));
  }
  return { keep, mastered };
}

// Repetidas que a criatura principal nunca mais vai poder consumir: raridade abaixo da que ela pede agora.
// Uma com genes melhores que a principal nunca entra.
export function leftovers(plan) {
  const sim = engine();
  const ids = new Set(player().monsters.filter((x) => x.gameId === plan.m.gameId && x.id !== plan.m.id && genesOf(x) !== null &&
    genesOf(x) <= genesOf(plan.m) && (plan.tier >= 4 || sim.rarity(genesOf(x)) < plan.rarity)).map((x) => String(x.id)));
  return sellable(ids, 101);
}
