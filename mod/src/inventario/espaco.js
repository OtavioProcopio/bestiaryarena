// Vagas no bestiário: com ele cheio, tudo que cai na caça se perde. Aqui se decide o destino de cada sobra.
import { copyTiers, rollable } from './dados-stats.js';
import { evolveNext, evolveOne } from './evolucao.js';
import { sellCreatures, sellable } from './venda.js';
import { act } from '../historico/batalhas.js';
import { cfg } from '../nucleo/config.js';
import { Halt } from '../nucleo/erros.js';
import { auto, autoStart, count, estado } from '../nucleo/estado.js';
import { bestiary, creatureText, genesOf, hasFlag, player, rarityOf, updatePlayer } from '../nucleo/jogo.js';
import { banned } from '../nucleo/proibicoes.js';
import { can } from '../nucleo/regras.js';
import { log } from '../nucleo/registro.js';
import { api } from '../nucleo/servidor.js';
import { exclusive } from '../nucleo/tarefas.js';
import { invest, masteryList } from '../treino/maestria.js';

const SQUEEZE = { genes: 80, level: 10, dust: 10 }; // regra do Espremedor, lida do jogo

const canSqueeze = (m) => hasFlag('monsterSqueezer') && !(m.tier >= 5) && genesOf(m) >= SQUEEZE.genes && globalThis.state.utils.expToCurrentLevel(m.exp) <= SQUEEZE.level;

export const slotsFree = () => { const b = bestiary(); return b ? b.size - b.have : null; };

// Para que cada repetida ainda serve. use: 0 nada, 1 cópia de uma espécie em que não vale investir, 2 cópia que faz falta.
function useOf(m, plan, mastered) {
  if (mastered.has(m.gameId)) return { done: true, use: 0, why: 'a espécie já está no tier 4' };
  if (!plan) return { use: 2, why: '' };
  const kept = estado.species.has(m.gameId) || estado.hunting === m.gameId || plan.m.id === estado.farming || plan.tier > 0 || invest(plan.m);
  const copy = (why) => ({ use: kept ? 2 : 1, why });
  if (plan.copies.some((c) => c.id === m.id)) return copy('cópia para o tier ' + (plan.tier + 1));
  const rarity = rarityOf(genesOf(m));
  const dice = estado.withDice.has(m.gameId);
  if ((dice || copyTiers().length) && rollable(plan, dice).slice(0, plan.missing).some((c) => c.id === m.id)) return { use: 2, why: 'vira cópia com dados' };
  // Serve para um tier mais à frente? Conta quantas dessa cor ainda serão pedidas.
  if (rarity >= plan.tier + 2) {
    const better = player().monsters.filter((x) => x.gameId === m.gameId && x.id !== plan.m.id && rarityOf(genesOf(x)) === rarity && (genesOf(x) < genesOf(m) || (genesOf(x) === genesOf(m) && String(x.id) < String(m.id)))).length;
    if (better < 7 - rarity) return copy('cópia para um tier mais à frente');
  }
  return { use: 0, why: 'não serve de cópia para nenhum tier' };
}

// Sobras, na ordem em que saem: sempre da pior cor para a melhor, seja qual for a espécie. Dentro da mesma cor, primeiro as sem uso.
// O que as suas regras proíbem (nucleo/proibicoes.js) não entra, nem com o bestiário cheio. Espremer é a última saída.
// byHand: você pediu, então vale mesmo com a função desligada.
// squeezing = false: só o que dá para vender, mesmo o que também daria para espremer.
export function roomPlan(byHand = false, squeezing = true) {
  const mastered = new Set(player().monsters.filter((m) => (m.tier ?? 0) >= 4).map((m) => m.gameId));
  const plans = new Map();
  const main = new Set();
  for (const x of masteryList({ shinies: true })) {
    main.add(x.m.id);
    // As cópias servem à principal da espécie; à shiny, quando é ela que está sendo treinada ou a única que falta.
    if (!plans.has(x.m.gameId) || x.m.id === estado.farming) plans.set(x.m.gameId, x);
    if (x.tier < 4) mastered.delete(x.m.gameId);
  }
  const look = (list, action) => list.filter((m) => !estado.handRolled.has(String(m.id)) && !main.has(m.id)).map((m) => ({ m, action, color: rarityOf(genesOf(m)), ...useOf(m, plans.get(m.gameId), mastered) }));
  const sell = byHand || can('sell') ? look(sellable(null, 101), 'vender').filter((x) => !(x.use === 2 && banned('sell', 'copia')) && !(x.use === 1 && banned('sell', 'copiaOutras')) && (x.color < 5 || x.done)) : [];
  const squeezed = squeezing && (byHand || can('squeeze')) ? look(sellable(null, 101, true).filter(canSqueeze), 'espremer').filter((x) => (x.done || !banned('squeeze', 'tier')) && x.use < 2) : [];
  const gone = new Set(squeezed.map((x) => x.m.id)); // espremer rende mais que vender
  return [...sell.filter((x) => !gone.has(x.m.id)).sort((a, b) => a.color - b.color || a.use - b.use || genesOf(a.m) - genesOf(b.m)), ...squeezed.sort((a, b) => genesOf(a.m) - genesOf(b.m))];
}

