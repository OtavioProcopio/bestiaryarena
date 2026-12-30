// Testa o mod contra uma página FALSA que imita o que a documentação descreve.
// Não acessa o jogo real. Requer o pacote playwright: node test/simulado.test.js
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const { chromium } = require('playwright');
const source = fs.readFileSync(path.join(__dirname, '../mod/operador.js'), 'utf8');

function fakeGame(opts) {
  document.body.innerHTML = '<div title="Stamina"><span><span id="st"></span></span></div>' +
    '<button id="go">Start</button><button id="pause" style="display:none"><svg class="lucide-pause"></svg></button>';
  const ctx = {
    player: { name: 'Teste', gold: 450, dust: 59 },
    gameTimer: { state: 'initial', readableGrade: null },
    board: {
      mode: 'manual', floor: 0, gameStarted: false, boardConfig: [{ type: 'player' }],
      selectedMap: { selectedRoom: { id: 'rkswrs', staminaCost: 3 } },
      autoplay: { state: 'initial', session: { completedRuns: 0 } }, ...opts.board
    }
  };
  const g = window.game = { ctx, starts: 0, pauses: 0, stamina: opts.stamina ?? 60, battles: 0 };
  const snap = (k) => ({ getSnapshot: () => ({ context: ctx[k] }) });
  if (!opts.noState) window.state = { board: snap('board'), player: snap('player'), gameTimer: snap('gameTimer'), utils: { ROOM_NAME: { rkswrs: 'Sewers' } } };
  const draw = () => { st.textContent = g.stamina; pause.style.display = ctx.board.autoplay.state === 'running' ? '' : 'none'; };
  const battle = () => {
    g.battles++; ctx.board.gameStarted = true;
    if (ctx.board.mode !== 'sandbox') g.stamina -= 3;
    draw();
    setTimeout(() => {
      ctx.board.gameStarted = false; ctx.gameTimer.state = 'victory'; ctx.gameTimer.readableGrade = 'S';
      const a = ctx.board.autoplay;
      if (a.state !== 'initial') a.session.completedRuns++;
      if (a.state === 'running') setTimeout(() => a.state === 'running' && battle(), 100);
      draw();
    }, 1200);
  };
  go.onclick = () => { g.starts++; if (opts.dead) return; if (ctx.board.mode === 'autoplay') ctx.board.autoplay.state = 'running'; battle(); };
  pause.onclick = () => { g.pauses++; if (!opts.stuck) ctx.board.autoplay.state = 'stopped'; draw(); };
  draw();
}

