// Liga, desliga e roda os automáticos.
import { careWork, tendDaycare } from './inventario/creche.js';
import { Halt } from './nucleo/erros.js';
import { stopBattle } from './batalha/autoplay.js';
import { roomNeeded, roomTurn } from './inventario/espaco.js';
import { evolveNext, evolveOne, evolveWait } from './inventario/evolucao.js';
import { fuseScrolls, planFusions, summon } from './inventario/pergaminhos.js';
import { drinkPotion } from './inventario/pocoes.js';
import { herdNeeds, sellCreatures, sellable } from './inventario/venda.js';
import { notify } from './nucleo/avisos.js';
import { cfg } from './nucleo/config.js';
import { AUTO_NAMES, SCROLL_NAMES } from './nucleo/constantes.js';
import { auto, autoStart, count, estado, run } from './nucleo/estado.js';
import { bestiary, daycareKnown, player, readState, sessionActive, stock } from './nucleo/jogo.js';
import { log } from './nucleo/registro.js';
import { herdFree, runQuick } from './nucleo/tarefas.js';
import { claimAll, readyRewards } from './roteiro/recompensas.js';

// Quests: pega o que está pronto e troca a task de caça. Nada disso gasta coisa sua.
let questCheckAt = 0;
let roomCheckAt = 0;
let knownIds = new Set(); // criaturas que já existiam ao ligar a venda automática

export function setAuto(key, on, reason) {
  if (auto[key] === on) return;
  if (on) {
    try {
      if (!player()) throw new Halt('Estado do jogo indisponível.');
      if (key === 'sell') {
        if (!daycareKnown()) throw new Halt('Não consegui conferir a creche, então a venda automática fica bloqueada.');
        knownIds = new Set(player().monsters.map((m) => String(m.id)));
      }
    } catch (error) { return log(AUTO_NAMES[key] + ': ' + error.message, 'bad'); }
    if (key === 'potion') autoStart.potion = count.potion;
    if (key === 'sell') autoStart.sell = count.sold;
    if (key === 'open') autoStart.open = count.scrolls;
    if (key === 'evolve') { autoStart.dice = count.dice; evolveWait.clear(); }
  }
  auto[key] = on;
  log(AUTO_NAMES[key] + (on ? ' LIGADA.' : ' desligada.') + (reason ? ' ' + reason : ''), on ? 'good' : 'warn');
  notify('mudou');
}

async function autoTask(key, fn) {
  const mine = estado.epoch;
  if (!(await runQuick(AUTO_NAMES[key], fn)) && mine === estado.epoch) setAuto(key, false); // qualquer erro desliga
}

