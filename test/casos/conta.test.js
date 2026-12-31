// Farmar com quem cai no mapa, subir a porcentagem dos mapas e evoluir a conta.
const assert = require('assert');
const { useEngine, board, farm } = require('../ajuda/cenarios');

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
const openTile = (h, name) => h.page.locator('.big', { hasText: name }).click();

test('farmar: leva no time as que caem no mapa e ainda ganham XP, e o teste diz antes se dá', {}, async (h) => {
  await useEngine(h); await setup(h, [['rato', 1, 15, { exp: 5 }], ['urso', 2, 15, { exp: 5 }], ['forte', 7, 20, { exp: 50, tier: 4 }]]);
  await openTile(h, 'Farmar'); await farm(h, 'criatura'); assert(/Sewers, com Bear/.test(await h.page.locator('select[name=farmRoom]').innerText()));
  await h.click('Testar sem gastar stamina'); await h.page.locator('.tested', { hasText: /vence 100% com .*Ganham XP: (Rat e Bear|Bear e Rat)/ }).waitFor({ timeout: 20000 }); assert.equal((await board(h)).starts, 0);
  await h.click('Começar'); await h.says('Autoplay iniciado', 20000); assert.deepEqual(await allies(h), ['rato', 'urso']); await h.click('STOP');
}, { teamSeconds: 1 });
test('farmar: quem chegou ao máximo dá a vaga, e com o time forte ninguém é forçado', {}, async (h) => {
  await useEngine(h); await setup(h, [['rato', 1, 15, { exp: 5 }], ['urso', 2, 15, { exp: 5 }], ['lobo', 7, 15, { exp: 5 }]]);
  await openTile(h, 'Farmar'); await farm(h, 'criatura'); await h.page.locator('select[name=farmRoom]').selectOption('r'); await h.click('Começar'); await h.says('Autoplay iniciado', 20000); assert.deepEqual(await allies(h), ['rato', 'urso']);
  await h.page.evaluate(() => { game.ctx.player = { ...game.ctx.player, monsters: game.ctx.player.monsters.map((m) => (m.id === 'rato' ? { ...m, exp: 35 } : m)) }; });
  await h.says('Time novo em Sewers', 20000); await h.page.waitForFunction(() => game.starts >= 2, null, { timeout: 15000 }); assert.deepEqual(await allies(h), ['lobo', 'urso']); await h.click('STOP');
}, { teamSeconds: 1 });
test('farmar: luta só no mapa que você escolheu', {}, async (h) => {
  await useEngine(h); await setup(h, [['rato', 1, 15, { exp: 5 }]], { rooms: { r: {}, boo: {} } }); await openTile(h, 'Farmar'); await farm(h, 'criatura');
  await h.page.locator('select[name=farmRoom]').selectOption('boo'); await h.click('Começar'); await h.says('Autoplay iniciado', 20000); assert.equal((await board(h)).room, 'boo'); await h.click('STOP');
}, { teamSeconds: 1 });
test('venda: repetida boa que nenhum mapa aberto dá fica, e a cinza sai', {}, async (h) => {
  const list = [['b1', 7, 17, { exp: 5, tier: 3 }], ['b2', 7, 13, { exp: 5 }], ['b3', 7, 5, { exp: 5 }], ['r1', 1, 17, { exp: 5, tier: 3 }], ['r2', 1, 13, { exp: 5 }]];
  await useEngine(h); await setup(h, list); await h.menu('Vender criaturas...'); const text = () => h.page.locator('.body .list').innerText();
  assert(/25%/.test(await text()) && (await text()).split('65%').length === 2 && /Rat - 65%/.test(await text()), await text());
}, { sellBelow: 80, protectGenes: 90, sellKeep: 1 });
test('melhor time: dá para usar qualquer um dos mostrados', {}, async (h) => {
  await useEngine(h); await setup(h, [['rato', 1, 15, { exp: 25 }], ['urso', 2, 15, { exp: 25 }], ['lobo', 7, 15, { exp: 25 }]]); await h.menu('Melhor time...'); await h.click('Mapa atual'); await h.page.getByText('no motor do jogo').waitFor({ timeout: 20000 });
  const uses = h.page.locator('.teams').getByRole('button', { name: 'Usar este time' }); assert((await uses.count()) >= 2); const card = await h.page.locator('.pickteam').nth(1).evaluate((n) => n.parentElement.innerText);
  await uses.nth(1).click(); await h.says('Time colocado'); assert((await board(h)).allies.length >= 1); assert.equal((await board(h)).starts, 0); assert(card);
}, { teamSeconds: 2 });
test('subir: um andar de cada mapa por vez, até onde o time vence, sem gastar no que não dá', { player: { flagsB: FLOORS } }, async (h) => {
  await useEngine(h); await setup(h, [['rato', 1, 15, { exp: 5 }], ['urso', 2, 15, { exp: 5 }]], { rooms: { r: { floor: 0 }, boo: { floor: 0 }, fim: { floor: 0 } }, top: 2 });
  await openTile(h, 'Zerar'); await h.page.getByText('3 para subir').waitFor(); await h.click('Começar'); await h.says('Subir andares: 6 andar(es)', 60000);
  assert.deepEqual(await h.page.evaluate(() => Object.values(game.ctx.player.rooms).map((x) => x.floor)), [2, 2, 2]);
  const seen = await h.page.evaluate(() => [...new Set(game.andares)]); assert(seen.slice(0, 3).every((x) => x.endsWith('1')) && !seen.some((x) => x.endsWith('3')), seen.join()); await h.says('sem gastar stamina');
}, { teamSeconds: 1 });
test('subir: sem a melhoria Andares explica o que comprar', { player: { flagsB: 0 } }, async (h) => {
  await useEngine(h); await setup(h, [['rato', 1, 15, { exp: 5 }]], { rooms: { r: {}, boo: {}, fim: {} } }); await openTile(h, 'Zerar'); await h.says('compre antes a melhoria Andares'); assert.equal((await board(h)).starts, 0);
});
const TASK = { flagsB: FLOORS, questLog: { task: { rank: 23, points: 1, gameId: 2, killCount: 10, resetAt: 0 } } };
test('task: de criatura já masterizada, as batalhas sobem a porcentagem do mapa', { player: TASK }, async (h) => {
  await useEngine(h); await setup(h, [['rato', 1, 15, { exp: 5 }], ['urso', 2, 19, { exp: 50, tier: 4 }]], { rooms: { r: { floor: 0 } }, top: 2 }); await openTile(h, 'Farmar'); await farm(h, 'task'); await h.click('Começar');
  await h.says('Você já masterizou Bear', 20000); await h.says('venci o andar 2 (140%)', 40000); await h.says('Task de Bear em Sewers', 20000); await h.click('STOP');
}, { teamSeconds: 1 });
test('conta: segue a sequência sozinho, só investe nas amarelas e troca de passo', { player: { flagsB: FLOORS, questLog: {}, inventory: {} } }, async (h) => {
  await useEngine(h); await setup(h, [['rato', 1, 17, { exp: 5 }], ['urso', 2, 8, { exp: 5 }]], { rooms: { r: { floor: 0 }, boo: { floor: 0 }, fim: { floor: 0 } }, top: 1 });
  await openTile(h, 'Evoluir a conta'); const path = h.page.locator('.path'); assert(/1\. Upar Rat\n.*Subir a porcentagem/s.test(await path.innerText()) && !/Bear/.test(await path.innerText()), await path.innerText());
  await h.page.locator('select[name=accountColor]').selectOption('2'); assert(!/Bear/.test(await path.innerText())); assert(await h.page.locator('input[name=nao-dice]').isChecked());
  await h.click('Começar'); await h.says('Sequência: Upar Rat', 20000); await h.says('Autoplay iniciado', 20000);
  await h.page.evaluate(() => { game.ctx.player = { ...game.ctx.player, monsters: game.ctx.player.monsters.map((m) => (m.id === 'rato' ? { ...m, exp: 35 } : m)) }; });
  await h.says('Sequência: Cópias de Rat', 30000); await h.page.waitForFunction(() => game.starts >= 2, null, { timeout: 20000 }); await h.click('STOP'); await h.says('Autoplay pausado'); assert.equal((await h.calls()).length, 0);
}, { teamSeconds: 1 });
test('conta: consome as cópias da amarela que está pronta e respeita o limite de batalhas', { player: { flagsB: 0, questLog: {}, inventory: {} } }, async (h) => {
  await useEngine(h); await setup(h, [['rato', 1, 19, { exp: 45, tier: 3 }], ['a1', 1, 16.2, { exp: 5 }], ['a2', 1, 16.6, { exp: 5 }]], { rooms: { r: {}, boo: {}, fim: {} } });
  await openTile(h, 'Evoluir a conta'); await h.click('Começar'); await h.says('Rat subiu para o tier 4', 20000); await h.says('Sequência: Upar Rat', 20000); await h.says('Evoluir a conta: 2 batalha(s)', 40000); assert.deepEqual((await h.calls()).map((c) => c[0]), ['inventory.upgradeMonsterTier']);
}, { teamSeconds: 1, accountBattles: 2 });
};
