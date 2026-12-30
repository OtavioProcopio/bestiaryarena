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
      // Os objetivos ligam automáticos sozinhos. Aqui só ligam nos testes que tratam disso (goalOff: '').
      await page.evaluate((c) => localStorage.setItem('bestiarybot-ng', JSON.stringify(c)), { goalOff: 'potion,sell,evolve,fuse,care', ...cfg });
      // Mesma forma de execução usada pelo SuperMod Loader: new Function + with(context).
      const load = () => page.evaluate((src) => { new Function('context', 'with (context) {\n' + src + '\n}\nreturn context.exports;')({ exports: {} }); }, source);
      await load();
      const h = {
        page, load,
        click: (t) => page.locator('button.btn', { hasText: new RegExp('^' + t + '$') }).click(),
        // Abre o item, em qualquer menu.
        menu: async (item) => {
          for (const m of await page.locator('.menu > button').all()) {
            await (await page.locator('.drop').count() ? m.hover() : m.click()); // com um aberto, passar o mouse já troca
            const entry = page.locator('.drop button').filter({ has: page.getByText(item, { exact: true }) });
            if (await entry.count()) return entry.click();
          }
          throw new Error('Não achei no menu: ' + item);
        },
        auto: async (key) => { await h.menu('Automáticos...'); await page.locator('.toggle[data-auto=' + key + ']').click(); await page.getByRole('dialog', { name: 'Automáticos' }).getByRole('button', { name: 'Fechar' }).click(); },
        // Como era o Iniciar antigo: o time que está no mapa, no modo em que o jogo já está.
        fight: async () => {
          await h.menu('Iniciar batalha...');
          if (!(await page.locator('.cards').count())) return;
          await page.locator('input[name=startTeam][value="0"]').check({ force: true });
          await page.locator('input[name=startMode][value="' + Number(await page.evaluate(() => game.ctx.board.mode === 'autoplay')) + '"]').check({ force: true });
          await h.click('Começar');
        },
        says: (t, timeout = 9000) => page.locator('.log', { hasText: t }).waitFor({ timeout }),
        calls: () => page.evaluate(() => game.calls),
        game: () => page.evaluate(() => ({ starts: game.starts, pauses: game.pauses, battles: game.battles, session: game.ctx.board.autoplay.state }))
      };
      await body(h).catch(async (e) => { throw new Error(e.message + '\n  log: ' + (await page.locator('.log').innerText().catch(() => '')) + ' ' + errors); });
      assert.deepEqual(errors, []);
      console.log('ok - ' + name);
    } catch (e) { failed++; console.log('FALHOU - ' + name + '\n  ' + e.message.slice(-700)); }
    await context.close();
  }
  const queue = tests.filter((t) => !filters.length || filters.some((f) => t.name.includes(f)));
  const total = queue.length;
  await Promise.all(Array.from({ length: Math.max(4, Math.min(10, require("os").cpus().length * 2)) }, async () => { while (queue.length) await runOne(queue.shift()); }));
  await browser.close();
  console.log((total - failed) + ' de ' + total + ' testes passaram');
  process.exit(failed ? 1 : 0);
})();
