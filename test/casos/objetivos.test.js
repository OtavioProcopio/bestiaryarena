// Batalhar para...: os quatro objetivos, os automáticos que eles ligam e o quadro de andamento.
const assert = require('assert');
const { useEngine, board, herd } = require('../ajuda/cenarios');

module.exports = (test) => {
const tile = (h, name) => h.page.locator('.big', { hasText: name }).click();
const active = (h) => h.page.locator('.strip div').innerText();
const idle = (h) => h.page.evaluate(() => { setInterval(() => { if (game.ctx.board.autoplay.state === 'stopped' && !game.ctx.board.gameStarted) game.ctx.board.autoplay = { state: 'initial', session: { completedRuns: 0 } }; }, 50); });

test('objetivos: liga sozinho o que precisa, mostra o andamento e o STOP devolve como estava', {}, async (h) => {
  await useEngine(h); await herd(h, []); await h.auto('potion'); await tile(h, 'Upar'); assert.equal(await h.page.locator('.chip input:checked').count(), 1); assert(await h.page.locator('input[name=nao-dice]').isChecked()); assert.equal((await active(h)), 'Ativo: poção');
  await h.click('Começar'); await h.says('Venda automática LIGADA. O objetivo precisa dela'); await h.says('Autoplay iniciado', 20000);
  const text = await h.page.locator('.run').innerText(); assert(text.includes('Upar criaturas') && text.includes('ainda ganham XP') && text.includes('stamina gasta') && /Ligados: .*venda/.test(await active(h)), text); assert.equal(await h.page.locator('.tiles').count(), 0);
  await h.click('STOP'); await h.says('Continuam ligadas as que já estavam: Poção automática'); await h.page.waitForFunction(() => true); await h.page.getByText('Upar criaturas: parou').waitFor(); assert.equal(await active(h), 'Ativo: poção');
  await h.click('STOP'); await h.says('Tudo desligado'); await h.click('Voltar'); await h.page.locator('.tiles').waitFor(); assert.equal(await active(h), 'Parado');
}, { teamSeconds: 1, goalHelps: 1 });
test('objetivos: o que você proíbe não liga, e cada objetivo tem a sua lista', {}, async (h) => {
  await useEngine(h); await herd(h, []); await tile(h, 'Masterizar'); await h.page.locator('.chip', { hasText: 'Vender' }).click(); await h.page.getByRole('dialog', { name: 'Masterizar' }).getByRole('button', { name: 'Fechar' }).click();
  await tile(h, 'Upar'); assert.equal(await h.page.locator('input[name=nao-sell]').isChecked(), false); await h.page.locator('.chip', { hasText: 'Vender' }).click(); await h.click('Começar'); await h.says('Autoplay iniciado', 20000); assert(!(await active(h)).includes('venda')); await h.click('STOP');
}, { teamSeconds: 1, goalHelps: 1 });
test('objetivos: farmar uma criatura para sozinho na quantidade e não vende o que você pediu', {}, async (h) => {
  await useEngine(h); await herd(h, []); await idle(h); await tile(h, 'Farmar'); await h.page.locator('.tabs button', { hasText: 'Criatura' }).click(); await h.page.getByText('Melhor mapa: Sewers').waitFor(); assert.equal(await h.page.locator('select.pick').inputValue(), '1');
  await h.page.locator('input[name=farmCount]').fill('2'); await h.page.locator('input[name=farmCount]').blur(); await h.click('Começar'); await h.says('Autoplay iniciado', 20000); await h.page.locator('.left', { hasText: '0 de 2 Rat' }).waitFor();
  await h.page.evaluate(() => { game.ctx.player = { ...game.ctx.player, monsters: [...game.ctx.player.monsters, mon('f1', 1, 3, { exp: 5 }), mon('f2', 1, 4, { exp: 5 })] }; });
  await h.page.getByText('Farmar Rat: pronto').waitFor({ timeout: 20000 }); assert(!(await h.calls()).some((c) => ['f1', 'f2'].includes(c[1]))); assert.equal((await board(h)).starts, 1);
}, { teamSeconds: 1, goalHelps: 1, blocked: 'farmar:potion,farmar:evolve,farmar:fuse,farmar:care' });
test('objetivos: cada tipo de farm diz o melhor mapa ou por que não dá', { player: { equips: [] } }, async (h) => {
  await useEngine(h); await herd(h, []); await tile(h, 'Farmar'); const here = h.page.locator('.body .here:not(.tested)'); const tab = (n) => h.page.locator('.tabs button', { hasText: n }).click();
  await tab('Gold'); assert(/Sewers.*de gold/.test(await here.innerText()), await here.innerText()); await tab('Poeira'); assert(/poeira|Nenhum mapa/.test(await here.innerText()));
  await tab('Item'); assert(/Nenhum mapa/.test(await here.innerText())); await h.click('Começar'); await h.says('Nenhum mapa aberto dá isto'); assert.equal((await board(h)).starts, 0);
  await h.load(); await tile(h, 'Farmar'); assert.equal(await h.page.locator('.tabs [aria-selected=true]').innerText(), 'Item');
});
const TASK = (extra) => ({ player: { exp: 0, lastLevelReward: 1, questLog: { task: { rank: 23, points: 1, gameId: 1, killCount: 49, resetAt: 0, ...extra } } } });
test('objetivos: farmar poções caça a task, entrega, pega a próxima e treina enquanto espera', TASK(), async (h) => {
  await useEngine(h); await herd(h, []); await idle(h); await tile(h, 'Farmar'); await h.page.locator('.tabs button', { hasText: 'Poções' }).click();
  const text = await h.page.locator('.body .here:not(.tested)').innerText(); assert(/mesma parte da stamina.*1 poção Ultimate; com mais 6 .*Supreme.*caçar Rat \(49 de 50\) em Sewers/.test(text), text);
  await h.click('Começar'); await h.says('Autoplay iniciado', 20000); await h.page.locator('.left', { hasText: '49 de 50, vale 1 poção Ultimate' }).waitFor();
  await h.page.evaluate(() => { const p = game.ctx.player; game.ctx.player = { ...p, questLog: { ...p.questLog, task: { ...p.questLog.task, killCount: 50 } } }; });
  await h.says('Task de Rat entregue', 20000); await h.says('Nova task'); assert.deepEqual((await h.calls()).map((c) => c[0]).filter((c) => c.startsWith('quest')), ['quest.finishHuntingTask', 'quest.setNewHuntingTask']);
  await h.click('STOP');
}, { teamSeconds: 1 });
test('objetivos: farmar poções treina até a próxima task ficar pronta', TASK({ gameId: null, resetAt: Date.now() + 1e8 }), async (h) => {
  await useEngine(h); await herd(h, []); await idle(h); await tile(h, 'Farmar'); await h.page.locator('.tabs button', { hasText: 'Poções' }).click(); assert(/próxima task, em \d+ h/.test(await h.page.locator('.body .here:not(.tested)').innerText()));
  await h.click('Começar'); await h.says('Treino em grupo em', 20000); await h.says('Autoplay iniciado', 20000); assert.equal((await h.calls()).length, 0);
  await h.page.evaluate(() => { const p = game.ctx.player; game.ctx.player = { ...p, questLog: { ...p.questLog, task: { ...p.questLog.task, resetAt: 0 } } }; }); await h.says('Nova task', 20000); await h.click('STOP');
}, { teamSeconds: 1 });
test('objetivos: Mais opções vale na hora e recusa valor errado', {}, async (h) => {
  await useEngine(h); await herd(h, []); await tile(h, 'Upar'); await h.page.locator('.more summary').click(); const f = h.page.locator('.more input[name=masterBattles]');
  await f.fill('0'); await f.blur(); await h.says('fora do permitido'); await f.fill('7'); await f.blur(); assert.equal(await h.page.evaluate(() => JSON.parse(localStorage.getItem('bestiarybot-ng')).masterBattles), 7);
});
test('objetivos: zerar mapas mostra as fases e, no fim, o resultado com o que gastou', {}, async (h) => {
  await useEngine(h, true); await herd(h, []); await tile(h, 'Zerar'); await h.page.getByText('1 por zerar').waitFor(); await h.click('Começar'); await h.page.getByText(/Zerar mapas: (pronto|parou)/).waitFor({ timeout: 20000 });
  assert.equal((await board(h)).starts, 0); await h.click('Voltar'); await h.page.locator('.tiles').waitFor();
}, { teamSeconds: 1 });
};
