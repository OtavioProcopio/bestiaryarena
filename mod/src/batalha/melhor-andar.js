// Em que andar lutar. A stamina é a mesma em todos, e o jogo promete recompensa melhor quanto mais alto.
// Então vale o andar que mais rende descontando as derrotas, e não o primeiro.
import { counting } from '../nucleo/conta.js';
import { RED, TOP, ceiling, hasFloors, reached } from './andares.js';
import { percentOf, rateTeam, readyTeam } from './times.js';
import { roomStats } from '../historico/batalhas.js';
import { estado } from '../nucleo/estado.js';
import { contextOf, roomName } from '../nucleo/jogo.js';
import { banned } from '../nucleo/proibicoes.js';
import { log } from '../nucleo/registro.js';
import { XP_PER_LEVEL, xpLevels } from '../treino/xp.js';

// Por andar, o código do jogo dá 2% a mais de chance de runa. Para XP e gold ele não diz quanto: o bot mede nas suas batalhas.
const LOOT = 0.02;
const ENOUGH = 10; // vitórias em andares altos até a medida valer
// Quanto cada andar aumenta a XP ou o gold, pelo que você já viu. null = ainda não deu para medir.
export function floorGain(kind) {
  const stats = roomStats();
  let wins = 0;
  let sum = 0;
  for (const s of stats.values()) {
    if (!s.floor || s.floor >= RED || s.boosted || !s.wins) continue;
    const ground = stats.get(s.id);
    let base = 0;
    try { base = kind === 'xp' ? xpLevels(s.id) * XP_PER_LEVEL : ground?.wins >= 5 ? ground.gold / ground.wins : 0; } catch (_) { /* mapa que mudou */ }
    if (!base) continue;
    wins += s.wins;
    sum += ((kind === 'xp' ? s.xpWon : s.gold) / base - s.wins) / s.floor;
  }
  return wins >= ENOUGH ? Math.max(0, sum / wins) : null;
}
// Quanto vale uma vitória neste andar, com o primeiro valendo 1.
export const worthAt = (floor, kind = 'xp') => 1 + floor * (LOOT + (floorGain(kind) ?? 0));

const weak = new Map(); // mapa -> andar em que o time perdeu demais na vida real, nesta sessão
export const lower = (roomId, floor) => weak.set(roomId, Math.min(floor, weak.get(roomId) ?? TOP));
export const forgetWeak = () => weak.clear();
const boosted = (roomId) => contextOf('daily')?.boostedMap?.roomId === roomId;

// O andar mais alto em que vale tentar. Nos vermelhos (320% ou mais) a criatura comum quase não cai, então só vai quem escolhe.
export function topFloor(room) {
  if (!hasFloors() || reached(room.id) < 0) return 0;
  const most = banned('hunt', 'alto') ? Math.max(0, reached(room.id)) : ceiling({ room, boosted: boosted(room.id) });
  return Math.max(0, Math.min(most, RED - 1, (weak.get(room.id) ?? TOP + 1) - 1));
}

const MOST = 6; // andares testados por conta
// O andar que mais rende para este time: { floor, team }. min: chance mínima. Só testa o que pode passar do melhor já visto.
// swap: outra formação que já venceu mais alto pode entrar no lugar (quando não importa quem ganha a XP).
export const bestFloor = (room, team, mine, { min = 60, swap = false, kind = 'xp', onTry = () => {} } = {}) => counting('Vendo que dificuldade rende mais em ' + roomName(room.id), async (report) => {
  const top = topFloor(room);
  let best = { floor: 0, team, value: team.vitoria };
  const tries = [];
  if (!top) return { ...best, tries };
  const value = (t, f) => t.vitoria * worthAt(f, kind);
  const test = async (floor) => {
    onTry(floor);
    report(tries.length / MOST, 'Testando a dificuldade ' + (100 + 20 * floor) + '% em ' + roomName(room.id));
    let rated = await rateTeam(room.id, team.pecas, mine, undefined, floor, min);
    if (swap && percentOf(rated) < min) rated = await readyTeam(room.id, mine, { floor, min }) ?? rated;
    tries.push({ floor, win: percentOf(rated) });
    const ok = percentOf(rated) >= min;
    if (ok && value(rated, floor) >= best.value) best = { floor, team: rated, value: value(rated, floor) };
    return ok;
  };
  // Quanto mais alto, mais difícil: acha por metades o último andar que passa e depois confere os de baixo.
  let [lo, hi] = [1, top];
  const first = Math.min(top, Math.max(1, reached(room.id)));
  if (await test(first)) lo = first + 1; else hi = first - 1;
  while (lo <= hi && tries.length < MOST - 1) { const mid = Math.ceil((lo + hi) / 2); if (await test(mid)) lo = mid + 1; else hi = mid - 1; }
  const last = lo - 1;
  for (let f = last - 1; f > 0 && tries.length < MOST && worthAt(f, kind) > best.value; f--) if (!tries.some((x) => x.floor === f)) await test(f);
  return { ...best, tries };
});

// O que toda caçada pergunta antes de lutar: { floor: o de agora, goal: o que quer chegar, team }.
// Andar novo só abre vencendo o de baixo, então a subida é um por vez. Com um andar escolhido por você, é ele.
export async function floorFor(room, team, mine, opts = {}) {
  const pick = estado.floorPick;
  const climb = (goal, t) => ({ goal, floor: Math.min(goal, Math.max(0, reached(room.id) + 1)), team: t });
  if (pick !== null) {
    const goal = !hasFloors() || reached(room.id) < 0 ? 0 : Math.min(pick, ceiling({ room, boosted: boosted(room.id) }));
    return climb(goal, goal ? await rateTeam(room.id, team.pecas, mine, undefined, goal) : team);
  }
  const before = estado.doing;
  const best = await bestFloor(room, team, mine, { ...opts, onTry: (f) => { estado.doing = 'vendo em que andar rende mais: ' + (100 + 20 * f) + '% em ' + roomName(room.id); } });
  estado.doing = before;
  const next = best.tries.filter((x) => x.floor > best.floor).sort((a, b) => a.floor - b.floor)[0];
  const sign = room.id + ':' + best.floor;
  if (best.tries.length && told !== sign) {
    told = sign;
    log(roomName(room.id) + ': o que mais rende é ' + (100 + 20 * best.floor) + '% (vence ' + percentOf(best.team) + '%)' + (next ? '. Em ' + (100 + 20 * next.floor) + '% ' + (next.win >= (opts.min ?? 60) ? 'venceria ' + next.win + '%, e as derrotas não compensam' : 'não chega a ' + (opts.min ?? 60) + '%') : '') + '.', 'good');
  }
  return climb(best.floor, best.team);
}
let told = '';
