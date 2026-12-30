// Treino de uma criatura até a meta ou até o máximo.
import { Halt, Stuck } from '../nucleo/erros.js';
import { startBattle } from '../batalha/autoplay.js';
import { ensureStamina, placeTeam, readyToFight, sessionEnd } from '../batalha/preparo.js';
import { percentOf, searchTeams } from '../batalha/times.js';
import { roomStats, tally } from '../historico/batalhas.js';
import { dropSpots } from '../historico/chances.js';
import { bodiesMissing, copyTiers, rollCopies, rollable } from '../inventario/dados-stats.js';
import { cfg } from '../nucleo/config.js';
import { estado, run } from '../nucleo/estado.js';
import { bestiary, gotoRoom, inDaycareNow, openRooms, player, roomName, speciesName } from '../nucleo/jogo.js';
import { log } from '../nucleo/registro.js';
import { checkEpoch, exclusive } from '../nucleo/tarefas.js';
import { masteryList, missingText, planOf, upgradeTier } from './maestria.js';

// Inimigo acima do nível 50 conta como 50 (conferido em 12 batalhas reais: Dragon 500 e Corym 120/170).
export const xpLevels = (roomId) => globalThis.state.utils.getBoardMonstersFromRoomId(roomId).filter((v) => v.villain !== false).reduce((sum, v) => sum + Math.min(50, v.level || 0), 0);
export const XP_PER_LEVEL = 562.5; // wiki, Experience Formula: soma dos níveis vencidos x 562,5, com sorteio de -9% a +10%

// Mapas abertos onde vale treinar. Com XP faltando, usa a XP por stamina que você já teve em cada mapa
// e, nos que ainda não conhece, estima pelo nível dos inimigos. Se também faltam cópias, os mapas onde
// elas caem vêm antes. Só com cópias faltando, vale a chance por stamina de cair a raridade certa.
function trainingRooms(plan) {
  const forExp = plan.expLeft > 0;
  const drops = new Map(plan.missing ? dropSpots(plan.m.gameId, copyTiers().length ? null : plan.rarity).map((x) => [x.room.id, x.perStamina]) : []);
  const stats = roomStats();
  const rooms = openRooms().map((room) => {
    return { room, same: drops.get(room.id) || 0, levels: xpLevels(room.id), seen: stats.get(room.id) };
  });
  for (const x of rooms) x.value = forExp ? (x.seen?.wins ? x.seen.xpWon / x.seen.wins : x.levels * XP_PER_LEVEL) / x.room.staminaCost : x.same;
  return rooms.filter((x) => x.value > 0).sort((a, b) => Number(b.same > 0) - Number(a.same > 0) || b.value - a.value).slice(0, 15);
}

// Onde caem as cópias que faltam e quanto deve custar, em média. spare: as que os dados já resolvem. null = nenhum mapa aberto.
export function copyCost(plan) {
  const dice = copyTiers().length > 0;
  const spare = dice ? Math.min(plan.missing, rollable(plan).length) : 0;
  const [best] = dropSpots(plan.m.gameId, dice ? null : plan.rarity);
  if (!best?.open) return { dice, spare, best: null };
  const wins = Math.ceil((plan.missing - spare) / best.chance);
  return { dice, spare, best, wins, stamina: wins * best.room.staminaCost };
}

// Diz onde a espécie cai entre os mapas ainda fechados.
export function lockedText(plan) {
  const closed = dropSpots(plan.m.gameId, plan.rarity || null).filter((x) => !x.open).slice(0, 3).map((x) => roomName(x.room.id));
  return closed.length ? ' Cai também em: ' + closed.join(', ') + ' (ainda fechado). Use Zerar fases para abrir.' : '';
}

async function findTraining(plan, status, mine) {
  const { m } = plan;
  const forExp = plan.expLeft > 0;
  const name = speciesName(m);
  if (inDaycareNow(m.id) && forExp) throw new Stuck(name + ' está na creche. Tire de lá para treinar em batalha.');
  const rooms = trainingRooms(plan);
  if (!forExp && bestiary()?.full) throw new Stuck('Bestiário cheio: as cópias de ' + name + ' se perderiam. Venda as sobras antes.');
  if (!rooms.length) throw new Stuck('Nenhum mapa aberto dá ' + name + '.' + lockedText(plan));
  const learners = new Map(forExp ? [] : masteryList().filter((x) => x.expLeft && !inDaycareNow(x.m.id)).map((x) => [x.m.id, x.need && !x.missing ? 1.5 : 1]));
  let closest = null;
  for (const [i, { room, same }] of rooms.entries()) {
    estado.doing = 'treino: testando ' + roomName(room.id);
    status('Testando ' + roomName(room.id) + ' (' + (i + 1) + ' de ' + rooms.length + ')...');
    // Mapa onde a espécie cai merece mais tempo de procura: costuma ser o único.
    const seconds = Math.max(5, Math.round(cfg.teamSeconds / (same || !forExp ? 1 : 4)));
    // Juntando cópias, o time pode levar junto quem ainda precisa de XP, se continuar vencendo com folga.
    if (!forExp && learners.size) {
      const group = await searchTeams(room.id, 'velocidade', () => {}, mine, { seconds: Math.max(1, Math.round(seconds / 3)), quick: true, learners });
      // Quem já tem as cópias vale mais: no nível máximo ela sobe de tier e libera as vagas delas.
      const value = (t) => t.criaturas.reduce((sum, c) => sum + (learners.get(c.id) || 0), 0);
      const [team] = group.teams.filter((t) => percentOf(t) >= cfg.masterChance && value(t)).sort((a, b) => value(b) - value(a));
      if (team) return { room, team, forExp, learning: team.criaturas.filter((c) => learners.has(c.id)).length };
    }
    const { teams } = await searchTeams(room.id, 'velocidade', () => {}, mine, { seconds, quick: true, must: forExp ? m : null });
    if (!teams.length) continue;
    if (percentOf(teams[0]) >= (forExp ? cfg.masterChance : cfg.copyChance)) return { room, team: teams[0], forExp };
    if (!closest || teams[0].vitoria > closest.vitoria) closest = { ...teams[0], name: roomName(room.id) };
  }
  throw new Stuck('Nenhum time vence com segurança para ' + (forExp ? 'treinar ' : 'juntar cópias de ') + name +
    (closest ? '. O mais perto foi ' + closest.name + ', com ' + percentOf(closest) + '%.' : '.'));
}

