// Vagas no bestiário: com ele cheio, tudo que cai na caça se perde. Aqui se decide o destino de cada sobra.
import { copyTiers, rollable } from './dados-stats.js';
import { evolveNext, evolveOne } from './evolucao.js';
import { sellCreatures, sellable } from './venda.js';
import { act } from '../historico/batalhas.js';
import { cfg } from '../nucleo/config.js';
import { RARITY_FROM } from '../nucleo/constantes.js';
import { Halt } from '../nucleo/erros.js';
import { auto, autoStart, count, estado } from '../nucleo/estado.js';
import { bestiary, creatureText, genesOf, hasFlag, player, rarityOf, updatePlayer } from '../nucleo/jogo.js';
import { can } from '../nucleo/regras.js';
import { log } from '../nucleo/registro.js';
import { api } from '../nucleo/servidor.js';
import { exclusive } from '../nucleo/tarefas.js';
import { strongest } from '../treino/ranking.js';
import { invest, masteryList } from '../treino/maestria.js';

const SQUEEZE = { genes: 80, level: 10, dust: 10 }; // regra do Espremedor, lida do jogo
const KEEP_FROM = 60; // daqui para cima a criatura vale mais que a vaga: o bot não mexe sozinho

const canSqueeze = (m) => hasFlag('monsterSqueezer') && !(m.tier >= 5) && genesOf(m) >= SQUEEZE.genes && globalThis.state.utils.expToCurrentLevel(m.exp) <= SQUEEZE.level;

export const slotsFree = () => { const b = bestiary(); return b ? b.size - b.have : null; };

// Quanto cada repetida ainda vale para evoluir a principal da espécie. Quanto menor, antes ela sai.
function worth(m, plan, mastered) {
  if (mastered.has(m.gameId)) return { done: true, score: genesOf(m) / 100, why: 'a espécie já está no tier 4' };
  if (!plan) return { score: 99, why: '' };
  // Espécie em que vale investir: enquanto ela não chega ao tier 4, a cópia que serve para algum tier não sai. Só sai o que sobra.
  const kept = estado.species.has(m.gameId) || invest(plan.m);
  if (plan.copies.some((c) => c.id === m.id)) return { score: kept || plan.tier || !plan.expLeft || plan.m.id === estado.farming ? 90 : 45, why: 'cópia para o tier ' + (plan.tier + 1) };
  const rarity = rarityOf(genesOf(m));
  const dice = estado.withDice.has(m.gameId);
  const rolls = dice || copyTiers().length ? rollable(plan, dice).slice(0, plan.missing) : [];
  if (rolls.some((c) => c.id === m.id)) return { score: dice || !plan.expLeft || plan.m.id === estado.farming ? 70 : 12 + genesOf(m) / 100, why: 'só vira cópia gastando dados' };
  // Serve para um tier mais à frente? Conta quantas dessa cor ainda serão pedidas.
  if (rarity >= plan.tier + 2) {
    const better = player().monsters.filter((x) => x.gameId === m.gameId && x.id !== plan.m.id && rarityOf(genesOf(x)) === rarity && (genesOf(x) < genesOf(m) || (genesOf(x) === genesOf(m) && String(x.id) < String(m.id)))).length;
    if (better < 7 - rarity) return { score: kept ? 80 : 15 + rarity * 4 + plan.tier * 8, why: 'cópia para um tier mais à frente' };
  }
  return { score: 5 + genesOf(m) / 100, why: 'não serve de cópia para nenhum tier' };
}

// Espécie das mais fortes do ranking que ainda não chegou ao tier 4: as repetidas, menos as cinzas, só saem quando não há mais nada.
const STRONG = 50;
const prize = (m, x, strong) => (!x.done && strong.has(m.gameId) && genesOf(m) >= RARITY_FROM[2] && x.score < STRONG ? { ...x, score: STRONG + genesOf(m) / 100, why: 'última opção: é das mais fortes do ranking' } : x);

const USELESS = 15; // abaixo daqui não serve de cópia sem gastar dados
// Primeiro vende o que não tem uso. Só depois espreme as amarelas e, por último, vende cópia guardada.
const turn = (x) => (x.score < USELESS ? 0 : 2) + (x.action === 'espremer' ? 1 : 0);

// Sobras, na ordem em que saem, já com o destino que rende mais.
// Amarela só sai quando a espécie já está no tier máximo. As outras ficam guardadas.
// A melhor de cada espécie, as de time, equipadas, trancadas, shiny, treinadas e com genes protegidos nunca entram.
// byHand: você pediu, então a lista do que não pode não vale.
export function roomPlan(byHand = false) {
  const mastered = new Set(player().monsters.filter((m) => (m.tier ?? 0) >= 4).map((m) => m.gameId));
  const plans = new Map();
  const main = new Set();
  const strong = strongest();
  for (const x of masteryList({ shinies: true })) {
    main.add(x.m.id);
    // As cópias servem à principal da espécie; à shiny, quando é ela que está sendo treinada ou a única que falta.
    if (!plans.has(x.m.gameId) || x.m.id === estado.farming) plans.set(x.m.gameId, x);
    if (x.tier < 4) mastered.delete(x.m.gameId);
  }
  return sellable(null, 101).filter((m) => !estado.handRolled.has(String(m.id)) && m.gameId !== estado.hunting && !main.has(m.id))
    .map((m) => ({ m, action: canSqueeze(m) ? 'espremer' : 'vender', ...prize(m, worth(m, plans.get(m.gameId), mastered), strong) }))
    .filter((x) => x.score < KEEP_FROM && (x.done || genesOf(x.m) < SQUEEZE.genes) && (cfg.squeezeAuto || x.action !== 'espremer') && (byHand || can(x.action === 'espremer' ? 'squeeze' : 'sell'))).sort((a, b) => turn(a) - turn(b) || a.score - b.score);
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

// Entre "enchendo" e "quase cheio" saem só as fracas: sem uso como cópia e com genes abaixo do limite, ou de espécie já no tier 4.
const crowd = () => { const b = bestiary(); return b ? Math.max(0, b.have - Math.floor(b.size * cfg.sellAt / 100)) : 0; };
const weak = () => roomPlan().filter((x) => x.action === 'vender' && x.score < USELESS && (genesOf(x.m) < cfg.sellBelow || (x.done && cfg.sellMastered)));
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
  if (!warned) log('Bestiário cheio: o que cair agora se perde. ' + (!can('sell') || !can('evolve') ? 'Você não deixou o bot vender ou consumir cópias (Configurações, O bot pode).' : auto.sell && auto.evolve ? 'Não sobrou nada que eu possa consumir ou vender sem perder cópia útil. Subir o tier de alguém libera as vagas das cópias.' : 'Ligue a Evolução e a Venda automáticas.'), 'warn');
  warned = true;
}
