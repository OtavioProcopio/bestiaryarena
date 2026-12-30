// Luta em um mapa, com o melhor time, até um objetivo ser cumprido.
import { Halt } from '../nucleo/erros.js';
import { startBattle } from './autoplay.js';
import { ensureStamina, placeTeam, readyToFight, sessionEnd } from './preparo.js';
import { percentOf, searchTeams } from './times.js';
import { ensureRoom } from '../inventario/espaco.js';
import { tally } from '../historico/batalhas.js';
import { cfg } from '../nucleo/config.js';
import { estado, run } from '../nucleo/estado.js';
import { gotoRoom, roomName } from '../nucleo/jogo.js';

export async function fightUntil({ room, done, what, status, mine }) {
  await ensureRoom(mine);
  status('Procurando um time para ' + roomName(room.id) + '...');
  const { teams: [team] } = await searchTeams(room.id, 'velocidade', () => {}, mine, { quick: true });
  if (!team || percentOf(team) < cfg.copyChance) throw new Halt('O melhor time vence só ' + (team ? percentOf(team) : 0) + '% em ' + roomName(room.id) + '. Não vou gastar stamina.');
  let battles = 0;
  let failed = 0;
  while (!done()) {
    if (battles >= cfg.masterBattles) throw new Halt('Limite de ' + cfg.masterBattles + ' batalhas atingido (' + what + ').');
    await ensureStamina(room.staminaCost, mine, true);
    gotoRoom(room.id);
    placeTeam(team, 'autoplay');
    status('Lutando em ' + roomName(room.id) + ' (' + what + '). STOP pausa.');
    estado.doing = what + ' em ' + roomName(room.id);
    await readyToFight(room.id, team, mine);
    const before = { ...tally };
    await startBattle(done, cfg.masterBattles - battles);
    if (run.phase === 'idle') throw new Halt('A batalha não começou.');
    await sessionEnd(room.staminaCost, mine);
    const fought = tally.fights - before.fights || run.runs;
    battles += Math.max(1, fought);
    failed = tally.wins > before.wins || run.runs && tally.fights === before.fights ? 0 : failed + Math.max(1, fought);
    if (failed >= 5) throw new Halt('Foram 5 batalhas sem vencer. Parei para não gastar mais stamina.');
  }
  return battles;
}
