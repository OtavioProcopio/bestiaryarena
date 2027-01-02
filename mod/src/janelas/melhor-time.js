// Janela Melhor time.
import { notify } from '../nucleo/avisos.js';
import { Halt } from '../nucleo/erros.js';
import OPTIMIZER_SOURCE from 'otimizador-embutido'; // montado por ferramentas/empacotar.mjs
import { engine } from '../batalha/motor.js';
import { setupTeam, testTeams } from '../batalha/sandbox.js';
import { searchTeams } from '../batalha/times.js';
import { buildDeck } from '../historico/exportar.js';
import { goTab, make, minimize, openPanel, restore, root, small, windows } from './base.js';
import { cfg } from '../nucleo/config.js';
import { STAT_NAMES, TEAM_GOALS } from '../nucleo/constantes.js';
import { estado, run } from '../nucleo/estado.js';
import { readState, roomNow, sessionActive } from '../nucleo/jogo.js';
import { log } from '../nucleo/registro.js';
import { runTask } from '../nucleo/tarefas.js';
import { learnerWorth } from '../treino/escolhido.js';

export let worker = null;
export let suggested = null; // últimas sugestões do mapa calculado sozinho, com casas

let enough = false; // pediu para parar: vale o melhor achado até ali
let answered = ''; // mapa e objetivo do resultado que está na janela
const working = (on) => windows.team?.classList.toggle('busy', on);
const unlock = () => root.querySelectorAll('.calc').forEach((b) => { b.disabled = estado.busy || (b.classList.contains('try') && !suggested); });

export function stopOptimizer() {
  worker?.terminate();
  worker = null;
  working(false);
  unlock();
}

const describe = (c) => c.nome + ' nv ' + c.nivel + ' (' + c.genes + '%)' +
  (c.item ? ' + ' + c.item.nome + ' T' + c.item.tier + ' ' + STAT_NAMES[c.item.atributo] : '');

function showTeams(list, r) {
  list.append(make('div', 'head', r.nome + (r.soPrimeiroAndar ? ' (só o 1º andar)' : '')));
  if (r.motivo) return list.append(make('div', 'off', 'Sem cálculo: ' + r.motivo));
  r.times.forEach((team, i) => {
    const wins = Math.round(team.vitoria * 100);
    list.append(make('div', wins === 100 ? 'on' : 'off',
      (r.times.length > 1 ? (i + 1) + 'º: ' : '') + 'vence em ' + wins + '% das simulações, rank ' + team.rank + ' de ' + r.maxRank + (team.ticks ? ', ' + team.ticks + ' ticks' : '') + (team.ganham === undefined ? '' : ', ' + team.ganham + ' ganham XP')));
    team.criaturas.forEach((c, j) => list.append(make('div', 'unit', (j + 1) + '. ' + describe(c) + (team.casas ? ', casa ' + team.casas[j] : ''))));
    if (team.presas) list.append(make('div', 'off', 'Corredor: ' + team.presas + ' criatura(s) não alcançam o inimigo. O cálculo está otimista.'));
    // Só o cálculo do mapa aberto tem as casas certas para pôr o time no lugar.
    if (team.casas && suggested?.teams === r.times) {
      const acts = make('div', 'pickteam');
      acts.append(make('button', 'btn', 'Usar este time', () => { if (useTeam(team, 'manual') && small()) minimize('team', false); }), make('button', 'btn', 'Lutar com este', () => { if (useTeam(team, 'autoplay')) { Object.assign(cfg, { huntRoom: '', huntTeam: 'mapa' }); goTab('cacar'); } }));
      list.append(acts);
    }
    list.append(make('div', 'test'));
  });
  if (r.ignorados) list.append(make('div', 'off', 'Confiança baixa: inimigos com habilidade ou item fora do cálculo.'));
  if (r.times.length > 1 && r.foraDoCalculo.length) list.append(make('div', 'off', 'Suas criaturas fora do cálculo: ' + r.foraDoCalculo.join(', ') + '.'));
}

