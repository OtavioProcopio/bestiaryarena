// Treino de uma criatura até a meta ou até o máximo.
import { Halt, Stuck } from '../nucleo/erros.js';
import { startBattle } from '../batalha/autoplay.js';
import { ensureStamina, placeTeam, readyToFight, sessionEnd } from '../batalha/preparo.js';
import { recall, remember, world } from '../batalha/memoria.js';
import { percentOf, searchTeams } from '../batalha/times.js';
import { roomStats, tally } from '../historico/batalhas.js';
import { dropSpots } from '../historico/chances.js';
import { bodiesMissing, copyTiers, diceCloses, diceFits, rollCopies } from '../inventario/dados-stats.js';
import { cfg } from '../nucleo/config.js';
import { RARITY_NAMES } from '../nucleo/constantes.js';
import { estado, run } from '../nucleo/estado.js';
import { bestiary, gotoRoom, inDaycareNow, openRooms, player, roomName, speciesName } from '../nucleo/jogo.js';
import { log } from '../nucleo/registro.js';
import { checkEpoch, exclusive } from '../nucleo/tarefas.js';
import { lockedText } from './copias.js';
import { masteryList, missingText, planOf, upgradeTier } from './maestria.js';
import { sequence } from './ranking.js';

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

// A conta vale enquanto a meta, os itens e os mapas forem os mesmos.
const keyOf = (plan) => 'criatura:' + plan.m.id + (plan.expLeft ? ':xp' : ':copias');
const signOf = (plan) => world() + '/' + plan.tier + '/' + copyTiers().length;
async function lastTraining(plan, mine) {
  const forExp = plan.expLeft > 0;
  if (forExp ? inDaycareNow(plan.m.id) : bestiary()?.full) return null;
  const old = await recall(keyOf(plan), forExp ? cfg.masterChance : cfg.copyChance, mine);
  if (!old || old.sign !== signOf(plan) || (forExp && !old.team.criaturas.some((c) => c.id === plan.m.id))) return null;
  const needy = new Set(masteryList().filter((x) => x.expLeft).map((x) => x.m.id));
  return { room: old.room, team: old.team, forExp, same: old.info.same, along: old.team.criaturas.filter((c) => c.id !== plan.m.id && needy.has(c.id)).map((c) => c.nome) };
}
async function pickTraining(plan, status, mine) {
  const old = await lastTraining(plan, mine);
  if (old) return old;
  const spot = await findTraining(plan, status, mine);
  remember(keyOf(plan), spot.room.id, spot.team, signOf(plan), { same: spot.same });
  return spot;
}
async function findTraining(plan, status, mine) {
  const { m } = plan;
  const forExp = plan.expLeft > 0;
  const name = speciesName(m);
  if (inDaycareNow(m.id) && forExp) throw new Stuck(name + ' está na creche. Tire de lá para treinar em batalha.');
  const rooms = trainingRooms(plan);
  if (!forExp && bestiary()?.full) throw new Stuck('Bestiário cheio: as cópias de ' + name + ' se perderiam. Venda as sobras antes.');
  if (!rooms.length) throw new Stuck('Nenhum mapa aberto dá ' + name + '.' + lockedText(plan));
  // As outras vagas do time vão para quem ainda precisa de XP. Quem já tem as cópias vale mais: evolui e libera as vagas delas.
  const learners = new Map(masteryList().filter((x) => x.expLeft && !inDaycareNow(x.m.id)).map((x) => [x.m.id, x.need && !x.missing ? 1.5 : 1]));
  let closest = null;
  for (const [i, { room, same }] of rooms.entries()) {
    estado.doing = 'treino: testando ' + roomName(room.id);
    status('Testando ' + roomName(room.id) + ' (' + (i + 1) + ' de ' + rooms.length + ')...');
    // Mapa onde a espécie cai merece mais tempo de procura: costuma ser o único.
    const seconds = Math.max(5, Math.round(cfg.teamSeconds / (same || !forExp ? 1 : 4)));
    // O time leva junto quem ainda precisa de XP, se continuar vencendo com folga. Treinando, a escolhida é fixa.
    if (learners.size > Number(forExp)) {
      const group = await searchTeams(room.id, 'velocidade', () => {}, mine, { seconds: Math.max(1, Math.round(seconds / 3)), quick: true, learners, must: forExp ? m : null });
      const value = (t) => t.criaturas.reduce((sum, c) => sum + (learners.get(c.id) || 0), 0);
      const [team] = group.teams.filter((t) => percentOf(t) >= cfg.masterChance && t.criaturas.some((c) => c.id !== m.id && learners.has(c.id))).sort((a, b) => value(b) - value(a));
      if (team) return { room, team, forExp, same, along: team.criaturas.filter((c) => c.id !== m.id && learners.has(c.id)).map((c) => c.nome) };
    }
    const { teams } = await searchTeams(room.id, 'velocidade', () => {}, mine, { seconds, quick: true, must: forExp ? m : null });
    if (!teams.length) continue;
    if (percentOf(teams[0]) >= (forExp ? cfg.masterChance : cfg.copyChance)) return { room, team: teams[0], forExp, same, along: [] };
    if (!closest || teams[0].vitoria > closest.vitoria) closest = { ...teams[0], name: roomName(room.id) };
  }
  throw new Stuck('Nenhum time vence com segurança para ' + (forExp ? 'treinar ' : 'juntar cópias de ') + name +
    (closest ? '. O mais perto foi ' + closest.name + ', com ' + percentOf(closest) + '%.' : '.'));
}

