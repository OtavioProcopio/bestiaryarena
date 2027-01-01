// Luta em um mapa, com o melhor time, até um objetivo ser cumprido.
import { Halt } from '../nucleo/erros.js';
import { foughtSince, startBattle } from './autoplay.js';
import { ensureStamina, placeTeam, readyToFight, sessionEnd } from './preparo.js';
import { reached } from './andares.js';
import { skipOne, skipping } from './pular.js';
import { floorFor, lower } from './melhor-andar.js';
import { forgetNotes } from './notas.js';
import { percentOf, readyTeam, searchTeams, settled } from './times.js';
import { ensureRoom } from '../inventario/espaco.js';
import { tally } from '../historico/batalhas.js';
import { cfg } from '../nucleo/config.js';
import { estado, run } from '../nucleo/estado.js';
import { gotoRoom, inDaycareNow, player, roomName } from '../nucleo/jogo.js';
import { log } from '../nucleo/registro.js';
import { battleCap, quiet } from '../nucleo/tarefas.js';

const TRIES = 6;
// Formação que já ganha entra direto. Só procura quando não há nenhuma.
async function knownTeam(roomId, mine) {
  const saved = await readyTeam(roomId, mine, { min: cfg.copyChance }) ?? (settled(roomId) ? await readyTeam(roomId, mine) : null);
  if (saved) return saved;
  return (await searchTeams(roomId, 'velocidade', () => {}, mine, { quick: true })).teams[0];
}
// Testa os mapas do melhor para o pior e luta no primeiro em que um time vence. max: para sem erro ao chegar neste número.
// picker: { next(room), stale(room) } escolhe um time especial (treino/da-sala.js); sem ele, ou se ele não achar, vai o mais forte.
export async function farmBest({ spots, done, what, status, mine, max, picker = null }) {
  await ensureRoom(mine);
  let closest = null;
  for (const { room } of spots.slice(0, TRIES)) {
    status('Procurando um time para ' + roomName(room.id) + '...');
    estado.doing = what + ': testando ' + roomName(room.id);
    const team = await picker?.next(room) ?? await knownTeam(room.id, mine);
    const chance = team ? percentOf(team) : 0;
    if (chance >= cfg.copyChance) { log(what[0].toUpperCase() + what.slice(1) + ' em ' + roomName(room.id) + ' (vence ' + chance + '%' + (team.from ? ', formação ' + team.from : '') + '): ' + team.criaturas.map((c) => c.nome).join(', ') + '.', 'good'); return fightUntil({ room, team, done, what, status, mine, max, picker }); }
    if (!closest || chance > closest.chance) closest = { chance, name: roomName(room.id) };
  }
  throw new Halt(closest ? 'O melhor time vence só ' + closest.chance + '% em ' + closest.name + ' e o mínimo é ' + cfg.copyChance + '%. Não vou gastar stamina.' : 'Nenhum mapa aberto dá isto hoje.');
}

export async function fightUntil({ room, team, done, what, status, mine, max = Infinity, min = cfg.copyChance, floor = null, picker = null, losses = 5, kind = 'xp', swap = !picker }) {
  // floor null = o andar que mais rende, ou o que você escolheu. Quem diz o andar (selada, subir) fica nele.
  const auto = floor === null;
  let at = { floor: floor ?? 0, goal: floor ?? 0 };
  let base = team;
  if (!team) {
    await ensureRoom(mine);
    status('Procurando um time para ' + roomName(room.id) + '...');
    base = team = await knownTeam(room.id, mine);
  }
  if (!team || percentOf(team) < min) throw new Halt('O melhor time vence só ' + (team ? percentOf(team) : 0) + '% em ' + roomName(room.id) + '. Não vou gastar stamina.');
  let battles = 0;
  let failed = 0;
  while (!done()) {
    if (battles >= max) return battles;
    // Alguém do time subiu de tier, chegou ao máximo ou saiu do bestiário: refaz o time no mesmo mapa.
    const gone = () => team.criaturas.some((c) => !player().monsters.some((m) => m.id === c.id) || inDaycareNow(c.id));
    if (picker?.stale(room) || gone()) {
      status('Refazendo o time para ' + roomName(room.id) + '...');
      const next = floor || team.fixed ? null : await picker?.next(room) ?? await knownTeam(room.id, mine);
      if (!next || percentOf(next) < min) throw new Halt('O time mudou e o melhor de agora não vence o bastante em ' + roomName(room.id) + '. Não vou gastar stamina.');
      base = team = next;
      log('Time novo em ' + roomName(room.id) + ' (vence ' + percentOf(team) + '%): ' + team.criaturas.map((c) => c.nome).join(', ') + '.', 'good');
    }
    if (battles >= battleCap()) throw new Halt('Limite de ' + battleCap() + ' batalhas atingido (' + what + ').');
    if (auto) {
      at = await floorFor(room, base, mine, { min: estado.floorPick === null ? Math.max(min, picker ? cfg.masterChance : min) : min, swap: swap && !base.fixed, kind });
      team = { ...at.team, fixed: base.fixed };
      if (percentOf(team) < min) throw new Halt('Em ' + (100 + 20 * at.goal) + '% de ' + roomName(room.id) + ' este time vence só ' + percentOf(team) + '%, e o mínimo é ' + min + '%. Não gastei stamina.');
    }
    const name = roomName(room.id) + (at.floor ? ' em ' + (100 + 20 * at.floor) + '%' : '');
    if (!skipping()) await ensureStamina(room.staminaCost, mine, true);
    await quiet(mine);
    if (gone()) continue; // abrir vaga ou evoluir pode ter consumido alguém
    status('Lutando em ' + name + ' (' + what + '). STOP pausa.');
    estado.doing = what + ': ' + name;
    const before = { ...tally };
    if (!(await skipOne({ room, team, floor: at.floor }, mine))) {
      if (cfg.skip) await ensureStamina(room.staminaCost, mine, true); // acabou o que dava para pular: daqui em diante espera a stamina voltar
      gotoRoom(room.id, at.floor);
      placeTeam(team, 'autoplay', at.floor);
      await readyToFight(room.id, team, mine, at.floor);
      await startBattle(() => done() || skipping() || !!picker?.stale(room) || (at.floor < at.goal && reached(room.id) >= at.floor), Math.min(max, battleCap()) - battles);
      if (run.phase === 'idle') throw new Halt('A batalha não começou.');
      await sessionEnd(room.staminaCost, mine);
    }
    const fought = foughtSince(before);
    battles += Math.max(1, fought);
    failed = tally.wins > before.wins || run.runs && tally.fights === before.fights ? 0 : failed + Math.max(1, fought);
    if (failed >= 3) forgetNotes(); // a conta dizia que vencia, e na vida real não: nota guardada não vale mais
    // Num andar alto escolhido pelo bot, perder várias seguidas é sinal de descer, não de parar.
    if (auto && at.floor && estado.floorPick === null && failed >= 3) { lower(room.id, at.floor); log('Perdi ' + failed + ' seguidas em ' + name + '. Desço um andar.', 'warn'); failed = 0; }
    if (failed >= losses) throw new Halt('Foram ' + failed + ' batalhas sem vencer. Parei para não gastar mais stamina.');
  }
  return battles;
}