(async () => {
  const browser = await chromium.launch();
  let count = 0;
  async function test(name, opts, body) {
    const page = await browser.newPage();
    page.on('pageerror', (e) => { throw e; });
    await page.setContent('<body></body>');
    await page.evaluate(fakeGame, opts);
    // Mesma forma de execução usada pelo SuperMod Loader: new Function + with(context).
    await page.evaluate((src) => {
      window.mod = new Function('context', 'with (context) {\n' + src + '\n}\nreturn context.exports;')({ exports: {} });
    }, source);
    const h = {
      page,
      click: (t) => page.click('#ba-operador button:text-is("' + t + '")'),
      says: (t, timeout = 9000) => page.waitForFunction((x) => document.querySelector('#ba-operador [role=status]').textContent.includes(x), t, { timeout }),
      game: () => page.evaluate(() => ({ starts: game.starts, pauses: game.pauses, battles: game.battles, session: game.ctx.board.autoplay.state })),
      limits: (max, reserve) => page.evaluate(([m, r]) => { const i = document.querySelectorAll('#ba-operador input'); i[0].value = m; i[1].value = r; }, [max, reserve])
    };
    await body(h);
    await page.close();
    count++;
    console.log('ok - ' + name);
  }

  await test('lê o estado', {}, async (h) => {
    const t = await h.page.textContent('#ba-operador');
    for (const x of ['Teste', '450', 'Stamina: 60', 'Custo: 3', 'Sewers', 'manual']) assert(t.includes(x), x);
  });
  await test('sem estado, não age', { noState: true }, async (h) => {
    await h.click('Executar'); await h.says('indisponível'); assert.equal((await h.game()).starts, 0);
  });
  await test('PARAR na contagem impede o clique', {}, async (h) => {
    await h.click('Executar'); await h.says('Iniciando'); await h.click('PARAR'); await h.says('Cancelado');
    await h.page.waitForTimeout(3500); assert.equal((await h.game()).starts, 0);
  });
  await test('manual: uma única batalha', {}, async (h) => {
    await h.click('Executar'); await h.says('vitória'); await h.page.waitForTimeout(1500);
    assert.deepEqual(await h.game(), { starts: 1, pauses: 0, battles: 1, session: 'initial' });
  });
  await test('sandbox: funciona com stamina zero', { stamina: 0, board: { mode: 'sandbox' } }, async (h) => {
    await h.click('Executar'); await h.says('vitória'); assert.equal((await h.game()).battles, 1);
  });
  await test('autoplay: respeita o limite', { board: { mode: 'autoplay' } }, async (h) => {
    await h.limits(2, 0); await h.click('Executar'); await h.says('Limite de 2 batalha(s). A', 15000); await h.page.waitForTimeout(3000);
    assert.deepEqual(await h.game(), { starts: 1, pauses: 1, battles: 2, session: 'stopped' });
  });
  await test('autoplay: respeita a reserva de stamina', { stamina: 20, board: { mode: 'autoplay' } }, async (h) => {
    await h.limits(50, 12); await h.click('Executar'); await h.says('Reserva de stamina. A', 15000); await h.page.waitForTimeout(2000);
    const g = await h.page.evaluate(() => game.stamina); assert(g >= 12, 'stamina ' + g);
  });
  await test('autoplay: PARAR pausa a sessão', { board: { mode: 'autoplay' } }, async (h) => {
    await h.limits(50, 0); await h.click('Executar'); await h.says('Em andamento'); await h.click('PARAR'); await h.says('A batalha atual');
    const g = await h.game(); assert.equal(g.pauses, 1); assert.equal(g.session, 'stopped');
  });
  await test('autoplay: avisa quando não consegue parar', { stuck: true, board: { mode: 'autoplay' } }, async (h) => {
    await h.limits(50, 0); await h.click('Executar'); await h.says('Em andamento'); await h.click('PARAR'); await h.says('NÃO CONSEGUI PARAR');
    assert.equal((await h.game()).pauses, 1);
  });
  await test('Start sem efeito não é repetido', { dead: true }, async (h) => {
    await h.click('Executar'); await h.says('Não vou tentar de novo', 12000); assert.equal((await h.game()).starts, 1);
  });
  await test('recusa: tabuleiro vazio e stamina abaixo da reserva', { board: { boardConfig: [] } }, async (h) => {
    await h.click('Executar'); await h.says('Coloque suas criaturas');
    await h.page.evaluate(() => { game.ctx.board.boardConfig = [{ type: 'player' }]; });
    await h.limits(1, 58); await h.click('Executar'); await h.says('abaixo da reserva'); assert.equal((await h.game()).starts, 0);
  });
  await test('verificação humana bloqueia o início', {}, async (h) => {
    await h.page.evaluate(() => { const d = document.createElement('div'); d.className = 'cf-turnstile'; d.textContent = 'x'; document.body.append(d); });
    await h.click('Executar'); await h.says('verificação humana'); assert.equal((await h.game()).starts, 0);
  });
  await test('desativar o mod pausa a sessão e remove o painel', { board: { mode: 'autoplay' } }, async (h) => {
    await h.limits(50, 0); await h.click('Executar'); await h.says('Em andamento'); await h.page.evaluate(() => mod.cleanup());
    assert.equal(await h.page.locator('#ba-operador').count(), 0); assert.equal((await h.game()).session, 'stopped');
  });
  await browser.close();
  console.log(count + ' testes passaram');
})().catch((e) => { console.error(e); process.exit(1); });
