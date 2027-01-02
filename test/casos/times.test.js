// Melhor time, motor e sandbox.
const assert = require('assert');
const { useRealistic, boardNow, calcAndTry, useEngine, board, plano } = require('../ajuda/cenarios');

module.exports = (test) => {
test('melhor time: calcula o mapa atual sem chamar o servidor', {}, async (h) => {
  await useRealistic(h); await h.menu('Melhor time'); await h.click('Mapa atual');
  await h.page.getByText('Pronto. Ordem').waitFor(); const t = await h.page.locator('.teams').textContent();
  assert(t.startsWith('Sewers') && /1\. .+ nv \d+ \(\d+%\)/.test(t), t); assert.equal((await h.calls()).length, 0);
});
test('melhor time: todos os mapas mostra progresso e STOP cancela', {}, async (h) => {
  await useRealistic(h); await h.menu('Melhor time'); await h.click('Todos os mapas');
  await h.page.getByText(/Calculando\.\.\. \d+ de \d+/).waitFor(); await h.click('STOP'); await h.says('PARADO');
  const n = await h.page.locator('.teams div').count(); await h.page.waitForTimeout(1500); assert.equal(await h.page.locator('.teams div').count(), n);
  await h.click('Mapa atual'); await h.page.getByText('Pronto. Ordem').waitFor();
});
test('melhor time: avisa quando nenhuma criatura é conhecida', {}, async (h) => {
  await h.page.evaluate(() => { state.utils.getMonster = () => ({ metadata: { name: 'Inexistente' } }); });
  await h.menu('Melhor time'); await h.click('Mapa atual'); await h.says('nenhuma criatura');
});
test('sandbox: testa os times sem gastar nada e devolve o mapa', {}, async (h) => {
  await calcAndTry(h); await h.page.getByText('Teste terminado').waitFor({ timeout: 25000 });
  const b = await boardNow(h); const times = await h.page.locator('.teams .test').allTextContents();
  assert(times.length && times.every((t) => t === 'Sandbox: venceu 3 de 3, rank 5, 200 ticks em média'), times.join('|'));
  assert.equal(b.modes.length, times.length * 3); assert(b.modes.every((m) => m[0] === 'sandbox')); assert.equal(new Set(b.modes.map((m) => m[1])).size, b.modes.length);
  assert.deepEqual([b.igual, b.fighting, b.stamina, b.starts, b.calls], [true, false, 100, 0, 0]);
});
test('sandbox: STOP interrompe a batalha e devolve o mapa', { slow: 60000 }, async (h) => {
  await calcAndTry(h); await h.page.waitForFunction(() => game.modes?.length === 1); await h.tab('Caçar'); assert.equal(await h.page.locator('.now .go').isVisible(), false);
  await h.click('STOP'); await h.page.getByText('Teste interrompido').waitFor();
  const b = await boardNow(h); assert.deepEqual([b.igual, b.fighting, b.modes.length, b.stamina, b.starts], [true, false, 1, 100, 0]);
});
test('sandbox: para se você trocar de modo, e não mexe no que você escolheu', { slow: 60000 }, async (h) => {
  await calcAndTry(h); await h.page.waitForFunction(() => game.modes?.length === 1);
  await h.page.evaluate(() => { game.ctx.board = { ...game.ctx.board, mode: 'manual', gameStarted: false }; }); await h.says('modo de jogo mudou');
  await h.page.waitForTimeout(1000); const b = await boardNow(h); assert.deepEqual([b.modes.length, b.stamina, b.starts, b.fighting], [1, 100, 0, false]);
  assert.equal(await h.page.evaluate(() => game.ctx.board.mode), 'manual');
});
test('sandbox: não roda sem o sandbox desbloqueado', { noSandbox: true }, async (h) => {
  await calcAndTry(h); await h.says('não tem o sandbox'); const b = await boardNow(h); assert.deepEqual([b.igual, b.modes.length], [true, 0]);
});
test('motor: acha o time e a casa certos, sem servidor, e só põe no mapa quando pedido', {}, async (h) => {
  await useEngine(h); await h.menu('Melhor time'); await h.page.locator('select').selectOption('velocidade'); await h.click('Mapa atual'); await h.page.getByText('no motor do jogo').waitFor();
  const t = await h.page.locator('.teams').textContent(); assert(/vence em 100% das simulações, rank \d de 3, 5 ticks/.test(t) && t.includes('Rat') && t.includes('casa 3'), t);
  assert.equal((await board(h)).allies[0].databaseId, 'mapa'); await h.page.locator('.teams').getByRole('button', { name: 'Usar este time' }).first().click(); await h.says('Time colocado');
  const b = await board(h); assert(!b.allies.some((a) => a.databaseId === 'creche' || a.tileIndex < 3 || a.tileIndex === 10));
  assert.deepEqual([b.mode, b.stamina, b.starts, (await h.calls()).length], ['manual', 100, 0, 0]);
}, { teamSeconds: 2 });
test('King of the Hill: calcula contra o time do rei atual', {}, async (h) => {
  await useEngine(h); await h.page.evaluate(() => { game.rei = true; }); await h.menu('Melhor time'); await h.click('Mapa atual'); await h.page.getByText('no motor do jogo').waitFor();
}, { teamSeconds: 2 });
test('King of the Hill sem rei: explica em vez de dar erro', {}, async (h) => {
  await useEngine(h); await h.page.evaluate(() => { game.rei = true; state.utils.getBoardMonstersFromRoomId = () => []; }); await h.menu('Melhor time'); await h.click('Mapa atual'); await h.says('sem inimigos agora');
});
test('Melhor time: minimizar segue a conta, a faixa traz de volta com o andamento, e parar fica com o melhor até ali', {}, async (h) => {
  await useEngine(h); await h.menu('Melhor time'); const win = h.page.getByRole('dialog', { name: 'Melhor time' }); const line = h.page.locator('.corner'); await h.click('Mapa atual'); await win.getByText(/\.\.\. \d+%/).waitFor();
  const same = await h.page.evaluate(async () => { const r = document.querySelector('.corner') ? document : [...document.querySelectorAll('*')].find((e) => e.shadowRoot).shadowRoot; for (let i = 0; i < 40; i++) { const [a, b] = [/(\d+)%/.exec(r.querySelector('.team, [aria-label="Melhor time"] .body p').textContent)?.[1], /(\d+)%/.exec(r.querySelector('.corner').textContent)?.[1]]; if (a && b && Math.abs(a - b) > 1) return a + ' x ' + b; await new Promise((ok) => setTimeout(ok, 50)); } return 'igual'; }); assert.equal(same, 'igual');
  await win.getByRole('button', { name: 'Minimizar' }).click(); await win.waitFor({ state: 'hidden' }); await h.page.waitForTimeout(900); assert.match(await line.textContent(), /\d+%/, 'parou a conta');
  await line.click(); await win.waitFor(); await win.getByText(/\.\.\. \d+%/).waitFor(); await win.getByRole('button', { name: /^Parar/ }).click(); await win.getByText('no motor do jogo').waitFor(); await win.getByRole('button', { name: 'Usar este time' }).first().waitFor();
  const text = await win.locator('.teams').textContent(); await win.getByRole('button', { name: 'Fechar' }).click(); await win.waitFor({ state: 'hidden' }); await h.menu('Melhor time'); assert.equal(await win.locator('.teams').textContent(), text);
  await h.page.waitForTimeout(500); await h.load(); await h.menu('Melhor time'); await h.click('Mapa atual'); await win.getByText('Já estava calculado').waitFor();
}, { teamSeconds: 60 });
test('Melhor time: fechar no meio para a conta, e reabrir mostra o que já tinha achado', {}, async (h) => {
  await useEngine(h); await h.menu('Melhor time'); const win = h.page.getByRole('dialog', { name: 'Melhor time' }); await h.click('Mapa atual'); await win.getByText(/\.\.\. \d+%/).waitFor(); await win.getByRole('button', { name: 'Fechar' }).click();
  await h.says('vence 100%'); const n = await h.page.evaluate(() => lutas); await h.page.waitForTimeout(400); assert.equal(await h.page.evaluate(() => lutas), n); await h.menu('Melhor time'); await win.getByRole('button', { name: 'Usar este time' }).first().waitFor();
}, { teamSeconds: 60 });
test('motor: STOP cancela a procura', {}, async (h) => {
  await useEngine(h); await h.menu('Melhor time'); await h.click('Mapa atual'); await h.page.getByText('Procurando o melhor time').waitFor(); await h.click('STOP');
  await h.page.getByText('Cálculo interrompido').waitFor(); const n = await h.page.evaluate(() => lutas); await h.page.waitForTimeout(500); assert.equal(await h.page.evaluate(() => lutas), n);
}, { teamSeconds: 60 });
test('boosted: monta o melhor time e farma', {}, async (h) => {
  await useEngine(h); await h.page.evaluate(() => { game.ctx.player.rooms = { r: {} }; }); await plano(h, [{ do: 'boosted', amount: 5 }]); await h.says('Autoplay iniciado', 20000); const b = await board(h);
  assert.deepEqual([b.mode, b.room, b.starts], ['autoplay', 'boo', 1]);
}, { teamSeconds: 1, battleMax: 2 });
test('conta: depois de recarregar a página, o time já calculado volta sem nenhuma luta em memória', {}, async (h) => {
  await useEngine(h); await h.tab('Caçar'); await h.page.locator('.chip[data-key=rapido]').click();
  const ask = async () => { await h.click('Ver a chance antes'); await h.page.locator('.tested').first().waitFor({ timeout: 15000 }); await h.page.waitForTimeout(600); return h.page.evaluate(() => game.lutas); };
  await h.page.evaluate(() => { game.lutas = 0; game.vence = (t) => { game.lutas++; return t.some((m) => m.gameId === 1); }; });
  assert(await ask() > 0);
  await h.load(); await h.page.evaluate(() => { game.lutas = 0; }); await h.tab('Caçar');
  assert.equal(await ask(), 0);
}, { teamSeconds: 2 });
};
