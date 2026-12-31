// Janelas, menus e segurança geral.
const assert = require('assert');


module.exports = (test) => {
test('começa desligado, no Plano, com o resto num menu só', {}, async (h) => {
  await h.page.waitForTimeout(2500); assert.equal((await h.calls()).length, 0);
  assert.deepEqual(await h.page.locator('.tab').allInnerTexts(), ['Plano', 'Criaturas']);
  await h.page.locator('.dots').click(); assert.deepEqual(await h.page.locator('.drop .head').allInnerTexts(), ['Batalha', 'Criaturas', 'Itens', 'Bot'].map((x) => x));
}, { potionBelow: 360 });
test('sem estado do jogo, nada acontece', { noState: true }, async (h) => {
  await h.auto('potion'); await h.says('indisponível'); await h.fight(); assert.equal((await h.calls()).length, 0);
});
test('verificação humana desliga tudo', { stamina: 100 }, async (h) => {
  await h.auto('potion');
  await h.page.evaluate(() => { const d = document.createElement('div'); d.className = 'cf-turnstile'; d.textContent = 'x'; document.body.append(d); game.stamina = 0; game.draw(); });
  await h.says('Tudo desligado'); await h.page.waitForTimeout(2000); assert.equal((await h.calls()).length, 0);
  await h.fight(); await h.says('Há uma verificação'); assert.equal((await h.game()).starts, 0);
});
test('avisa quando a pausa falha', { stuck: true, board: { mode: 'autoplay' } }, async (h) => {
  await h.fight(); await h.says('Autoplay iniciado'); await h.click('STOP'); await h.says('NÃO CONSEGUI PAUSAR'); assert.equal((await h.game()).pauses, 1);
});
test('configuração valida, salva e volta após recarregar o mod', {}, async (h) => {
  await h.menu('Configurações'); await h.page.locator('.opts nav button', { hasText: 'Venda' }).click(); const f = h.page.locator('input[name=sellBelow]');
  await f.fill('500'); await h.click('Salvar'); await h.says('fora do permitido'); await f.fill('12'); await h.click('Salvar'); await h.says('salva');
  await h.load(); await h.menu('Vender criaturas'); assert.equal(await h.page.locator('.body .list div').count(), 1);
}, { sellMastered: 0 });
test('configurações: abas numa janela só, valida todas e liga o automático ao salvar', {}, async (h) => {
  await h.menu('Configurações'); await h.page.locator('.opts nav button', { hasText: 'Venda' }).click(); await h.page.locator('input[name=sellBelow]').fill('0');
  await h.page.locator('.opts nav button', { hasText: 'Poções' }).click(); await h.page.locator('select[name=potionMaxTier]').selectOption('2'); await h.page.locator('input[name=auto-potion]').check();
  await h.click('Salvar'); await h.says('fora do permitido'); assert(await h.page.locator('input[name=sellBelow]').isVisible()); await h.click('Padrão desta aba'); await h.click('Salvar'); await h.says('Poção automática LIGADA');
  assert((await h.page.locator('.now .say').innerText()).includes('poção')); assert.equal(await h.page.evaluate(() => JSON.parse(localStorage.getItem('bestiarybot-ng')).potionMaxTier), 2);
});
test('recolher deixa Começar e STOP à mão e é lembrado', { board: { mode: 'autoplay' } }, async (h) => {
  const win = h.page.locator('.win').first(); await win.getByRole('button', { name: 'Recolher' }).click();
  assert.deepEqual([await h.page.locator('.view').isVisible(), await h.page.locator('.now .go').isVisible()], [false, true]); await h.load(); assert.equal(await h.page.locator('.view').isVisible(), false);
  await h.fight(); await h.page.locator('.now .stop').waitFor(); await h.click('STOP'); await win.getByRole('button', { name: 'Abrir' }).click(); assert.equal(await h.page.locator('.view').isVisible(), true);
});
};