async function squeeze(id, mine) {
  const found = roomPlan(!!mine?.byHand).find((x) => x.m.id === id && x.action === 'espremer');
  if (!found) return false;
  const { m, why } = found;
  const reply = await api('inventory.monsterSqueezer', [id], mine);
  if (!(Number(reply.dustDiff) > 0)) throw new Halt('Resposta inesperada do Espremedor. Recarregue o jogo para conferir.');
  updatePlayer((prev) => ({ ...prev, dust: (prev.dust || 0) + Number(reply.dustDiff), monsters: prev.monsters.filter((x) => x.id !== id), questLog: { ...prev.questLog, ...reply.questLogDiff } }));
  act('espremida', 'Espremeu ' + creatureText(m) + ' por ' + reply.dustDiff + ' de poeira: abrir vaga, ' + why + '.', { m });
  return true;
}

// Tira as sobras escolhidas, uma por vez, até ter as vagas pedidas.
export async function makeRoom(target, mine, limit = 1000) {
  let out = 0;
  while (slotsFree() !== null && slotsFree() < target && out < limit) {
    const [next] = roomPlan(!!mine?.byHand);
    if (!next) break;
    const done = next.action === 'espremer' ? await squeeze(next.m.id, mine) : await sellCreatures([next.m.id], 1, mine, 101, 'abrir vaga, ' + next.why);
    if (!done) break;
    if (next.action === 'espremer') count.sold++;
    out++;
  }
  return out;
}

// Com o plano rodando, a venda não passa das batalhas, que já têm limite.
const roomLimit = () => (estado.focus ? Infinity : cfg.sellLimit - (count.sold - autoStart.sell));
export const roomNeeded = () => auto.sell && slotsFree() !== null && slotsFree() < cfg.freeSlots && roomLimit() > 0 && roomPlan().length > 0;
export const roomTurn = (mine) => makeRoom(cfg.freeSlots, mine, roomLimit());

// Entre "enchendo" e "quase cheio" saem só as fracas: sem uso como cópia e com genes abaixo do limite.
const crowd = () => { const b = bestiary(); return b ? Math.max(0, b.have - Math.floor(b.size * cfg.sellAt / 100)) : 0; };
const weak = () => roomPlan().filter((x) => x.action === 'vender' && !x.use && genesOf(x.m) < cfg.sellBelow);
export const weakNeeded = () => auto.sell && crowd() > 0 && roomLimit() > 0 && weak().length > 0;
export async function weakTurn(mine) {
  for (const { m, why } of weak().slice(0, Math.min(crowd(), roomLimit()))) if (can('sell')) await sellCreatures([m.id], 1, mine, 101, 'bestiário com mais de ' + cfg.sellAt + '% ocupado, ' + why);
}

// Sobe de tier tudo o que já dá: consome as cópias e libera as vagas delas.
const consumeReady = (mine) => exclusive(mine, async () => { for (let next; (next = evolveNext());) await evolveOne(next, mine); });

// Antes de cada caça: primeiro consome o que evolui alguém, depois vende sobra. Com os automáticos desligados, só avisa.
let warned = false;
export async function ensureRoom(mine) {
  if (auto.evolve) await consumeReady(mine);
  if (roomNeeded()) await exclusive(mine, () => roomTurn(mine));
  const free = slotsFree();
  if (free === null || free > 0) { warned = false; return; }
  if (!warned) log('Bestiário cheio: o que cair agora se perde. ' + (!can('sell') || !can('evolve') ? 'Você não deixou o bot vender ou consumir cópias (veja as Configurações).' : auto.sell && auto.evolve ? 'As suas regras guardam tudo o que sobrou, então não vendi nada. Para abrir vaga, suba o tier de alguém ou mude as Configurações.' : 'Ligue a Evolução e a Venda automáticas.'), 'warn');
  warned = true;
}
