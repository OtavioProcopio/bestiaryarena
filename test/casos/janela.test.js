// Janelas, menus e segurança geral.
const assert = require('assert');
const { useEngine } = require('../ajuda/cenarios');

module.exports = (test) => {
test('começa desligado, com três abas e com o resto num menu só', {}, async (h) => {
  await h.page.waitForTimeout(2500); assert.equal((await h.calls()).length, 0);
  assert.deepEqual(await h.page.locator('.tab').allInnerTexts(), ['Caçar', 'Criaturas', 'Fila']);
  await h.page.locator('.dots').click(); assert.deepEqual(await h.page.locator('.drop .head').allInnerTexts(), ['Batalha', 'Criaturas', 'Itens', 'Bot'].map((x) => x));
}, { potionBelow: 360 });
test('sem estado do jogo, nada acontece', { noState: true }, async (h) => {
  await h.auto('potion'); await h.says('indisponível'); await h.tab('Caçar'); assert(await h.page.locator('.now .go').isDisabled()); assert.equal((await h.calls()).length, 0);
});
test('verificação humana desliga tudo', { stamina: 100 }, async (h) => {
  await useEngine(h); await h.auto('potion');
  await h.page.evaluate(() => { const d = document.createElement('div'); d.className = 'cf-turnstile'; d.textContent = 'x'; document.body.append(d); game.stamina = 0; game.draw(); });
  await h.says('Tudo desligado'); await h.page.waitForTimeout(2000); assert.equal((await h.calls()).length, 0);
  await h.fight(); await h.says('Caçar em Sewers: Verificação humana na tela'); assert.equal((await h.game()).starts, 0);
});
test('avisa quando a pausa falha', { stuck: true, board: { mode: 'autoplay' } }, async (h) => {
  await useEngine(h); await h.fight(); await h.says('Autoplay iniciado'); await h.click('STOP'); await h.says('NÃO CONSEGUI PAUSAR'); assert.equal((await h.game()).pauses, 1);
});
test('configuração valida, salva e volta após recarregar o mod', {}, async (h) => {
  await h.menu('Configurações'); await h.page.locator('.opts nav button', { hasText: 'Venda' }).click(); const f = h.page.locator('input[name=sellBelow]');
  await f.fill('500'); await f.press('Tab'); await h.page.getByText('Não salvei').waitFor(); await f.fill('12'); await f.press('Tab'); await h.page.getByText('✓ Salvo').waitFor();
  await h.load(); await h.menu('Configurações'); await h.page.locator('.opts nav button', { hasText: 'Venda' }).click(); assert.equal(await f.inputValue(), '12');
});
test('configurações: valor errado não entra, o automático liga na hora, o padrão volta e há tamanho de painel e letra', {}, async (h) => {
  await h.menu('Configurações'); await h.page.locator('.opts nav button', { hasText: 'Venda' }).click(); await h.page.locator('input[name=sellBelow]').fill('0'); await h.page.locator('input[name=sellBelow]').press('Tab');
  await h.page.locator('.opts nav button', { hasText: 'Poções' }).click(); await h.page.locator('input[name=potionBelow]').fill('77'); await h.page.locator('input[name=potionBelow]').press('Tab'); await h.page.locator('input[name=auto-potion]').check();
  await h.says('Poção automática LIGADA'); const set = () => h.page.evaluate(() => JSON.parse(localStorage.getItem('bestiarybot-ng'))); assert.notEqual((await set()).sellBelow, 0);
  assert((await h.page.locator('.now .say').innerText()).includes('poção')); assert.equal(await h.page.evaluate(() => JSON.parse(localStorage.getItem('bestiarybot-ng')).potionBelow), 77);
  await h.page.getByText('Voltar ao padrão').click(); assert.notEqual((await set()).potionBelow, 77);
  await h.config('Tamanho da tela'); const w = async () => (await h.page.locator('.win').first().boundingBox()).width; const a = await w(); await h.page.locator('.chip', { hasText: 'Grande' }).click(); assert(await w() > a); await h.page.getByLabel('Letra maior').click(); assert.equal((await set()).textSize, 1);
});
test('recolher deixa Começar e STOP à mão e é lembrado', { board: { mode: 'autoplay' } }, async (h) => {
  await useEngine(h); const win = h.page.locator('.win').first(); await win.getByRole('button', { name: 'Recolher' }).click();
  assert.deepEqual([await h.page.locator('.view').isVisible(), await h.page.locator('.now .go').isVisible()], [false, true]); await h.load(); assert.equal(await h.page.locator('.view').isVisible(), false);
  await h.page.locator('.now .go').click(); await h.page.locator('.now .stop').waitFor(); await h.click('STOP'); await win.getByRole('button', { name: 'Abrir' }).click(); assert.equal(await h.page.locator('.view').isVisible(), true);
}, { tab: 'cacar', huntTeam: 'mapa', huntAmount: 2 });
};