function calculate(mapName, goal, list, status) {
  if (goal === 'xp') { log('A estimativa não conta XP. Uso o time que vence mais rápido.', 'warn'); goal = 'velocidade'; }
  const deck = buildDeck();
  if (!deck) return log('Não consegui ler suas criaturas e equipamentos.', 'bad');
  suggested = null;
  stopOptimizer();
  answered = '';
  working(true);
  list.replaceChildren();
  status.textContent = 'Calculando...';
  root.querySelectorAll('.calc').forEach((b) => { b.disabled = true; });
  const fail = (why) => { stopOptimizer(); status.textContent = 'Não consegui calcular.'; log('Melhor time: ' + why, 'bad'); notify('mudou'); };
  try {
    const url = URL.createObjectURL(new Blob([OPTIMIZER_SOURCE], { type: 'text/javascript' }));
    worker = new Worker(url);
    URL.revokeObjectURL(url);
  } catch (error) { return fail('o navegador bloqueou o cálculo.'); }
  worker.onerror = () => fail('erro inesperado no cálculo.');
  let won = 0;
  let total = 0;
  worker.onmessage = ({ data }) => {
    if (data.erro) return fail(data.erro);
    if (data.fim) {
      stopOptimizer();
      status.textContent = mapName ? 'Pronto. Ordem: da frente para trás.' : 'Pronto: vitória em todas as simulações em ' + won + ' de ' + total + ' mapas calculados.';
      for (const notice of data.avisos) log('Deck: ' + notice, 'warn');
      return notify('mudou');
    }
    if (data.times) { total++; if (data.times[0].vitoria === 1) won++; }
    if (mapName && data.times?.every((t) => t.casas)) suggested = { map: mapName, teams: data.times };
    if (mapName || data.times) showTeams(list, data);
    status.textContent = 'Calculando... ' + data.feito + ' de ' + data.total;
  };
  worker.postMessage({ deck, mapa: mapName, criterio: goal });
  notify('mudou');
}

// Mapa atual: usa o motor do jogo. Se ele não existir nesta versão do jogo, cai na estimativa antiga.
export async function searchCurrent(goal, list, status) {
  const s = readState();
  const room = roomNow();
  if (!s?.map || !room) { log('Escolha um mapa no jogo antes.', 'warn'); return false; }
  if (estado.busy) { log('Aguarde: ' + (estado.doing || 'outra tarefa') + ' em andamento. STOP cancela.', 'warn'); return false; }
  try { engine(); } catch (error) {
    log('Motor de batalha do jogo indisponível. Usando a estimativa.', 'warn');
    calculate(s.map, goal, list, status);
    return false;
  }
  const asked = s.map + '|' + goal;
  const again = answered === asked; // o resultado já está na tela: apertar outra vez é pedir outra procura
  stopOptimizer();
  suggested = null;
  answered = '';
  enough = false;
  working(true);
  list.replaceChildren();
  status.textContent = 'Procurando o melhor time em ' + s.map + '...';
  root.querySelectorAll('.calc').forEach((b) => { b.disabled = true; });
  let shown = -1;
  const ok = await runTask('Melhor time', async (mine) => {
    const learners = goal === 'xp' ? learnerWorth() : null;
    if (learners && !learners.size) throw new Halt('Nenhuma criatura precisa de XP: todas estão no nível máximo do tier delas.');
    const r = await searchTeams(room.id, goal, (percent) => {
      if (percent === shown) return;
      shown = percent;
      status.textContent = 'Procurando o melhor time em ' + s.map + '... ' + percent + '%';
    }, mine, { learners, quick: 'calma', again, enough: () => enough });
    if (learners) for (const t of r.teams) t.ganham = t.criaturas.filter((c) => learners.has(c.id)).length;
    suggested = { map: s.map, teams: r.teams };
    showTeams(list, { nome: s.map, maxRank: r.maxRank, times: r.teams, foraDoCalculo: [], soPrimeiroAndar: room.type === 'multi' });
    answered = asked;
    status.textContent = r.fights ? 'Pronto: ' + r.fights + ' batalhas no motor do jogo.' : 'Já estava calculado. Mapa atual outra vez procura mais.';
    log('Melhor time, ' + s.map + ': vence ' + Math.round(r.teams[0].vitoria * 100) + '%.', r.teams[0].vitoria > 0 ? 'good' : 'warn');
  });
  if (!ok) status.textContent = 'Cálculo interrompido.';
  working(false);
  unlock();
  return ok;
}

