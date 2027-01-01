// O que pode ser vendido, o que tem de ficar, e a venda.
import { Halt } from '../nucleo/erros.js';
import { act } from '../historico/batalhas.js';
import { openSpecies } from '../historico/chances.js';
import { cfg, splitNames } from '../nucleo/config.js';
import { MAX_SELL_EXP, RARITY_FROM } from '../nucleo/constantes.js';
import { count } from '../nucleo/estado.js';
import { creatureText, genesOf, inUseIds, isGazer, player, speciesName, updatePlayer } from '../nucleo/jogo.js';
import { banned, colorBanned, trained } from '../nucleo/proibicoes.js';
import { isMain, isSpare } from '../nucleo/principais.js';
import { log } from '../nucleo/registro.js';
import { api } from '../nucleo/servidor.js';
import { strongest } from '../treino/ranking.js';

// As regras marcadas que não dependem de cor: espécie que não volta, criatura treinada, espécie forte.
// A cinza de mapa fechado sai: não serve para subir o tier de ninguém.
export function bansOf(action) {
  const reachable = banned(action, 'fechado') ? openSpecies() : null;
  const strong = banned(action, 'forte') ? strongest() : null;
  return (m) => (!!reachable?.size && genesOf(m) >= RARITY_FROM[2] && !reachable.has(m.gameId)) || !!strong?.has(m.gameId);
}

// onlyIds: limita a venda a essas criaturas (usado pela venda automática).
// below: limite de genes; as sobras da maestria usam 101, porque o critério delas é outro.
// forSqueeze: as que podem ir para o Espremedor, que tem regras próprias.
export function sellable(onlyIds, below = cfg.sellBelow, forSqueeze = false) {
  const p = player();
  if (!p || !Array.isArray(p.monsters)) return [];
  const inUse = inUseIds(p);
  const bansOfSqueeze = forSqueeze ? bansOf('squeeze') : null;

  // As N melhores de cada espécie ficam, contando todas as que você tem.
  const best = new Set();
  const bySpecies = new Map();
  for (const m of p.monsters) if (genesOf(m) !== null) bySpecies.set(m.gameId, [...(bySpecies.get(m.gameId) || []), m]);
  for (const list of bySpecies.values()) {
    list.sort((a, b) => genesOf(b) - genesOf(a) || (b.exp || 0) - (a.exp || 0));
    list.slice(0, cfg.sellKeep).forEach((m) => best.add(String(m.id)));
  }
  const no = bansOf('sell');
  const never = splitNames(cfg.sellNever);
  return p.monsters.filter((m) => {
    const id = String(m.id);
    const genes = genesOf(m);
    return m.id != null && !isMain(m) && !isSpare(m) && genes !== null && genes < Math.min(below, cfg.protectGenes) &&
      !m.locked && !m.shiny && !m.metadata?.shiny && !m.awaken && !m.awakened &&
      !(Number(m.tier) >= 5) && !isGazer(m) && !m.equipId && !(Number(m.exp) >= MAX_SELL_EXP) &&
      !inUse.has(id) && !best.has(id) && !(banned('sell', 'treinada') && trained(m)) && !never.includes(speciesName(m).toLowerCase()) &&
      (!onlyIds || onlyIds.has(id)) && (forSqueeze ? !bansOfSqueeze(m) : !colorBanned('sell', m) && !no(m));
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
