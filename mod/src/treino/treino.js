// Treino de uma criatura até o máximo.
import { inSeries } from '../nucleo/conta.js';
import { Halt, Stuck } from '../nucleo/erros.js';
import { startBattle } from '../batalha/autoplay.js';
import { ensureStamina, placeTeam, readyToFight, sessionEnd } from '../batalha/preparo.js';
import { recall, remember } from '../batalha/memoria.js';
import { reached } from '../batalha/andares.js';
import { skipOne, skipping } from '../batalha/pular.js';
import { floorFor, lower } from '../batalha/melhor-andar.js';
import { hopeless, percentOf, readyTeam, searchTeams } from '../batalha/times.js';
import { tally } from '../historico/batalhas.js';
import { dropSpots } from '../historico/chances.js';
import { bodiesMissing, copyTiers, diceCloses, diceFits, rollCopies } from '../inventario/dados-stats.js';
import { takeOut } from '../inventario/vaga-creche.js';
import { cfg } from '../nucleo/config.js';
import { RARITY_NAMES } from '../nucleo/constantes.js';
import { estado, run } from '../nucleo/estado.js';
import { bestiary, gotoRoom, inDaycareNow, player, roomName, speciesName } from '../nucleo/jogo.js';
import { can } from '../nucleo/regras.js';
import { log } from '../nucleo/registro.js';
import { battleCap, checkEpoch, exclusive, quiet } from '../nucleo/tarefas.js';
import { lockedText } from './copias.js';
import { masteryList, missingText, planOf, upgradeTier } from './maestria.js';
import { fillGaps, seat } from './grupo.js';
import { learnerWorth, pickedTeam, roomFor, tooWeak } from './escolhido.js';
import { sequence } from './ranking.js';
import { xpOf } from './xp.js';
import { huntRooms, mayHunt } from '../nucleo/proibicoes.js';

// Mapas abertos onde vale treinar. Com XP faltando, soma a stamina para chegar ao nível e a que ainda faltaria para
// caçar as cópias que não caírem no caminho; o total menor vem antes. A XP é a que você já teve em cada mapa ou uma estimativa. Só com cópias faltando, vale a chance por stamina de cair a raridade certa.
function trainingRooms(plan) {
  const forExp = plan.expLeft > 0;
  const drops = new Map(plan.missing ? dropSpots(plan.m.gameId, copyTiers().length ? null : plan.rarity).map((x) => [x.room.id, x.perStamina]) : []);
  const rooms = huntRooms().map((room) => ({ room, same: drops.get(room.id) || 0 }));
  if (!forExp) return rooms.filter((x) => x.same > 0).sort((a, b) => b.same - a.same).slice(0, 15);
  const need = copyTiers().length ? bodiesMissing(plan) : plan.missing;
  const best = Math.max(...rooms.map((x) => x.same));
  for (const x of rooms) {
    const training = plan.expLeft / (xpOf(x.room.id) / x.room.staminaCost);
    x.total = training + (best ? Math.max(0, need - training * x.same) / best : 0);
  }
  return rooms.filter((x) => Number.isFinite(x.total)).sort((a, b) => a.total - b.total || b.same - a.same).slice(0, 15);
}

