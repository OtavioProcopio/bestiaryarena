// O que o bot pode fazer sozinho: a trava vale para o plano, para os automáticos e para código novo.
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { useEngine, plano, master, up } = require('../ajuda/cenarios');

module.exports = (test) => {
// Um Rat já no nível máximo, com repetidas que virariam cópia gastando dados, e quem vença o mapa.
const almost = (h) => h.page.evaluate(() => {
  const p = game.ctx.player; p.monsters = [mon('main', 1, 17, { exp: 45, tier: 3 }), mon('a', 1, 16.2, { exp: 5, tier: 0 }), mon('urso', 2, 12, { exp: 20, tier: 0 })]; p.boardConfigs = {}; p.daycareSlots = []; game.ctx.board.boardConfig = [{ type: 'player', databaseId: 'urso' }];
});
const drop = (h, genes = 8) => h.page.evaluate((g) => { game.ctx.player = { ...game.ctx.player, monsters: [...game.ctx.player.monsters, mon('caiu', 1, g, { exp: 5, tier: 0 })] }; }, genes);
const dice = async (h) => (await h.calls()).filter((c) => c[0] === 'inventory.diceManipulator').length;
const DICE = { player: { inventory: { stamina1: 0, diceManipulator1: 900 } }, dice: 16.4, board: { mode: 'autoplay' } };

test('regras: na batalha normal, criatura que cai não faz a evolução automática gastar dados', DICE, async (h) => {
  await useEngine(h); await almost(h); await h.auto('evolve'); await h.fight(); await h.says('Autoplay iniciado'); await drop(h);
  await h.page.waitForTimeout(7000); assert.deepEqual(await h.calls(), []); await h.click('STOP');
}, { battleMax: 50 });
test('regras: passo sem dados não gasta nenhum; com dados, só com a criatura dele', DICE, async (h) => {
  await useEngine(h); await almost(h); await drop(h); await h.page.evaluate(() => { game.ctx.board.boardConfig = []; });
  await plano(h, [master('main')]); await h.says('Autoplay iniciado', 20000); await h.page.waitForTimeout(2500); assert.equal(await dice(h), 0); await h.click('STOP'); await h.says('PARADO');
  await plano(h, [master('main', { dice: 1 })]); await h.says('subiu para o tier 4', 20000); assert((await dice(h)) > 0); await h.click('STOP');
}, { teamSeconds: 1 });
test('regras: tirar os dados do passo no meio para no dado seguinte e o plano continua', { ...DICE, dice: 1 }, async (h) => {
  await useEngine(h); await almost(h); await drop(h); await h.page.evaluate(() => { game.ctx.board.boardConfig = []; });
  await plano(h, [master('main', { dice: 1 })], { start: false }); await h.page.getByLabel('Ajustar Masterizar Rat').click(); await h.click('Começar');
  await h.page.waitForFunction(() => game.calls.some((c) => c[0] === 'inventory.diceManipulator'), null, { timeout: 20000 });
  await h.page.locator('select[name=dice]').selectOption('0'); await h.page.waitForTimeout(2500); const n = await dice(h);
  await h.says('Caçando cópias de Rat', 20000); assert.equal(await dice(h), n); await h.click('STOP');
}, { teamSeconds: 1, diceMax: 5000 });
test('regras: sem deixar consumir cópias, a automática avisa e espera; deixando, sobe', { board: { mode: 'autoplay' } }, async (h) => {
  await useEngine(h); await almost(h); await drop(h, 16.4); await h.auto('evolve'); await h.says('Mas você não deixou o bot consumir cópias'); await h.page.waitForTimeout(6000); assert.deepEqual(await h.calls(), []);
  await h.menu('Configurações'); assert(await h.page.locator('select[name=allowEvolve]').isVisible()); await h.page.locator('select[name=allowEvolve]').selectOption('1'); await h.click('Salvar'); await h.says('subiu para o tier 4', 12000);
}, { allowEvolve: 0 });
test('regras: o que você manda clicando passa, mesmo sem deixar o bot', {}, async (h) => {
  await h.menu('Beber uma poção'); await h.says('Poção Mini usada'); assert.equal((await h.calls()).length, 1);
}, { allowPotion: 0 });
test('regras: sem deixar beber poção, o plano espera a stamina', { stamina: 0, player: { inventory: { stamina1: 50 } } }, async (h) => {
  await useEngine(h); await almost(h); await plano(h, [up('urso')]); await h.says('Espero voltar', 20000); await h.auto('potion'); await h.page.waitForTimeout(3000); assert.equal((await h.calls()).length, 0); await h.click('STOP');
}, { teamSeconds: 1, potionBelow: 5 });
test('regras: o que era proibido em tudo na versão antiga continua sem ser deixado', {}, async (h) => {
  await h.page.evaluate(() => localStorage.setItem('bestiarybot-ng', JSON.stringify({ blocked: ['livre', 'upar', 'masterizar', 'farmar', 'zerar', 'conta'].map((m) => m + ':sell').join() + ',livre:potion' }))); await h.load(); await h.menu('Configurações');
  assert.deepEqual([await h.page.locator('select[name=allowSell]').inputValue(), await h.page.locator('select[name=allowPotion]').inputValue()], ['0', '1']);
});
// Quem acrescentar um pedido novo precisa dizer em regras.js o que ele gasta; sem isso ele só sai com clique.
test('regras: todo pedido que gasta algo está na lista ou só sai com clique', {}, async () => {
  const src = path.join(__dirname, '../../mod/src'); const files = fs.readdirSync(src, { recursive: true }).filter((f) => f.endsWith('.js')).map((f) => fs.readFileSync(path.join(src, f), 'utf8'));
  const calls = new Set(files.flatMap((t) => [...t.matchAll(/\bapi\('([a-zA-Z.]+)'/g)].map((m) => m[1]))); const rules = fs.readFileSync(path.join(src, 'nucleo/regras.js'), 'utf8');
  const click = ['inventory.monsterStatRune', 'inventory.insightStone', 'inventory.useAvariceRune', 'inventory.useBlankRune', 'inventory.forgeEquips', 'game.equipsToDust', 'store.'];
  assert(calls.size > 15); assert.deepEqual([...calls].filter((c) => !rules.includes("'" + c + "'") && !click.includes(c) && !/^(quest\.|account\.redeem)/.test(c)), []);
});
};