export function runAutos(s) {
  if (estado.quick || !s || !player() || Date.now() < estado.nextCallAt) return;
  // Numa tarefa longa, quem bebe poção é a própria tarefa, na hora em que falta stamina.
  if (auto.potion && !estado.busy && s.mode !== 'sandbox' && s.session !== 'refilling' && s.stamina !== null && s.stamina < Math.max(cfg.potionBelow, s.cost || 0)) {
    if (count.potion - autoStart.potion >= cfg.potionLimit) return setAuto('potion', false, 'Limite de poções atingido.');
    return autoTask('potion', drinkPotion);
  }
  if (auto.fuse && planFusions().length) return autoTask('fuse', fuseScrolls);
  if (auto.quest && Date.now() >= questCheckAt) {
    questCheckAt = Date.now() + 5000;
    if (readyRewards().length) return autoTask('quest', claimAll);
  }
  if (!herdFree()) return;
  if (auto.evolve && Date.now() >= estado.evolveAt) {
    estado.evolveAt = Date.now() + 5000;
    let next = null;
    try { next = evolveNext(); } catch (error) { return setAuto('evolve', false, error instanceof Halt ? error.message : 'Não consegui ler as criaturas.'); }
    if (next) return autoTask('evolve', (mine) => evolveOne(next, mine));
  }
  if (auto.open) {
    const tier = [5, 4, 3, 2, 1].find((t) => t >= cfg.openTier && stock('summonScroll' + t));
    if (tier && count.scrolls - autoStart.open >= cfg.openMax) return setAuto('open', false, 'Limite de pergaminhos atingido.');
    // Com o bestiário quase cheio, só espera abrir vaga: com batalha rodando, o jogo recusa antes da última (visto com 119 de 120).
    const room = bestiary();
    if (tier && !(room && room.size - room.have < 3)) return autoTask('open', (mine) => summon(tier, 'Pergaminho ' + SCROLL_NAMES[tier], mine));
  }
  if (auto.sell && Date.now() >= roomCheckAt) {
    roomCheckAt = Date.now() + 3000;
    // Se dá para consumir cópias subindo um tier, isso vem antes de vender.
    if (roomNeeded() && !(auto.evolve && evolveNext())) return autoTask('sell', roomTurn);
  }
  if (auto.sell) {
    const left = cfg.sellLimit - (count.sold - autoStart.sell);
    if (left <= 0) return setAuto('sell', false, 'Limite de vendas atingido.');
    const fresh = new Set(player().monsters.map((m) => String(m.id)).filter((id) => !knownIds.has(id) && !estado.handRolled.has(id)));
    if (estado.hunting) for (const m of player().monsters) if (m.gameId === estado.hunting) fresh.delete(String(m.id));
    const { keep, mastered } = herdNeeds();
    const ids = sellable(fresh).map((m) => String(m.id)).filter((id) => !keep.has(id));
    // Espécie que já chegou ao tier 4 não precisa mais de cópias: as novas saem com qualquer gene, até o protegido.
    if (!ids.length && cfg.sellMastered && mastered.size) {
      const extra = sellable(fresh, 101).filter((m) => mastered.has(m.gameId) && !keep.has(String(m.id))).map((m) => String(m.id));
      if (extra.length) return autoTask('sell', (mine) => sellCreatures(extra, left, mine, 101, 'a espécie já está no tier 4'));
    }
    if (ids.length) return autoTask('sell', (mine) => sellCreatures(ids, left, mine, undefined, 'genes abaixo de ' + cfg.sellBelow + '% e sem uso como cópia'));
  }
}

// keep: os que já estavam ligados antes de um objetivo começar. Parar o objetivo não mexe neles.
export function stopAll(reason, keep = []) {
  estado.epoch++;
  estado.farming = null;
  for (const key of Object.keys(auto)) auto[key] = auto[key] && keep.includes(key);
  notify('parou');
  log(reason || (keep.some((key) => auto[key]) ? 'PARADO. Continuam ligadas as que já estavam: ' + keep.filter((key) => auto[key]).map((key) => AUTO_NAMES[key]).join(', ') + '. STOP de novo desliga tudo.' : 'PARADO. Tudo desligado.'), 'warn');
  const s = readState();
  if (run.phase !== 'idle' || (s && sessionActive(s))) stopBattle('Autoplay pausado.');
  notify('mudou');
}

// Roda junto com as outras tarefas: a creche não mexe no mapa nem no time.
let careCheckAt = 0;
let tending = false;
export async function runCare() {
  if (!auto.care || tending || Date.now() < careCheckAt || !player()) return;
  careCheckAt = Date.now() + 5000;
  const mine = estado.epoch;
  tending = true;
  try {
    if (!daycareKnown()) throw new Halt('Não consegui ler a creche.');
    if (careWork()) await tendDaycare(mine);
  } catch (error) {
    if (!(error instanceof Halt)) console.error('[BestiaryBot NG]', error);
    if (mine === estado.epoch) { log('Creche: ' + (error instanceof Halt ? error.message : 'erro inesperado, veja o console.'), 'bad'); setAuto('care', false); }
  } finally { tending = false; }
}
