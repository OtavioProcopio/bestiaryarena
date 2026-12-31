// Roteiro, quests, loja e runas.
const assert = require('assert');
const { useEngine, board } = require('../ajuda/cenarios.js');

module.exports = (test) => {
const empty = (h) => h.page.evaluate(() => { Object.assign(game.ctx.player, { boardConfigs: {}, daycareSlots: [], equips: [] }); game.ctx.board.boardConfig = []; });

test('roteiro: pega o que é de graça e troca a task, sem gastar nada', { player: { exp: 800, lastLevelReward: 2, dust: 0, monsterContainerTierGold: 2, monsterContainerTierCoin: 0,
  questLog: { seashell: { streak: 1, readyAt: 0 }, task: { rank: 3, points: 1, gameId: 1, killCount: 30, resetAt: 0 }, xmas: { pass: true, tokens: 5, tokensBank: 7, kills: 0, tokensSpent: 0 } } } }, async (h) => {
  await useEngine(h); await empty(h); await h.menu('Roteiro...'); assert(/Pegar 4 recompensas/.test(await h.page.locator('.steps').innerText())); assert.equal((await h.calls()).length, 0);
  await h.click('Pegar'); await h.says('Nova task: 30 Bear', 20000);
  assert.deepEqual((await h.calls()).map((c) => c[0]), ['account.redeemPlayerLevelReward', 'quest.seashell', 'quest.xmasCashoutBank', 'quest.finishHuntingTask', 'quest.setNewHuntingTask']);
  assert.deepEqual(await h.page.evaluate(() => { const p = game.ctx.player; return [p.questLog.xmas.tokens, p.questLog.xmas.tokensBank, p.dust, p.lastLevelReward, p.inventory.insightStone5, p.questLog.task.gameId]; }), [2012, 0, 200, 3, 1, 2]);
});
test('quests automáticas: pegam sozinhas o que ficou pronto', { player: { questLog: { seashell: { streak: 1, readyAt: 0 } } } }, async (h) => {
  await useEngine(h); await empty(h); await h.auto('quest'); await h.says('Pegou: Concha diária', 12000); assert.deepEqual((await h.calls()).map((c) => c[0]), ['quest.seashell']);
});
test('roteiro: recompensa recusada não trava as outras', { recusa: 'account.redeemPlayerLevelReward', player: { exp: 800, lastLevelReward: 2, questLog: { seashell: { streak: 1, readyAt: 0 } } } }, async (h) => {
  await useEngine(h); await empty(h); await h.menu('Roteiro...'); await h.click('Pegar'); await h.says('Pegou: Concha diária'); await h.page.waitForTimeout(500);
  assert.deepEqual((await h.calls()).map((c) => c[0]), ['account.redeemPlayerLevelReward', 'quest.seashell']); assert(!/Pegar/.test(await h.page.locator('.steps').innerText()));
});
test('loja: compra só com confirmação, desconta o gold e não oferece o que falta gold', { sem: ['monsterSoup'], player: { gold: 45000, flagsB: 0, questLog: {} } }, async (h) => {
  await useEngine(h); await empty(h); await h.menu('Loja de melhorias...'); const buy = h.page.locator('.step', { hasText: 'Caldeirão' }).locator('button');
  assert(await h.page.locator('.step', { hasText: 'Ankrahmun' }).locator('button').isDisabled()); await buy.click(); assert.equal((await h.calls()).length, 0);
  await h.click('Comprar'); await h.says('Comprou Caldeirão'); assert.deepEqual((await h.calls()).map((c) => c[0]), ['store.buyMonsterSoup']);
  assert.equal(await h.page.evaluate(() => game.ctx.player.gold), 30000); await h.page.waitForTimeout(500); assert.equal(await h.page.locator('.step', { hasText: 'Caldeirão' }).count(), 0);
});
test('loja: stamina máxima mostra a conta com as Supreme e sobe de preço', { player: { gold: 5000, extraStaminaPoints: 10, flagsB: 0, questLog: {}, inventory: { stamina5: 18 } }, }, async (h) => {
  await useEngine(h); await empty(h); await h.menu('Loja de melhorias...'); const row = h.page.locator('.step', { hasText: 'Stamina máxima' }); const text = await row.innerText(); assert(/Com as 18 que você tem, são \+18 .*umas \d+ Supreme/.test(text) && /1\.100|1,1/.test(text), text);
  await row.locator('button').click(); await h.click('Comprar'); await h.says('Comprou Stamina máxima'); assert.deepEqual((await h.calls()).map((c) => c[0]), ['store.buyExtraStaminaPoints']);
  await h.page.waitForTimeout(500); assert(/1\.200|1,2/.test(await row.innerText())); assert.deepEqual(await h.page.evaluate(() => [game.ctx.player.gold, game.ctx.player.extraStaminaPoints]), [3900, 11]);
});
test('runas: usa só as que faltam para 20, na criatura mais perto de despertar', { player: { inventory: { runeHp: 5, runeAr: 2 }, questLog: { tutorial: { step: 21 } } } }, async (h) => {
  await useEngine(h); await empty(h); await h.page.evaluate(() => { game.ctx.player.monsters = [mon('rat', 1, 15, { exp: 45, tier: 4 }), mon('urso', 2, 20, { hp: 18, armor: 18, exp: 30, tier: 0 })]; });
  await h.menu('Roteiro...'); await h.click('Usar runas'); assert.equal((await h.calls()).length, 0); await h.page.locator('[aria-label="Deixar Bear com 100% de genes"] button', { hasText: 'Usar runas' }).click(); await h.says('100% de genes com 4 runa(s)', 15000);
  assert.deepEqual((await h.calls()).map((c) => c[1]), [...Array(2).fill({ rune: 'runeHp', monsterId: 'urso' }), ...Array(2).fill({ rune: 'runeAr', monsterId: 'urso' })]);
});
test('pedras: pula quem está na creche e espera quem está lutando', { player: { inventory: { insightStone5: 2 }, questLog: {} } }, async (h) => {
  await useEngine(h); await empty(h); await h.menu('Roteiro...'); await h.page.locator('.steps').waitFor(); // guarda o motor antes de trocar a tabela de XP
  await h.page.evaluate(() => { state.utils.expAtLevel = (l) => l * 17000; state.utils.expToCurrentLevel = (x) => Math.min(50, Math.floor(x / 17000)); const p = game.ctx.player;
    p.monsters = [mon('urso', 2, 18, { exp: 1e4, tier: 0 }), ...[1, 2, 3, 4, 5].map((n) => mon('c' + n, 2, 10.4, { exp: 0, tier: 0 }))]; p.daycareSlots = [{ id: '0', monsterId: 'urso' }]; });
  const stones = h.page.locator('.step', { hasText: 'do saber em Bear' }); await h.click('Atualizar'); assert.equal(await stones.count(), 0);
  await h.page.evaluate(() => { game.ctx.player.daycareSlots = []; game.ctx.board.gameStarted = true; game.ctx.board.boardConfig = [{ type: 'player', databaseId: 'urso' }]; });
  await h.click('Atualizar'); await stones.locator('button').click(); await h.page.locator('.end button', { hasText: /^Usar$/ }).last().click(); await h.says('lutando agora'); assert.equal((await h.calls()).length, 0);
});
test('roteiro: manda farmar a melhor da sequência, e a venda guarda as cópias que caem', { player: { inventory: { diceManipulator1: 900 }, monsterContainerTierGold: 0, monsterContainerTierCoin: 0, questLog: {} } }, async (h) => {
  await useEngine(h); await empty(h); await h.page.evaluate(() => { const p = game.ctx.player; p.monsters = [mon('rat', 1, 20, { exp: 30, tier: 0 }), mon('urso', 2, 16, { exp: 25, tier: 0 }), ...Array.from({ length: 34 }, (_, i) => mon('t' + i, 2, 17, { exp: 5, locked: true }))]; });
  await h.auto('sell'); await h.menu('Melhores criaturas...'); const step = h.page.locator('.step', { hasText: 'Farmar Rat' });
  assert(/falta\(m\) 5 cópia\(s\) verde\(s\) para o tier 1.*nº \d+ do ranking.*vitórias.*14 cópias/s.test(await step.innerText()), await step.innerText()); await step.locator('button', { hasText: 'Masterizar' }).click(); assert.equal((await board(h)).starts, 0);
  assert.equal(await h.page.locator('select.pick').inputValue(), 'rat'); await h.click('Começar'); await h.says('Caçando cópias', 20000); await h.says('Autoplay iniciado');
  await h.page.evaluate(() => { game.ctx.player = { ...game.ctx.player, monsters: [...game.ctx.player.monsters, mon('cinza', 1, 8, { exp: 5, tier: 0 }), mon('lixo', 2, 7, { exp: 5 })] }; });
  await h.page.waitForFunction(() => game.calls.some((c) => c[0] === 'game.sellMonster'), null, { timeout: 12000 }); await h.page.waitForTimeout(3000); assert.deepEqual((await h.calls()).filter((c) => c[0] === 'game.sellMonster').map((c) => c[1]), ['lixo']); await h.click('STOP');
}, { teamSeconds: 1, freeSlots: 1 });
test('ranking: conta nova caça a criatura forte que falta e para quando ela cai', { player: { inventory: {}, questLog: {} } }, async (h) => {
  await useEngine(h); await empty(h); await h.page.evaluate(() => { game.ctx.player.monsters = [mon('rat', 1, 12, { exp: 5, tier: 0 })]; const foes = state.utils.getBoardMonstersFromRoomId; state.utils.getBoardMonstersFromRoomId = (id) => (id === 'r' ? [...foes(id), { gameId: 2, tileIndex: 11, level: 5, villain: true, equip: null }] : foes(id)); });
  await h.menu('Melhores criaturas...'); const step = h.page.locator('.step', { hasText: 'Conseguir Bear' }); assert((await step.innerText()).includes('Cai em Sewers')); await step.locator('button').click(); await h.says('Autoplay iniciado', 20000);
  await h.page.evaluate(() => { game.ctx.player = { ...game.ctx.player, monsters: [...game.ctx.player.monsters, mon('novo', 2, 9, { exp: 5, tier: 0 })] }; }); await h.says('Você conseguiu Bear!', 30000); assert.equal((await h.calls()).length, 0);
  await h.page.locator('.tabs button', { hasText: 'Ranking geral' }).click(); assert((await h.page.locator('.steps .step').count()) >= 2); assert((await h.page.locator('.steps').innerText()).includes('Você tem: nível 5'));
}, { teamSeconds: 1 });
test('vagas: abre primeiro consumindo cópias para subir de tier, e só o resto vende', { player: { monsterContainerTierGold: 0, monsterContainerTierCoin: 0, inventory: {}, questLog: {} } }, async (h) => {
  await useEngine(h); await empty(h); await h.page.evaluate(() => { game.ctx.player.monsters = [mon('rat', 1, 17, { exp: 45, tier: 3 }), mon('a1', 1, 16.2, { exp: 5 }), mon('a2', 1, 16.6, { exp: 5 }), mon('urso', 2, 19, { exp: 25 }), mon('fraco', 2, 6, { exp: 5 }), mon('fraco2', 2, 7, { exp: 5 }), ...Array.from({ length: 33 }, (_, i) => mon('t' + i, 2, 17, { exp: 5, locked: true }))]; });
  await h.menu('Roteiro...'); await h.click('Abrir vagas'); assert.equal((await h.calls()).length, 0); await h.page.locator('.end button', { hasText: /^Abrir vagas$/ }).last().click(); await h.says('Vendeu ', 15000); await h.page.waitForTimeout(1500);
  const calls = await h.calls(); assert.equal(calls[0][0], 'inventory.upgradeMonsterTier'); assert.deepEqual(calls[0][1].sacrificingMonsterIds, ['a1', 'a2']); assert.equal(calls.length, 2); assert.equal(calls[1][1], 'fraco');
}, { freeSlots: 4 });
test('poeira: só desencanta item parado que tem outro melhor; nunca o usado nem o par de forja', {}, async (h) => {
  await useEngine(h); await empty(h); await h.page.evaluate(() => { const e = (id, gameId, tier) => ({ id, gameId, tier, stat: 'ad' }); const p = game.ctx.player; p.dust = 0; p.monsters = [mon('rat', 1, 15, { exp: 45, tier: 4, equipId: 'a' })];
    p.equips = [e('a', 3, 2), e('par', 3, 2), e('velho', 3, 1), e('unico', 4, 1), e('alto', 5, 3), e('alto2', 5, 3)]; });
  await h.menu('Roteiro...'); await h.click('Desencantar'); await h.page.locator('.win button', { hasText: /^Desencantar$/ }).last().click(); await h.says('por 25 de poeira');
  assert.deepEqual(await h.calls(), [['game.equipsToDust', ['velho']]]);
});
};
