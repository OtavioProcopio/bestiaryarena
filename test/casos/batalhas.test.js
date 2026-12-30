// Batalhas, autoplay e fases.
const assert = require('assert');
const { useEngine, board, herd } = require('../ajuda/cenarios');

module.exports = (test) => {
test('batalha manual: uma só', {}, async (h) => {
  await h.fight(); await h.says('vitória'); await h.page.waitForTimeout(1500); assert.deepEqual(await h.game(), { starts: 1, pauses: 0, battles: 1, session: 'initial' });
});
test('autoplay respeita o limite de batalhas', { board: { mode: 'autoplay' } }, async (h) => {
  await h.fight(); await h.says('Limite de 2', 12000); await h.page.waitForTimeout(2500); assert.deepEqual(await h.game(), { starts: 1, pauses: 1, battles: 2, session: 'stopped' });
}, { battleMax: 2 });
test('STOP pausa o autoplay', { board: { mode: 'autoplay' } }, async (h) => {
  await h.fight(); await h.says('Autoplay iniciado'); await h.click('STOP'); await h.says('Autoplay pausado'); assert.equal((await h.game()).session, 'stopped');
});
test('sair remove a janela e pausa o autoplay do bot', { board: { mode: 'autoplay' } }, async (h) => {
  await h.fight(); await h.says('Autoplay iniciado'); await h.menu('Sair');
  assert.equal(await h.page.locator('#bestiarybot-ng').count(), 0); assert.equal((await h.game()).session, 'stopped');
});
test('boosted: não gasta stamina se nenhum time vence', {}, async (h) => {
  await useEngine(h, true); await h.page.evaluate(() => { game.ctx.player.rooms = { r: {} }; }); await h.menu('Farmar...'); await h.page.locator('.tabs button', { hasText: 'Boosted' }).click(); await h.click('Começar'); await h.says('Não vou gastar stamina'); await h.page.waitForTimeout(1200);
  const b = await board(h); assert.deepEqual([b.starts, b.stamina, b.mode], [0, 100, 'manual']);
}, { teamSeconds: 1 });
test('fases: zera as abertas em ordem, abre as próximas e pula raids', {}, async (h) => {
  await useEngine(h); await h.menu('Zerar mapas...'); assert.deepEqual(await h.page.locator('.body .list div').allTextContents(), ['1 por zerar', 'Sewers: 3 de stamina']);
  await h.click('Começar'); await h.says('3 zerada(s) em 3 batalha(s)', 40000); const b = await board(h);
  assert.deepEqual([b.starts, b.stamina, b.mode, Object.keys(await h.page.evaluate(() => game.ctx.player.rooms))], [3, 91, 'manual', ['r', 'boo', 'fim']]); assert.equal((await h.calls()).length, 0);
}, { teamSeconds: 1 });
test('fases: não gasta stamina na que não dá, e STOP para tudo', {}, async (h) => {
  await useEngine(h, true); await h.menu('Zerar mapas...'); await h.click('Começar'); await h.says('Travou em: Sewers (0%)'); assert.equal((await board(h)).starts, 0);
  await h.menu('Zerar mapas...'); await h.click('Começar'); await h.click('STOP'); await h.page.waitForTimeout(1500); assert.equal((await board(h)).starts, 0);
}, { teamSeconds: 1 });
test('fases: desiste após as tentativas e respeita a falta de stamina', { lose: true, stamina: 5 }, async (h) => {
  await useEngine(h); await h.menu('Zerar mapas...'); await h.click('Começar'); await h.says('Stamina insuficiente (2)', 15000); assert.equal((await board(h)).starts, 1);
}, { teamSeconds: 1 });
test('dados: guarda cada batalha uma vez só, com o drop, e mostra por mapa', {}, async (h) => {
  await useEngine(h); await h.page.evaluate(() => { game.ctx.board.serverResults = { seed: 7, rewardScreen: { victory: true, roomId: 'r', floor: 0, gameTicks: 90, expReward: 3000, loot: { goldAmount: 60, droppedItems: [] }, monsterDrop: { gameId: 1, genes: { hp: 15, ad: 15, ap: 15, armor: 15, magicResist: 14 }, shiny: true } } }; game.ctx.board.gameStarted = true; });
  const saved = () => h.page.evaluate(() => JSON.parse(localStorage.getItem('bestiarybot-ng-dados'))?.batalhas ?? []);
  await h.page.waitForTimeout(1500); assert.equal((await saved()).length, 0); // ainda lutando: não adianta o resultado
  await h.page.evaluate(() => { game.ctx.board.openRewards = true; }); await h.says('SHINY! Caiu Rat shiny 74%'); await h.load(); await h.page.waitForTimeout(2500);
  const list = await saved(); assert.equal(list.length, 1); assert.deepEqual([list[0].m, list[0].x, list[0].o, list[0].c, list[0].d], ['r', 3000, 60, 3, { g: 1, q: 74, s: 1 }]);
  await h.menu('Dados...'); const t = await h.page.locator('td').allTextContents(); assert.deepEqual(t, ['Sewers', '1', '100%', '1.000', '20', '1']);
  await h.page.locator('.tabs button', { hasText: 'Genes' }).click(); await h.page.getByText('Rat 74% SHINY').waitFor(); assert.equal((await h.calls()).length, 0);
});
test('proteção: genes altos e cópia melhor que a principal nunca saem', {}, async (h) => {
  await useEngine(h); await herd(h, []); await h.page.evaluate(() => { const p = game.ctx.player; p.monsters.push(mon('rara', 1, 18.4, { exp: 5 }), mon('melhor', 1, 17.4, { exp: 5 })); p.monsters.find((m) => m.id === 'slime').tier = 4; p.monsters.find((m) => m.id === 'slime').exp = 49; });
  await h.menu('Masterizar...'); await h.page.locator('select.pick').selectOption('slime'); await h.page.locator('.more summary').click(); await h.click('Vender sobras dela');
  assert.deepEqual(await h.page.locator('.body .list:not(.teams) div').allTextContents(), ['Rat nv 5 - 81% de genes', 'Rat nv 5 - 75% de genes']);
});
test('proteção: para sem gastar stamina se o time mudar antes da batalha', {}, async (h) => {
  await useEngine(h); await h.page.evaluate(() => { const send = state.board.send; state.board.send = (e) => { send(e); if (e.type === 'autoSetupBoard') { go.disabled = true; setTimeout(() => { game.ctx.board.boardConfig = [{ type: 'player', databaseId: 'ruim' }]; go.disabled = false; }, 600); } }; });
  await h.menu('Zerar mapas...'); await h.click('Começar'); await h.says('mudou antes da batalha', 15000); const b = await board(h); assert.deepEqual([b.starts, b.stamina], [0, 100]);
}, { teamSeconds: 1 });
test('iniciar: melhor time em autoplay, com as escolhas guardadas', { stamina: 100 }, async (h) => {
  await useEngine(h); await h.menu('Iniciar batalha...'); await h.page.getByText('dá para 33 agora').waitFor();
  assert.deepEqual(await h.page.locator('.cards input:checked').evaluateAll((l) => l.map((x) => x.value)), ['1', '1']);
  await h.page.locator('input[name=startMax]').fill('2'); await h.click('Começar'); await h.says('Autoplay iniciado'); await h.says('Limite de 2', 15000);
  const b = await board(h); assert.equal(b.mode, 'autoplay'); assert(b.allies.some((a) => a.tileIndex === 3)); assert.equal((await h.game()).starts, 1);
  assert.equal(await h.page.evaluate(() => JSON.parse(localStorage.getItem('bestiarybot-ng')).battleMax), 2);
}, { teamSeconds: 1 });
test('iniciar: time que perde não gasta stamina', {}, async (h) => {
  await useEngine(h, true); await h.menu('Iniciar batalha...'); await h.click('Começar'); await h.says('o mínimo é 60%'); assert.equal((await board(h)).starts, 0); assert.equal((await board(h)).allies[0].databaseId, 'mapa');
}, { teamSeconds: 1 });
test('iniciar: trocar de mapa durante a procura cancela', {}, async (h) => {
  await useEngine(h); await h.menu('Iniciar batalha...'); await h.click('Começar'); await h.page.getByText('Procurando o melhor time').waitFor(); await h.page.evaluate(() => { game.ctx.board.selectedMap.selectedRoom.id = 'boo'; });
  await h.says('Você trocou de mapa'); assert.equal((await board(h)).starts, 0);
}, { teamSeconds: 2 });
};
