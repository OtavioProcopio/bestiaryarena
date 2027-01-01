// Andares, criaturas seladas e despertar.
const assert = require('assert');
const { useEngine, board, plano, steps } = require('../ajuda/cenarios');

const FLOORS = 1 << 5;
module.exports = (test) => {
const ready = (h, floor, top) => h.page.evaluate(({ floor, top }) => {
  const p = game.ctx.player; p.monsters = [mon('rato', 1, 20, { exp: 50, tier: 4 }), mon('urso', 2, 20, { exp: 50, tier: 4 })]; p.rooms = { r: { count: 3, floor } }; p.daycareSlots = []; p.boardConfigs = {}; game.ctx.board.boardConfig = []; game.ctx.daily = { boostedMap: { roomId: 'nenhum' } };
  state.utils.getBoardMonstersFromRoomId = (id) => (id === 'r' ? [{ gameId: 2, tileIndex: 10, level: 5, villain: true, equip: null }] : [{ gameId: 1, tileIndex: 10, level: 5, villain: true, equip: null }]);
  game.vence = (t, f) => f <= top; game.andares = [];
  setInterval(() => { const b = game.ctx.board; if (b.gameStarted && game.n !== game.battles) { game.n = game.battles; game.andares.push(b.floor); }
    if (b.floor >= 11 && game.cair && !b.gameStarted) { game.cair = false; game.ctx.player = { ...game.ctx.player, monsters: [...game.ctx.player.monsters, mon('selo', 2, 8, { exp: 1, tier: 5 })] }; }
    if (b.autoplay.state === 'stopped' && !b.gameStarted) b.autoplay = { state: 'initial', session: { completedRuns: 0 } }; }, 50);
}, { floor, top });
const open = (h) => plano(h, [{ do: 'selada', game: 2, amount: 1 }], { start: false }); const sub = (h) => h.page.locator('.pc .sub').innerText();

test('selada: sobe um andar por vez até onde o time aguenta, repete lá e para quando cai', { player: { flagsB: FLOORS } }, async (h) => {
  await useEngine(h); await ready(h, 9, 12); await open(h); assert.equal(await sub(h), '0 de 1');
  await h.click('Começar'); await h.says('Sewers no andar 12 (340%)', 20000); await h.says('venci o andar 10 (300%)', 20000); await h.says('venci o andar 11 (320%)', 20000);
  await h.page.waitForFunction(() => game.andares.includes(12), null, { timeout: 20000 }); await h.page.evaluate(() => { game.cair = true; }); await h.says('Passo pronto: Selada de Bear', 20000);
  const floors = await h.page.evaluate(() => game.andares); assert.deepEqual([...new Set(floors)], [10, 11, 12]); assert.equal((await h.calls()).length, 0);
}, { teamSeconds: 1 });
test('selada: se só dá para vencer o andar 11 de vez em quando, abre ele uma vez e para', { player: { flagsB: FLOORS } }, async (h) => {
  await useEngine(h); await ready(h, 9, 10); await h.page.evaluate(() => { let n = 0; game.vence = (t, f) => f < 11 || (f === 11 && n++ % 20 < 9); }); await open(h);
  await h.click('Começar'); await h.says('venci o andar 11 (320%)', 40000); await h.says('Abri o andar 11 (320%) de Sewers', 20000);
  const floors = await h.page.evaluate(() => game.andares); assert.deepEqual([...new Set(floors)], [10, 11]); assert.equal((await h.calls()).length, 0);
}, { teamSeconds: 1 });
test('selada: quando o time não passa do 10, diz até onde chega e o que falta, sem lutar', { player: { flagsB: FLOORS } }, async (h) => {
  await useEngine(h); await ready(h, 9, 10); await h.page.evaluate(() => { game.ctx.player.monsters[0] = mon('rato', 1, 20, { exp: 30, tier: 0 }); game.vence = (t, f) => f < 11 || t.some((m) => m.gameId === 1 && m.level >= 50); }); await open(h);
  await h.click('Começar'); await h.says('segura até o andar 10 (300%)', 40000); await h.says('Rat: do nível 30 ao', 5000); assert.equal((await board(h)).starts, 0);
}, { teamSeconds: 1 });
test('selada: sem a melhoria Andares, diz o que comprar e não começa', { player: { flagsB: 0 } }, async (h) => {
  await useEngine(h); await ready(h, 0, 15); await open(h); assert.equal(await sub(h), 'Por enquanto não dá: falta comprar a melhoria Andares'); await h.click('Começar'); await h.says('Nada do plano dá para fazer agora'); assert.equal((await board(h)).starts, 0);
});
test('andar: os outros objetivos voltam ao primeiro andar antes de lutar', { player: { flagsB: FLOORS } }, async (h) => {
  await useEngine(h); await ready(h, 9, 0); await h.page.evaluate(() => { game.ctx.board.floor = 9; game.ctx.player.monsters[0] = mon('rato', 1, 12, { exp: 5, tier: 0 }); });
  await plano(h, [{ do: 'upar', who: ['rato'] }]); await h.says('Autoplay iniciado', 20000); assert.equal(await h.page.evaluate(() => game.ctx.board.floor), 0); await h.click('STOP');
}, { teamSeconds: 1 });
test('despertar: mostra o que falta na conta, a selada que serve e a melhor injeção', { player: { flagsB: FLOORS } }, async (h) => {
  await useEngine(h); await ready(h, 9, 15); await h.page.evaluate(() => { const p = game.ctx.player; state.utils.expAtLevel = (l) => l; p.monsters.push(mon('s1', 1, 10, { exp: 50, tier: 5 }), mon('desp', 1, 12, { exp: 60, tier: 6, hp: 5 })); });
  await h.menu('Despertar e seladas'); const text = await h.page.locator('.win.front .body').innerText();
  for (const t of ['✓ Andares', '○ Despertar: falta comprar', 'PRONTA para despertar', '+5 pontos por 5.000 de gold', 'falta uma selada, que cai em Sewers']) assert(text.replace(/\s+/g, ' ').includes(t), t + ' | ' + text);
  await h.page.locator('.step', { hasText: 'Bear 100%' }).locator('button', { hasText: /selada/i }).click(); const [step] = await steps(h); assert.deepEqual([step.do, step.game], ['selada', 2]);
});
test('proteção: Gazer nunca entra na venda, mesmo sem trava e com genes baixos', {}, async (h) => {
  await useEngine(h); await h.page.evaluate(() => { const old = state.utils.getMonster; state.utils.getMonster = (id) => (id === 9 ? { metadata: { name: 'Mystic Gazer', baseStats: { hp: 1 } } } : old(id)); const p = game.ctx.player; p.monsters = [mon('g1', 9, 1, { exp: 5, tier: 0 }), mon('g2', 9, 2, { exp: 5, tier: 0 }), mon('ruim', 1, 1, { exp: 5, tier: 0 }), mon('bom', 1, 9, { exp: 5, tier: 0 })]; p.daycareSlots = []; p.boardConfigs = {}; game.ctx.board.boardConfig = []; });
  await h.menu('Vender criaturas'); const text = await h.page.locator('.win.front').innerText(); assert(!text.includes('Gazer'), text); assert(text.includes('Rat'), text);
});
};
