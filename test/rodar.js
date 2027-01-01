// Testa o mod contra uma página e um servidor FALSOS. Não acessa o jogo real.
// Uso: npm run test:mod              (todos)
//      node test/rodar.js venda creche      (só os que têm uma dessas palavras no nome)
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const { chromium } = require('playwright');
const { fakeGame } = require('./ajuda/jogo-falso');

const source = fs.readFileSync(path.join(__dirname, '../mod/bestiarybot-ng.js'), 'utf8');
const filters = process.argv.slice(2);
const tests = [];
const cases = path.join(__dirname, 'casos');
for (const file of fs.readdirSync(cases)) require(path.join(cases, file))((name, opts, body, cfg) => tests.push({ name, opts, body, cfg }));

(async () => {
  const browser = await chromium.launch();
  let failed = 0;
  async function runOne({ name, opts, body, cfg }) {
    const context = await browser.newContext();
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.setDefaultTimeout(9000);
    try {
      await page.route('**/*', (r) => r.fulfill({ contentType: 'text/html', body: '<body></body>' }));
      await page.goto('https://jogo.exemplo/');
      await page.evaluate(fakeGame, opts);
      // Registro aberto, para os testes lerem, e fila vazia: quem testa a fila monta a sua (ajuda/cenarios.js, plano).
      await page.evaluate((c) => {
        localStorage.setItem('bestiarybot-ng', JSON.stringify(c));
        localStorage.setItem('bestiarybot-ng-plano', JSON.stringify({ steps: [], gone: [], made: true, own: 1 }));
      }, { logOpen: 1, tab: 'plano', bans: '', ...cfg });
      // Mesma forma de execução usada pelo SuperMod Loader: new Function + with(context).
      const load = () => page.evaluate((src) => { new Function('context', 'with (context) {\n' + src + '\n}\nreturn context.exports;')({ exports: {} }); }, source);
      await load();
      const h = {
        page, load, cfg: cfg ?? {},
        click: (t) => page.locator('button.btn:visible', { hasText: new RegExp('^' + t + '$') }).last().click(),
        // Abre o item do menu ⋯.
        menu: async (item) => {
          if (item === 'Configurações') return page.locator('.gear').click();
          if (!(await page.locator('.drop').count())) await page.locator('.dots').click();
          await page.locator('.drop button').filter({ has: page.getByText(item, { exact: true }) }).click();
        },
        tab: (name) => page.locator('.tab', { hasText: name }).click(),
        auto: async (key) => { await h.menu('Automáticos'); await page.locator('.toggle[data-auto=' + key + ']').click(); await page.getByRole('dialog', { name: 'Automáticos' }).getByRole('button', { name: 'Fechar' }).click(); },
        // Aba Caçar com o time que está no mapa: uma batalha se o jogo está no manual, várias se está no autoplay.
        fight: async () => h.hunt('mapa', await page.evaluate(() => game.ctx.board.mode === 'autoplay') ? h.cfg.battleMax ?? 50 : 1),
        // Configurações, na parte pedida.
        config: async (part) => { if (!(await page.locator('.opts').count())) await page.locator('.gear').click(); await page.locator('.opts nav button', { hasText: part }).click(); },
        // Aba Caçar no mapa aberto. team: mapa | xp | rapido.
        hunt: async (team, amount) => {
          await h.tab('Caçar');
          await page.locator('.chip[data-key=' + team + ']').click();
          await page.locator('.chip[data-key="1"]', { hasText: 'Depois' }).click();
          await page.locator('input[name=huntAmount]').fill(String(amount));
          await page.locator('input[name=huntAmount]').press('Tab');
          await page.locator('button.go:visible').click();
        },
        says: (t, timeout = 9000) => page.waitForFunction(({ text, re }) => window.__bestiaryBotNG?.registro.some((l) => (re ? new RegExp(re).test(l.text) : l.text.toLowerCase().includes(text.toLowerCase()))), t instanceof RegExp ? { re: t.source } : { text: t }, { timeout }).catch((e) => { throw new Error('Não apareceu no registro: ' + t + '. ' + e.message); }),
        log: () => page.evaluate(() => (window.__bestiaryBotNG?.registro ?? []).flatMap((l) => Array(l.times).fill(l.text)).join('\n')),
        calls: () => page.evaluate(() => game.calls),
        game: () => page.evaluate(() => ({ starts: game.starts, pauses: game.pauses, battles: game.battles, session: game.ctx.board.autoplay.state }))
      };
      await body(h).catch(async (e) => { throw new Error(e.message + '\n  log: ' + (await h.log().catch(() => '')) + ' ' + errors); });
      assert.deepEqual(errors, []);
      console.log('ok - ' + name);
    } catch (e) { failed++; console.log('FALHOU - ' + name + '\n  ' + e.message.slice(-(process.env.LONGO || 700))); }
    await context.close();
  }
  const queue = tests.filter((t) => !filters.length || filters.some((f) => t.name.includes(f)));
  const total = queue.length;
  await Promise.all(Array.from({ length: Math.max(4, Math.min(10, require("os").cpus().length * 2)) }, async () => { while (queue.length) await runOne(queue.shift()); }));
  await browser.close();
  console.log((total - failed) + ' de ' + total + ' testes passaram');
  process.exit(failed ? 1 : 0);
})();
