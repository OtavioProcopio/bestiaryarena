// Janelas, menus e segurança geral.
const assert = require('assert');


module.exports = (test) => {
test('começa desligado e mostra os menus', {}, async (h) => {
  await h.page.waitForTimeout(2500); assert.equal((await h.calls()).length, 0);
  assert.deepEqual(await h.page.locator('.menu > button').allTextContents(), ['Main', 'Options', 'Tools', 'Map', 'Help']);
}, { potionBelow: 360 });
test('sem estado do jogo, nada acontece', { noState: true }, async (h) => {
  await h.menu('Options', 'Poção automática'); await h.says('indisponível'); await h.fight(); assert.equal((await h.calls()).length, 0);
});
test('verificação humana desliga tudo', { stamina: 100 }, async (h) => {
  await h.menu('Options', 'Poção automática');
  await h.page.evaluate(() => { const d = document.createElement('div'); d.className = 'cf-turnstile'; d.textContent = 'x'; document.body.append(d); game.stamina = 0; game.draw(); });
  await h.says('Tudo desligado'); await h.page.waitForTimeout(2000); assert.equal((await h.calls()).length, 0);
  await h.fight(); await h.says('Há uma verificação'); assert.equal((await h.game()).starts, 0);
});
test('avisa quando a pausa falha', { stuck: true, board: { mode: 'autoplay' } }, async (h) => {
  await h.fight(); await h.says('Autoplay iniciado'); await h.click('STOP'); await h.says('NÃO CONSEGUI PAUSAR'); assert.equal((await h.game()).pauses, 1);
});
test('configuração valida, salva e volta após recarregar o mod', {}, async (h) => {
  await h.menu('Options', 'Configurar', 'Venda...'); const f = h.page.locator('input[name=sellBelow]');
  await f.fill('500'); await h.click('Salvar'); await h.says('fora do permitido'); await f.fill('12'); await h.click('Salvar'); await h.says('salva');
  await h.load(); await h.menu('Tools', 'Vender criaturas...'); assert.equal(await h.page.locator('.body .list div').count(), 1);
}, { sellMastered: 0 });
test('mapa boosted e status', {}, async (h) => {
  await h.menu('Map', 'Ir para o mapa boosted'); await h.says('Boosted'); await h.menu('Main', 'Status');
  const t = await h.page.locator('.body .list').textContent(); for (const x of ['Teste', 'Stamina: 100', 'Mapa: Boosted', '7 / 9 / 0']) assert(t.includes(x), x + ' em ' + t);
});
test('configurações: abas numa janela só, valida todas e liga o automático ao salvar', {}, async (h) => {
  await h.page.locator('.tool[aria-label="Configurações"]').click(); await h.page.locator('.opts nav button', { hasText: 'Venda' }).click(); await h.page.locator('input[name=sellBelow]').fill('0');
  await h.page.locator('.opts nav button', { hasText: 'Poções' }).click(); await h.page.locator('select[name=potionMaxTier]').selectOption('2'); await h.page.locator('input[name=auto-potion]').check();
  await h.click('Salvar'); await h.says('fora do permitido'); assert(await h.page.locator('input[name=sellBelow]').isVisible()); await h.click('Padrão desta aba'); await h.click('Salvar'); await h.says('Poção automática LIGADA');
  assert.equal(await h.page.locator('.tool[aria-pressed=true]').count(), 1); assert.equal(await h.page.evaluate(() => JSON.parse(localStorage.getItem('bestiarybot-ng')).potionMaxTier), 2);
});
test('recolher deixa o STOP à mão e é lembrado', {}, async (h) => {
  const win = h.page.locator('.win').first(); await win.getByRole('button', { name: 'Recolher' }).click();
  assert.deepEqual([await h.page.locator('.menu').isVisible(), await h.page.locator('.stop').isVisible()], [false, true]); await h.load(); assert.equal(await h.page.locator('.menu').isVisible(), false);
  await win.getByRole('button', { name: 'Abrir' }).click(); assert.equal(await h.page.locator('.menu').isVisible(), true);
});
};
