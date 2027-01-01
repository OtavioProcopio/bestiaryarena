// Log detalhado, conta aberta em dois aparelhos, tela de celular e a versão para gerenciador de scripts.
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const { useEngine, herd } = require('../ajuda/cenarios');

const phone = async (h) => { await h.page.setViewportSize({ width: 360, height: 740 }); await h.page.evaluate(() => localStorage.clear()); await h.load(); };

module.exports = (test) => {
test('log e histórico: dizem qual criatura, tier, genes, valor e motivo', { player: { monsterContainerTierGold: 0, monsterContainerTierCoin: 0 } }, async (h) => {
  await useEngine(h); await h.page.evaluate(() => { const p = game.ctx.player; p.monsters = [mon('main', 1, 17, { exp: 32, tier: 1 }), mon('nova', 1, 1, { tier: 0 })]; p.boardConfigs = {}; p.daycareSlots = []; game.ctx.board.boardConfig = []; }); await h.auto('sell');
  await h.says('Vendeu Rat tier 0 nv 50, genes 5% por 60 gold: bestiário com mais de 0% ocupado'); await h.menu('Histórico'); await h.page.locator('.tabs button', { hasText: 'Histórico' }).click();
  await h.page.getByText('Hoje: 1 vendida(s) por 60 gold').waitFor(); await h.page.locator('.line', { hasText: 'Vendeu Rat tier 0' }).waitFor();
  await h.page.getByLabel('O que mostrar').selectOption('dado'); await h.page.getByText('Nada disso ainda').waitFor();
}, { sellAt: 0, bans: 'sell:treinada=0' });
test('conta aberta em outro aparelho: não vende o que mudou lá', {}, async (h) => {
  await useEngine(h); await h.page.evaluate(() => { game.outroAparelho = (p) => ({ monsters: p.monsters.map((m) => (m.id === 'ruim' ? { ...m, locked: true } : m)) }); });
  await h.menu('Vender criaturas'); await h.click('Vender 3'); await h.says('mudou em outro aparelho'); assert(!(await h.calls()).some((c) => c[1] === 'ruim'));
}, { bans: 'sell:treinada=0' });
test('conta aberta em outro aparelho: não vende quem entrou num time lá, e lê a conta uma vez só quando está tudo igual', {}, async (h) => {
  await useEngine(h); await h.menu('Vender criaturas'); await h.click('Vender 3'); await h.says('Vendeu 3', 15000); assert.equal(await h.page.evaluate(() => game.leituras), 1);
  await h.page.evaluate(() => { game.ctx.player.monsters.push(mon('nova', 1, 1)); game.outroAparelho = () => ({ boardConfigs: { 'y-0': [{ monsterId: 'nova' }] } }); });
  await h.menu('Vender criaturas'); await h.click('Vender 1'); await h.says('mudou em outro aparelho'); assert.equal((await h.calls()).length, 3);
}, { bans: 'sell:treinada=0' });
test('conta aberta em outro aparelho: não consome cópia que não existe mais', {}, async (h) => {
  await useEngine(h); await herd(h); await h.page.evaluate(() => { game.outroAparelho = (p) => ({ monsters: p.monsters.filter((m) => m.id !== 'am1') }); });
  await h.auto('evolve'); await h.says('mudou em outro aparelho'); await h.says('desligada'); assert.equal((await h.calls()).length, 0);
});
test('celular: começa recolhido embaixo, aberto deixa o jogo à vista, e nenhuma janela passa da largura', {}, async (h) => {
  await useEngine(h); await herd(h); await phone(h); const box = () => h.page.locator('.win').first().boundingBox();
  let b = await box(); assert.equal(await h.page.locator('.view').isVisible(), false); assert(await h.page.locator('.now .go').isVisible()); assert(b.width === 360 && Math.abs(b.y + b.height - 740) < 2, JSON.stringify(b));
  await h.page.getByRole('button', { name: 'Abrir', exact: true }).first().click(); b = await box(); assert(b.y >= 0 && Math.abs(b.y + b.height - 740) < 2, JSON.stringify(b)); assert(b.height <= 740 * 0.55, 'cobre o jogo: ' + b.height); assert(await h.page.locator('.mapbtn').isVisible());
  for (const name of ['Criaturas', 'Regras', 'Fila']) { await h.tab(name); b = await box(); assert(b.height <= 740 * 0.55 && b.x + b.width <= 360, name + JSON.stringify(b)); assert(await h.page.locator('.view').evaluate((w) => [...w.querySelectorAll('.page')].every((x) => x.scrollWidth <= x.clientWidth + 1)), name + ' rola para o lado'); }
  await h.page.locator('.add').click(); b = await h.page.locator('.now .go').boundingBox(); assert(b.y > 0 && b.y + b.height <= 741, JSON.stringify(b)); await h.page.locator('.add').click();
  for (const i of ['Automáticos', 'Dicas', 'Rodar stats', 'Histórico', 'Melhor time', 'Configurações', 'Meus mapas', 'Melhorar itens']) {
    await h.menu(i); const win = h.page.locator('.win').last(); b = await win.boundingBox();
    assert(b.x >= 0 && b.x + b.width <= 360 && b.y >= 0 && b.y + b.height <= 741, i + ' ' + JSON.stringify(b));
    assert(await win.evaluate((w) => [...w.querySelectorAll('.body, .list')].every((x) => x.scrollWidth <= x.clientWidth + 1)), i + ' rola para o lado'); await win.getByRole('button', { name: 'Fechar' }).click();
  }
  await h.page.getByRole('button', { name: 'Recolher' }).first().click(); b = await box(); assert(Math.abs(b.y + b.height - 740) < 2, JSON.stringify(b));
});
test('gerenciador de scripts: espera a conta carregar e liga uma vez só', {}, async (h) => {
  const text = fs.readFileSync(path.join(__dirname, '../../mod/bestiarybot-ng.user.js'), 'utf8'); assert(text.startsWith('// ==UserScript=='));
  await h.page.evaluate(() => window.__bestiaryBotNG.cleanup()); await h.page.addScriptTag({ content: text }); await h.page.waitForTimeout(1500); assert.equal(await h.page.locator('.win').count(), 0);
  await h.page.evaluate(() => { game.ctx.player.loaded = true; }); await h.page.locator('.win').waitFor(); await h.page.addScriptTag({ content: text.replaceAll('esperar', 'esperar2') }); await h.page.waitForTimeout(1200); assert.equal(await h.page.locator('.win').count(), 1);
});
};
