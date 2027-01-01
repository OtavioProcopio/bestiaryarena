// Treino no mapa que você escolheu, levando o máximo de criaturas que ganham XP e ainda vencendo.
import { inSeries } from '../nucleo/conta.js';
import { recall, remember, world } from '../batalha/memoria.js';
import { percentOf, readyTeam, searchTeams } from '../batalha/times.js';
import { takeOut } from '../inventario/vaga-creche.js';
import { cfg } from '../nucleo/config.js';
import { Halt, Stuck } from '../nucleo/erros.js';
import { estado } from '../nucleo/estado.js';
import { big } from '../nucleo/formato.js';
import { contextOf, inDaycareNow, openRooms, player, roomName, speciesName } from '../nucleo/jogo.js';
import { log } from '../nucleo/registro.js';
import { fillGaps, learnersNow, seat } from './grupo.js';
import { invest, planOf } from './maestria.js';
import { xpOf } from './xp.js';

export const BOOSTED = 'boosted'; // "o boosted de hoje": muda todo dia
export const boostedRoom = () => { const id = contextOf('daily')?.boostedMap?.roomId; return openRooms().find((r) => r.id === id) ?? null; };
// O mapa de verdade desta escolha. null = o bot decide.
export function roomFor(where) {
  if (!where) return null;
  const room = where === BOOSTED ? boostedRoom() : openRooms().find((r) => r.id === where);
  if (!room) log(where === BOOSTED ? 'O mapa boosted de hoje não está aberto para você. Escolho o mapa eu mesmo.' : roomName(where) + ' não está aberto para você. Escolho o mapa eu mesmo.', 'warn');
  return room ?? null;
}

// Quem ainda ganha XP. Quem já tem as cópias vale mais: chegando ao nível máximo, evolui e libera as vagas delas. Quem está no plano também.
// As em que não vale investir só entram se a vaga ficaria vazia: a XP delas sai de graça.
const SPARE = 0.2;
export const learnerWorth = () => new Map(learnersNow(true).map((x) => [x.m.id, (estado.focus && !invest(x.m) ? SPARE : 1) * (x.need && !x.missing ? 1.5 : 1) * (estado.focus?.has(x.m.id) ? 1.3 : 1)]));

// O time deste mapa com o máximo de criaturas ganhando XP: { room, team, known, good }.
// id: criatura fixa. min: chance mínima. good: false devolve o mais perto que chegou.
export async function pickedTeam({ room, id = null, min = cfg.masterChance }, status, mine) {
  if (id) await takeOut(id, mine);
  const m = id ? player().monsters.find((x) => x.id === id) : null;
  if (id && !m) throw new Stuck('A criatura escolhida não está mais no bestiário.');
  if (m && inDaycareNow(id)) throw new Stuck(speciesName(m) + ' está na creche. Tire de lá para treinar em batalha.');
  const key = 'escolhido:' + room.id + ':' + (id ?? '');
  const learners = learnerWorth();
  const worth = (t) => t.criaturas.reduce((sum, c) => sum + (learners.get(c.id) || 0), 0);
  status('Conferindo o time guardado...', 0);
  const old = await recall(key, min, mine);
  if (old && (!id || old.team.criaturas.some((c) => c.id === id))) {
    const team = await fillGaps(room, old.team, new Set([...learners.keys(), id]), mine);
    if (id || worth(team)) return { room, team, known: true, good: true };
  }
  // A formação que já ganha aqui, com a fixa no lugar de alguém e as outras vagas para quem ganha XP.
  const base = await readyTeam(room.id, mine, { min: Math.max(min, cfg.masterChance) });
  const seated = base && (m ? await seat(room, base, m, mine) : base);
  const ready = seated && await fillGaps(room, seated, new Set([...learners.keys(), id]), mine);
  if (ready && (id || worth(ready))) { remember(key, room.id, ready, world()); return { room, team: ready, known: true, good: true }; }
  const seconds = Math.max(2, Math.round(cfg.teamSeconds / 2));
  let closest = null;
  // Primeiro com o máximo de vagas para quem ganha XP. Se assim não vence, com o time mais forte em volta da fixa.
  for (const [, opts] of inSeries([{ learners }, {}].filter((x) => (x.learners ? learners.size : id)))) {
    const { teams } = await searchTeams(room.id, 'velocidade', (percent) => status('Procurando um time em ' + roomName(room.id) + ': ' + percent + '%', percent), mine, { seconds, quick: true, must: m, ...opts });
    const [best] = teams.filter((t) => percentOf(t) >= min && (id || worth(t))).sort((a, b) => worth(b) - worth(a) || b.vitoria - a.vitoria);
    if (best) { remember(key, room.id, best, world()); return { room, team: best, good: true }; }
    for (const team of teams) if (!closest || team.vitoria > closest.vitoria) closest = team;
  }
  if (!closest) throw new Stuck('Nenhuma criatura precisa de XP: todas estão no nível máximo do tier delas.');
  return { room, team: closest, good: false };
}
export const tooWeak = ({ room, team }, min = cfg.masterChance) => 'O melhor time vence só ' + percentOf(team) + '% em ' + roomName(room.id) + ' e o mínimo é ' + min + '%. Não gastei stamina. O mínimo muda em Configurações, Masterizar.';

// O que esperar da escolha, sem lutar no jogo.
export async function tryPicked({ where, id }, status, mine) {
  if (id && inDaycareNow(id)) throw new Halt('Ela está na creche. Ao Começar, eu tiro de lá.');
  const room = roomFor(where);
  if (!room) throw new Halt('Escolha um mapa aberto para testar.');
  const { team, good } = await pickedTeam({ room, id }, status, mine);
  const xp = xpOf(room.id);
  const plan = id && planOf(id);
  const learners = learnerWorth();
  const gain = team.criaturas.filter((c) => learners.has(c.id)).length;
  return roomName(room.id) + ': vence ' + percentOf(team) + '% com ' + team.criaturas.map((c) => c.nome).join(', ') + '. ' + gain + ' de ' + team.criaturas.length + ' ganham XP, ~' + big(xp) + ' cada por vitória.' +
    (!plan ? '' : plan.expLeft > 0 ? (xp ? ' ' + speciesName(plan.m) + ' chega ao nível ' + plan.cap + ' em ~' + big(Math.ceil(plan.expLeft / xp)) + ' vitórias.' : '') : ' ' + speciesName(plan.m) + ' já está no nível máximo do tier e não ganha XP agora.') +
    (good ? '' : ' Está abaixo do mínimo de ' + cfg.masterChance + '%, que você muda em Configurações, Masterizar.');
}
