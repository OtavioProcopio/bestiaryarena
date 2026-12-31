// Ranking das melhores criaturas e a sequência que rende mais em cada conta.
// A força vem de ranking-dados.js e é igual para todo mundo. O que muda de conta para conta é o quanto falta:
// XP, cópias, mapas abertos e em que ponto do jogo você está.
import { closedText, copyCost } from './copias.js';
import { complete, copiesToTop, masteryList } from './maestria.js';
import { RANKING } from './ranking-dados.js';
import { dropSpots } from '../historico/chances.js';
import { copyTiers, rollable } from '../inventario/dados-stats.js';
import { player, speciesName } from '../nucleo/jogo.js';

const XP_PER_STAMINA = 9000; // média do treino em grupo
const BASE_COST = 400; // para quem está quase pronta não passar na frente só por ser barata
const TEAM = 6;

// 0 = conta começando (time no nível 30 ou menos), 1 = time no nível 50.
export function accountStage() {
  const { expToCurrentLevel } = globalThis.state.utils;
  const top = player().monsters.filter((m) => Number.isFinite(m.exp)).map((m) => expToCurrentLevel(m.exp)).sort((a, b) => b - a).slice(0, TEAM);
  const mean = top.length ? top.reduce((s, x) => s + x, 0) / TEAM : 0;
  return Math.min(1, Math.max(0, (mean - 30) / 20));
}

// Da mais forte para a mais fraca neste ponto da conta: [{ gameId, name, power, place }]
export function ranking(stage = accountStage()) {
  return RANKING.map(([gameId, early, late]) => ({ gameId, name: speciesName({ gameId }), power: Math.round(early * (1 - stage) + late * stage) }))
    .filter((x) => !x.name.startsWith('#')).sort((a, b) => b.power - a.power || a.gameId - b.gameId).map((x, i) => ({ ...x, place: i + 1 }));
}

const STRONGEST = 20;
export const strongest = () => new Set(ranking().slice(0, STRONGEST).map((x) => x.gameId));

// A ordem em que vale subir as criaturas nesta conta: força alta primeiro, descontando o que ainda custa chegar ao nível 50.
// Cada uma: { gameId, name, power, place, plan (null = você não tem), bodies, cost, spot, blocked, value }
export function sequence() {
  const plans = new Map(masteryList().map((x) => [x.m.gameId, x]));
  const top = new Set(player().monsters.filter((m) => (m.tier ?? 0) >= 4 && !plans.has(m.gameId)).map((m) => m.gameId));
  const { expAtLevel } = globalThis.state.utils;
  const dice = copyTiers().length > 0;
  return ranking().filter((x) => !top.has(x.gameId)).map((x) => {
    const plan = plans.get(x.gameId) ?? null;
    const bodies = plan ? Math.max(0, copiesToTop(plan) - (dice ? rollable(plan).length : 0)) : 15;
    const [best] = bodies ? dropSpots(x.gameId, dice ? null : 2) : [];
    const spot = best?.open ? best : null;
    // Com XP para ganhar ou cópias prontas ainda dá para avançar, mesmo sem mapa aberto que dê a espécie.
    const blocked = !!bodies && !spot && !(plan && (plan.ready || plan.expLeft || copyCost(plan).spare >= plan.missing));
    const xp = Math.max(0, expAtLevel(50) - (plan?.m.exp ?? 0));
    const cost = (spot ? bodies / spot.perStamina : bodies * 60) + xp / XP_PER_STAMINA;
    return { ...x, plan, bodies, cost: Math.round(cost), spot, blocked, value: x.power ** 2 / (BASE_COST + cost) * (plan && complete(plan.m) ? 1.2 : 1) };
  }).sort((a, b) => Number(a.blocked) - Number(b.blocked) || b.value - a.value);
}

export const whereText = (x) => closedText(x.gameId) || ' Só vem de pergaminho, invasão ou evento.';
