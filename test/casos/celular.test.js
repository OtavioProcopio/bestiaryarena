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
test('celular: começa encolhido na lateral, aberto deixa o jogo à vista, e nenhuma janela passa da largura', {}, async (h) => {
  await useEngine(h); await herd(h); await phone(h); const box = () => h.page.locator('.win').first().boundingBox();
  const nub = h.page.locator('.nub'); const open = nub.getByRole('button', { name: /Abrir o bot/ }); assert.equal(await h.page.locator('.win').count(), 1); assert.equal(await h.page.locator('.win').isVisible(), false);
  let b = await nub.boundingBox(); assert(b.width <= 50 && b.height <= 110 && b.x + b.width === 360, JSON.stringify(b)); assert.equal(await nub.getByRole('button', { name: 'STOP' }).isVisible(), false);
  await open.click(); b = await box(); assert(Math.abs(b.y + b.height - 740) < 2 && b.width === 360 && b.height <= 740 * 0.73, JSON.stringify(b)); assert(await h.page.locator('.mapbtn').isVisible()); assert.equal(await nub.isVisible(), false);
  for (const name of ['Criaturas', 'Fila']) { await h.tab(name); b = await box(); assert(b.height <= 740 * 0.73 && b.x + b.width <= 360, name + JSON.stringify(b)); assert(await h.page.locator('.view').evaluate((w) => [...w.querySelectorAll('.page')].every((x) => x.scrollWidth <= x.clientWidth + 1)), name + ' rola para o lado'); }
  await h.page.locator('.add').click(); b = await h.page.locator('.now .go').boundingBox(); assert(b.y > 0 && b.y + b.height <= 741, JSON.stringify(b)); await h.page.locator('.add').click();
  for (const i of ['Automáticos', 'Dicas', 'Rodar stats', 'Histórico', 'Melhor time', 'Configurações', 'Meus mapas', 'Melhorar itens']) {
    await h.menu(i); const win = h.page.locator('.win').last(); b = await win.boundingBox();
    assert(b.x >= 0 && b.x + b.width <= 360 && b.y >= 0 && b.y + b.height <= 741, i + ' ' + JSON.stringify(b));
    assert(await win.evaluate((w) => [...w.querySelectorAll('.body, .list')].every((x) => x.scrollWidth <= x.clientWidth + 1)), i + ' rola para o lado '); await win.getByRole('button', { name: 'Fechar' }).click();
  }
  await h.page.getByRole('button', { name: 'Recolher' }).first().click(); assert(await nub.isVisible());
});
test('celular: a abinha muda de lado arrastando, lembra o lugar, mostra o andamento e para com o STOP', {}, async (h) => {
  await useEngine(h); await phone(h); const nub = h.page.locator('.nub'); const m = h.page.mouse; let b = await nub.boundingBox();
  await m.move(b.x + 20, b.y + 20); await m.down(); await m.move(200, 300, { steps: 4 }); await m.move(30, 100, { steps: 4 }); await m.up(); b = await nub.boundingBox(); assert(b.x === 0 && b.y < 120, JSON.stringify(b)); assert.equal(await h.page.locator('.win').isVisible(), false);
  await h.load(); const again = await nub.boundingBox(); assert(again.x === 0 && Math.abs(again.y - b.y) < 2, JSON.stringify(again));
  await nub.getByRole('button', { name: /Abrir o bot/ }).click(); await h.auto('potion'); await h.page.getByRole('button', { name: 'Recolher' }).first().click(); await nub.getByRole('button', { name: 'STOP' }).click(); await nub.getByRole('button', { name: 'STOP' }).waitFor({ state: 'hidden' });
});
test('celular: o registro abre numa tela só dele, com a mais nova em cima, e deitado o painel fica ao lado do jogo', {}, async (h) => {
  await useEngine(h); await phone(h); await h.page.getByRole('button', { name: /Abrir o bot/ }).click(); await h.auto('potion');
  await h.page.locator('.corner').click(); const win = h.page.getByRole('dialog', { name: 'Registro' }); const first = win.locator('.diary > div').first(); await first.waitFor(); assert(!(await first.innerText()).includes('pronto')); assert((await win.boundingBox()).height > 450);
  assert(await win.locator('.diary').evaluate((d) => d.scrollWidth <= d.clientWidth && parseFloat(getComputedStyle(d.querySelector('span')).fontSize) >= 16)); await win.getByRole('button', { name: 'Fechar' }).click();
  await h.page.setViewportSize({ width: 800, height: 340 }); const b = await h.page.locator('.win').boundingBox(); assert(b.x > 400 && b.x + b.width === 800 && b.y === 0 && b.height === 340, JSON.stringify(b));
  const go = await h.page.locator('.now .btn:visible').first().boundingBox(); assert(go.y + go.height < 340); await h.page.getByRole('button', { name: 'Recolher' }).first().click(); const n = await h.page.locator('.nub').boundingBox(); assert(n.x + n.width === 800 && n.y + n.height <= 340, JSON.stringify(n));
});
test('registro no topo: o jogo desce a altura da faixa, e ela some quando uma janela do jogo tem botão ali', {}, async (h) => {
  await useEngine(h); await phone(h); const line = h.page.locator('.corner'); const b = await line.boundingBox(); assert(b.y === 0 && b.width === 360 && b.height <= 28, JSON.stringify(b));
  const top = () => h.page.evaluate(() => Math.min(...[...document.querySelectorAll('button')].filter((e) => e.getClientRects().length).map((e) => e.getBoundingClientRect().top))); assert(await top() >= b.height, 'cobre um botão do jogo');
  await h.page.evaluate(() => { const d = document.createElement('div'); d.id = 'tela'; d.setAttribute('role', 'dialog'); d.style.cssText = 'position:fixed;inset:0'; d.innerHTML = '<button>x</button>'; document.body.append(d); }); await line.waitFor({ state: 'hidden' });
  await h.page.evaluate(() => document.getElementById('tela').remove()); await line.waitFor({ state: 'visible' });
  await h.page.evaluate(() => window.__bestiaryBotNG.cleanup()); assert.equal(await h.page.evaluate(() => document.body.style.paddingTop), '');
});
test('porcentagem do nível no slot do jogo: certa pela identidade, calada na dúvida e no nível máximo, e dá para desligar', {}, async (h) => {
  await useEngine(h); await h.page.evaluate(() => {
    const u = state.utils; u.expAtLevel = (l) => l * 100; u.expToCurrentLevel = (exp) => Math.min(50, Math.floor(exp / 100));
    game.ctx.player.monsters = [mon('a', 1, 17, { exp: 1245, tier: 0 }), mon('b', 1, 17, { exp: 1280, tier: 0 }), mon('c', 1, 17, { exp: 3000, tier: 0 }), mon('d', 2, 17, { exp: 707, tier: 0 })];
    const slot = (name, level, fiber) => { const s = document.createElement('div'); s.className = 'container-slot'; s.id = name; s.innerHTML = '<div class="absolute bottom-0 left-0"><span>' + level + '<canvas></canvas></span></div>'; s.__reactFiber$x = fiber; document.body.append(s); };
    slot('porChave', 12, { memoizedProps: {}, return: { key: 'a', memoizedProps: {} } }); slot('porDono', 12, { memoizedProps: {}, return: { memoizedProps: { monster: { id: 'b' } } } });
    slot('maximo', 30, { key: 'c', memoizedProps: {} }); slot('duvida', 12, { memoizedProps: { gameId: 1, counter: 12, stars: 0 } }); slot('unica', 7, { memoizedProps: { gameId: 2, counter: 7, stars: 0 } }); slot('nivelVelho', 11, { key: 'a', memoizedProps: {} });
  });
  const all = () => h.page.evaluate(() => Object.fromEntries([...document.querySelectorAll('.container-slot')].map((s) => [s.id, s.firstChild.getAttribute('data-bbng-xp')]))); await h.page.waitForFunction(() => document.querySelector('#porChave [data-bbng-xp]'));
  assert.deepEqual(await all(), { porChave: '45%', porDono: '80%', maximo: null, duvida: null, unica: '7%', nivelVelho: null });
  await h.menu('Tamanho da tela'); await h.page.locator('select[name=slotPercent]').selectOption('0'); await h.page.waitForFunction(() => !document.querySelector('[data-bbng-xp]'));
});
test('gerenciador de scripts: espera a conta carregar e liga uma vez só', {}, async (h) => {
  const text = fs.readFileSync(path.join(__dirname, '../../mod/bestiarybot-ng.user.js'), 'utf8'); assert(text.startsWith('// ==UserScript=='));
  await h.page.evaluate(() => window.__bestiaryBotNG.cleanup()); await h.page.addScriptTag({ content: text }); await h.page.waitForTimeout(1500); assert.equal(await h.page.locator('.win').count(), 0);
  await h.page.evaluate(() => { game.ctx.player.loaded = true; }); await h.page.locator('.win').waitFor(); await h.page.addScriptTag({ content: text.replaceAll('esperar', 'esperar2') }); await h.page.waitForTimeout(1200); assert.equal(await h.page.locator('.win').count(), 1);
});
};
