// Treino do máximo de criaturas ao mesmo tempo.
import { inSeries } from '../nucleo/conta.js';
import { Halt } from '../nucleo/erros.js';
import { startBattle } from '../batalha/autoplay.js';
import { ensureStamina, placeTeam, readyToFight, sessionEnd } from '../batalha/preparo.js';
import { recall, remember, setupsOf, world } from '../batalha/memoria.js';
import { reached } from '../batalha/andares.js';
import { skipOne, skipping } from '../batalha/pular.js';
import { floorFor, lower } from '../batalha/melhor-andar.js';
import { forgetNotes } from '../batalha/notas.js';
import { FINAL_SEEDS, percentOf, rateTeam, readyTeam, searchTeams } from '../batalha/times.js';
import { roomStats, seenIn, tally } from '../historico/batalhas.js';
import { ensureRoom } from '../inventario/espaco.js';
import { takeOut } from '../inventario/vaga-creche.js';
import { cfg } from '../nucleo/config.js';
import { estado, run } from '../nucleo/estado.js';
import { big, shortExp } from '../nucleo/formato.js';
import { contextOf, gotoRoom, inDaycareNow, player, roomName, speciesName } from '../nucleo/jogo.js';
import { log } from '../nucleo/registro.js';
import { battleCap, quiet } from '../nucleo/tarefas.js';
import { invest, masteryList, missingText, planOf } from './maestria.js';
import { sequence } from './ranking.js';
import { xpOf } from './xp.js';
import { huntRooms, mayHunt } from '../nucleo/proibicoes.js';

// Cada criatura do time ganha a XP cheia da batalha, e quem já está no nível máximo do tier não ganha nada.
// Então rende mais o time que ainda vence levando o máximo de criaturas que precisam de XP.
// Com o plano rodando, as vagas do time vão só para quem vale investir.
// anyone: as outras também, para vaga que sobraria vazia.
export const learnersNow = (anyone = false) => masteryList({ shinies: true }).filter((x) => x.expLeft && !inDaycareNow(x.m.id) && (anyone || !estado.focus || invest(x.m))).sort((a, b) => a.expLeft - b.expLeft);

const FIRST = 10; // quantas disputam as vagas de cada vez, para o time não ficar pulando entre todas

// Quem disputa as vagas do treino, em ordem, e por quê: primeiro quem só espera o nível para evoluir, depois a sequência das melhores.
// only: só estas criaturas.
// anyone: também as em que não vale investir, no fim da fila.
export function groupOrder(only = null, anyone = false) {
  const place = new Map(sequence().filter((x) => x.plan).map((x, i) => [x.plan.m.id, i + 1]));
  return learnersNow(anyone).filter((x) => !only || only.has(x.m.id)).map((x) => {
    const ready = !!x.need && !x.missing;
    const xp = 'falta ' + shortExp(x.expLeft) + ' de XP até o nível ' + x.cap;
    const at = place.get(x.m.id);
    return { x, ready, spare: anyone && !!estado.focus && !invest(x.m), at: at ?? Infinity, why: ready ? 'já tem as cópias do tier ' + (x.tier + 1) + ', ' + xp : (at ? 'nº ' + at + ' da sua sequência, ' : 'fora do ranking, ') + xp };
  }).sort((a, b) => Number(a.spare) - Number(b.spare) || Number(b.ready) - Number(a.ready) || a.at - b.at || a.x.expLeft - b.x.expLeft);
}

// Põe esta criatura numa formação pronta, no lugar de quem fizer menos falta. null = com ela o time não vence o bastante.
export async function seat(room, team, m, mine) {
  if (team.pecas.some((x) => x.m.id === m.id)) return team;
  const level = (x) => globalThis.state.utils.expToCurrentLevel(x.m.exp);
  const twin = team.pecas.findIndex((x) => x.m.gameId === m.gameId); // a mesma espécie não entra duas vezes
  const order = twin >= 0 ? [twin] : team.pecas.map((_, i) => i).sort((a, b) => level(team.pecas[a]) - level(team.pecas[b]));
  for (const i of order) {
    const next = await rateTeam(room.id, team.pecas.map((x, j) => (j === i ? { ...x, m } : x)), mine, FINAL_SEEDS, 0, cfg.masterChance);
    if (percentOf(next) >= cfg.masterChance) return next;
  }
  return null;
}

