// Atalhos do mapa boosted.
import { startBattle } from '../batalha/autoplay.js';
import { openTeams, searchCurrent, suggested, useTeam } from './melhor-time.js';
import { estado, run } from '../nucleo/estado.js';
import { contextOf, readState, roomNow, sessionActive } from '../nucleo/jogo.js';
import { log } from '../nucleo/registro.js';
import { sleep } from '../nucleo/tarefas.js';

export function goToBoosted() {
  const roomId = contextOf('daily')?.boostedMap?.roomId;
  const s = readState();
  if (!roomId || !s) return log('Mapa boosted não encontrado.', 'bad');
  if (s.fighting || sessionActive(s) || run.phase !== 'idle' || estado.testing) return log('Termine a batalha atual antes de trocar de mapa.', 'warn');
  if (roomNow()?.id !== roomId) globalThis.state.board.send({ type: 'selectRoomById', roomId }); // reabrir o mesmo mapa tiraria seu time
  log('Mapa boosted: ' + (globalThis.state.utils?.ROOM_NAME?.[roomId] ?? roomId) + '.', 'good');
  return true;
}

export async function farmBoosted() {
  const s = readState();
  if (estado.busy || run.phase !== 'idle' || !s || s.fighting || sessionActive(s)) return log('Termine o que está em andamento antes.', 'warn');
  if (!goToBoosted()) return;
  const mine = estado.epoch;
  const ui = openTeams('velocidade');
  if (!(await searchCurrent('velocidade', ui.list, ui.status)) || mine !== estado.epoch) return;
  const team = suggested.teams[0];
  if (team.vitoria < 0.9) return log('Nenhum time vence o boosted com segurança (melhor: ' + Math.round(team.vitoria * 100) + '%). Não vou gastar stamina.', 'warn');
  if (!useTeam(team, 'autoplay')) return;
  await sleep(800); // deixa a tela do jogo acompanhar
  if (mine === estado.epoch) startBattle();
}