async function beginTraining(id, { room, team, forExp, same, along }, status, mine, max) {
  // Uma batalha que ainda estava rodando pode ter completado a meta durante a procura.
  const latest = planOf(id);
  if (!latest || (forExp ? !latest.expLeft : !latest.missing)) return false;
  const name = speciesName(latest.m);
  gotoRoom(room.id);
  placeTeam(team, 'autoplay');
  const others = along.length ? ' As outras vagas treinam ' + along.join(', ') + '.' : '';
  log((forExp ? 'Treinando ' + name : 'Caçando cópias de ' + name) + ' em ' + roomName(room.id) + ' (vence ' + percentOf(team) + '%)' + (forExp && same ? ', onde ela também cai' : '') + '.' + (forExp && latest.missing && copyTiers().length ? ' Dados só depois do nível ' + latest.cap + ', para fechar as ' + latest.missing + ' cópias ' + RARITY_NAMES[latest.rarity] + 's que faltarem.' : '') +
    (forExp ? '' : ' Ela já está no nível ' + latest.cap + ', o máximo do tier, e não ganharia XP agora.') + others, 'good');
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
  if (!(await beginTraining(id, await pickTraining(plan, status, mine), status, mine))) throw new Halt(speciesName(plan.m) + ' já chegou na meta: ' + missingText(planOf(id)) + '.');
}

// Treina, junta as cópias e sobe o tier em sequência, até o tier 4 no nível 50.
// id null = fila: segue a sequência do ranking (as que você já tem), pulando as que não têm como avançar.
export async function masterFully(id, status, mine) {
  try { await masterLoop(id, status, mine); } finally { estado.farming = null; estado.diceOver = false; }
}
// Quem já está pronta sobe na hora; depois vale a ordem do ranking, e no fim as que não estão nele.
function nextInLine(skipped) {
  const list = masteryList().filter((x) => !skipped.has(x.m.id));
  return list.find((x) => x.ready) ?? sequence().find((x) => x.plan && !x.blocked && !skipped.has(x.plan.m.id))?.plan ?? list[0];
}
async function masterLoop(id, status, mine) {
  const skipped = new Set();
  let diceLeft = cfg.diceMax;
  let battles = 0;
  let failed = 0;
  let spot = null; // reaproveita o mapa enquanto a meta for a mesma
  for (;;) {
    checkEpoch(mine);
    const plan = id === null ? nextInLine(skipped) : planOf(id);
    if (!plan) throw new Halt(id === null ? 'Nenhuma outra criatura tem como avançar agora.' : 'Criatura não encontrada.');
    const name = speciesName(plan.m);
    if (plan.done) return log(name + ' MASTERIZADA: nível ' + plan.level + ', tier ' + plan.tier + '!', 'good');
    if (plan.ready) {
      await exclusive(mine, async () => { const x = planOf(plan.m.id); if (x?.ready) await upgradeTier(x.m.id, x.copies.map((c) => c.id), mine); });
      spot = null;
      continue;
    }
    // Dados por último: treinando e caçando, muita cópia já cai na cor certa. Só rolo com o nível no máximo do tier
    // e quando as repetidas guardadas bastam para fechar as cópias que ele pede.
    estado.diceOver = false;
    const noDice = plan.missing > 0 && !plan.expLeft && !diceFits(plan, diceLeft);
    if (spot && spot.noDice !== noDice) spot = null;
    estado.diceOver = noDice;
    if (plan.missing && !plan.expLeft && diceCloses(plan, diceLeft)) {
      const spent = await exclusive(mine, () => rollCopies(plan.m.id, diceLeft, mine));
      diceLeft -= spent;
      if (diceLeft <= 0) { log('Limite de ' + cfg.diceMax + ' dados atingido. Daqui em diante só conto cópia que cair na cor certa.', 'warn'); }
      if (spent) continue;
    }
    if (battles >= cfg.masterBattles) throw new Halt('Limite de ' + cfg.masterBattles + ' batalhas atingido. Ainda ' + missingText(plan) + '.');
    if (spot?.id !== plan.m.id || spot.forExp !== plan.expLeft > 0) {
      try { spot = { ...(await pickTraining(plan, status, mine)), id: plan.m.id, noDice }; } catch (error) {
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