// A conta vale por um dia enquanto a meta for a mesma. Mapa novo aberto entra na próxima.
const DAY = 86400000;
const keyOf = (plan) => 'criatura:' + plan.m.id + (plan.expLeft ? ':xp' : ':copias');
const signOf = (plan) => '3/' + (plan.expLeft ? '' : plan.rarity + '/' + (copyTiers().length > 0));
async function lastTraining(plan, mine) {
  const forExp = plan.expLeft > 0;
  if (forExp ? inDaycareNow(plan.m.id) : bestiary()?.full) return null;
  const old = await recall(keyOf(plan), forExp ? cfg.masterChance : cfg.copyChance, mine);
  if (!old || !mayHunt(old.room.id) || old.sign !== signOf(plan) || Date.now() - (old.info.since ?? 0) > DAY || (forExp && !old.team.criaturas.some((c) => c.id === plan.m.id))) return null;
  const needy = new Set(masteryList({ shinies: true }).filter((x) => x.expLeft).map((x) => x.m.id));
  log('Time guardado para ' + speciesName(plan.m) + ' em ' + roomName(old.room.id) + ', sem recalcular.', '', true);
  return { room: old.room, team: old.team, forExp, same: old.info.same, along: old.team.criaturas.filter((c) => c.id !== plan.m.id && needy.has(c.id)).map((c) => c.nome) };
}
// No mapa escolhido, com ela fixa e as outras vagas para quem também ganha XP.
async function chosenTraining(room, plan, status, mine) {
  const spot = await pickedTeam({ room, id: plan.m.id }, status, mine);
  if (!spot.good) throw new Stuck(tooWeak(spot));
  const learners = learnerWorth();
  const along = spot.team.criaturas.filter((c) => c.id !== plan.m.id && learners.has(c.id));
  if (spot.known) log('Time guardado para ' + speciesName(plan.m) + ' em ' + roomName(room.id) + ', sem recalcular.', '', true);
  return { room, team: spot.team, forExp: true, same: dropSpots(plan.m.gameId).some((x) => x.room.id === room.id), along: along.map((c) => c.nome), alongIds: along.map((c) => c.id) };
}
// where: o mapa escolhido na tela. Vale para a XP; para as cópias, só se ela cair nele.
async function pickTraining(plan, status, mine, where) {
  const room = roomFor(where);
  if (room && plan.expLeft > 0) return chosenTraining(room, plan, status, mine);
  if (room && !bestiary()?.full) {
    if (trainingRooms(plan).some((x) => x.room.id === room.id)) {
      const spot = await pickedTeam({ room, min: cfg.copyChance }, status, mine).catch((error) => { if (error instanceof Stuck) return null; throw error; });
      const { team } = spot?.good ? spot : (await searchTeams(room.id, 'velocidade', () => {}, mine, { quick: true })).teams.map((x) => ({ team: x }))[0] ?? {};
      if (team && percentOf(team) >= cfg.copyChance) return { room, team, forExp: false, same: 1, along: [] };
      log('Nenhum time vence ' + cfg.copyChance + '% em ' + roomName(room.id) + '. Para as cópias, procuro outro mapa.', 'warn');
    } else log(roomName(room.id) + ' não dá as cópias de ' + speciesName(plan.m) + ' que faltam. Só para elas, vou a outro mapa.', 'warn');
  }
  const old = await lastTraining(plan, mine);
  if (old) return old;
  const spot = await findTraining(plan, status, mine);
  remember(keyOf(plan), spot.room.id, spot.team, signOf(plan), { same: spot.same, since: Date.now() });
  return spot;
}
// A formação que já ganha neste mapa, com a fixa dentro e quem ganha XP nas outras vagas. null = precisa procurar.
async function readyFor(room, m, learners, mine) {
  const base = await readyTeam(room.id, mine, { min: m ? cfg.masterChance : cfg.copyChance });
  const team = base && (m ? await seat(room, base, m, mine) : base);
  return team && percentOf(team) >= cfg.masterChance ? fillGaps(room, team, new Set([...learners.keys(), m?.id]), mine) : team;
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
  const learners = learnerWorth();
  let closest = null;
  for (const [i, { room, same }] of inSeries(rooms)) {
    estado.doing = 'treino: testando ' + roomName(room.id);
    status('Testando ' + roomName(room.id) + ' (' + (i + 1) + ' de ' + rooms.length + ')...');
    const ready = await readyFor(room, forExp ? m : null, learners, mine);
    if (ready) return { room, team: ready, forExp, same, along: ready.criaturas.filter((c) => c.id !== m.id && learners.has(c.id)).map((c) => c.nome) };
    if (hopeless(room.id, forExp ? cfg.masterChance : cfg.copyChance)) continue;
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

let told = '';
async function beginTraining(id, { room, team: base, forExp, same, along, alongIds = [] }, status, mine, max, enough = () => false) {
  // Uma batalha que ainda estava rodando pode ter completado a meta durante a procura.
  const latest = planOf(id);
  if (!latest || (forExp ? !latest.expLeft : !latest.missing)) return false;
  const name = speciesName(latest.m);
  const at = await floorFor(room, base, mine, { min: forExp ? cfg.masterChance : cfg.copyChance, swap: !forExp });
  const { team } = at;
  if (percentOf(team) < Math.min(cfg.masterChance, cfg.copyChance)) throw new Stuck('Em ' + (100 + 20 * at.goal) + '% de ' + roomName(room.id) + ' o time vence só ' + percentOf(team) + '%. Não gastei stamina.');
  await quiet(mine);
  if (team.criaturas.some((c) => !player().monsters.some((m) => m.id === c.id) || inDaycareNow(c.id))) return false; // saiu alguém durante a conta
  const where = roomName(room.id) + (at.floor ? ' em ' + (100 + 20 * at.floor) + '%' : '');
  const others = along.length ? ' As outras vagas treinam ' + along.join(', ') + '.' : '';
  const text = (forExp ? 'Treinando ' + name : 'Caçando cópias de ' + name) + ' em ' + where + ' (vence ' + percentOf(team) + '%)' + (forExp && same ? ', onde ela também cai' : '') + '.' + (forExp && latest.missing && copyTiers().length ? ' Dados só depois do nível ' + latest.cap + ', para fechar as ' + latest.missing + ' cópia(s) ' + RARITY_NAMES[latest.rarity] + ' que faltarem.' : '') +
    (forExp ? '' : ' Ela já está no nível ' + latest.cap + ', o máximo do tier, e não ganharia XP agora.') + others;
  if (text !== told || !skipping()) log(text, 'good'); // pulando, cada batalha passa por aqui: conta uma vez só
  told = text;
  status('Treinando em ' + where + '. STOP pausa.');
  estado.doing = 'treino de ' + name + ': ' + where;
  if (await skipOne({ room, team, floor: at.floor }, mine)) return { ...at, over: true };
  if (cfg.skip) await ensureStamina(room.staminaCost, mine, true);
  gotoRoom(room.id, at.floor);
  placeTeam(team, 'autoplay', at.floor);
  await readyToFight(room.id, team, mine, at.floor);
  await startBattle(() => {
    if (skipping() || enough() || (at.floor < at.goal && reached(room.id) >= at.floor)) return true;
    const now = planOf(id);
    if (alongIds.some((x) => !(planOf(x)?.expLeft > 0))) return true; // outra entra no lugar de quem chegou ao máximo
    return !now || (forExp ? now.expLeft === 0 : bodiesMissing(now) === 0 || bestiary()?.full);
  }, max);
  return at;
}

// Treina, junta as cópias e sobe o tier em sequência, até o tier 4 no nível 50.
// id null = fila: segue a sequência do ranking (as que você já tem), pulando as que não têm como avançar.
// enough: hora de parar sem erro. max: batalhas desta vez.
export async function masterFully(id, status, mine, where = '', { enough = () => false, max = battleCap() } = {}) {
  try { await masterLoop(id, status, mine, where, enough, max); } finally { estado.farming = null; estado.diceOver = false; }
}
// Quem já está pronta sobe na hora; depois vale a ordem do ranking, e no fim as que não estão nele.
function nextInLine(skipped) {
  const list = masteryList({ shinies: true }).filter((x) => !skipped.has(x.m.id));
  return list.find((x) => x.ready) ?? sequence().find((x) => x.plan && !x.blocked && !skipped.has(x.plan.m.id))?.plan ?? list[0];
}
async function masterLoop(id, status, mine, where, enough, max) {
  estado.farming = id;
  if (id !== null && planOf(id)?.expLeft) await takeOut(id, mine);
  const skipped = new Set();
  let diceLeft = cfg.diceMax;
  let battles = 0;
  let failed = 0;
  let spot = null; // reaproveita o mapa enquanto a meta for a mesma
  for (;;) {
    checkEpoch(mine);
    if (enough()) return;
    const plan = id === null ? nextInLine(skipped) : planOf(id);
    if (!plan) throw new Halt(id === null ? 'Nenhuma outra criatura tem como avançar agora.' : 'Criatura não encontrada.');
    const name = speciesName(plan.m);
    estado.farming = plan.m.id; // as repetidas dela ficam guardadas e os dados são só dela
    if (plan.done) return log(name + ' MASTERIZADA: nível ' + plan.level + ', tier ' + plan.tier + '!', 'good');
    if (plan.ready) {
      await exclusive(mine, async () => { const x = planOf(plan.m.id); if (x?.ready) await upgradeTier(x.m.id, x.copies.map((c) => c.id), mine); });
      spot = null;
      continue;
    }
    // Dados por último: treinando e caçando, muita cópia já cai na cor certa. Só rolo com o nível no máximo do tier
    // e quando as repetidas guardadas bastam para fechar as cópias que ele pede.
    estado.diceOver = false;
    const noDice = !can('dice') || (plan.missing > 0 && !plan.expLeft && !diceFits(plan, diceLeft));
    if (spot && spot.noDice !== noDice) spot = null;
    estado.diceOver = noDice;
    if (plan.missing && !plan.expLeft && diceCloses(plan, diceLeft)) {
      const spent = await exclusive(mine, () => rollCopies(plan.m.id, diceLeft, mine));
      diceLeft -= spent;
      if (diceLeft <= 0) { log('Limite de ' + cfg.diceMax + ' dados atingido. Daqui em diante só conto cópia que cair na cor certa.', 'warn'); }
      if (spent) continue;
    }
    if (battles >= max && max < battleCap()) return;
    if (battles >= battleCap()) throw new Halt('Limite de ' + battleCap() + ' batalhas atingido. Ainda ' + missingText(plan) + '.');
    if (spot?.alongIds?.some((x) => !(planOf(x)?.expLeft > 0))) spot = null;
    if (spot?.id !== plan.m.id || spot.forExp !== plan.expLeft > 0) {
      try { spot = { ...(await pickTraining(plan, status, mine, where)), id: plan.m.id, noDice }; } catch (error) {
        if (id !== null || !(error instanceof Stuck)) throw error;
        skipped.add(plan.m.id);
        log('Pulei ' + name + ': ' + error.message, 'warn');
        continue;
      }
    }
    if (!skipping()) await ensureStamina(spot.room.staminaCost, mine, true);
    // Abrir vaga ou evoluir pode ter consumido alguém do time.
    if (spot.team.criaturas.some((c) => !player().monsters.some((m) => m.id === c.id) || inDaycareNow(c.id))) { spot = null; continue; }
    const before = { ...tally };
    const at = await beginTraining(plan.m.id, spot, status, mine, max - battles, enough);
    if (!at) { spot = null; continue; }
    if (!at.over && run.phase === 'idle') throw new Halt('O treino não começou.');
    if (!at.over) await sessionEnd(spot.room.staminaCost, mine);
    const fought = tally.fights - before.fights || run.runs;
    const won = tally.fights > before.fights ? tally.wins - before.wins : run.runs;
    battles += Math.max(1, fought);
    // Várias seguidas sem vencer é sinal de azar grande ou de time recusado.
    failed = won ? 0 : failed + Math.max(1, fought);
    if (at.floor && estado.floorPick === null && failed >= 3) { lower(spot.room.id, at.floor); log('Perdi ' + failed + ' seguidas em ' + (100 + 20 * at.floor) + '%. Desço um andar.', 'warn'); failed = 0; }
    if (failed >= 5) throw new Halt('Foram 5 batalhas sem vencer. Parei para não gastar mais stamina.');
  }
}
