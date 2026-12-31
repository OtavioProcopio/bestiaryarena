// Creche: confirmar níveis e trocar quem chegou ao máximo.
import { Halt } from '../nucleo/erros.js';
import { engine } from '../batalha/motor.js';
import { lastTrained } from '../batalha/memoria.js';
import { loadTeams } from '../batalha/times.js';
import { act } from '../historico/batalhas.js';
import { cfg } from '../nucleo/config.js';
import { hasFlag, inUseIds, player, speciesName, updatePlayer } from '../nucleo/jogo.js';
import { api } from '../nucleo/servidor.js';
import { herdFree } from '../nucleo/tarefas.js';
import { learnersNow } from '../treino/grupo.js';
import { missingText, planOf } from '../treino/maestria.js';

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

// Quem entra na vaga: a mais perto do nível máximo que não faz falta (fora do mapa, dos times salvos e dos que o bot usa).
function careNext() {
  if (!herdFree()) return null; // não tira do deck alguém que a procura de time pode escolher
  const p = player();
  const inUse = inUseIds(p);
  for (const list of Object.values(loadTeams())) for (const team of list) for (const x of team) inUse.add(String(x.monsterId));
  for (const id of lastTrained()) inUse.add(id);
  return learnersNow().find((x) => !inUse.has(String(x.m.id)))?.m ?? null;
}

export async function tendDaycare(mine) {
  const put = (reply) => {
    const slot = reply.updatedSlot || reply.slotAddedTo;
    const m = reply.nextMonster || reply.removedMonster;
    if (!slot) throw new Halt('Resposta inesperada da creche. Recarregue o jogo.');
    updatePlayer((prev) => ({
      ...prev,
      daycareSlots: prev.daycareSlots.map((x) => (x.id === slot.id ? slot : x)),
      monsters: m ? prev.monsters.map((x) => (x.id === m.id ? { ...x, ...m } : x)) : prev.monsters
    }));
  };
  for (const { id } of player().daycareSlots) {
    const slotNow = () => player().daycareSlots.find((x) => x.id === id);
    if (slotNow()?.monsterId != null) {
      const c = careState(slotNow());
      if (!c) continue;
      if (c.ready) {
        put(await api('inventory.levelUpAtDaycare', { slotId: id }, mine));
        const now = player().monsters.find((x) => x.id === c.m.id);
        const level = globalThis.state.utils.expToCurrentLevel(now.exp);
        act('creche', 'Creche: ' + speciesName(c.m) + ' subiu para o nível ' + level + (level >= c.cap ? ', o máximo do tier.' : '.'), { m: now });
      } else if (c.full && cfg.careSwap && careNext()) {
        put(await api('inventory.removeFromDaycare', { slotId: id }, mine));
        const x = planOf(c.m.id);
        act('creche', 'Creche: ' + speciesName(c.m) + ' saiu no nível máximo (' + c.cap + ').' + (x ? ' ' + (x.ready ? 'PRONTA para o tier ' + (x.tier + 1) + '.' : 'Agora ' + missingText(x) + '.') : ''), { m: c.m });
      }
    }
    if (slotNow() && slotNow().monsterId == null && cfg.careSwap) {
      const next = careNext();
      if (!next) continue;
      put(await api('inventory.addToDaycare', { slotId: id, monsterId: next.id }, mine));
      act('creche', 'Creche: ' + speciesName(next) + ' tier ' + (next.tier ?? 0) + ' entrou para treinar.', { m: next });
    }
  }
}

export function careWork() {
  return (player()?.daycareSlots || []).some((slot) => {
    if (slot.monsterId == null) return cfg.careSwap && !!careNext();
    const c = careState(slot);
    return c && (c.ready || (c.full && cfg.careSwap && !!careNext()));
  });
}
