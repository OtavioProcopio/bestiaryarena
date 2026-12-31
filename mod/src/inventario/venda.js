// O que pode ser vendido, o que tem de ficar, e a venda.
import { Halt } from '../nucleo/erros.js';
import { engine } from '../batalha/motor.js';
import { act } from '../historico/batalhas.js';
import { openSpecies } from '../historico/chances.js';
import { copyTiers, rollable } from './dados-stats.js';
import { cfg, splitNames } from '../nucleo/config.js';
import { MAX_SELL_EXP, RARITY_FROM } from '../nucleo/constantes.js';
import { count, estado } from '../nucleo/estado.js';
import { bestiary, creatureText, genesOf, inUseIds, isGazer, player, speciesName, updatePlayer } from '../nucleo/jogo.js';
import { log } from '../nucleo/registro.js';
import { api } from '../nucleo/servidor.js';
import { complete, masteryList } from '../treino/maestria.js';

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
  // Repetida que nenhum mapa aberto dá não tem como voltar. Só sobra de verdade quando a espécie já chegou ao tier 4
  // ou quando ela é cinza: assim o bestiário não trava cheio de criatura fraca.
  const reachable = cfg.sellRare ? null : openSpecies();
  const topped = new Set(p.monsters.filter((m) => (m.tier ?? 0) >= 4).map((m) => m.gameId));
  const rare = (m) => !!reachable?.size && genesOf(m) >= RARITY_FROM[2] && !reachable.has(m.gameId) && !topped.has(m.gameId);
  const never = splitNames(cfg.sellNever);
  return p.monsters.filter((m) => {
    const id = String(m.id);
    const genes = genesOf(m);
    return m.id != null && genes !== null && genes < Math.min(below, cfg.protectGenes) &&
      !m.locked && !m.shiny && !m.metadata?.shiny && !m.awaken && !m.awakened &&
      !(Number(m.tier) >= 5) && !isGazer(m) && !m.equipId && !(Number(m.exp) >= MAX_SELL_EXP) &&
      !inUse.has(id) && !best.has(id) && !rare(m) && !never.includes(speciesName(m).toLowerCase()) &&
      (!onlyIds || onlyIds.has(id));
  });
}

// ids: exatamente as criaturas mostradas na prévia (ou as novas, na venda automática). why: o motivo, para o log.
export async function sellCreatures(ids, limit, mine, below, why) {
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
      act('venda', 'Vendeu ' + creatureText(monster) + ' por ' + data.goldValue + ' gold' + (why ? ': ' + why : '') + '.', { m: monster, gold: Number(data.goldValue) });
      sold++;
      gold += Number(data.goldValue);
    }
  } finally {
    count.sold += sold;
    count.gold += gold;
    if (sold > 1) log('Vendeu ' + sold + ' criaturas por ' + gold + ' gold no total.', 'good');
  }
  return sold;
}

// Cópias que a venda automática deixa quietas: as que já têm cor útil e, para quem
// só espera cópias, as que os dados ainda podem acertar (se sobrar espaço no bestiário).
export function herdNeeds() {
  // Despertar não usa estas cópias: consome uma criatura selada, e selada nunca é vendida.
  const keep = new Set();
  const mastered = new Set();
  for (const m of player().monsters) if ((m.tier ?? 0) >= 4) mastered.add(m.gameId);
  const room = bestiary();
  const roomy = !room || room.size - room.have > 5;
  let plans;
  try { plans = masteryList({ shinies: true }); } catch (_) { // sem o motor do jogo: guarda tudo que tem cor útil
    for (const m of player().monsters) if (!mastered.has(m.gameId) && genesOf(m) >= 50) keep.add(String(m.id));
    return { keep, mastered };
  }
  for (const plan of plans) {
    if (plan.tier >= 4) continue;
    mastered.delete(plan.m.gameId); // ainda há uma shiny da espécie para subir
    for (const c of plan.copies) keep.add(String(c.id));
    const wanted = plan.m.id === estado.farming || complete(plan.m);
    if ((plan.tier || wanted || roomy && !plan.expLeft) && plan.missing && copyTiers().length) rollable(plan).slice(0, plan.missing).forEach((c) => keep.add(String(c.id)));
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
