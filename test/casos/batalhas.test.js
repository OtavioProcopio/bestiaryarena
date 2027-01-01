// Batalhas, autoplay e fases.
const assert = require('assert');
const { useEngine, board, plano } = require('../ajuda/cenarios');

module.exports = (test) => {
test('batalha manual: uma só', {}, async (h) => {
  await useEngine(h); await h.fight(); await h.says('vitória'); await h.page.waitForTimeout(1500); assert.deepEqual(await h.game(), { starts: 1, pauses: 0, battles: 1, session: 'initial' });
});
test('autoplay respeita o limite de batalhas', { board: { mode: 'autoplay' } }, async (h) => {
  await useEngine(h); await h.fight(); await h.says('Limite de 2', 12000); await h.page.waitForTimeout(2500); assert.deepEqual(await h.game(), { starts: 1, pauses: 1, battles: 2, session: 'stopped' });
}, { battleMax: 2 });
test('STOP pausa o autoplay', { board: { mode: 'autoplay' } }, async (h) => {
  await useEngine(h); await h.fight(); await h.says('Autoplay iniciado'); await h.click('STOP'); await h.says('Autoplay pausado'); assert.equal((await h.game()).session, 'stopped');
});
test('sair remove a janela e pausa o autoplay do bot', { board: { mode: 'autoplay' } }, async (h) => {
  await useEngine(h); await h.fight(); await h.says('Autoplay iniciado'); await h.menu('Sair');
  assert.equal(await h.page.locator('#bestiarybot-ng').count(), 0); assert.equal((await h.game()).session, 'stopped');
});
test('boosted: não gasta stamina se nenhum time vence', {}, async (h) => {
  await useEngine(h, true); await h.page.evaluate(() => { game.ctx.player.rooms = { r: {} }; }); await plano(h, [{ do: 'boosted', amount: 5 }]); await h.says('Não vou gastar stamina'); await h.page.waitForTimeout(1200);
  const b = await board(h); assert.deepEqual([b.starts, b.stamina, b.mode], [0, 100, 'manual']);
}, { teamSeconds: 1 });
test('fases: zera as abertas em ordem, abre as próximas e pula raids', {}, async (h) => {
  await useEngine(h); await plano(h, [{ do: 'zerar' }], { start: false }); assert.equal(await h.page.locator('.pc .sub').innerText(), '1 por zerar · próximo: Sewers');
  await h.click('Começar'); await h.says('3 zerada(s) em 3 batalha(s)', 40000); const b = await board(h);
  assert.deepEqual([b.starts, b.stamina, b.mode, Object.keys(await h.page.evaluate(() => game.ctx.player.rooms))], [3, 91, 'manual', ['r', 'boo', 'fim']]); assert.equal((await h.calls()).length, 0);
}, { teamSeconds: 1 });
test('fases: não gasta stamina na que não dá', {}, async (h) => {
  await useEngine(h, true); await plano(h, [{ do: 'zerar' }]); await h.says('Travou em: Sewers (0%)'); assert.equal((await board(h)).starts, 0);
}, { teamSeconds: 1 });
test('fases: STOP para tudo', {}, async (h) => {
  await useEngine(h); await h.page.evaluate(() => { game.vence = () => Math.random() < 0.5; }); await plano(h, [{ do: 'zerar' }]); await h.click('STOP'); await h.says('PARADO'); const before = (await board(h)).starts; await h.page.waitForTimeout(1500); assert.equal((await board(h)).starts, before);
}, { teamSeconds: 1 });
test('fases: desiste após as tentativas e respeita a falta de stamina', { lose: true, stamina: 5 }, async (h) => {
  await useEngine(h); await plano(h, [{ do: 'zerar' }]); await h.says('Stamina insuficiente (2)', 15000); assert.equal((await board(h)).starts, 1);
}, { teamSeconds: 1 });
test('dados: guarda cada batalha uma vez só, com o drop, e mostra por mapa', {}, async (h) => {
  await useEngine(h); await h.page.evaluate(() => { game.ctx.board.serverResults = { seed: 7, rewardScreen: { victory: true, roomId: 'r', floor: 0, gameTicks: 90, expReward: 3000, loot: { goldAmount: 60, droppedItems: [] }, monsterDrop: { gameId: 1, genes: { hp: 15, ad: 15, ap: 15, armor: 15, magicResist: 14 }, shiny: true } } }; game.ctx.board.gameStarted = true; });
  const saved = () => h.page.evaluate(() => JSON.parse(localStorage.getItem('bestiarybot-ng-dados'))?.batalhas ?? []);
  await h.page.waitForTimeout(1500); assert.equal((await saved()).length, 0); // ainda lutando: não adianta o resultado
  await h.page.evaluate(() => { game.ctx.board.openRewards = true; }); await h.says('SHINY! Caiu Rat shiny 74%'); await h.load(); await h.page.waitForTimeout(2500);
  const list = await saved(); assert.equal(list.length, 1); assert.deepEqual([list[0].m, list[0].x, list[0].o, list[0].c, list[0].d], ['r', 3000, 60, 3, { g: 1, q: 74, s: 1 }]);
  await h.menu('Histórico'); const t = await h.page.locator('td').allTextContents(); assert.deepEqual(t, ['Sewers', '1', '100%', '1.000', '20', '1']);
  await h.page.locator('.tabs button', { hasText: 'Genes' }).click(); await h.page.getByText('Rat 74% SHINY').waitFor(); assert.equal((await h.calls()).length, 0);
});
test('proteção: para sem gastar stamina se o time mudar antes da batalha', {}, async (h) => {
  await useEngine(h); await h.page.evaluate(() => { const send = state.board.send; state.board.send = (e) => { send(e); if (e.type === 'autoSetupBoard') { go.disabled = true; setTimeout(() => { game.ctx.board.boardConfig = [{ type: 'player', databaseId: 'ruim' }]; go.disabled = false; }, 600); } }; });
  await plano(h, [{ do: 'zerar' }]); await h.says('mudou antes da batalha', 15000); const b = await board(h); assert.deepEqual([b.starts, b.stamina], [0, 100]);
}, { teamSeconds: 1 });
test('caçar: escolhe o mapa e a porcentagem sem abrir nada no jogo, e luta só ali', { player: { flagsB: 1 << 5 } }, async (h) => {
  await useEngine(h); await h.page.evaluate(() => { game.ctx.player.rooms = { r: { floor: 0 }, boo: { floor: 3 } }; game.ctx.daily = { boostedMap: { roomId: 'nenhum' } }; });
  await h.tab('Caçar'); await h.page.locator('.mapbtn').click(); await h.page.locator('.rooms .cell', { hasText: 'Boosted' }).click();
  assert.deepEqual(await h.page.locator('[aria-label=Dificuldade] .chip').evaluateAll((l) => l.map((x) => x.dataset.key)), ['-1', '0', '1', '2', '3', '4']);
  await h.page.locator('[aria-label=Dificuldade] .chip[data-key="2"]').click(); assert.equal(await h.page.locator('.now .go').innerText(), 'Caçar em Boosted 140%'); await h.hunt('rapido', 2);
  await h.says('Autoplay iniciado', 20000); const b = await board(h); assert.deepEqual([b.room, b.mode, await h.page.evaluate(() => game.ctx.board.floor)], ['boo', 'autoplay', 2]); await h.says('Caçada terminada: 2 batalha(s)', 20000); assert.equal((await h.game()).battles, 2);
}, { teamSeconds: 1 });
test('caçar: sem escolher a porcentagem vai à mais alta que o time vence, não à de 100%', { player: { flagsB: 1 << 5 } }, async (h) => {
  await useEngine(h); await h.page.evaluate(() => { game.ctx.player.rooms = { r: { floor: 5 } }; game.ctx.daily = { boostedMap: { roomId: 'nenhum' } }; game.vence = (t, f) => f <= 4; }); await h.hunt('rapido', 1);
  await h.says('o que mais rende é 180%', 20000); await h.says('Autoplay iniciado', 20000); assert.equal(await h.page.evaluate(() => game.ctx.board.floor), 4); await h.click('STOP');
}, { teamSeconds: 1 });
test('caçar: ver a chance antes não gasta stamina, e time que perde não luta', {}, async (h) => {
  await useEngine(h, true); await h.tab('Caçar'); await h.click('Ver a chance antes'); await h.page.locator('.tested.bad').waitFor({ timeout: 20000 }); assert.equal((await board(h)).starts, 0);
  await h.hunt('rapido', 5); await h.page.locator('.now .say', { hasText: 'Parei' }).waitFor({ timeout: 20000 }); const b = await board(h); assert.deepEqual([b.starts, b.stamina, b.allies[0].databaseId], [0, 100, 'mapa']);
}, { teamSeconds: 1 });
test('formação: a que você salvou no jogo e vence entra direto, sem procurar', {}, async (h) => {
  await useEngine(h); await h.page.evaluate(() => { game.ctx.player.boardConfigs = { 'r-0': [{ monsterId: 'boa', equipId: null, tileIndex: 5 }] }; });
  await plano(h, [{ do: 'zerar' }]); await h.says('tentativa 1', 5000);
  assert.deepEqual((await board(h)).allies.map((a) => [a.databaseId, a.tileIndex]), [['boa', 5]]);
}, { teamSeconds: 60 });
test('formação: o time que venceu de verdade é lembrado e volta; quando para de vencer, procura outro', {}, async (h) => {
  await useEngine(h); const reset = () => h.page.evaluate(() => { const c = game.ctx; c.board.autoplay = { state: 'initial', session: { completedRuns: 0 } }; c.board.gameStarted = false; c.board.openRewards = false; c.board.serverResults = undefined; c.gameTimer = { state: 'initial' }; c.board.boardConfig = []; });
  await h.page.evaluate(() => { const b = game.ctx.board; b.boardConfig = [{ type: 'player', databaseId: 'boa', equipId: null, tileIndex: 7 }]; b.serverResults = { seed: 9, rewardScreen: { victory: true, roomId: 'r', floor: 0, gameTicks: 90, expReward: 1, loot: {} } }; b.openRewards = true; });
  await h.page.waitForFunction(() => JSON.parse(localStorage.getItem('bestiarybot-ng-vitorias') || '{}').r?.[0]?.s[0].monsterId === 'boa');
  await reset(); await h.hunt('rapido', 9); await h.says('Autoplay iniciado', 9000);
  assert.deepEqual((await board(h)).allies.map((a) => [a.databaseId, a.tileIndex]), [['boa', 7]]);
  await h.click('STOP'); await h.page.waitForTimeout(2500); await reset(); await h.page.evaluate(() => { game.vence = (t) => t.length > 1; state.GAME_VERSION = 'nova'; });
  await h.load(); await h.hunt('rapido', 9); await h.page.waitForFunction(() => game.starts >= 2, null, { timeout: 15000 }); assert.equal((await board(h)).allies.length, 2);
}, { teamSeconds: 2 });
};
