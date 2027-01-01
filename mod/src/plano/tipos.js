// O que cada tipo de passo é: nome, ícone, o que dá para ajustar, em que ponto está e como roda.
import { TOP, floorName, hasFloors, reached } from '../batalha/andares.js';
import { farmBest } from '../batalha/farmar.js';
import { huntMap, roomOf } from '../batalha/cacada.js';
import { clearRooms, pendingRooms, tooHard } from '../batalha/fases.js';
import { data } from '../historico/batalhas.js';
import { cfg } from '../nucleo/config.js';
import { RARITY_NAMES } from '../nucleo/constantes.js';
import { estado } from '../nucleo/estado.js';
import { shortExp } from '../nucleo/formato.js';
import { openRooms, player, roomName, speciesName } from '../nucleo/jogo.js';
import { farmPotions, potionLeft } from '../objetivos/estamina.js';
import { itemTitle, spotsFor } from '../objetivos/objetivos.js';
import { farmSealed, sealedOf } from '../objetivos/seladas.js';
import { climbRooms, climbable } from '../objetivos/subir.js';
import { huntAndClimb } from '../objetivos/task.js';
import { huntSpot, taskState } from '../roteiro/caca.js';
import { BOOSTED, boostedRoom, roomFor } from '../treino/escolhido.js';
import { localPicker } from '../treino/da-sala.js';
import { trainGroup } from '../treino/grupo.js';
import { planOf } from '../treino/maestria.js';
import { masterFully } from '../treino/treino.js';
import { savePlan } from './plano.js';

const find = (id) => player().monsters.find((m) => m.id === id);
const levelOf = (m) => globalThis.state.utils.expToCurrentLevel(m.exp);
export const names = (step) => {
  const list = step.who.map(find).filter(Boolean).map((m) => speciesName(m) + (m.shiny ? ' shiny' : ''));
  return list.length > 3 ? list.slice(0, 2).join(', ') + ' e mais ' + (list.length - 2) : list.join(list.length === 2 ? ' e ' : ', ').replace(/, ([^,]*)$/, ' e $1');
};
const real = (room) => (room === BOOSTED ? boostedRoom()?.id ?? '' : room);
const where = (step) => (step.room === BOOSTED ? 'no boosted do dia' : step.room ? 'em ' + roomName(step.room) : '');
const join = (...parts) => parts.filter(Boolean).join(' · ');
const gone = { wait: 'a criatura não está mais no bestiário' };

// Upar: quem ainda não chegou ao nível pedido. Passar do máximo do tier só masterizando.
const goalOf = (step, x) => Math.min(step.until || x.cap, x.cap);
export const growing = (step) => step.who.map(planOf).filter((x) => x && x.expLeft > 0 && x.level < goalOf(step, x));

// Conta o que caiu desde que o passo começou; o que já tinha caído antes de um STOP continua valendo.
async function collect(step, own, enough, run, seen = () => 0) {
  const base = step.got;
  const start = own();
  const since = Date.now();
  const done = () => {
    const n = base + Math.max(0, own() - start, seen(since));
    if (n !== step.got) { step.got = n; savePlan(); }
    return n >= step.amount || enough();
  };
  try { await run(done); } finally { done(); }
}
const kept = (step) => ({ text: Math.min(step.got, step.amount) + ' de ' + step.amount, part: step.got / step.amount, done: step.got >= step.amount });
const farm = (what, name) => (step, { status, mine, enough }) => collect(step, () => estado.battles, enough, (done) => farmBest({ spots: spotsFor({ what }), done, what: name, status, mine, max: Infinity }));
const battles = (step) => ({ ...kept(step), text: Math.min(step.got, step.amount) + ' de ' + step.amount + ' batalhas' });

