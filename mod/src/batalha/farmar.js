// Luta em um mapa, com o melhor time, até um objetivo ser cumprido.
import { Halt } from '../nucleo/erros.js';
import { startBattle } from './autoplay.js';
import { ensureStamina, placeTeam, readyToFight, sessionEnd } from './preparo.js';
import { percentOf, readyTeam, searchTeams, settled } from './times.js';
import { ensureRoom } from '../inventario/espaco.js';
import { tally } from '../historico/batalhas.js';
import { cfg } from '../nucleo/config.js';
import { estado, run } from '../nucleo/estado.js';
import { gotoRoom, inDaycareNow, player, roomName } from '../nucleo/jogo.js';
import { log } from '../nucleo/registro.js';
import { battleCap } from '../nucleo/tarefas.js';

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

export async function fightUntil({ room, team, done, what, status, mine, max = Infinity, min = cfg.copyChance, floor = 0, picker = null, losses = 5 }) {
  if (!team) {
    await ensureRoom(mine);
    status('Procurando um time para ' + roomName(room.id) + '...');
    team = await knownTeam(room.id, mine);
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
      const next = floor ? null : await picker?.next(room) ?? await knownTeam(room.id, mine);
      if (!next || percentOf(next) < min) throw new Halt('O time mudou e o melhor de agora não vence o bastante em ' + roomName(room.id) + '. Não vou gastar stamina.');
      team = next;
      log('Time novo em ' + roomName(room.id) + ' (vence ' + percentOf(team) + '%): ' + team.criaturas.map((c) => c.nome).join(', ') + '.', 'good');
    }
    if (battles >= battleCap()) throw new Halt('Limite de ' + battleCap() + ' batalhas atingido (' + what + ').');
    await ensureStamina(room.staminaCost, mine, true);
    gotoRoom(room.id, floor);
    placeTeam(team, 'autoplay', floor);
    status('Lutando em ' + roomName(room.id) + ' (' + what + '). STOP pausa.');
    estado.doing = what + ' em ' + roomName(room.id);
    await readyToFight(room.id, team, mine, floor);
    const before = { ...tally };
    await startBattle(() => done() || !!picker?.stale(room), Math.min(max, battleCap()) - battles);
    if (run.phase === 'idle') throw new Halt('A batalha não começou.');
    await sessionEnd(room.staminaCost, mine);
    const fought = tally.fights - before.fights || run.runs;
    battles += Math.max(1, fought);
    failed = tally.wins > before.wins || run.runs && tally.fights === before.fights ? 0 : failed + Math.max(1, fought);
    if (failed >= losses) throw new Halt('Foram ' + failed + ' batalhas sem vencer. Parei para não gastar mais stamina.');
  }
  return battles;
}
