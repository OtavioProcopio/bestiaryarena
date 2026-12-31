// Teste dos times no sandbox do jogo.
import { Halt } from '../nucleo/erros.js';
import { engineAgrees } from './times.js';
import { notify } from '../nucleo/avisos.js';
import { estado, run, testResults } from '../nucleo/estado.js';
import { contextOf, hasFlag, humanCheckVisible, readState, roomNow, sessionActive, updateBoard } from '../nucleo/jogo.js';
import { log } from '../nucleo/registro.js';
import { checkEpoch, sleep } from '../nucleo/tarefas.js';

const TEST_RUNS = 3; // batalhas por time
export const TEST_TIMEOUT_MS = 300000;

// Lança se algo mudou desde o começo do teste: nunca segue fora do sandbox nem em outro mapa.
function checkSandbox(roomId, mine) {
  checkEpoch(mine);
  if (humanCheckVisible()) throw new Halt('Verificação humana na tela. Resolva você mesmo.');
  if (contextOf('board')?.mode !== 'sandbox' || roomNow()?.id !== roomId) throw new Halt('O mapa ou o modo de jogo mudou. Parei o teste.');
}

export function setupTeam(team, floor = 0) {
  updateBoard((prev) => ({ ...prev, floor }));
  // Mesmo comando que o jogo usa para montar um time salvo. Não fala com o servidor.
  globalThis.state.board.send({
    type: 'autoSetupBoard',
    setup: team.criaturas.map((c, i) => ({ monsterId: c.id, equipId: c.item?.id ?? null, tileIndex: team.casas[i] }))
  });
  const placed = (contextOf('board')?.boardConfig || []).filter((b) => b.type === 'player');
  const ok = placed.length === team.criaturas.length &&
    team.criaturas.every((c, i) => placed.some((b) => String(b.databaseId) === String(c.id) && b.tileIndex === team.casas[i]));
  if (!ok) throw new Halt('O jogo não aceitou o time nas casas sugeridas.');
}

async function sandboxBattle(roomId, mine) {
  const seed = Math.floor(Math.random() * 2147483647);
  checkSandbox(roomId, mine);
  // Não clica em Start: a troca é feita de uma vez e só vale se o modo for sandbox, então não há como gastar stamina.
  updateBoard((prev) => (prev.mode === 'sandbox' ? { ...prev, customSandboxSeed: seed, gameStarted: true } : prev));
  const deadline = Date.now() + TEST_TIMEOUT_MS;
  let fresh = false; // ignora o resultado que sobrou da batalha anterior
  try {
    while (Date.now() < deadline) {
      await sleep(100);
      checkSandbox(roomId, mine);
      const t = contextOf('gameTimer');
      if (t?.state === 'initial') fresh = true;
      else if (fresh && t) return { seed, vitoria: t.state === 'victory', ticks: t.currentTick ?? null, nota: t.readableGrade ?? null, rank: t.rankPoints ?? null };
      if (contextOf('board')?.gameStarted !== true) throw new Halt('A batalha foi interrompida no jogo. Parei o teste.');
    }
    throw new Halt('A batalha não terminou a tempo.');
  } finally {
    updateBoard((prev) => (prev.mode === 'sandbox' ? { ...prev, gameStarted: false } : prev));
  }
}

// teams: times calculados para o mapa atual. report(i, texto, venceuTodas) atualiza a janela.
export async function testTeams(mapName, teams, report, mine) {
  const s = readState();
  const room = roomNow();
  if (humanCheckVisible()) throw new Halt('Há uma verificação humana na tela. Resolva você mesmo.');
  if (!s || !room) throw new Halt('Estado do jogo indisponível.');
  if (!hasFlag('sandbox')) throw new Halt('Sua conta ainda não tem o sandbox do jogo.');
  if (s.map !== mapName) throw new Halt('Volte para o mapa ' + mapName + ' ou calcule de novo.');
  if (s.fighting || sessionActive(s) || run.phase !== 'idle') throw new Halt('Termine a batalha atual antes.');
  const { mode, floor, boardConfig, customSandboxSeed } = contextOf('board');
  estado.testing = true;
  notify('mudou');
  try {
    if (mode !== 'sandbox') globalThis.state.board.send({ type: 'setPlayMode', mode: 'sandbox' });
    for (const [i, team] of teams.entries()) {
      const results = [];
      for (let n = 1; n <= TEST_RUNS; n++) {
        report(i, 'batalha ' + n + ' de ' + TEST_RUNS + '...');
        checkSandbox(room.id, mine);
        setupTeam(team);
        await sleep(300); // deixa a tela do jogo acompanhar
        const result = await sandboxBattle(room.id, mine);
        results.push(result);
        const bate = engineAgrees(room.id, team, result);
        if (bate === false) log('O motor deu um resultado diferente do jogo nesta batalha.', 'warn');
        testResults.push({ mapa: mapName, time: team.criaturas, casas: team.casas, ...result, bate });
      }
      const won = results.filter((x) => x.vitoria);
      const ticks = won.map((x) => x.ticks).filter(Number.isFinite);
      const ranks = won.map((x) => x.rank).filter(Number.isFinite);
      const text = 'venceu ' + won.length + ' de ' + TEST_RUNS +
        (ranks.length ? ', rank ' + Math.min(...ranks) + (Math.max(...ranks) > Math.min(...ranks) ? ' a ' + Math.max(...ranks) : '') : '') +
        (ticks.length ? ', ' + Math.round(ticks.reduce((a, b) => a + b, 0) / ticks.length) + ' ticks em média' : '');
      report(i, text, won.length === TEST_RUNS);
      log('Sandbox, ' + mapName + ', ' + (i + 1) + 'º time: ' + text + '.', won.length ? 'good' : 'warn');
    }
  } finally {
    estado.testing = false;
    // Devolve o mapa como estava, a menos que você já tenha mudado de mapa ou de modo.
    if (roomNow()?.id === room.id && contextOf('board').mode === 'sandbox') {
      updateBoard((prev) => ({ ...prev, gameStarted: false, mode, floor, boardConfig, customSandboxSeed }));
    }
  }
}