export const TYPES = {
  masterizar: {
    icon: 'star-tier-4', name: 'Masterizar', why: 'Caça, sobe o tier e upa, em ciclo, até o tier 4 nível 50.', fields: ['who', 'room', 'at', 'tier', 'dice'], one: true,
    title: (s) => 'Masterizar ' + (names(s) || 'criatura'),
    view(s) {
      const x = planOf(s.who[0]);
      if (!x) return gone;
      const end = s.until ? 'até o tier ' + s.until : 'até o tier 4 nível 50';
      if (x.done || (s.until && x.tier >= s.until)) return { text: 'pronta: tier ' + x.tier + ', nível ' + x.level, done: true, part: 1 };
      const need = x.need - x.missing;
      const now = x.ready ? 'tier' : x.expLeft ? 'xp' : 'copias';
      return {
        text: join(now === 'xp' ? 'falta ' + shortExp(x.expLeft) + ' de XP' : now === 'copias' ? 'falta' + (x.missing > 1 ? 'm ' : ' ') + x.missing + ' cópia' + (x.missing > 1 ? 's ' : ' ') + RARITY_NAMES[x.rarity] + (x.missing > 1 ? 's' : '') : 'pronta para subir', end, where(s), s.at >= 0 && 'em ' + (100 + 20 * s.at) + '%', s.dice && 'usa dados'),
        part: (x.tier * 10 + Math.min(10, 10 * x.level / x.cap)) / 50,
        // O ciclo deste tier: as cópias caem enquanto ela upa; com os dois prontos, sobe e recomeça.
        cycle: [
          { key: 'copias', icon: 'creature', name: x.tier < 4 ? 'Caçar ' + need + '/' + x.need + ' ' + RARITY_NAMES[x.rarity] + 's' : 'Cópias', ok: !x.missing, now: now === 'copias' },
          { key: 'xp', icon: 'up', name: 'Upar ' + x.level + '/' + x.cap, ok: !x.expLeft, now: now === 'xp' },
          { key: 'tier', icon: 'star-tier-' + Math.max(1, Math.min(4, x.tier + 1)), name: x.tier < 4 ? 'Subir ao tier ' + (x.tier + 1) : 'Tier 4', ok: x.tier >= 4, now: now === 'tier' }
        ]
      };
    },
    async run(s, { status, mine, enough }) {
      estado.dice = !!s.dice;
      try { await masterFully(s.who[0], status, mine, s.room, { enough, max: Infinity }); } finally { estado.dice = false; }
    }
  },
  upar: {
    icon: 'up', name: 'Upar', why: 'Só XP: não consome cópias. Leva o máximo de criaturas juntas.', fields: ['who', 'room', 'at', 'level'],
    title: (s) => 'Upar ' + (names(s) || 'criaturas'),
    view(s) {
      const list = s.who.map(planOf).filter(Boolean);
      if (!s.who.some(find)) return { ...gone, wait: 'escolha uma criatura' };
      const left = growing(s);
      const over = s.until && list.some((x) => x.cap < s.until);
      const [near] = [...left].sort((a, b) => a.expLeft - b.expLeft);
      const part = list.length ? list.reduce((sum, x) => sum + Math.min(1, x.level / goalOf(s, x)), 0) / list.length : 1;
      return { text: join(near ? speciesName(near.m) + ' ' + near.level + '/' + goalOf(s, near) : 'todas no nível', s.until ? 'até o nível ' + s.until + (over ? ' ou o máximo do tier' : '') : 'até o máximo do tier', where(s)), done: !left.length, part };
    },
    async run(s, { status, mine, enough }) {
      const only = new Set(growing(s).map((x) => x.m.id));
      // Chegar ao máximo do tier o próprio treino já resolve. Aqui, só o nível que você pediu antes dele.
      const reached = () => !!s.until && [...only].map(planOf).some((x) => x?.expLeft > 0 && x.level >= goalOf(s, x));
      // O time fica guardado pelo passo: quando uma chega lá, outra entra no lugar, sem procurar tudo de novo.
      const over = new Set(s.who.filter((id) => !only.has(id)));
      await trainGroup(status, mine, () => enough() || reached(), { only, over, room: roomFor(s.room), key: 'passo:' + [...s.who].sort().join('+') + ':' + s.room });
    }
  },
  mapa: {
    icon: 'map', name: 'Caçar num mapa', why: 'Você escolhe o mapa, a porcentagem e quantas batalhas.', fields: ['room', 'at', 'team', 'amount'], amount: 50, unit: 'batalhas',
    title: (s) => 'Caçar em ' + (s.room ? roomName(s.room) : '...') + (s.at > 0 ? ' ' + (100 + 20 * s.at) + '%' : '') + (s.who.length ? ' com ' + names(s) : ''),
    view: (s) => (!s.room ? { wait: 'escolha o mapa' } : !roomOf(s.room) ? { wait: 'este mapa não está aberto' } : battles(s)),
    run: (s, { status, mine, enough }) => collect(s, () => estado.battles, enough, (done) => huntMap({ room: s.room, at: s.at, team: s.team, who: s.who }, status, mine, done))
  },
  cacar: {
    icon: 'creature', name: 'Caçar criatura', why: 'Junta cópias de uma espécie, sua ou que você ainda não tem.', fields: ['game', 'room', 'at', 'amount'], amount: 5, unit: 'caírem',
    title: (s) => 'Caçar ' + (s.game ? speciesName({ gameId: s.game }) : 'criatura'),
    view(s) {
      if (!s.game) return { wait: 'escolha a espécie' };
      const [spot] = spotsFor({ what: 'criatura', id: s.game, room: real(s.room) });
      return { ...kept(s), ...(!spot && { wait: 'nenhum mapa aberto dá' }), text: join(Math.min(s.got, s.amount) + ' de ' + s.amount, spot && 'em ' + roomName(spot.room.id)) };
    },
    async run(s, { status, mine, enough }) {
      const id = s.game;
      estado.hunting = id;
      const own = () => player().monsters.filter((m) => m.gameId === id).length;
      try {
        await collect(s, own, enough, (done) => farmBest({ spots: spotsFor({ what: 'criatura', id, room: real(s.room) }), picker: localPicker(status, mine), done, what: 'caçar ' + speciesName({ gameId: id }), status, mine, max: Infinity }), (since) => data.batalhas.filter((b) => b.t >= since && b.d?.g === id).length);
      } finally { estado.hunting = null; }
    }
  },
  selada: {
    icon: 'star-tier-sealed', name: 'Caçar selada', why: 'Para despertar. Só cai do andar 11 para cima.', fields: ['game', 'amount'], amount: 1, unit: 'caírem',
    title: (s) => 'Selada de ' + (s.game ? speciesName({ gameId: s.game }) : 'criatura'),
    view: (s) => (!s.game ? { wait: 'escolha a espécie' } : !hasFloors() ? { wait: 'falta comprar a melhoria Andares' } : !spotsFor({ what: 'selada', id: s.game }).length ? { wait: 'nenhum mapa aberto dá' } : kept(s)),
    run: (s, { status, mine, enough }) => collect(s, () => sealedOf(s.game).length, enough, (done) => farmSealed({ gameId: s.game, amount: s.amount - s.got, status, mine, enough: done }))
  },
  item: {
    icon: 'equips', name: 'Farmar item', why: 'Um equipamento que cai em mapa aberto.', fields: ['game', 'room', 'amount'], amount: 1, unit: 'caírem',
    title: (s) => 'Farmar ' + (s.game ? itemTitle(s.game) : 'item'),
    view: (s) => (!s.game ? { wait: 'escolha o item' } : { ...kept(s), ...(!spotsFor({ what: 'item', id: s.game }).length && { wait: 'nenhum mapa aberto dá hoje' }) }),
    run: (s, { status, mine, enough }) => collect(s, () => player().equips.filter((e) => e.gameId === s.game).length, enough, (done) => farmBest({ spots: spotsFor({ what: 'item', id: s.game, room: real(s.room) }), done, what: 'farmar ' + itemTitle(s.game), status, mine, max: Infinity }))
  },
  task: {
    icon: 'quest', name: 'Task de caça', why: 'Faz a task, entrega e pega a próxima. Fica na fila e só entra quando há task.', fields: [],
    title: () => { const t = taskState(); return t?.gameId ? 'Task: caçar ' + t.name : 'Task de caça'; },
    view() {
      const t = taskState();
      if (!t) return { wait: 'falta liberar as tasks na loja' };
      if (!t.gameId || t.done) return { wait: 'esperando a próxima task' };
      const spot = huntSpot(t.gameId);
      return { text: join(t.kills + ' de ' + t.need, spot && 'em ' + roomName(spot.room.id)), part: t.kills / t.need, ...(!spot && { wait: 'nenhum mapa aberto tem ' + t.name }) };
    },
    run: (s, { status, mine, enough }) => huntAndClimb(status, mine, enough)
  },
  zerar: {
    icon: 'map', name: 'Zerar mapas', why: 'Vence os mapas que faltam. Cada um abre outros.', fields: [],
    title: () => 'Zerar mapas',
    view() {
      const list = pendingRooms();
      const [next] = list;
      return next ? { text: list.length + ' por zerar · próximo: ' + roomName(next.id), ...(list.every((r) => tooHard.has(r.id)) && { wait: 'falta força para ' + roomName(next.id) }) } : { text: 'nenhum por zerar', done: true };
    },
    run: (s, { mine, enough }) => clearRooms(mine, enough)
  },
  subir: {
    icon: 'floors', name: 'Subir a porcentagem', why: 'Um andar por vez, de sala em sala. Mais alto, mais chance de shiny e de selada.', fields: ['room', 'floor'],
    title: (s) => (s.room && s.room !== BOOSTED ? 'Subir ' + roomName(s.room) : 'Subir as salas'),
    view(s) {
      if (!hasFloors()) return { wait: 'falta comprar a melhoria Andares' };
      const top = s.until || Math.min(TOP, cfg.climbTo);
      const all = openRooms().filter((r) => (!s.room || r.id === s.room) && reached(r.id) >= 0);
      const left = all.filter((r) => reached(r.id) < top);
      if (!left.length) return { text: 'até o ' + floorName(top), done: true, part: 1 };
      const [next] = climbable({ room: s.room, top });
      return { text: next ? join(roomName(next.id) + ' no ' + floorName(reached(next.id) + 1), 'até o ' + top) : '', part: all.reduce((sum, r) => sum + Math.min(top, reached(r.id)), 0) / (all.length * top), ...(!next && { wait: 'nenhum time aguenta o próximo andar' }) };
    },
    run: (s, { status, mine, enough }) => climbRooms(status, mine, enough, { room: s.room, top: s.until || undefined })
  },
  pocoes: { icon: 'stamina3', name: 'Farmar poções', why: 'Alterna task de caça e treino, que é o que mais devolve stamina.', fields: ['amount'], amount: 50, unit: 'batalhas', title: () => 'Farmar poções', view: (s) => ({ ...battles(s), text: join(battles(s).text, potionLeft()?.text) }), run: (s, { status, mine, enough }) => collect(s, () => estado.battles, enough, (done) => farmPotions(status, mine, done)) },
  gold: { icon: 'goldpile', name: 'Farmar gold', why: 'No mapa que mais rende para você, contando a venda do que cai.', fields: ['amount'], amount: 50, unit: 'batalhas', title: () => 'Farmar gold', view: battles, run: farm('gold', 'farmar gold') },
  poeira: { icon: 'dust', name: 'Farmar poeira', why: 'Para melhorar os itens.', fields: ['amount'], amount: 50, unit: 'batalhas', title: () => 'Farmar poeira', view: battles, run: farm('poeira', 'farmar poeira') },
  boosted: { icon: 'boosted-map', name: 'Mapa boosted', why: 'O boosted do dia dá genes melhores.', fields: ['amount'], amount: 30, unit: 'batalhas', title: () => 'Mapa boosted do dia', view: (s) => ({ ...battles(s), ...(!spotsFor({ what: 'boosted' }).length && { wait: 'o boosted de hoje não está aberto' }) }), run: farm('boosted', 'mapa boosted') }
};

// Em que ponto o passo está: { text, part, done, wait, cycle }. wait: por que ele não roda agora.
export function viewOf(step) {
  try { return { text: '', ...TYPES[step.do].view(step) }; } catch (_) { return { text: '', wait: 'não consegui ler agora' }; }
}
export const knownLevel = (id) => { const m = find(id); return m ? levelOf(m) : 0; };
