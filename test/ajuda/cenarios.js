// Situações prontas para os testes: motor falso, rebanho de criaturas e deck realista.
const fs = require('fs');
const path = require('path');
const assert = require('assert');

const realistic = (() => {
  // Deck inventado do otimizador, no formato do estado do jogo.
  const d = JSON.parse(fs.readFileSync(path.join(__dirname, '../../otimizador/dados/deck-exemplo.json'), 'utf8'));
  d.criaturas.forEach((c, i) => { c.gameId = i + 1; });
  return { names: Object.fromEntries(d.criaturas.map((c) => [c.gameId, c.nome])), monsters: d.criaturas.map((c) => ({ ...c, ...c.genes })), equips: [] };
})();

async function useRealistic(h, withMap) {
  await h.page.evaluate(({ x, withMap }) => {
    Object.assign(game.ctx.player, { monsters: x.monsters, equips: x.equips });
    state.utils.getMonster = (id) => ({ metadata: { name: x.names[id] } }); state.utils.ROOMS = !withMap ? [] : [{ id: 'r', type: 'single', isUnlocked: () => true, maxTeamSize: 5, staminaCost: 3, file: { data: { hitboxes: Array(165).fill(false), blocked: [] } } }];
    game.antes = JSON.stringify([game.ctx.board.mode, game.ctx.board.boardConfig]);
  }, { x: realistic, withMap });
}

const boardNow = (h) => h.page.evaluate(() => ({ igual: JSON.stringify([game.ctx.board.mode, game.ctx.board.boardConfig]) === game.antes, fighting: game.ctx.board.gameStarted, stamina: game.stamina, starts: game.starts, modes: game.modes || [], calls: game.calls.length }));

async function calcAndTry(h) {
  await useRealistic(h, true); await h.menu('Melhor time'); assert(await h.page.locator('button.try').first().isDisabled());
  await h.click('Mapa atual'); await h.page.getByText('Pronto. Ordem').waitFor(); await h.click('Testar no sandbox');
}

// Motor FALSO, com a mesma forma dos módulos do jogo: vence quem tem Rat, e mais rápido na casa 3.
async function useEngine(h, foeWins) {
  await h.page.evaluate((foeWins) => {
    const u = state.utils;
    u.expToCurrentLevel = (exp) => Math.min(50, exp); u.expAtLevel = (l) => l;
    u.ROOMS = ['r', 'boo', 'fim'].map((id, i) => ({ id, type: 'single', staminaCost: 3, hidden: i ? () => false : undefined, isUnlocked: (p) => !i || !!p.rooms[['r', 'boo'][i - 1]] }));
    u.ROOMS.push({ id: 'dlc', type: 'single', staminaCost: 1, hidden: () => true, isUnlocked: () => true }, { id: 'raid', type: 'single', raid: true, staminaCost: 1, isUnlocked: () => true }); u.ROOM_NAME.fim = 'Final';
    game.ctx.player.rooms = {};
    u.getBoardMonstersFromRoomId = () => [{ gameId: 1, tileIndex: 10, level: 5, villain: true, equip: null }];
    class Base { constructor(o) { this.o = o; this.tickEngine={ t: 0, _advanceTick: () => { if (++this.tickEngine.t >= this.end()) this.done(this.wins() ? 'nonVillains' : 'villains'); }, getCurrentTick: () => this.tickEngine.t }; this.grid = { actors: [] }; } }
    window.lutas = 0;
    class World extends Base {
      setupGameMap() {} onGameStart = { publish() {} }; onGameEnd = { once: (f) => { this.done = f; return () => {}; } }; unsubscribeTickEngine() { lutas++; } calculateExtraRankPoints() { return 0; }
      spawnMonster(m) { const a = { m, villany: { wasSpawnVillain: m.villain }, tags: new Set(), hp: { max: 10, isAlive: true, getPercent: () => 1 } }; this.grid.actors.push(a); return a; }
      mine() { return this.grid.actors.filter((a) => !a.m.villain).map((a) => a.m); }
      wins() { return game.vence ? game.vence(this.mine(), this.o.floor) : !foeWins && this.mine().some((m) => m.gameId === 1); } end() { return this.mine().some((m) => m.tileIndex === 3) ? 5 : 20; }
    }
    const f = (words) => new Function('/* ' + words + ' */');
    const mods = {
      a: [f('this.serverPlay= this.spawnMonster='), { Base }], b: [f('super({... resolveMonster: resolveEquipment:'), { World }],
      c: [{ toString: 0 }, { x: u.expToCurrentLevel, Fc: { hp: 1 }, nbd: { maxByTier: [30, 35, 40, 45, 50, 50, 99] }, jsQ: (tier) => tier === 6 }],
      d: [f('floorFiles: maxGameDurationTicks:'), { r: u.ROOMS, aD: () => ({ maxTeamSize: 2, maxGameDurationTicks: 100, [game.rei ? 'terrain' : 'file']: { data: { hitboxes: Array.from({ length: 165 }, (_, i) => i > 20), blocked: [0, 1, 2] } } }) }],
      e: [f('aliveCount: maxTeamSize: "S+"'), { yk: (x) => x.aliveCount, tE: () => 'S' }], g: [f('sacrificeCount: Invalid current tier'), { DG: () => 1 }],
      h: [f('"rarity-5" "rarity-1"'), { _e: (n) => (n >= 80 ? 5 : n >= 70 ? 4 : n >= 60 ? 3 : n >= 50 ? 2 : 1) }]
    };
    mods.c[0] = eval('(function () { ' + 'const x = ' + u.expToCurrentLevel.toString() + '; })');
    const load = (id) => mods[id][1]; load.m = Object.fromEntries(Object.entries(mods).map(([k, v]) => [k, v[0]]));
    window.webpackChunk_N_E = { push: (probe) => probe[2](load), indexOf: () => -1 };
  }, foeWins);
}