const keyOf = ({ key, only, room }) => key ?? (only ? 'escolhidas:' + [...only].sort().join('+') + ':' + (room?.id ?? '') : 'grupo');
// Quem ainda disputa vaga. over: as que já chegaram ao nível que você pediu.
const needyOf = (pick) => new Set(learnersNow().map((x) => x.m.id).filter((id) => !pick.over?.has(id)));
const DAY = 86400000;
const boostedNow = () => contextOf('daily')?.boostedMap?.roomId ?? null; // mudou o boosted: refaz a conta com a batalha rodando
const TRY_FIRST = 8; // quantas da fila provar em cada vaga que abriu

// Quem chegou ao máximo dá a vaga para a próxima da fila, no mesmo mapa, casa e item, sem procurar tudo de novo.
// first: estas passam na frente das outras.
export async function fillGaps(room, team, needy, mine, first = null, floor = 0) {
  let best = team;
  for (const [i, { m }] of team.pecas.entries()) {
    if (needy.has(m.id)) continue;
    const others = new Set(best.pecas.filter((_, j) => j !== i).map((x) => x.m.gameId));
    const line = groupOrder(null, true).map((g) => g.x.m).filter((x) => !others.has(x.gameId)).sort((a, b) => (first ? Number(first.has(b.id)) - Number(first.has(a.id)) : 0)).slice(0, TRY_FIRST);
    for (const next of line) {
      const rated = await rateTeam(room.id, best.pecas.map((x, j) => (j === i ? { ...x, m: next } : x)), mine, FINAL_SEEDS, floor, cfg.masterChance);
      if (percentOf(rated) >= cfg.masterChance) { best = rated; break; }
    }
  }
  return best;
}

