// O próximo passo de cada criatura da sequência: caçar a primeira, farmar cópias, treinar ou subir de tier.
import { farmBest } from '../batalha/farmar.js';
import { dropSpots } from '../historico/chances.js';
import { cfg } from '../nucleo/config.js';
import { RARITY_NAMES } from '../nucleo/constantes.js';
import { big, pct } from '../nucleo/formato.js';
import { player, roomName } from '../nucleo/jogo.js';
import { log } from '../nucleo/registro.js';
import { copyCost } from '../treino/copias.js';
import { copiesToTop, title } from '../treino/maestria.js';
import { whereText } from '../treino/ranking.js';
import { masterFully } from '../treino/treino.js';

const owned = (gameId) => player().monsters.some((m) => m.gameId === gameId && !((m.tier ?? 0) > 4));

async function getFirst(x, status, mine) {
  await farmBest({ spots: dropSpots(x.gameId).filter((s) => s.open), done: () => owned(x.gameId), what: 'caça de ' + x.name, status, mine });
  log('Você conseguiu ' + x.name + '!', 'good');
}

// x: item de sequence(). Devolve { title, why, action } no formato do roteiro.
export function evolveStep(x) {
  if (x.blocked) return { title: x.name + (x.plan ? '' : ': você ainda não tem'), why: 'Nenhum mapa aberto dá esta criatura.' + whereText(x) };
  if (!x.plan) {
    return {
      title: 'Conseguir ' + x.name,
      why: 'Você ainda não tem. Cai em ' + roomName(x.spot.room.id) + ': ' + pct(x.spot.chance) + ' por vitória, ' + x.spot.room.staminaCost + ' de stamina cada.',
      action: { label: 'Caçar', long: true, run: (mine, status) => getFirst(x, status, mine) }
    };
  }
  const { plan, name } = x;
  const cost = plan.missing ? copyCost(plan) : null;
  const total = copiesToTop(plan);
  const copies = !plan.missing ? '' : cost.spare >= plan.missing ? ' Os dados resolvem as cópias com as repetidas que você já tem.'
    : cost.best ? ' As cópias caem em ' + roomName(cost.best.room.id) + ': ' + pct(cost.best.chance) + ' por vitória, em média ' + big(cost.wins) + ' vitórias e ' + big(cost.stamina) + ' de stamina.'
    : ' Nenhum mapa aberto dá as cópias.' + whereText(x);
  return {
    title: plan.ready ? 'Subir ' + name + ' para o tier ' + (plan.tier + 1) : plan.expLeft ? 'Treinar ' + name + ' até o nível ' + plan.cap : 'Farmar ' + name + ': falta(m) ' + plan.missing + ' cópia(s) ' + RARITY_NAMES[plan.rarity] + '(s) para o tier ' + (plan.tier + 1),
    why: 'Hoje: ' + title(plan).slice(name.length + 1) + '.' + copies + (plan.tier < 4 && total > 0 ? ' Até o tier 4, que libera o nível 50, são ' + total + ' cópias.' : ''),
    action: {
      label: 'Masterizar', long: true,
      text: 'Vou farmar, treinar e subir ' + name + ' em sequência, até o tier 4 no nível 50. Gasta stamina' + (cfg.diceCopies ? ', dados (até ' + cfg.diceMax + ') nas repetidas' : '') + ' e CONSOME cópias de ' + name + ' sem perguntar de novo. Não entram: travadas, shiny, equipadas, treinadas, em time salvo, na creche ou com ' + cfg.protectGenes + '% de genes ou mais.',
      lines: [title(plan), 'Limite: ' + cfg.masterBattles + ' batalhas'],
      run: (mine, status) => masterFully(plan.m.id, status, mine)
    }
  };
}
