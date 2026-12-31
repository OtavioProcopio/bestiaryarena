// Evoluir a conta: a sequência inteira sem você trocar de mapa. A cada rodada olha a conta de novo e faz o que vem primeiro.
import { climbable, climbRooms } from './subir.js';
import { hasFloors } from '../batalha/andares.js';
import { clearRooms, growthWatch, pendingRooms, tooHard } from '../batalha/fases.js';
import { cfg } from '../nucleo/config.js';
import { RARITY_FROM, RARITY_MANY } from '../nucleo/constantes.js';
import { Halt } from '../nucleo/erros.js';
import { estado } from '../nucleo/estado.js';
import { genesOf, inDaycareNow, player, speciesName } from '../nucleo/jogo.js';
import { log } from '../nucleo/registro.js';
import { checkEpoch } from '../nucleo/tarefas.js';
import { huntSpot, taskState } from '../roteiro/caca.js';
import { claimAll, readyRewards } from '../roteiro/recompensas.js';
import { huntAndClimb } from './task.js';
import { trainGroup } from '../treino/grupo.js';
import { masteryList, missingText } from '../treino/maestria.js';
import { sequence } from '../treino/ranking.js';
import { masterFully } from '../treino/treino.js';

const SLICE = 40; // batalhas num passo antes de olhar a conta de novo

// Só quem vale investir: a principal de cada espécie com genes a partir da cor escolhida, e as shiny.
export function worthy() {
  const place = new Map(sequence().filter((x) => x.plan).map((x, i) => [x.plan.m.id, i]));
  return masteryList({ shinies: true }).filter((x) => x.m.shiny || genesOf(x.m) >= RARITY_FROM[cfg.accountRarity])
    .sort((a, b) => genesOf(b.m) >= 80 && genesOf(a.m) < 80 ? 1 : genesOf(a.m) >= 80 && genesOf(b.m) < 80 ? -1 : (place.get(a.m.id) ?? 999) - (place.get(b.m.id) ?? 999));
}

// O que fazer agora: { key, text, run }. skip: passos que não deram nesta rodada.
function nextStep(skip) {
  const rows = [];
  const add = (key, text, run) => { if (!skip.has(key)) rows.push({ key, text, run }); };
  if (readyRewards().length) add('premios', 'Pegar as recompensas prontas', (s, mine) => claimAll(mine));
  const task = taskState();
  if (task?.gameId && !task.done && huntSpot(task.gameId)) add('task', 'Task: ' + task.name + ' ' + task.kills + ' de ' + task.need, huntAndClimb);
  const list = worthy();
  const ready = list.find((x) => x.ready);
  if (ready) add('tier-' + ready.m.id, 'Subir ' + speciesName(ready.m) + ' para o tier ' + (ready.tier + 1), (s, mine, enough, max) => masterFully(ready.m.id, s, mine, '', { enough: () => enough() || !list.some((x) => x.m.id === ready.m.id && x.tier === player().monsters.find((m) => m.id === ready.m.id)?.tier), max }));
  const growing = list.filter((x) => x.expLeft && !inDaycareNow(x.m.id));
  if (growing.length) add('xp', 'Upar ' + growing.slice(0, 4).map((x) => speciesName(x.m)).join(', ') + (growing.length > 4 ? ' e mais ' + (growing.length - 4) : ''), (s, mine, enough) => trainGroup(s, mine, enough, { only: new Set(growing.map((x) => x.m.id)) }));
  if (pendingRooms().some((r) => !tooHard.has(r.id))) add('zerar', 'Zerar ' + pendingRooms().filter((r) => !tooHard.has(r.id)).length + ' mapa(s) que faltam', (s, mine) => clearRooms(mine));
  for (const x of list.filter((y) => !y.expLeft && y.missing)) add('copias-' + x.m.id, 'Cópias de ' + speciesName(x.m) + ': ' + missingText(x), (s, mine, enough, max) => masterFully(x.m.id, s, mine, '', { enough, max }));
  if (hasFloors() && climbable().length) add('andares', 'Subir a porcentagem dos mapas, de sala em sala', (s, mine, enough) => climbRooms(s, mine, enough));
  return rows;
}
export const accountSteps = () => nextStep(new Set());
// O quadro de andamento pergunta a toda hora; a conta inteira basta refazer a cada 5 segundos.
let shown = { at: 0 };
export const accountLeft = () => { if (Date.now() - shown.at > 5000) shown = { at: Date.now(), left: leftNow() }; return shown.left; };
const leftNow = () => { const [now, next] = accountSteps(); return { text: now ? 'Agora: ' + now.text + (next ? '. Depois: ' + next.text : '') : 'Tudo em dia para a cor escolhida' }; };

export async function growAccount(status, mine) {
  const from = estado.battles;
  const over = () => estado.battles - from >= cfg.accountBattles;
  const skip = new Set();
  const grew = growthWatch();
  let last = '';
  while (!over()) {
    checkEpoch(mine);
    if (grew()) tooHard.clear();
    const [step] = nextStep(skip);
    if (!step) break;
    if (step.text !== last) log('Sequência: ' + step.text + '.', 'good');
    last = step.text;
    status(step.text);
    const start = estado.battles;
    const max = Math.max(1, Math.min(SLICE, cfg.accountBattles - (start - from), cfg.masterBattles));
    // Task nova ou recompensa pronta passa na frente do que estava fazendo.
    const enough = () => over() || estado.battles - start >= max || (!step.key.startsWith('task') && !skip.has('premios') && readyRewards().length > 0);
    const before = JSON.stringify(nextStep(new Set()).map((x) => x.text));
    try { await step.run(status, mine, enough, max); } catch (error) {
      checkEpoch(mine);
      if (!(error instanceof Halt)) throw error;
      skip.add(step.key);
      log(step.text + ': ' + error.message + ' Sigo para o próximo da sequência.', 'warn');
      continue;
    }
    // Lutou: o que não dava antes pode dar agora. Não lutou nem mudou nada: não insiste.
    if (estado.battles > start) { for (const key of [...skip]) if (key !== step.key) skip.delete(key); } else if (before === JSON.stringify(nextStep(new Set()).map((x) => x.text))) skip.add(step.key);
  }
  log('Evoluir a conta: ' + (estado.battles - from) + ' batalha(s).' + (over() ? ' Limite atingido; comece de novo para continuar.' : ' Não sobrou nada que desse para fazer com criaturas ' + RARITY_MANY[cfg.accountRarity] + ' ou melhores.'), 'good');
}