// O último treino, se o time ainda vence. fresh: a conta ainda vale, então nem precisa refazer.
async function lastGroup(mine, pick) {
  const old = await recall(keyOf(pick), cfg.masterChance, mine);
  if (!old || !(pick.room || mayHunt(old.room.id))) return null;
  const needy = needyOf(pick);
  const team = await fillGaps(old.room, old.team, needy, mine, pick.only);
  const { since = 0, boosted } = old.info;
  if (team !== old.team) remember(keyOf(pick), old.room.id, team, old.sign, old.info);
  const ids = team.criaturas.map((c) => c.id).filter((id) => needy.has(id));
  const wanted = ids.filter((id) => !pick.only || pick.only.has(id)).length;
  if (!wanted) return null;
  const seen = seenIn(old.room.id);
  return { room: old.room, team, ids, count: ids.length, known: true, seen: !!seen?.wins, xp: xpOf(old.room.id), fresh: old.sign === world() && Date.now() - since < DAY && boosted === boostedNow() };
}
async function findGroup(status, mine, before, pick) {
  const best = await pickGroup(status, mine, before, pick);
  if (pick.only) { // as vagas que sobram vão para outras que também ganham XP
    const needy = needyOf(pick);
    best.team = await fillGaps(best.room, best.team, needy, mine, pick.only);
    best.ids = best.team.criaturas.map((c) => c.id).filter((id) => needy.has(id));
  }
  remember(keyOf(pick), best.room.id, best.team, world(), { since: Date.now(), count: best.count, boosted: boostedNow() });
  return { ...best, count: best.ids.length, fresh: true };
}
async function pickGroup(status, mine, before, pick) {
  const order = groupOrder(pick.only).map((g) => g.x);
  if (order.length > FIRST) {
    const best = await searchGroup(order.slice(0, FIRST), status, mine, before, pick.room);
    if (best) return best;
  }
  return searchGroup(order, status, mine, before, pick.room, true);
}
// before: quem já estava treinando. Continua, a não ser que outro time renda bem mais.
async function searchGroup(list, status, mine, before, only, last) {
  if (!list.length) throw new Halt('Nenhuma criatura precisa de XP: todas estão no nível máximo do tier delas.');
  const ids = new Set(list.map((x) => x.m.id));
  const ready = new Set(list.filter((x) => x.need && !x.missing).map((x) => x.m.id));
  const stats = roomStats();
  const rooms = (only ? [only] : huntRooms()).map((room) => {
    const seen = seenIn(room.id, stats);
    const xp = xpOf(room.id);
    return { room, xp, seen: !!seen?.wins, top: xp * Math.min(room.maxTeamSize || 4, list.length) / room.staminaCost };
  }).filter((x) => x.top > 0).sort((a, b) => b.top - a.top).slice(0, 8);
  let best = null;
  for (const [i, x] of inSeries(rooms)) {
    // Nem vencendo sempre com o time todo aprendendo este mapa passaria do melhor: os próximos também não.
    if (best && x.top * 2 <= best.gain) break;
    estado.doing = 'treino em grupo: testando ' + roomName(x.room.id);
    status('Testando ' + roomName(x.room.id) + ' (' + (i + 1) + ' de até ' + rooms.length + ')...' + (best ? ' Melhor até agora: ' + roomName(best.room.id) + ', com ' + best.count + ' aprendendo.' : ''));
    // Parte da formação que já ganha aqui e troca quem não ganha XP. Só procura do zero se sobrar muita vaga sem ninguém aprendendo.
    const base = await readyTeam(x.room.id, mine, { min: cfg.masterChance });
    const filled = base && await fillGaps(x.room, base, ids, mine, ids);
    const learning = filled ? filled.criaturas.filter((c) => ids.has(c.id)).length : 0;
    const enough = learning >= Math.min(list.length, Math.max(1, filled?.criaturas.length - 1));
    const { teams } = enough ? { teams: [filled] } : await searchTeams(x.room.id, 'velocidade', () => {}, mine, { seconds: Math.max(1, Math.round(cfg.teamSeconds / 5)), quick: true, learners: ids, starts: setupsOf('grupo:' + x.room.id).map((s) => s.setup) });
    if (teams[0] && percentOf(teams[0]) >= cfg.masterChance) remember('grupo:' + x.room.id, x.room.id, teams[0], '');
    if (learning && !enough) teams.push(filled);
    for (const team of teams) {
      const count = team.criaturas.filter((c) => ids.has(c.id)).length;
      // Quem já tem todas as cópias vale mais: chegando ao nível máximo, evolui e ainda libera as vagas delas.
      const value = team.criaturas.reduce((sum, c) => sum + (ids.has(c.id) ? (ready.has(c.id) ? 1.5 : 1) * (before.has(c.id) ? 1.3 : 1) : 0), 0);
      const gain = team.vitoria * value * x.xp / x.room.staminaCost; // XP somada, por stamina
      if (count && percentOf(team) >= cfg.masterChance && !(best && best.gain >= gain)) best = { ...x, team, count, gain, ids: team.criaturas.map((c) => c.id).filter((id) => ids.has(id)) };
    }
  }
  if (!best && last) throw new Halt('Nenhum time vence ' + cfg.masterChance + '% ou mais ' + (only ? 'em ' + roomName(only.id) + ' ' : '') + 'levando ' + (list.length > 4 ? 'criaturas que precisam de XP' : list.map((x) => speciesName(x.m)).join(', ')) + '. O mínimo muda em Configurações, Masterizar.');
  return best;
}