const board = (h) => h.page.evaluate(() => ({ mode: game.ctx.board.mode, room: game.ctx.board.selectedMap.selectedRoom.id, allies: game.ctx.board.boardConfig.filter((b) => b.type === 'player'), stamina: game.stamina, starts: game.starts }));

const herd = (h, extra) => h.page.evaluate((extra) => {
  const p = game.ctx.player; p.monsters = [mon('slime', 1, 17, { exp: 45, tier: 3 }), mon('am1', 1, 16.2, { exp: 5 }), mon('am2', 1, 16.6, { exp: 5 }), mon('roxa', 1, 15, { exp: 5 }), mon('trancada', 1, 16.1, { exp: 5, locked: true }), mon('urso', 2, 12, { exp: 20, tier: 0 }), ...(extra || [])];
  if (extra) p.monsters = p.monsters.filter((m) => m.id !== 'am2'); p.boardConfigs = {}; p.daycareSlots = []; game.ctx.board.boardConfig = [];
}, extra);

const DICE = { stamina1: 0, diceManipulator1: 900, diceManipulator2: 0, diceManipulator3: 0, diceManipulator4: 0, diceManipulator5: 5 };

// Põe estes passos no plano e liga o mod de novo, como quem voltou à página. Depois é só clicar em Começar.
// Os automáticos que o plano liga sozinho só entram com helps: true, para o teste não medir duas coisas.
const HELPS = { allowSell: 0, allowEvolve: 0, allowPotion: 0, allowFuse: 0, allowOpen: 0, allowCare: 0 };
async function plano(h, steps, { helps = false, start = true } = {}) {
  await h.page.evaluate(({ steps, set }) => {
    localStorage.setItem('bestiarybot-ng-plano', JSON.stringify({ steps: steps.map((s, i) => ({ id: 'x' + i, who: [], ...s })), gone: [], made: true, own: 1 }));
    localStorage.setItem('bestiarybot-ng', JSON.stringify({ ...JSON.parse(localStorage.getItem('bestiarybot-ng')), ...set }));
  }, { steps, set: { ...(!helps && HELPS), ...h.cfg } });
  await h.load();
  if (start) await h.click('Começar');
}
const master = (id, x) => ({ do: 'masterizar', who: [id], ...x });
const up = (who, x) => ({ do: 'upar', who: [].concat(who), ...x });
// Depois que o autoplay para, o jogo volta sozinho ao estado inicial.
const idle = (h) => h.page.evaluate(() => { setInterval(() => { if (game.ctx.board.autoplay.state === 'stopped' && !game.ctx.board.gameStarted) game.ctx.board.autoplay = { state: 'initial', session: { completedRuns: 0 } }; }, 50); });
const steps = (h) => h.page.evaluate(() => JSON.parse(localStorage.getItem('bestiarybot-ng-plano')).steps);
module.exports = { plano, master, up, idle, steps, realistic, useRealistic, boardNow, calcAndTry, useEngine, board, herd, DICE };
