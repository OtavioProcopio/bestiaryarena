// Creche: confirmar níveis e trocar quem chegou ao máximo.

import { engine } from '../batalha/motor.js';
import { lastTrained } from '../batalha/memoria.js';
import { boardSetup, loadTeams, wonSince } from '../batalha/formacoes.js';
import { act } from '../historico/batalhas.js';
import { cfg } from '../nucleo/config.js';
import { RARITY_NAMES } from '../nucleo/constantes.js';
import { genesOf, hasFlag, inUseIds, player, rarityOf, speciesName } from '../nucleo/jogo.js';
import { api } from '../nucleo/servidor.js';
import { putSlot } from './vaga-creche.js';
import { estado } from '../nucleo/estado.js';
import { herdFree } from '../nucleo/tarefas.js';
import { colorBanned } from '../nucleo/proibicoes.js';
import { log } from '../nucleo/registro.js';
import { masteryList, missingText, planOf } from '../treino/maestria.js';

// A creche dá XP até o próximo nível e trava até alguém confirmar. Conta do próprio jogo.
const CARE_XP = 3000; // por minuto; com premium, o dobro (constantes do jogo)

function careState(slot) {
  const m = player().monsters.find((x) => String(x.id) === String(slot.monsterId));
  if (!m) return null;
  const { expToCurrentLevel, expAtLevel } = globalThis.state.utils;
  const level = expToCurrentLevel(m.exp);
  const cap = engine().caps[m.tier ?? 0];
  const earned = Math.floor((Date.now() - slot.leftAt) / 60000) * CARE_XP * (hasFlag('premium') ? 2 : 1);
  return { m, level, cap, full: level >= cap, ready: level < cap && earned >= expAtLevel(level + 1) - m.exp };
}

const HOUR = 3600000;
const REFUSED_MAX = 3;
const refused = new Set(); // o jogo não aceitou nesta sessão
// Quem ainda pode subir de nível: a principal de cada espécie, as shiny e a de genes melhores, se a principal for de cor mais fraca.
function waiting() {
  const all = player().monsters;
  const list = new Map(masteryList({ shinies: true }).map((x) => [x.m.id, x]));
  for (const species of new Set(all.map((m) => m.gameId))) {
    const mine = all.filter((m) => m.gameId === species && genesOf(m) !== null && !((m.tier ?? 0) > 4));
    const main = [...list.values()].find((x) => x.m.gameId === species);
    const [top] = mine.sort((a, b) => genesOf(b) - genesOf(a));
    if (main && top && !list.has(top.id) && rarityOf(genesOf(top)) > rarityOf(genesOf(main.m))) list.set(top.id, planOf(top.id));
  }
  return [...list.values()].filter((x) => x?.expLeft > 0 && !refused.has(x.m.id) && !colorBanned('care', x.m));
}
// Shiny vale como amarela, a cor mais alta.
const colorOf = (m) => (m.shiny ? 5 : rarityOf(genesOf(m)));

// Quem entra na vaga: primeiro a cor mais alta que ainda não está no nível máximo. Entre as da mesma cor: as que não estão em nenhum time salvo, os genes maiores e a mais perto do máximo.
// Ficam de fora só as que estão lutando: no mapa, no treino de agora ou num time que venceu há pouco.
export function careNext() {
  if (!herdFree()) return null; // não tira do deck alguém que a procura de time pode escolher
  const p = player();
  const busy = new Set([...boardSetup().map((b) => String(b.monsterId)), ...wonSince(3 * HOUR), ...[...lastTrained(), ...estado.chosen, estado.farming].map(String)]);
  for (const slot of p.daycareSlots) busy.add(String(slot?.monsterId));
  const saved = new Set([...inUseIds(p), ...Object.values(loadTeams()).flat(2).map((x) => String(x.monsterId))]);
  const order = (x) => [colorOf(x.m), Number(!saved.has(String(x.m.id))), genesOf(x.m), -x.expLeft];
  return waiting().filter((x) => !busy.has(String(x.m.id))).map((x) => ({ m: x.m, at: order(x) }))
    .sort((a, b) => b.at.map((n, i) => n - a.at[i]).find(Boolean) || 0)[0]?.m ?? null;
}
// Vale tirar a que está lá para pôr a próxima? No máximo do tier, sim. Antes disso, só por uma de cor mais alta.
const swapFor = (c) => { const next = cfg.careSwap ? careNext() : null; return next && (c.full || colorOf(next) > colorOf(c.m)) ? next : null; };

export async function tendDaycare(mine) {
  for (const { id } of player().daycareSlots) {
    const slotNow = () => player().daycareSlots.find((x) => x.id === id);
    if (slotNow()?.monsterId != null) {
      let c = careState(slotNow());
      if (!c) continue;
      const levelled = c.ready;
      if (levelled) {
        putSlot(await api('inventory.levelUpAtDaycare', { slotId: id }, mine));
        const now = player().monsters.find((x) => x.id === c.m.id);
        const level = globalThis.state.utils.expToCurrentLevel(now.exp);
        act('creche', 'Creche: ' + speciesName(c.m) + ' subiu para o nível ' + level + (level >= c.cap ? ', o máximo do tier.' : '.'), { m: now });
        c = careState(slotNow());
      }
      // A que ainda não chegou ao máximo só sai logo depois de confirmar um nível, para não perder a XP do meio do caminho.
      const better = c && (c.full || (levelled && !c.ready)) ? swapFor(c) : null;
      if (better) {
        putSlot(await api('inventory.removeFromDaycare', { slotId: id }, mine));
        const x = planOf(c.m.id);
        if (!c.full) act('creche', 'Creche: ' + speciesName(c.m) + ' saiu no nível ' + c.level + ' para dar a vaga a ' + speciesName(better) + ', de cor mais alta.', { m: c.m });
        else act('creche', 'Creche: ' + speciesName(c.m) + ' saiu no nível máximo (' + c.cap + ').' + (x ? ' ' + (x.ready ? 'PRONTA para o tier ' + (x.tier + 1) + '.' : 'Agora ' + missingText(x) + '.') : ''), { m: c.m });
      }
    }
    if (slotNow() && slotNow().monsterId == null && cfg.careSwap) {
      const next = careNext();
      if (!next) continue;
      try { putSlot(await api('inventory.addToDaycare', { slotId: id, monsterId: next.id }, mine)); } catch (error) {
        if (!error.recusado || refused.size >= REFUSED_MAX) throw error;
        refused.add(next.id);
        log('Creche: o jogo não aceitou ' + speciesName(next) + ' agora. Tento a próxima.', 'warn');
        return;
      }
      act('creche', 'Creche: ' + speciesName(next) + ' tier ' + (next.tier ?? 0) + ' entrou para treinar. Genes ' + genesOf(next) + '% (' + (next.shiny ? 'shiny' : RARITY_NAMES[rarityOf(genesOf(next))] || 'cinza') + '), a prioridade entre as que ainda não estão no nível máximo.', { m: next });
    }
  }
}

export function careWork() {
  return (player()?.daycareSlots || []).some((slot) => {
    if (slot.monsterId == null) return cfg.careSwap && !!careNext();
    const c = careState(slot);
    return c && (c.ready || (c.full && !!swapFor(c)));
  });
}