// Conta quem entrou e quem saiu do treino, com o motivo.
function tellChanges(before, ids) {
  const why = new Map(groupOrder(null, true).map((g) => [g.x.m.id, g.why]));
  const named = (id) => { const m = player().monsters.find((x) => x.id === id); return m && speciesName(m) + ' nv ' + globalThis.state.utils.expToCurrentLevel(m.exp); };
  for (const id of before) {
    if (ids.includes(id) || planOf(id)?.expLeft === 0) continue; // a que chegou ao máximo já foi contada
    log('Saiu ' + (named(id) ?? 'uma criatura que não está mais no bestiário') + (!named(id) ? '' : inDaycareNow(id) ? ': foi para a creche' : ': outro time rende mais agora') + '.');
  }
  for (const id of ids) if (!before.has(id)) log('Entrou ' + named(id) + (why.has(id) ? ': ' + why.get(id) : '') + '.');
}

const BETTER = 1.15; // trocar de time no meio só vale se render bem mais
// Refaz a conta com a batalha rodando. Só troca se o resultado for outro time.
function refine(spot, mine, before, pick) {
  const later = { next: null, busy: true };
  const same = (t) => t.criaturas.map((c) => c.id).sort().join();
  const doing = estado.doing;
  const worth = (x) => x.team.vitoria * x.ids.length * x.xp / x.room.staminaCost;
  const old = setupsOf(keyOf(pick)).find((x) => x.roomId === spot.room.id);
  if (old) remember(keyOf(pick), spot.room.id, spot.team, world(), { ...old.info, since: Date.now(), boosted: boostedNow() }); // uma conta destas por dia, mesmo que ela não termine
  findGroup(() => { estado.doing = doing + ' (procurando um melhor)'; }, mine, before, pick)
    .then((best) => { estado.doing = doing; if (same(best.team) !== same(spot.team) && worth(best) > worth(spot) * BETTER) later.next = best; else remember(keyOf(pick), spot.room.id, spot.team, world(), { since: Date.now(), count: spot.count, boosted: boostedNow() }); })
    .catch(() => { estado.doing = doing; })
    .finally(() => { later.busy = false; }); // sem outro time bom, segue com este
  return later;
}

