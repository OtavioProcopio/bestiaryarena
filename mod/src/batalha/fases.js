// Zerar fases.
import { Halt } from '../nucleo/erros.js';
import { ahead, joined } from './adiantar.js';
import { startBattle } from './autoplay.js';
import { ensureStamina, placeTeam, readyToFight } from './preparo.js';
import { TEST_TIMEOUT_MS } from './sandbox.js';
import { skipOne } from './pular.js';
import { percentOf, readyTeam, searchTeams, settled } from './times.js';
import { cfg } from '../nucleo/config.js';
import { estado, run } from '../nucleo/estado.js';
import { gotoRoom, player, roomName } from '../nucleo/jogo.js';
import { log } from '../nucleo/registro.js';
import { checkEpoch, sleep, waitFor } from '../nucleo/tarefas.js';
import { huntRooms } from '../nucleo/proibicoes.js';

export const tooHard = new Set(); // fases sem time bom o bastante nesta sessão: ficam para o fim da fila
// Diz se a conta cresceu desde a última vez: cada nível vale 1 e cada tier 100. Aí vale tentar de novo o que não dava.
export function growthWatch() {
  let then = null;
  return () => {
    const now = player().monsters.reduce((sum, m) => sum + (m.tier ?? 0) * 100 + globalThis.state.utils.expToCurrentLevel(m.exp || 0), 0);
    if (then !== null && now <= then + 50 && now >= then - 50) return false;
    const grew = then !== null && now > then;
    then = now;
    return grew;
  };
}
export const pendingRooms = () => huntRooms().filter((room) => !player().rooms?.[room.id]).sort((a, b) => Number(tooHard.has(a.id)) - Number(tooHard.has(b.id)));

// Uma batalha de verdade no modo manual. Devolve true se venceu.
async function fightOnce(room, team, mine) {
  if (await skipOne({ room, team }, mine)) return run.last === 'victory';
  await ensureStamina(room.staminaCost, mine);
  gotoRoom(room.id);
  placeTeam(team, 'manual');
  await readyToFight(room.id, team, mine);
  await startBattle();
  if (run.phase !== 'watching') throw new Halt('A batalha não começou.');
  await waitFor(() => run.phase === 'idle', TEST_TIMEOUT_MS, mine);
  if (!['victory', 'defeat'].includes(run.last)) throw new Halt('Não consegui ler o resultado da batalha.');
  await sleep(1500); // o jogo guarda o resultado e abre a tela de recompensas
  globalThis.state.board.send({ type: 'closeRewards' });
  return run.last === 'victory';
}

const teamFor = async (room, mine, say = () => {}) => await readyTeam(room.id, mine, { min: cfg.clearChance }) ?? (settled(room.id) ? await readyTeam(room.id, mine) : null)
  ?? (await searchTeams(room.id, 'seguranca', say, mine, { quick: true })).teams[0];
// enough: quem chamou diz a hora de parar; sem ele, vale o limite das configurações.
export async function clearRooms(mine, enough = null) {
  const stuck = new Map(); // fases em que nenhum time serve por enquanto
  let battles = 0;
  let cleared = 0;
  const limit = enough ? Infinity : cfg.clearBattles;
  try {
    for (;;) {
      checkEpoch(mine);
      if (enough?.()) return;
      const room = pendingRooms().find((x) => !stuck.has(x.id));
      if (!room) return;
      if (battles >= limit) throw new Halt('Limite de ' + cfg.clearBattles + ' batalhas atingido.');
      gotoRoom(room.id);
      log('Fase ' + roomName(room.id) + ': conferindo o time...', '', true);
      await joined('fase:' + room.id);
      const team = await teamFor(room, mine, (percent) => { estado.doing = 'fase ' + roomName(room.id) + ': time ' + percent + '%'; });
      if (percentOf(team) < cfg.clearChance) {
        stuck.set(room.id, percentOf(team));
        tooHard.add(room.id);
        log(roomName(room.id) + ': o melhor time vence só ' + percentOf(team) + '%. Pulei, sem gastar stamina. Procuro de novo quando a sua conta estiver mais forte.', 'warn');
        continue;
      }
      // Enquanto esta roda, já procura o time da próxima fase.
      const next = pendingRooms().find((x) => x.id !== room.id && !stuck.has(x.id));
      if (next) ahead('fase:' + next.id, () => teamFor(next, mine), mine);
      let won = false;
      for (let n = 1; n <= cfg.clearTries && !won && !enough?.(); n++) {
        if (battles >= limit) throw new Halt('Limite de ' + cfg.clearBattles + ' batalhas atingido.');
        log(roomName(room.id) + ', tentativa ' + n + ' (' + percentOf(team) + '%): ' + team.criaturas.map((c) => c.nome).join(', ') + '.');
        battles++;
        estado.doing = 'fase ' + roomName(room.id) + ': lutando';
        won = await fightOnce(room, team, mine);
      }
      if (!won && enough?.()) return;
      if (won && !(await waitFor(() => player().rooms?.[room.id], 10000, mine))) throw new Halt('Venci, mas o jogo não registrou a fase. Recarregue a página.');
      if (won) { cleared++; tooHard.delete(room.id); log('FASE ZERADA: ' + roomName(room.id) + '!', 'good'); } else stuck.set(room.id, percentOf(team));
    }
  } finally {
    log('Zerar fases: ' + cleared + ' zerada(s) em ' + battles + ' batalha(s).' +
      (stuck.size ? ' Travou em: ' + [...stuck].map(([id, n]) => roomName(id) + ' (' + n + '%)').join(', ') + '.' : ''), cleared ? 'good' : 'warn');
  }
}
