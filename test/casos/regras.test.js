// O que cada função não pode fazer: a trava vale para o objetivo, para os automáticos e para código novo.
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { useEngine } = require('../ajuda/cenarios');

module.exports = (test) => {
// Um Rat (o "Stalker" do caso real) já no nível máximo, com repetidas que virariam cópia gastando dados, e quem vença o mapa.
const stalker = (h) => h.page.evaluate(() => {
  const p = game.ctx.player; p.monsters = [mon('main', 1, 17, { exp: 45, tier: 3 }), mon('a', 1, 16.2, { exp: 5, tier: 0 }), mon('urso', 2, 12, { exp: 20, tier: 0 })]; p.boardConfigs = {}; p.daycareSlots = []; game.ctx.board.boardConfig = [{ type: 'player', databaseId: 'urso' }];
});
const drop = (h, genes = 8) => h.page.evaluate((g) => { game.ctx.player = { ...game.ctx.player, monsters: [...game.ctx.player.monsters, mon('caiu', 1, g, { exp: 5, tier: 0 })] }; }, genes);
const dice = async (h) => (await h.calls()).filter((c) => c[0] === 'inventory.diceManipulator').length;
const DICE = { player: { inventory: { stamina1: 0, diceManipulator1: 900 } }, dice: 16.4, board: { mode: 'autoplay' } };

test('regras: na batalha normal, criatura que cai não faz a evolução automática gastar dados', DICE, async (h) => {
  await useEngine(h); await stalker(h); await h.auto('evolve'); await h.fight(); await h.says('Nesta batalha não vou usar dados'); await h.says('Autoplay iniciado'); await drop(h);
  await h.page.waitForTimeout(7000); assert.deepEqual(await h.calls(), []);
  // Liberando na tela, com a batalha rodando, passa a valer na hora.
  await h.menu('O que não pode...'); await h.page.locator('.switch', { hasText: 'Não usar dados' }).click(); await h.says('Batalha normal agora pode usar dados'); await h.says('usando dados nas repetidas de Rat', 9000);
  await h.page.waitForFunction(() => game.calls.some((c) => c[0] === 'inventory.diceManipulator')); await h.click('STOP');
}, { battleMax: 50 });
test('regras: STOP em Masterizar não deixa a evolução ligada gastar dados com outra', DICE, async (h) => {
  await useEngine(h); await stalker(h); await h.page.evaluate(() => { game.ctx.board.boardConfig = []; }); await h.auto('evolve');
  await h.menu('Masterizar...'); await h.page.locator('select.pick').selectOption('urso'); await h.click('Começar'); await h.says('Autoplay iniciado', 20000); await h.click('STOP'); await h.says('Continuam ligadas as que já estavam: Evolução automática');
  await drop(h); await h.page.waitForTimeout(8000); assert.equal(await dice(h), 0);
}, { teamSeconds: 1 });
test('regras: proibir consumir segura até quem já está pronta, e soltar libera', { board: { mode: 'autoplay' } }, async (h) => {
  await useEngine(h); await stalker(h); await h.auto('evolve'); await h.menu('O que não pode...'); await h.page.locator('.switch', { hasText: 'Não consumir cópias' }).click(); await drop(h, 16.4);
  await h.page.waitForTimeout(6500); assert.deepEqual(await h.calls(), []); await h.menu('Automáticos...'); await h.page.getByText('Proibido agora por Batalha normal').waitFor(); await h.page.getByRole('dialog', { name: 'Automáticos' }).getByRole('button', { name: 'Fechar' }).click();
  await h.page.locator('.switch', { hasText: 'Não consumir cópias' }).click(); await h.says('subiu para o tier 4', 12000);
});
test('regras: proibir dados no meio para no dado seguinte, sem derrubar o objetivo', { ...DICE, dice: 1 }, async (h) => {
  await useEngine(h); await stalker(h); await drop(h); await h.page.evaluate(() => { game.ctx.board.boardConfig = []; });
  await h.menu('Masterizar...'); await h.page.locator('select.pick').selectOption('main'); await h.click('Começar'); await h.page.waitForFunction(() => game.calls.some((c) => c[0] === 'inventory.diceManipulator'), null, { timeout: 20000 });
  await h.menu('O que não pode...'); await h.page.getByRole('dialog', { name: 'O que não pode' }).locator('.tabs button', { hasText: 'Masterizar' }).click(); await h.page.locator('.switch', { hasText: 'Não usar dados' }).click(); await h.page.waitForTimeout(1700); const n = await dice(h);
  await h.says('Caçando cópias de Rat', 20000); assert.equal(await dice(h), n); await h.click('STOP');
}, { teamSeconds: 1, diceMax: 5000 });
test('regras: o que você manda clicando passa, mesmo proibido', {}, async (h) => {
  await h.menu('Beber uma poção'); await h.says('Poção Mini usada'); assert.equal((await h.calls()).length, 1);
}, { blocked: 'livre:potion' });
test('regras: poção proibida no objetivo espera a stamina, mesmo com a automática ligada', { stamina: 0, player: { inventory: { stamina1: 50 } } }, async (h) => {
  await useEngine(h); await stalker(h); await h.menu('Upar...'); await h.click('Começar'); await h.says('Espero voltar', 20000); await h.auto('potion'); await h.says('Mas Upar não pode beber poção'); await h.page.waitForTimeout(3000); assert.equal((await h.calls()).length, 0); await h.click('STOP');
}, { teamSeconds: 1, potionBelow: 5, blocked: 'upar:potion' });
test('regras: o que estava desmarcado na versão antiga continua proibido nos objetivos', {}, async (h) => {
  await h.page.evaluate(() => localStorage.setItem('bestiarybot-ng', JSON.stringify({ goalOff: 'sell' }))); await h.load(); await h.menu('O que não pode...');
  const on = () => h.page.locator('.switch.ban input:checked').evaluateAll((l) => l.map((x) => x.name)); assert.deepEqual(await on(), ['nao-dice']);
  await h.page.locator('.tabs button', { hasText: 'Farmar' }).click(); assert.deepEqual(await on(), ['nao-dice', 'nao-sell']);
});
// Quem acrescentar um pedido novo precisa dizer em regras.js o que ele gasta; sem isso ele só sai com clique.
test('regras: todo pedido que gasta algo está na lista ou só sai com clique', {}, async () => {
  const src = path.join(__dirname, '../../mod/src'); const files = fs.readdirSync(src, { recursive: true }).filter((f) => f.endsWith('.js')).map((f) => fs.readFileSync(path.join(src, f), 'utf8'));
  const calls = new Set(files.flatMap((t) => [...t.matchAll(/\bapi\('([a-zA-Z.]+)'/g)].map((m) => m[1]))); const rules = fs.readFileSync(path.join(src, 'nucleo/regras.js'), 'utf8');
  const click = ['inventory.monsterStatRune', 'inventory.insightStone', 'inventory.useAvariceRune', 'inventory.useBlankRune', 'inventory.forgeEquips', 'game.equipsToDust', 'store.'];
  assert(calls.size > 15); assert.deepEqual([...calls].filter((c) => !rules.includes("'" + c + "'") && !click.includes(c) && !/^(quest\.|account\.redeem)/.test(c)), []);
});
};
