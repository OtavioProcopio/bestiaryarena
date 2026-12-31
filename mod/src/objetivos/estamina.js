// Farmar poções de stamina. Todo mapa devolve poção na proporção da stamina gasta, então não há "melhor mapa":
// o que rende a mais são as recompensas (task de caça, nível, concha). A espera entre uma task e outra vira treino.
import { farmBest } from '../batalha/farmar.js';
import { data, tally } from '../historico/batalhas.js';
import { cfg } from '../nucleo/config.js';
import { POTION_NAMES, POTION_POINTS } from '../nucleo/constantes.js';
import { Halt } from '../nucleo/erros.js';
import { roomName } from '../nucleo/jogo.js';
import { log } from '../nucleo/registro.js';
import { checkEpoch, sleep } from '../nucleo/tarefas.js';
import { huntAndClimb } from './task.js';
import { SUPREME_RANK, huntSpot, taskState } from '../roteiro/caca.js';
import { claimAll, readyRewards } from '../roteiro/recompensas.js';
import { learnersNow, trainGroup } from '../treino/grupo.js';
import { goldSpots } from './mapas.js';

const WIKI_SHARE = 60; // % da stamina que volta em poções, segundo a wiki
const ENOUGH = 50; // batalhas para confiar no seu histórico

// Poções que caíram nestas batalhas: quantas, quanto valem de stamina e quanto isso é do que foi gasto.
export function potionsIn(list) {
  let amount = 0;
  let points = 0;
  let spent = 0;
  for (const b of list) {
    spent += b.c || 0;
    for (const [key, tier, n] of b.i || []) if (key === 'stamina') { amount += n; points += (POTION_POINTS[tier] || 0) * n; }
  }
  return { amount, points, share: spent ? Math.round(100 * points / spent) : 0 };
}

const inTime = (at) => { const min = Math.max(1, Math.ceil((at - Date.now()) / 60000)); return min < 60 ? min + ' min' : Math.floor(min / 60) + ' h' + (min % 60 ? ' ' + min % 60 + ' min' : ''); };

export function potionText() {
  const share = data.batalhas.length >= ENOUGH ? potionsIn(data.batalhas).share + '% no seu histórico' : 'uns ' + WIKI_SHARE + '%, segundo a wiki';
  const all = 'Qualquer mapa devolve em poções a mesma parte da stamina gasta (' + share + '). O que rende a mais são as tasks de caça.';
  const t = taskState();
  if (!t) return all + ' Você ainda não tem as tasks: elas ficam na Loja de melhorias, por gold.';
  const missing = SUPREME_RANK - t.rank;
  const prize = ' Cada uma dá 1 poção ' + POTION_NAMES[t.potion] + (missing > 0 ? '; com mais ' + missing + ' entregue(s), passa a dar Supreme.' : '.');
  const spot = t.gameId && huntSpot(t.gameId);
  const now = !t.gameId ? (t.canStart ? 'pegar uma task nova' : 'treinar até a próxima task, em ' + inTime(t.resetAt))
    : t.done ? 'entregar a task de ' + t.name : spot ? 'caçar ' + t.name + ' (' + t.kills + ' de ' + t.need + ') em ' + roomName(spot.room.id) : 'treinar: nenhum mapa aberto tem ' + t.name + ', a sua task';
  return all + prize + ' Agora: ' + now + '.';
}

export function potionLeft() {
  const t = taskState();
  if (t?.gameId) return { text: 'Task de ' + t.name + ': ' + t.kills + ' de ' + t.need + ', vale 1 poção ' + POTION_NAMES[t.potion], part: t.kills / t.need };
  return t ? { text: t.canStart ? 'Pegando a próxima task' : 'Próxima task em ' + inTime(t.resetAt) } : null;
}

export async function farmPotions(status, mine) {
  const from = tally.fights;
  const fought = () => tally.fights - from;
  const over = () => fought() >= cfg.masterBattles;
  const tooHard = new Set(); // tasks sem time bom o bastante
  const huntable = () => { const t = taskState(); return t?.gameId && !t.done && !tooHard.has(t.gameId) && huntSpot(t.gameId) ? t : null; };
  while (!over()) {
    checkEpoch(mine);
    if (readyRewards().length) { status('Pegando as recompensas prontas.'); await claimAll(mine); }
    const task = huntable();
    if (task) {
      const before = tally.fights;
      try { await huntAndClimb(status, mine); } catch (error) {
        checkEpoch(mine);
        if (!(error instanceof Halt) || tally.fights > before) throw error;
        tooHard.add(task.gameId);
        log('Task de ' + task.name + ': ' + error.message + ' Sigo treinando.', 'warn');
      }
      continue;
    }
    const enough = () => over() || readyRewards().length > 0 || !!huntable();
    if (learnersNow().length) await trainGroup(status, mine, enough);
    else await farmBest({ spots: goldSpots(), done: enough, what: 'farmar enquanto a task não chega', status, mine });
    await sleep(500);
  }
  log('Farm de poções terminado em ' + fought() + ' batalha(s).', 'good');
}