// enough: hora de parar sem erro, quando quem chamou tem coisa melhor para fazer.
// pick.only: as criaturas que você escolheu; as outras só completam o time, e o treino acaba quando elas chegam ao máximo.
// pick.room: só neste mapa. pick.key: nome para guardar o time, quando a lista muda conforme elas chegam lá. pick.over: não treinar mais estas.
export async function trainGroup(status, mine, enough = () => false, pick = {}) {
  let later = null; // a conta que roda junto com a batalha
  let again = false; // o mapa rendeu mal: não vale repetir o guardado
  const better = () => { const n = later?.next; if (n) later = null; return n && n.ids.every((id) => planOf(id)?.expLeft && !inDaycareNow(id)) ? n : null; };
  let training = new Set();
  let battles = 0;
  let failed = 0;
  let total = 0;
  let told = ''; // pulando, cada batalha passa pelo começo: conta uma vez só
  const levels = () => new Map(player().monsters.map((m) => [m.id, m.exp]));
  try {
    for (const id of pick.only ?? []) { estado.chosen.add(id); if (planOf(id)?.expLeft) await takeOut(id, mine); }
    while (!enough()) {
      const left = battleCap() - battles;
      if (left <= 0) throw new Halt('Limite de ' + battleCap() + ' batalhas atingido.');
      // Também sobe de tier quem já pode, antes de escolher o time: com o tier novo, volta a ganhar XP.
      await ensureRoom(mine);
      if (pick.only && !groupOrder(pick.only).length) return log('Pronto: as escolhidas chegaram ao nível máximo do tier. Para passar daí, só subindo o tier.', 'good');
      const spot = better() ?? (again ? null : await lastGroup(mine, pick)) ?? await findGroup(status, mine, training, pick);
      again = false;
      tellChanges(training, spot.ids);
      training = new Set(spot.ids);
      const missing = () => spot.ids.filter((id) => planOf(id)?.expLeft > 0).length;
      while (missing() === spot.ids.length && battles < battleCap() && !enough()) {
        if (!skipping()) await ensureStamina(spot.room.staminaCost, mine, true);
        await quiet(mine);
        const gone = spot.team.criaturas.some((c) => !player().monsters.some((m) => m.id === c.id) || inDaycareNow(c.id));
        if (gone) { log('Uma criatura do time saiu do deck. Vou procurar outro time.', 'warn'); break; }
        const at = await floorFor(spot.room, spot.team, mine, { min: cfg.masterChance });
        if (percentOf(at.team) < cfg.copyChance) throw new Halt('Em ' + (100 + 20 * at.goal) + '% de ' + roomName(spot.room.id) + ' o time vence só ' + percentOf(at.team) + '%. Não gastei stamina.');
        const where = roomName(spot.room.id) + (at.floor ? ' em ' + (100 + 20 * at.floor) + '%' : '');
        const names = spot.team.criaturas.filter((c) => spot.ids.includes(c.id)).map((c) => c.nome + ' ' + c.nivel).join(', ');
        if (!skipping() || told !== where + names) log((spot.known ? 'Time guardado, sem recalcular. ' : '') + 'Treino em grupo em ' + where + ' (vence ' + percentOf(at.team) + '%): ' + spot.count + ' ganhando ~' + big(spot.xp) + ' de XP cada: ' + names + '.', 'good');
        told = where + names;
        status('Treinando ' + spot.count + ' em ' + where + '. STOP pausa.');
        estado.doing = 'treino em grupo: ' + where;
        const before = { ...tally };
        const exp = levels();
        // Para quando alguma chega ao nível máximo, para outra entrar no lugar, ou se o mapa novo render bem menos que o previsto.
        const worse = () => { const s = at.floor ? null : seenIn(spot.room.id); return !spot.seen && s?.wins && s.xpWon / s.wins < spot.xp * 0.8; };
        if (!spot.fresh && !later?.busy) { later = refine(spot, mine, training, pick); spot.fresh = true; }
        if (!(await skipOne({ room: spot.room, team: at.team, floor: at.floor }, mine))) {
          if (cfg.skip) await ensureStamina(spot.room.staminaCost, mine, true);
          gotoRoom(spot.room.id, at.floor);
          placeTeam(at.team, 'autoplay', at.floor);
          await readyToFight(spot.room.id, at.team, mine, at.floor);
          await startBattle(() => skipping() || missing() < spot.ids.length || (at.floor < at.goal && reached(spot.room.id) >= at.floor) || worse() || enough() || !!later?.next, battleCap() - battles);
          if (run.phase === 'idle') throw new Halt('O treino não começou.');
          await sessionEnd(spot.room.staminaCost, mine);
        }
        const fought = tally.fights - before.fights || run.runs;
        battles += Math.max(1, fought);
        failed = tally.wins > before.wins || run.runs && tally.fights === before.fights ? 0 : failed + Math.max(1, fought);
        if (failed >= 3) forgetNotes(); // a conta dizia que vencia, e na vida real não: nota guardada não vale mais
        for (const m of player().monsters) if (exp.has(m.id)) total += Math.max(0, m.exp - exp.get(m.id));
        if (at.floor && estado.floorPick === null && failed >= 3) { lower(spot.room.id, at.floor); log('Perdi ' + failed + ' seguidas em ' + where + '. Desço um andar.', 'warn'); failed = 0; }
        if (failed >= 5) throw new Halt('Foram 5 batalhas sem vencer. Parei para não gastar mais stamina.');
        if (worse()) { log(roomName(spot.room.id) + ' rende menos XP do que o previsto. Vou recalcular.', 'warn'); again = true; break; }
        if (later?.next) break;
      }
      for (const id of spot.ids) { const x = planOf(id); if (x && !x.expLeft) log(speciesName(x.m) + ' chegou ao nível ' + x.cap + '. ' + (x.done ? 'MASTERIZADA!' : x.ready ? 'PRONTA para o tier ' + (x.tier + 1) + '.' : 'Agora ' + missingText(x) + '.'), 'good'); }
    }
  } finally {
    estado.chosen.clear();
    if (battles) log('Treino em grupo: ' + battles + ' batalha(s), ' + big(total) + ' de XP somada.', 'good');
  }
}
