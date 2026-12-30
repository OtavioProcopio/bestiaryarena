// Meus mapas: times guardados e o que falta para vencer.
const assert = require('assert');
const { useEngine, board } = require('../ajuda/cenarios');

module.exports = (test) => {
const saved = (h) => h.page.evaluate(() => JSON.parse(localStorage.getItem('bestiarybot-ng-mapas') || '{}'));
const maps = (h) => h.page.locator('.big', { hasText: 'Mapas' }).click();

test('mapas: calcula os que faltam, guarda e mostra a chance', {}, async (h) => {
  await useEngine(h); await maps(h); await h.page.getByText('0 de 1 mapas calculados').waitFor(); await h.page.locator('.btn', { hasText: 'Calcular os 1' }).click(); await h.says('1 mapa(s) calculado(s)', 30000);
  await h.page.getByText('Vence 100%').waitFor(); assert.equal((await saved(h)).r.v, 100); assert.equal((await h.calls()).length, 0); assert.equal((await board(h)).starts, 0);
});
test('mapas: diz só o que falta de verdade, sem gastar nem guardar o time imaginado', { player: { equips: [{ id: 'e', gameId: 3, tier: 4, stat: 'ad' }] } }, async (h) => {
  await useEngine(h); await h.page.evaluate(() => { const p = game.ctx.player; p.daycareSlots = []; p.boardConfigs = {}; p.monsters = [mon('rat', 1, 15, { exp: 20, tier: 0 }), mon('urso', 2, 15, { exp: 10, tier: 0 })];
    localStorage.setItem('bestiarybot-ng-mapas', JSON.stringify({ r: { v: 0, t: null, em: 1 } })); game.vence = (t) => t.some((m) => m.gameId === 1 && m.level >= 35); });
  await maps(h); await h.click('O que falta'); await h.says('Rat: do nível 20 ao 35, do tier 0 ao 1', 60000);
  const r = (await saved(h)).r; assert.equal(r.v, 0); assert.equal(r.falta.length, 1); assert.equal((await h.calls()).length, 0);
  assert.equal(await h.page.evaluate(() => game.ctx.player.monsters[0].exp), 20); await h.page.locator('.need', { hasText: 'ao 35' }).waitFor();
});
test('mapas: propõe despertar só quando nada mais resolve, e só a criatura que decide', { player: { equips: [] } }, async (h) => {
  await useEngine(h); await h.page.evaluate(() => { const p = game.ctx.player; p.daycareSlots = []; p.boardConfigs = {}; p.monsters = [mon('rat', 1, 15, { exp: 50, tier: 4 }), mon('urso', 2, 15, { exp: 50, tier: 4 })];
    localStorage.setItem('bestiarybot-ng-mapas', JSON.stringify({ r: { v: 0, t: null, em: 1 } })); game.vence = (t) => t.some((m) => m.gameId === 1 && m.awaken); });
  await maps(h); await h.click('O que falta'); await h.says('Despertar Rat', 60000);
  const r = (await saved(h)).r; assert.equal(r.falta.length, 1); assert.equal((await h.calls()).length, 0); assert.equal(await h.page.evaluate(() => game.ctx.player.monsters[0].tier), 4);
}, { teamSeconds: 2 });
test('iniciar: mapa já calculado usa o time guardado sem procurar', {}, async (h) => {
  await useEngine(h); await h.page.evaluate(() => localStorage.setItem('bestiarybot-ng-times', JSON.stringify({ r: [[{ monsterId: 'boa', equipId: null, tileIndex: 5 }]] })));
  await h.menu('Tools', 'Iniciar batalha...'); await h.click('Começar'); await h.says('Autoplay iniciado', 6000); const b = await board(h); assert.deepEqual(b.allies.map((a) => [a.databaseId, a.tileIndex]), [['boa', 5]]);
}, { teamSeconds: 60 });
};