async function beginTraining(id, { room, team, forExp, learning }, status, mine, max) {
  // Uma batalha que ainda estava rodando pode ter completado a meta durante a procura.
  const latest = planOf(id);
  if (!latest || (forExp ? !latest.expLeft : !latest.missing)) return false;
  const name = speciesName(latest.m);
  gotoRoom(room.id);
  placeTeam(team, 'autoplay');
  log('Treino de ' + name + ' em ' + roomName(room.id) + ' (vence ' + percentOf(team) + '%) para ' + (forExp ? 'ganhar XP' : 'juntar cópias' + (learning ? ', com ' + learning + ' ganhando XP junto' : '')) + '.', 'good');
  status('Treinando em ' + roomName(room.id) + '. STOP pausa.');
  estado.doing = 'treino de ' + name + ' em ' + roomName(room.id);
  await readyToFight(room.id, team, mine);
  estado.farming = forExp ? null : id;
  await startBattle(() => {
    const now = planOf(id);
    return !now || (forExp ? now.expLeft === 0 : bodiesMissing(now) === 0 || bestiary()?.full);
  }, max);
  return true;
}

export async function train(id, status, mine) {
  const plan = planOf(id);
  if (!plan) throw new Halt('Criatura não encontrada.');
  if (plan.ready || plan.done) throw new Halt(speciesName(plan.m) + ' ' + missingText(plan) + '. Não precisa treinar.');
  if (!(await beginTraining(id, await findTraining(plan, status, mine), status, mine))) throw new Halt(speciesName(plan.m) + ' já chegou na meta: ' + missingText(planOf(id)) + '.');
}

// Treina, junta as cópias e sobe o tier em sequência, até o tier 4 no nível 50.
// id null = fila: sempre a criatura mais perto de evoluir, pulando as que não têm como avançar.
export async function masterFully(id, status, mine) {
  try { await masterLoop(id, status, mine); } finally { estado.farming = null; }
}
async function masterLoop(id, status, mine) {
  const skipped = new Set();
  let diceLeft = cfg.diceMax;
  let battles = 0;
  let failed = 0;
  let spot = null; // reaproveita o mapa enquanto a meta for a mesma
  for (;;) {
    checkEpoch(mine);
    const plan = id === null ? masteryList().find((x) => !skipped.has(x.m.id)) : planOf(id);
    if (!plan) throw new Halt(id === null ? 'Nenhuma outra criatura tem como avançar agora.' : 'Criatura não encontrada.');
    const name = speciesName(plan.m);
    if (plan.done) return log(name + ' MASTERIZADA: nível ' + plan.level + ', tier ' + plan.tier + '!', 'good');
    if (plan.ready) {
      await exclusive(mine, async () => { const x = planOf(plan.m.id); if (x?.ready) await upgradeTier(x.m.id, x.copies.map((c) => c.id), mine); });
      spot = null;
      continue;
    }
    // Antes de gastar stamina, os dados transformam as repetidas que já existem nas cópias que faltam.
    if (plan.missing && diceLeft > 0 && rollable(plan).length && copyTiers().length) {
      const spent = await exclusive(mine, () => rollCopies(plan.m.id, diceLeft, mine));
      diceLeft -= spent;
      if (spent) continue;
    }
    if (battles >= cfg.masterBattles) throw new Halt('Limite de ' + cfg.masterBattles + ' batalhas atingido. Ainda ' + missingText(plan) + '.');
    if (spot?.id !== plan.m.id || spot.forExp !== plan.expLeft > 0) {
      try { spot = { ...(await findTraining(plan, status, mine)), id: plan.m.id }; } catch (error) {
        if (id !== null || !(error instanceof Stuck)) throw error;
        skipped.add(plan.m.id);
        log('Pulei ' + name + ': ' + error.message, 'warn');
        continue;
      }
    }
    await ensureStamina(spot.room.staminaCost, mine, true);
    // Abrir vaga ou evoluir pode ter consumido alguém do time.
    if (spot.team.criaturas.some((c) => !player().monsters.some((m) => m.id === c.id) || inDaycareNow(c.id))) { spot = null; continue; }
    const before = { ...tally };
    if (!(await beginTraining(plan.m.id, spot, status, mine, cfg.masterBattles - battles))) continue;
    if (run.phase === 'idle') throw new Halt('O treino não começou.');
    await sessionEnd(spot.room.staminaCost, mine);
    const fought = tally.fights - before.fights || run.runs;
    const won = tally.fights > before.fights ? tally.wins - before.wins : run.runs;
    battles += Math.max(1, fought);
    // Várias seguidas sem vencer é sinal de azar grande ou de time recusado.
    failed = won ? 0 : failed + Math.max(1, fought);
    if (failed >= 5) throw new Halt('Foram 5 batalhas sem vencer. Parei para não gastar mais stamina.');
  }
}
