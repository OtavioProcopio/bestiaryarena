// Caçar com quem cai no mapa e subir a porcentagem dos mapas.
const assert = require('assert');
const { useEngine, board, plano } = require('../ajuda/cenarios');

const FLOORS = 1 << 5;
module.exports = (test) => {
// Sewers dá Rat e Bear. Depois de cada batalha do autoplay o jogo volta ao começo, como no de verdade.
const setup = (h, monsters, more = {}) => h.page.evaluate(({ monsters, more }) => {
  const p = game.ctx.player; p.monsters = monsters.map(([id, g, genes, x]) => mon(id, g, genes, x)); p.daycareSlots = []; p.boardConfigs = {}; p.rooms = more.rooms ?? { r: {} }; game.ctx.board.boardConfig = []; game.ctx.daily = { boostedMap: { roomId: 'nenhum' } };
  state.utils.getBoardMonstersFromRoomId = (id) => (id === 'r' ? [1, 2] : [1]).map((gameId, i) => ({ gameId, tileIndex: 10 + i, level: 5, villain: true, equip: null }));
  game.vence = (t, f) => f <= (more.top ?? 15) && t.some((m) => m.gameId === (more.key ?? m.gameId)); game.andares = [];
  setInterval(() => { const b = game.ctx.board; if (b.gameStarted && game.n !== game.battles) { game.n = game.battles; game.andares.push(b.selectedMap.selectedRoom.id + b.floor); }
    if (b.autoplay.state === 'stopped' && !b.gameStarted) b.autoplay = { state: 'initial', session: { completedRuns: 0 } }; }, 50);
}, { monsters, more });
const allies = async (h) => (await board(h)).allies.map((a) => a.databaseId).sort();
const hunt = (game, x) => ({ do: 'cacar', game, amount: 9, ...x });

test('caçar: leva no time as que caem no mapa e ainda ganham XP, e o teste diz antes se dá', {}, async (h) => {
  await useEngine(h); await setup(h, [['rato', 1, 15, { exp: 5 }], ['urso', 2, 15, { exp: 5 }], ['forte', 7, 20, { exp: 50, tier: 4 }]]);
  await plano(h, [hunt(1)], { start: false }); await h.page.getByLabel('Ajustar Caçar Rat').click(); await h.page.locator('select[name=room]').selectOption('r');
  await h.click('Testar o time'); await h.page.locator('.tested', { hasText: /vence 100% com .*Ganham XP: (Rat e Bear|Bear e Rat)/ }).waitFor({ timeout: 20000 }); assert.equal((await board(h)).starts, 0);
  await h.click('Começar'); await h.says('Autoplay iniciado', 20000); assert.deepEqual(await allies(h), ['rato', 'urso']); await h.click('STOP');
}, { teamSeconds: 1 });
test('caçar: quem chegou ao máximo dá a vaga, e com o time forte ninguém é forçado', {}, async (h) => {
  await useEngine(h); await setup(h, [['rato', 1, 15, { exp: 5 }], ['urso', 2, 15, { exp: 5 }], ['lobo', 7, 15, { exp: 5 }]]);
  await plano(h, [hunt(1, { room: 'r' })]); await h.says('Autoplay iniciado', 20000); assert.deepEqual(await allies(h), ['rato', 'urso']);
  await h.page.evaluate(() => { game.ctx.player = { ...game.ctx.player, monsters: game.ctx.player.monsters.map((m) => (m.id === 'rato' ? { ...m, exp: 35 } : m)) }; });
  await h.says('Time novo em Sewers', 20000); await h.page.waitForFunction(() => game.starts >= 2, null, { timeout: 15000 }); assert.deepEqual(await allies(h), ['lobo', 'urso']); await h.click('STOP');
}, { teamSeconds: 1 });
test('caçar: luta só no mapa que você escolheu', {}, async (h) => {
  await useEngine(h); await setup(h, [['rato', 1, 15, { exp: 5 }]], { rooms: { r: {}, boo: {} } });
  await plano(h, [hunt(1, { room: 'boo' })]); await h.says('Autoplay iniciado', 20000); assert.equal((await board(h)).room, 'boo'); await h.click('STOP');
}, { teamSeconds: 1 });
test('venda: repetida boa que nenhum mapa aberto dá fica, e a cinza sai', {}, async (h) => {
  const list = [['b1', 7, 17, { exp: 5, tier: 3 }], ['b2', 7, 13, { exp: 5 }], ['b3', 7, 5, { exp: 5 }], ['r1', 1, 17, { exp: 5, tier: 3 }], ['r2', 1, 13, { exp: 5 }]];
  await useEngine(h); await setup(h, list); await h.menu('Vender criaturas'); const text = () => h.page.locator('.body .list').innerText();
  assert(/25%/.test(await text()) && (await text()).split('65%').length === 2 && /Rat - 65%/.test(await text()), await text());
}, { sellBelow: 80, protectGenes: 90, sellKeep: 1 });
test('melhor time: dá para usar qualquer um dos mostrados', {}, async (h) => {
  await useEngine(h); await setup(h, [['rato', 1, 15, { exp: 25 }], ['urso', 2, 15, { exp: 25 }], ['lobo', 7, 15, { exp: 25 }]]); await h.menu('Melhor time'); await h.click('Mapa atual'); await h.page.getByText('no motor do jogo').waitFor({ timeout: 20000 });
  const uses = h.page.locator('.teams').getByRole('button', { name: 'Usar este time' }); assert((await uses.count()) >= 2); const card = await h.page.locator('.pickteam').nth(1).evaluate((n) => n.parentElement.innerText);
  await uses.nth(1).click(); await h.says('Time colocado'); assert((await board(h)).allies.length >= 1); assert.equal((await board(h)).starts, 0); assert(card);
}, { teamSeconds: 2 });
test('subir: um andar de cada mapa por vez, até onde o time vence, sem gastar no que não dá', { player: { flagsB: FLOORS } }, async (h) => {
  await useEngine(h); await setup(h, [['rato', 1, 15, { exp: 5 }], ['urso', 2, 15, { exp: 5 }]], { rooms: { r: { floor: 0 }, boo: { floor: 0 }, fim: { floor: 0 } }, top: 2 });
  await plano(h, [{ do: 'subir' }]); await h.says('Subir andares: 6 andar(es)', 60000);
  assert.deepEqual(await h.page.evaluate(() => Object.values(game.ctx.player.rooms).map((x) => x.floor)), [2, 2, 2]);
  const seen = await h.page.evaluate(() => [...new Set(game.andares)]); assert(seen.slice(0, 3).every((x) => x.endsWith('1')) && !seen.some((x) => x.endsWith('3')), seen.join()); await h.says('sem gastar stamina');
}, { teamSeconds: 1 });
test('subir: sem a melhoria Andares explica o que comprar', { player: { flagsB: 0 } }, async (h) => {
  await useEngine(h); await setup(h, [['rato', 1, 15, { exp: 5 }]], { rooms: { r: {}, boo: {}, fim: {} } }); await plano(h, [{ do: 'subir' }]); await h.says('falta comprar a melhoria Andares'); assert.equal((await board(h)).starts, 0);
});
const TASK = { flagsB: FLOORS, questLog: { task: { rank: 23, points: 1, gameId: 2, killCount: 10, resetAt: 0 } } };
test('task: de criatura já masterizada, as batalhas sobem a porcentagem do mapa', { player: TASK }, async (h) => {
  await useEngine(h); await setup(h, [['rato', 1, 15, { exp: 5 }], ['urso', 2, 19, { exp: 50, tier: 4 }]], { rooms: { r: { floor: 0 } }, top: 2 }); await plano(h, [{ do: 'task' }]);
  await h.says('Você já masterizou Bear', 20000); await h.says('venci o andar 2 (140%)', 40000); await h.says('Task de Bear em Sewers', 20000); await h.click('STOP');
}, { teamSeconds: 1 });
test('caçar: você põe quem quiser no time, e o bot completa ou deixa só elas', {}, async (h) => {
  await useEngine(h); await setup(h, [['rato', 1, 15, { exp: 5 }], ['urso', 2, 15, { exp: 5 }], ['fraca', 7, 3, { exp: 1 }], ['outroRato', 1, 9, { exp: 2 }]], { key: 1 }); await h.tab('Caçar');
  const put = async (name, n = 0) => { await h.page.locator('.seat.plus').click(); await h.page.locator('.picker input').fill(name); await h.page.locator('.picker .cell').nth(n).click(); if (await h.page.locator('.picker').count()) await h.page.locator('.seat.plus').click(); };
  await put('#7'); await h.page.locator('.seat', { hasText: '#7' }).waitFor(); await h.hunt('rapido', 1); await h.says('Autoplay iniciado', 20000); assert.deepEqual(await allies(h), ['fraca', 'rato']); await h.says('Caçada terminada', 20000);
  await h.page.locator('input[name=huntOnly]').check(); await h.click('Ver a chance antes'); await h.page.locator('.tested.bad', { hasText: 'vence 0%' }).waitFor({ timeout: 20000 }); const n = (await board(h)).starts;
  await h.click('Caçar mesmo assim'); await h.page.waitForFunction((x) => game.starts > x, n, { timeout: 20000 }); assert.deepEqual(await allies(h), ['fraca']); await h.click('STOP'); await h.page.getByLabel('Tirar #7').click();
  await put('Rat', 1); await put('Rat', 0); assert.equal(await h.page.locator('.seat:not(.plus)').count(), 1); // a mesma espécie troca, não soma
}, { teamSeconds: 1 });
test('pular: luta pulando, só bebe o que você liberou e depois segue no ritmo normal', { longa: 1, stamina: 9 }, async (h) => {
  await useEngine(h); await h.hunt('rapido', 9); await h.says('o limite que você deu', 30000);
  const g = await h.page.evaluate(() => ({ pulos: game.pulos, starts: game.starts, potions: game.calls.filter((c) => c[0] === 'inventory.staminaPotion').length }));
  assert.equal(g.potions, 1); assert.equal(g.pulos, 4); // 9 + 12 de stamina, 5 por batalha
  await h.page.waitForFunction(() => game.ctx.board.mode === 'autoplay' || game.ctx.board.gameStarted === false, null, { timeout: 15000 });
  await h.page.waitForTimeout(1500); assert.equal(await h.page.evaluate(() => game.calls.filter((c) => c[0] === 'inventory.staminaPotion').length), 1);
}, { teamSeconds: 2, skip: 1, skipPotions: 1 });
test('pular: desligado de fábrica, e não aperta se o jogo cobrar mais que 2', { preco: 5 }, async (h) => {
  await useEngine(h); await h.hunt('mapa', 1); await h.says('Batalha iniciada'); assert.equal(await h.page.evaluate(() => game.pulos ?? 0), 0);
  await h.click('STOP'); await h.page.waitForTimeout(2500); await h.page.evaluate(() => { game.ctx.board = { ...game.ctx.board, gameStarted: false, openRewards: false, serverResults: undefined }; });
  await h.page.locator('.chip', { hasText: 'Pular' }).click(); await h.hunt('mapa', 1); await h.says('Pular agora custa 5', 12000); assert.equal(await h.page.evaluate(() => game.pulos ?? 0), 0);
});
test('adiantar: com a batalha rodando, já calcula o andar do próximo mapa', { player: { flagsB: FLOORS } }, async (h) => {
  await useEngine(h); await setup(h, [['rato', 1, 15, { exp: 5 }], ['urso', 2, 15, { exp: 5 }]], { rooms: { r: { floor: 0 }, boo: { floor: 1 }, fim: { floor: 1 } }, top: 9 });
  await h.page.evaluate(() => { const v = game.vence; game.cedo = []; game.vence = (t, f) => { if (game.ctx.board.gameStarted) game.cedo.push(f); return v ? v(t, f) : t.some((m) => m.gameId === 1); }; });
  await plano(h, [{ do: 'subir' }]); await h.page.waitForFunction(() => game.cedo.includes(2), null, { timeout: 20000 });
  assert.equal(await h.page.evaluate(() => game.starts), 1);
}, { teamSeconds: 1 });
};
