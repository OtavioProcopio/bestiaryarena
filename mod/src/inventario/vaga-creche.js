// Uma vaga da creche: guardar a resposta do jogo e tirar uma criatura de lá para lutar.
import { act } from '../historico/batalhas.js';
import { Halt } from '../nucleo/erros.js';
import { player, speciesName, updatePlayer } from '../nucleo/jogo.js';
import { api } from '../nucleo/servidor.js';

export function putSlot(reply) {
  const slot = reply.updatedSlot || reply.slotAddedTo;
  const m = reply.nextMonster || reply.removedMonster;
  if (!slot) throw new Halt('Resposta inesperada da creche. Recarregue o jogo.');
  updatePlayer((prev) => ({
    ...prev,
    daycareSlots: prev.daycareSlots.map((x) => (x.id === slot.id ? slot : x)),
    monsters: m ? prev.monsters.map((x) => (x.id === m.id ? { ...x, ...m } : x)) : prev.monsters
  }));
}

// Você escolheu esta criatura para lutar, então ela sai da creche. A vaga fica para outra.
export async function takeOut(id, mine) {
  const slot = (player().daycareSlots || []).find((x) => x?.monsterId != null && String(x.monsterId) === String(id));
  if (!slot) return;
  const m = player().monsters.find((x) => x.id === id);
  putSlot(await api('inventory.removeFromDaycare', { slotId: slot.id }, mine));
  act('creche', 'Creche: ' + speciesName(m) + ' saiu para lutar, porque você a escolheu.', { m });
}