// Põe o time no mapa, como o botão Autoconfigurar do jogo. Não começa a batalha.
export function useTeam(team, mode) {
  const s = readState();
  if (!s || s.fighting || sessionActive(s) || run.phase !== 'idle' || estado.testing) { log('Termine a batalha atual antes.', 'warn'); return false; }
  if (s.map !== suggested?.map) { log('Volte para o mapa do cálculo antes de usar o time.', 'warn'); return false; }
  try {
    if (s.mode !== mode) globalThis.state.board.send({ type: 'setPlayMode', mode });
    setupTeam(team);
  } catch (error) { log('Usar o time: ' + (error instanceof Halt ? error.message : 'erro inesperado.'), 'bad'); return false; }
  log('Time colocado no mapa: ' + team.criaturas.map((c) => c.nome).join(', ') + '.', 'good');
  return true;
}

async function trySandbox(list, status) {
  if (!suggested) return log('Calcule o mapa atual antes de testar.', 'warn');
  const { map, teams } = suggested;
  const lines = list.querySelectorAll('.test');
  lines.forEach((l) => { l.textContent = ''; });
  const buttons = root.querySelectorAll('.calc');
  buttons.forEach((b) => { b.disabled = true; });
  status.textContent = 'Testando no sandbox. Não gasta stamina. STOP interrompe.';
  const report = (i, text, all) => { lines[i].textContent = 'Sandbox: ' + text; lines[i].className = 'test ' + (all ? 'on' : 'off'); };
  const ok = await runTask('Teste no sandbox', (mine) => testTeams(map, teams, report, mine));
  unlock();
  status.textContent = ok ? 'Teste terminado. Seu mapa voltou como estava.' : 'Teste interrompido. Veja o log.';
}

let onHalt = null;
export function openTeams(initialGoal) {
  if (restore('team')) return;
  if (estado.testing) return log('Aguarde o fim do teste no sandbox.', 'warn');
  suggested = null;
  answered = '';
  openPanel('team', 'Melhor time', (body) => {
    const row = make('label', 'row', 'Objetivo');
    const goal = make('select');
    for (const [value, label] of TEAM_GOALS) { const o = make('option', '', label); o.value = value; goal.append(o); }
    row.append(goal);
    if (typeof initialGoal === 'string') goal.value = initialGoal;
    const status = make('p', '', 'Com todas as suas criaturas e itens.');
    const list = make('div', 'list teams');
    const end = make('div', 'end');
    const tryIt = make('button', 'btn calc try', 'Testar no sandbox', () => trySandbox(list, status));
    tryIt.disabled = true;
    const halt = () => { enough = true; if (worker) { stopOptimizer(); status.textContent = 'Cálculo parado.'; } };
    onHalt = halt;
    end.append(
      make('button', 'btn stop halt', 'Parar e ver o melhor até aqui', halt),
      tryIt,
      make('button', 'btn calc', 'Todos os mapas', () => calculate(null, goal.value, list, status)),
      make('button', 'btn go calc', 'Mapa atual', () => searchCurrent(goal.value, list, status))
    );
    body.append(row, status, list, make('p', 'off', 'Todos os mapas é só uma estimativa.'), end);
  }, () => onHalt?.(), { calc: true });
}
