// Dados guardados e exportação.
const fs = require('fs');
const assert = require('assert');

module.exports = (test) => {
test('exporta o deck sem dados da conta e sem chamar o servidor', {}, async (h) => {
  const wait = h.page.waitForEvent('download'); await h.menu('Main', 'Exportar deck...'); const file = await wait;
  assert.equal(file.suggestedFilename(), 'bestiary-deck.json');
  const text = fs.readFileSync(await file.path(), 'utf8'); const d = JSON.parse(text);
  assert.equal(d.formato, 'bestiary-deck/1'); assert.equal(d.criaturas.length, 14); assert(!text.includes('Teste'));
  assert.deepEqual(d.criaturas[6], { id: 'equip', nome: 'Rat', gameId: 1, exp: 100, tier: 1, genes: { hp: 1, ad: 1, ap: 1, armor: 1, magicResist: 1 }, equipId: 'e', shiny: null, awaken: null });
  assert.deepEqual(d.equipamentos, [{ id: 'e', nome: 'Boots', gameId: 3, tier: 4, stat: 'ad' }]);
  assert.equal(d.mapas[0].inimigos[0].nome, 'Rat'); assert.deepEqual(d.mapas[1].inimigos, []); assert.deepEqual(d.bases.Bear, { hp: 10 });
  assert.equal((await h.calls()).length, 0);
});
};
