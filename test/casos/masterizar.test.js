// Masterizar, evoluir e treinar em grupo.
const assert = require('assert');
const { useEngine, board, herd, plano, master, up, idle, steps } = require('../ajuda/cenarios');

module.exports = (test) => {
test('masterizar até o máximo: treina, junta as cópias, sobe o tier e termina', {}, async (h) => {
  await useEngine(h); await herd(h, []); await h.page.evaluate(() => {
    const p = game.ctx.player; p.monsters[0].exp = 44; let n = 0; // cada batalha vencida dá 1 de XP e uma amarela
    setInterval(() => { if (game.ctx.gameTimer.state === 'victory' && n < game.battles) { n = game.battles; game.ctx.player = { ...game.ctx.player, monsters: [...game.ctx.player.monsters.map((m) => (m.id === 'slime' ? { ...m, exp: Math.min(m.exp + 3, m.tier === 4 ? 50 : 45) } : m)), mon('drop' + n, 1, 16.4, { exp: 5 })] }; } if (game.ctx.board.autoplay.state === 'stopped' && !game.ctx.board.gameStarted) game.ctx.board.autoplay = { state: 'initial', session: { completedRuns: 0 } }; }, 50);
  });
  await plano(h, [master('slime')], { start: false }); assert.equal((await board(h)).starts, 0); await h.click('Começar');
  await h.says('Passo pronto: Masterizar Rat', 45000); const calls = await h.calls(); assert.equal(calls.length, 1); assert.equal(calls[0][1].sacrificingMonsterIds.length, 2); assert(!calls[0][1].sacrificingMonsterIds.includes('trancada'));
}, { teamSeconds: 1 });
test('masterizar: sem stamina, espera voltar e continua sozinha', { stamina: 2 }, async (h) => {
  await useEngine(h); await herd(h, []); await h.page.evaluate(() => { game.ctx.player.monsters = game.ctx.player.monsters.filter((m) => m.id === 'slime'); game.ctx.player.monsters[0].exp = 40; });
  await plano(h, [master('slime')]); await h.says('Stamina 2 de 3', 15000); await h.page.waitForTimeout(1500); assert.equal((await board(h)).starts, 0);
  await h.page.evaluate(() => { game.stamina = 30; game.draw(); }); await h.says('Autoplay iniciado'); assert.equal((await board(h)).starts, 1); await h.click('STOP');
}, { teamSeconds: 1 });
test('upar: várias no mesmo passo vão juntas no time', {}, async (h) => {
  await useEngine(h); await h.page.evaluate(() => { const p = game.ctx.player; p.monsters = [mon('nova1', 1, 10, { exp: 5 }), mon('copia', 1, 6, { exp: 4 }), mon('nova2', 2, 12, { exp: 9 })]; p.daycareSlots = []; p.boardConfigs = {}; game.ctx.board.boardConfig = []; });
  await plano(h, [up(['nova1', 'nova2'])]); await h.says('Autoplay iniciado', 20000);
  const b = await board(h); assert.deepEqual(b.allies.map((a) => a.databaseId).sort(), ['nova1', 'nova2']); assert.equal((await h.calls()).length, 0); await h.click('STOP');
}, { teamSeconds: 2 });
test('evolução: sobe o tier sozinha com o autoplay rodando, e a venda não leva as cópias', { board: { mode: 'autoplay' } }, async (h) => {
  await useEngine(h); await herd(h, []); await h.page.evaluate(() => { game.ctx.board.boardConfig = [{ type: 'player', databaseId: 'urso' }]; }); await h.fight(); await h.says('Autoplay iniciado'); await h.page.waitForTimeout(2500); assert.equal((await h.calls()).length, 0);
  await h.page.evaluate(() => { game.ctx.player = { ...game.ctx.player, monsters: [...game.ctx.player.monsters, mon('am2', 1, 16.6, { exp: 5 })] }; }); await h.says('subiu para o tier 4', 9000);
  assert.deepEqual(await h.calls(), [['inventory.upgradeMonsterTier', { upgradingMonsterId: 'slime', sacrificingMonsterIds: ['am1', 'am2'] }]]); assert.equal((await h.game()).session, 'running');
}, { battleMax: 50, sellBelow: 85, protectGenes: 90, allowFuse: 0, allowPotion: 0, allowCare: 0 });
test('evolução: a automática nunca usa dados, nem com dados sobrando', { player: { inventory: { stamina1: 0, diceManipulator1: 900 } } }, async (h) => {
  await useEngine(h); await h.page.evaluate(() => { const p = game.ctx.player; p.monsters = [mon('main', 1, 17, { exp: 45, tier: 3 }), mon('a', 1, 16.2, { exp: 5, tier: 0 }), mon('b', 1, 8, { exp: 5, tier: 0 })]; p.boardConfigs = {}; p.daycareSlots = []; game.ctx.board.boardConfig = []; });
  await h.auto('evolve'); await h.page.waitForTimeout(6500); assert.deepEqual(await h.calls(), []);
});
test('grupo: no limite de poções, espera a stamina em vez de parar', { stamina: 0, player: { inventory: { stamina1: 9 } } }, async (h) => {
  await useEngine(h); await herd(h); await plano(h, [up(['slime', 'urso'])], { start: false }); await h.auto('potion'); await h.page.waitForFunction(() => game.stamina > 0); await h.page.evaluate(() => { game.stamina = 0; game.draw(); }); await h.click('Começar'); await h.says('Espero voltar', 15000);
}, { teamSeconds: 1, potionLimit: 1, potionBelow: 5, allowPotion: 1 });
test('focar: a escolhida fica fixa no time e a outra vaga treina quem precisa', {}, async (h) => {
  await useEngine(h); await herd(h, []); await h.page.evaluate(() => { game.ctx.player.monsters.find((m) => m.id === 'slime').exp = 40; });
  await plano(h, [master('slime')]); await h.says('Treinando Rat em Sewers (vence 100%), onde ela também cai. As outras vagas treinam Bear.', 15000);
  await h.says('Autoplay iniciado'); assert.deepEqual((await board(h)).allies.map((a) => a.databaseId).sort(), ['slime', 'urso']); await h.click('STOP');
}, { teamSeconds: 4 });
test('focar: se os dados não cabem no limite, caça a cor certa sem gastar', { player: { inventory: { diceManipulator1: 900 } }, dice: 1 }, async (h) => {
  await useEngine(h); await herd(h, []); await h.page.evaluate(() => { game.ctx.player.monsters.push(mon('ruim', 1, 9, { exp: 5, tier: 0 })); });
  await plano(h, [master('slime', { dice: 1 })]); await h.says('Caçando cópias de Rat', 20000);
  assert.equal((await h.calls()).filter((c) => c[0] === 'inventory.diceManipulator').length, 0); await h.click('STOP');
}, { teamSeconds: 1, diceMax: 2 });
test('upar: diz por que cada uma entrou e só troca quem chegou ao máximo', {}, async (h) => {
  await useEngine(h); await h.page.evaluate(() => { const p = game.ctx.player; p.monsters = [mon('rato', 1, 10, { exp: 5, tier: 0 }), mon('urso', 2, 12, { exp: 29, tier: 0 })]; p.daycareSlots = []; p.boardConfigs = {}; game.ctx.board.boardConfig = [];
    setInterval(() => { if (game.ctx.board.autoplay.state === 'stopped' && !game.ctx.board.gameStarted) game.ctx.board.autoplay = { state: 'initial', session: { completedRuns: 0 } }; }, 50); });
  await plano(h, [up(['rato', 'urso'])]); await h.says(/Entrou Bear nv 29: .*falta 1 mil de XP até o nível 30/, 20000); await h.says('Entrou Rat nv 5'); await h.says('Autoplay iniciado');
  await h.page.evaluate(() => { game.ctx.player.monsters.find((m) => m.id === 'urso').exp = 30; }); await h.says('Bear chegou ao nível 30', 15000); await h.page.waitForTimeout(4000);
  const log = await h.page.locator('.log').innerText(); assert.equal(log.split('Entrou Rat').length, 2); assert(!log.includes('Saiu')); await h.click('STOP');
}, { teamSeconds: 1 });
test('masterizar: treina primeiro e só usa dados com o nível no máximo do tier', { player: { inventory: { diceManipulator1: 900 } }, dice: 17 }, async (h) => {
  await useEngine(h); await herd(h, []); await h.page.evaluate(() => { game.ctx.player.monsters.find((m) => m.id === 'slime').exp = 40; game.ctx.player.monsters.push(mon('ruim', 1, 9, { exp: 5, tier: 0 })); });
  await plano(h, [master('slime', { dice: 1 })]); await h.says('Autoplay iniciado', 15000);
  await h.page.waitForTimeout(2500); assert.equal((await h.calls()).length, 0);
  await h.page.evaluate(() => { setInterval(() => { if (game.ctx.board.autoplay.state === 'stopped' && !game.ctx.board.gameStarted) game.ctx.board.autoplay = { state: 'initial', session: { completedRuns: 0 } }; }, 50); game.ctx.player.monsters.find((m) => m.id === 'slime').exp = 45; });
  await h.says('subiu para o tier 4', 20000); assert.equal((await h.calls())[0][0], 'inventory.diceManipulator'); await h.click('STOP');
}, { teamSeconds: 1 });
test('masterizar: sem repetidas que bastem, caça antes de gastar dados', { player: { inventory: { diceManipulator1: 900 } }, dice: 17 }, async (h) => {
  await useEngine(h); await herd(h); await h.page.evaluate(() => { const p = game.ctx.player; p.monsters = [...p.monsters.filter((m) => !['am1', 'am2', 'roxa'].includes(m.id)), mon('ruim', 1, 9, { exp: 5, tier: 0 })]; });
  await plano(h, [master('slime', { dice: 1 })]); await h.says('Autoplay iniciado', 15000);
  await h.page.waitForTimeout(1500); assert.equal((await h.calls()).length, 0); await h.click('STOP');
}, { teamSeconds: 1 });
test('grupo: o segundo clique e a página recarregada começam pelo último treino, sem procurar de novo', {}, async (h) => {
  await useEngine(h); await herd(h, []); await h.page.evaluate(() => { game.ctx.player.monsters.find((m) => m.id === 'slime').exp = 40; });
  const again = async () => { await h.page.evaluate(() => { game.ctx.board.autoplay = { state: 'initial', session: { completedRuns: 0 } }; game.ctx.board.gameStarted = false; }); await plano(h, [up(['slime', 'urso'])]); };
  await again(); await h.says('Autoplay iniciado', 20000); await h.click('STOP'); await h.says('PARADO'); await h.page.waitForTimeout(2500);
  assert(await h.page.evaluate(() => !!JSON.parse(localStorage.getItem('bestiarybot-ng-treinos'))['passo:slime+urso:']));
  const t0 = Date.now(); await again(); await h.says('Autoplay iniciado', 6000);
  assert(Date.now() - t0 < 6000); assert(!(await h.page.locator('.log').innerText()).includes('Testando')); await h.click('STOP');
}, { teamSeconds: 30 });
test('grupo: item novo, nível que sobe e boosted não descartam o time guardado', {}, async (h) => {
  await useEngine(h); await herd(h, []); await h.page.evaluate(() => { game.ctx.player.monsters.find((m) => m.id === 'slime').exp = 36; });
  const again = async () => { await h.page.evaluate(() => { game.ctx.board.autoplay = { state: 'initial', session: { completedRuns: 0 } }; game.ctx.board.gameStarted = false; }); await plano(h, [up(['slime', 'urso'])]); };
  await again(); await h.says('Autoplay iniciado', 20000); await h.click('STOP'); await h.says('PARADO'); await h.page.waitForTimeout(2500);
  await h.page.evaluate(() => { const p = game.ctx.player; p.equips = [...(p.equips || []), { id: 'novo', gameId: 1, tier: 2, stat: 'ad' }]; p.monsters.find((m) => m.id === 'slime').exp = 42; });
  await again(); await h.says('Time guardado, sem recalcular.', 6000); await h.says('Autoplay iniciado'); await h.page.waitForTimeout(3000);
  assert(!(await h.page.locator('.log').innerText()).includes('Testando')); await h.click('STOP');
}, { teamSeconds: 5 });
test('grupo: quem chega ao máximo dá a vaga para a próxima, sem procurar de novo', {}, async (h) => {
  await useEngine(h); await h.page.evaluate(() => { const p = game.ctx.player; p.monsters = [mon('rato', 1, 10, { exp: 5, tier: 0 }), mon('urso', 2, 12, { exp: 29, tier: 0 }), mon('terceira', 3, 12, { exp: 9, tier: 0 })]; p.daycareSlots = []; p.boardConfigs = {}; game.ctx.board.boardConfig = [];
    setInterval(() => { if (game.ctx.board.autoplay.state === 'stopped' && !game.ctx.board.gameStarted) game.ctx.board.autoplay = { state: 'initial', session: { completedRuns: 0 } }; }, 50); });
  await plano(h, [up(['rato', 'urso', 'terceira'])]); await h.says('Autoplay iniciado', 20000);
  const first = (await board(h)).allies.map((a) => a.databaseId); const grown = first.find((id) => id !== 'rato'); assert(grown, String(first)); const other = ['urso', 'terceira'].find((id) => id !== grown);
  await h.page.evaluate((id) => { game.ctx.player.monsters.find((m) => m.id === id).exp = 30; }, grown);
  await h.says('Time guardado, sem recalcular.', 20000); await h.page.waitForFunction((id) => game.ctx.board.boardConfig.some((b) => b.databaseId === id), other); await h.click('STOP');
}, { teamSeconds: 2 });
test('caçar: o time de mais XP leva quem ainda ganha', {}, async (h) => {
  await useEngine(h); await h.page.evaluate(() => { const p = game.ctx.player; p.monsters = [mon('pronta', 1, 17, { exp: 50, tier: 4 }), mon('nova', 2, 12, { exp: 9, tier: 0 }), mon('cheia', 3, 17, { exp: 50, tier: 4 })]; p.daycareSlots = []; p.boardConfigs = {}; game.ctx.board.boardConfig = []; });
  await h.hunt('xp', 9); await h.says('Autoplay iniciado', 20000);
  assert((await board(h)).allies.some((a) => a.databaseId === 'nova')); await h.click('STOP');
}, { teamSeconds: 2 });
test('creche: não leva quem está no último treino guardado, e o item que sumiu não descarta o time', {}, async (h) => {
  await useEngine(h); await h.page.evaluate(() => { const p = game.ctx.player; p.monsters = [mon('rato', 1, 10, { exp: 5, tier: 0 }), mon('urso', 2, 12, { exp: 29, tier: 0 }), mon('outra', 3, 12, { exp: 9, tier: 0 })]; p.daycareSlots = [{ id: 'v1', monsterId: null }]; p.boardConfigs = {}; game.ctx.board.boardConfig = [];
    localStorage.setItem('bestiarybot-ng-treinos', JSON.stringify({ 'passo:rato+urso:': { roomId: 'r', setup: [{ monsterId: 'rato', equipId: 'sumiu', equipGame: 77, tileIndex: 3 }, { monsterId: 'urso', equipId: null, tileIndex: 4 }], sign: '1', info: { since: Date.now(), count: 2, boosted: null }, em: Date.now() } })); });
  await h.auto('care'); await h.page.waitForFunction(() => game.calls.some((c) => c[0] === 'inventory.addToDaycare'), null, { timeout: 12000 }); assert.equal((await h.calls())[0][1].monsterId, 'outra');
  await plano(h, [up(['rato', 'urso'])]); await h.says('Time guardado, sem recalcular.', 8000); await h.click('STOP');
}, { teamSeconds: 20 });
test('masterizar: o autoplay de uma não gasta dados com outra que está esperando cópias', { player: { inventory: { diceManipulator1: 900 } }, dice: 17 }, async (h) => {
  await useEngine(h); await h.page.evaluate(() => { const p = game.ctx.player; p.monsters = [mon('rato', 1, 17, { exp: 10, tier: 0 }), mon('urso', 2, 17, { exp: 45, tier: 3 }), mon('u1', 2, 8, { exp: 5, tier: 0 }), mon('u2', 2, 8, { exp: 5, tier: 0 }), mon('u3', 2, 8, { exp: 5, tier: 0 })]; p.daycareSlots = []; p.boardConfigs = {}; game.ctx.board.boardConfig = []; });
  await plano(h, [master('rato', { dice: 1 })]); await h.says('Autoplay iniciado', 20000);
  const n = (await h.calls()).length; await h.page.waitForTimeout(7000); assert.equal((await h.calls()).length, n); assert.equal(n, 0); await h.click('STOP');
}, { teamSeconds: 1, allowEvolve: 1 });
test('mapa: usa a XP do boosted de hoje e não fica num mapa fraco só porque a cópia cai lá', { player: { inventory: { diceManipulator1: 900 } } }, async (h) => {
  await h.page.evaluate(() => localStorage.setItem('bestiarybot-ng-dados', JSON.stringify({ eventos: [], batalhas: [['r', 0, 1000], ['boo', 0, 2000], ['boo', 1, 900000]].flatMap(([m, b, x], i) => [1, 2, 3].map((n) => ({ k: i * 10 + n, t: 1, m, f: 0, b, w: 1, c: 3, x, o: 0 }))) })));
  await h.load(); await useEngine(h); await herd(h, []); await plano(h, [master('slime', { dice: 1 })], { start: false }); // guarda o motor antes de trocar a tabela de XP
  await h.page.evaluate(() => { const u = state.utils; u.expAtLevel = (l) => l * 100000; u.expToCurrentLevel = (x) => Math.min(50, Math.floor(x / 100000)); const p = game.ctx.player; p.rooms = { r: {} }; p.monsters.push(mon('ruim', 1, 9, { exp: 5, tier: 0 })); for (const m of p.monsters) m.exp *= 100000; p.monsters.find((m) => m.id === 'slime').exp = 4e6;
    u.getBoardMonstersFromRoomId = (id) => [{ gameId: id === 'r' ? 1 : 2, tileIndex: 10, level: 5, villain: true, equip: null }]; state.daily = { getSnapshot: () => ({ context: { boostedMap: { roomId: 'boo' } } }) }; });
  await h.click('Começar'); await h.says('Autoplay iniciado', 20000); assert.equal((await board(h)).room, 'boo'); await h.click('STOP');
}, { teamSeconds: 1 });
test('mapa escolhido: testa sem lutar e depois treina ali, com a criatura fixa e outra ganhando XP', {}, async (h) => {
  await useEngine(h); await herd(h, []); await h.page.evaluate(() => { game.ctx.player.rooms = { r: {} }; game.ctx.player.monsters.find((m) => m.id === 'slime').exp = 40; });
  await plano(h, [master('urso'), up('slime')], { start: false }); await h.page.getByLabel('Ajustar Masterizar Bear').click(); assert.equal(await h.page.locator('.ed button', { hasText: 'Testar o time' }).count(), 0);
  await h.page.locator('select[name=room]').selectOption('boo'); await h.click('Testar o time');
  await h.page.locator('.tested', { hasText: /vence 100% com .*2 de 2 ganham XP.*Bear chega ao nível 30 em ~/ }).waitFor({ timeout: 20000 }); assert.equal((await board(h)).starts, 0);
  await h.click('Começar'); await h.says('Caçada combinada em Boosted', 15000); await h.says('Autoplay iniciado');
  const b = await board(h); assert.equal(b.room, 'boo'); assert.deepEqual(b.allies.map((a) => a.databaseId).sort(), ['slime', 'urso']); await h.click('STOP');
}, { teamSeconds: 2 });
test('mapa escolhido: se não vence, diz a chance e não gasta stamina', {}, async (h) => {
  await useEngine(h, true); await herd(h, []); await plano(h, [master('urso', { room: 'r' })]);
  await h.says('O melhor time vence só 0%', 20000); assert.equal((await board(h)).starts, 0); await h.page.locator('.now .say', { hasText: 'Parei: Nada da fila dá para fazer agora' }).waitFor();
}, { teamSeconds: 1 });
test('mapa escolhido: o boosted de hoje vale para o passo de upar', {}, async (h) => {
  await useEngine(h); await idle(h); await h.page.evaluate(() => { const p = game.ctx.player; p.monsters = [mon('rato', 1, 10, { exp: 5, tier: 0 }), mon('urso', 2, 12, { exp: 29, tier: 0 })]; p.rooms = { r: {} }; p.daycareSlots = []; p.boardConfigs = {}; game.ctx.board.boardConfig = [];
    const old = state.daily?.getSnapshot?.().context ?? {}; state.daily = { getSnapshot: () => ({ context: { ...old, boostedMap: { roomId: 'boo' } } }) }; });
  await plano(h, [up(['rato', 'urso'], { room: 'boosted' })]); await h.says('Autoplay iniciado', 20000); assert.equal((await board(h)).room, 'boo'); await h.click('STOP');
}, { teamSeconds: 2 });
test('upar: tira da creche, para no nível pedido, não gasta nada e sai do plano', {}, async (h) => {
  await useEngine(h); await idle(h); await h.page.evaluate(() => { const p = game.ctx.player; p.monsters = [mon('rato', 1, 10, { exp: 5, tier: 0 }), mon('urso', 2, 12, { exp: 22, tier: 0 })]; p.daycareSlots = [{ id: 'v1', monsterId: 'urso' }]; p.boardConfigs = {}; game.ctx.board.boardConfig = []; });
  await plano(h, [up('urso', { until: 25 })]); await h.says('Autoplay iniciado', 20000);
  assert((await board(h)).allies.some((a) => a.databaseId === 'urso')); assert.deepEqual(await h.calls(), [['inventory.removeFromDaycare', { slotId: 'v1' }]]);
  await h.page.evaluate(() => { game.ctx.player.monsters.find((m) => m.id === 'urso').exp = 25; }); await h.says('Passo pronto: Upar Bear', 20000); await h.says('Fila terminada'); assert.equal((await h.calls()).length, 1); assert.equal((await steps(h)).length, 0);
}, { teamSeconds: 2, allowCare: 1 });
// Duas da mesma espécie: a velha nível 45 com 83% e a nova com 96%.
const twins = (h, extra = []) => h.page.evaluate((extra) => { const p = game.ctx.player; p.monsters = [mon('velha', 1, 16.6, { exp: 45, tier: 3 }), mon('nova', 1, 19.2, { exp: 20, tier: 0 }), mon('urso', 2, 12, { exp: 20, tier: 0 }), ...extra.map(([id, g, x]) => mon(id, 1, g, x))]; p.boardConfigs = { 'r-0': [{ monsterId: 'velha' }] }; p.daycareSlots = []; game.ctx.board.boardConfig = []; }, extra);
test('principal: avisa que há uma de genes melhores, você troca e a fila acompanha, com desfazer', {}, async (h) => {
  await useEngine(h); await twins(h); await plano(h, [master('velha')], { start: false }); await h.tab('Criaturas'); const row = h.page.locator('.hr', { hasText: 'Rat' }); assert.equal(await row.count(), 1);
  await row.locator('.badge', { hasText: 'há uma melhor: 96%' }).waitFor(); await row.locator('.hline').click(); await row.getByText('faltam 4 ponto(s) de gene para despertar, contra 17 desta').waitFor(); await h.click('Tornar principal');
  await row.locator('.hline small', { hasText: '96%' }).waitFor(); await row.locator('.badge', { hasText: 'você escolheu' }).waitFor(); assert.deepEqual((await steps(h))[0].who, ['nova']);
  await h.load(); await h.tab('Criaturas'); await row.locator('.hline small', { hasText: '96%' }).waitFor(); await h.tab('Fila'); assert.deepEqual(await h.page.locator('.pc .main2 b').allInnerTexts(), ['Masterizar Rat']); assert.equal((await h.calls()).length, 0);
});
test('principal: a treinada só vira cópia se você deixar, depois das outras, e a escolhida nunca', {}, async (h) => {
  await useEngine(h); await twins(h, [['am', 16.2, { exp: 5, tier: 0 }]]); await h.page.evaluate(() => { const n = game.ctx.player.monsters.find((m) => m.id === 'nova'); Object.assign(n, { exp: 45, tier: 3 }); game.ctx.player.monsters.find((m) => m.id === 'velha').exp = 45; }); await h.tab('Criaturas'); await h.page.locator('.hline', { hasText: 'Rat' }).click();
  if (!(await h.page.locator('.badge', { hasText: 'você escolheu' }).count())) await h.page.locator('.twin', { hasText: '96%' }).getByRole('button').click().catch(() => {});
  await h.auto('evolve'); await h.page.waitForTimeout(4000); assert.deepEqual(await h.calls(), []); // falta uma: a velha não está liberada
  await h.page.locator('.twin', { hasText: '83%' }).locator('input[name=gastar]').check(); await h.says('subiu para o tier 4', 9000);
  assert.deepEqual(await h.calls(), [['inventory.upgradeMonsterTier', { upgradingMonsterId: 'nova', sacrificingMonsterIds: ['am', 'velha'] }]]);
});
test('principal: a de genes bem melhores não é gasta sozinha para subir a outra', {}, async (h) => {
  await useEngine(h); await twins(h, [['am', 16.2, { exp: 5, tier: 0 }]]); await h.page.evaluate(() => { for (const m of game.ctx.player.monsters) { if (m.id === 'nova') Object.assign(m, { hp: 17.6, ad: 17.6, ap: 17.6, armor: 17.6, magicResist: 17.6, exp: 5 }); if (m.id === 'velha') Object.assign(m, { hp: 16, ad: 16, ap: 16, armor: 16, magicResist: 16 }); } });
  await h.auto('evolve'); await h.page.waitForTimeout(5000); assert.deepEqual(await h.calls(), []);
});
};
