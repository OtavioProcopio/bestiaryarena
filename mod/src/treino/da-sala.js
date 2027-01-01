// Farmar levando no time as criaturas que caem no próprio mapa: elas ganham XP enquanto as cópias caem.
import { percentOf, readyTeam, searchTeams } from '../batalha/times.js';
import { gaveUp, giveUp, recall, remember, world } from '../batalha/memoria.js';
import { speciesIn } from '../historico/chances.js';
import { cfg } from '../nucleo/config.js';
import { Halt } from '../nucleo/erros.js';
import { big } from '../nucleo/formato.js';
import { player, roomName, speciesName } from '../nucleo/jogo.js';
import { learnerWorth } from './escolhido.js';
import { fillGaps, learnersNow } from './grupo.js';
import { xpOf } from './xp.js';

// As suas que caem neste mapa e ainda ganham XP: a principal de cada espécie.
function locals(roomId) {
  const drops = speciesIn(roomId);
  return learnersNow(true).filter((x) => drops.has(x.m.gameId)).map((x) => x.m);
}
const whoOf = (roomId) => locals(roomId).map((m) => m.id).sort().join('+');

// O time com o máximo delas que ainda vence. As vagas que sobram vão para outras que ganham XP. null = não dá.
// closest: recebe a melhor chance encontrada levando pelo menos uma delas, para dizer o quanto falta.
async function localTeam(room, status, mine, closest = () => {}) {
  const mates = locals(room.id);
  if (!mates.length) return null;
  const ids = new Set(mates.map((m) => m.id));
  const worth = learnerWorth();
  const count = (t) => t.criaturas.reduce((sum, c) => sum + (ids.has(c.id) ? worth.get(c.id) || 0 : 0), 0);
  const key = 'sala:' + room.id;
  const sign = world() + '/' + whoOf(room.id);
  const growing = new Set(learnersNow(true).map((x) => x.m.id));
  const old = await recall(key, cfg.masterChance, mine);
  if (old && count(old.team)) return fillGaps(room, old.team, growing, mine, ids);
  if (gaveUp(key, sign)) return null;
  // A formação que já ganha aqui, trocando quem não aprende por quem cai neste mapa.
  const base = await readyTeam(room.id, mine, { min: cfg.masterChance });
  const swapped = base && await fillGaps(room, base, ids, mine, ids);
  if (swapped && count(swapped)) { remember(key, room.id, swapped, sign); return swapped; }
  status('Procurando um time em ' + roomName(room.id) + ' com ' + mates.map(speciesName).join(' e ') + '...');
  const { teams } = await searchTeams(room.id, 'velocidade', () => {}, mine, { seconds: Math.max(2, Math.round(cfg.teamSeconds / 2)), quick: true, learners: new Map(mates.map((m) => [m.id, worth.get(m.id) || 0])) });
  const [best] = teams.filter((t) => percentOf(t) >= cfg.masterChance && count(t)).sort((a, b) => count(b) - count(a) || b.vitoria - a.vitoria);
  if (!best) { giveUp(key, room.id, sign); closest(Math.max(0, ...teams.filter(count).map(percentOf))); return null; }
  const team = await fillGaps(room, best, growing, mine, ids);
  remember(key, room.id, team, sign);
  return team;
}

// Para farmBest: next procura o time, e stale diz que quem estava aprendendo mudou (chegou ao máximo ou subiu de tier).
export function localPicker(status, mine) {
  let who = null;
  return {
    next: async (room) => { const team = await localTeam(room, status, mine); who = whoOf(room.id); return team; },
    stale: (room) => who !== null && who !== whoOf(room.id)
  };
}

// O que esperar, sem lutar no jogo.
export async function tryLocal(room, status, mine) {
  const mates = locals(room.id);
  const drops = [...speciesIn(room.id)];
  const names = drops.map((gameId) => speciesName({ gameId })).join(', ');
  const name = roomName(room.id);
  if (!mates.length) {
    const own = player().monsters.some((m) => drops.includes(m.gameId));
    throw new Halt(name + ' dá ' + names + '. ' + (own ? 'As suas já estão no nível máximo do tier e não ganhariam XP.' : 'Você ainda não tem nenhuma delas.') + ' Vou com o time mais forte.');
  }
  let near = 0;
  const team = await localTeam(room, status, mine, (n) => { near = n; });
  if (!team) return name + ': levando ' + mates.map(speciesName).join(' ou ') + ', o melhor time vence ' + near + '% e o mínimo é ' + cfg.masterChance + '%. Ao Começar, vou com o mais forte. O mínimo muda em Configurações.';
  const growing = new Set(learnersNow(true).map((x) => x.m.id));
  const up = team.criaturas.filter((c) => growing.has(c.id));
  return name + ': vence ' + percentOf(team) + '% com ' + team.criaturas.map((c) => c.nome + ' nv ' + c.nivel).join(', ') + '. Ganham XP: ' + up.map((c) => c.nome).join(' e ') + ', ~' + big(Math.round(xpOf(room.id))) + ' cada por vitória.';
}
