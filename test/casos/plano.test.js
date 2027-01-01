// O plano: montar, mexer com ele parado ou rodando, e a ordem em que os passos andam.
const assert = require('assert');
const { useEngine, board, herd, plano, master, up, idle, steps } = require('../ajuda/cenarios');

module.exports = (test) => {
const titles = (h) => h.page.locator('.pc .main2 b').allInnerTexts();
const grow = (h, id, exp) => h.page.evaluate(({ id, exp }) => { game.ctx.player = { ...game.ctx.player, monsters: game.ctx.player.monsters.map((m) => (m.id === id ? { ...m, exp } : m)) }; }, { id, exp });
const three = (h) => h.page.evaluate(() => { const p = game.ctx.player; p.monsters = [mon('rato', 1, 17, { exp: 5, tier: 0 }), mon('urso', 2, 17, { exp: 20, tier: 0 }), mon('outra', 3, 12, { exp: 9, tier: 0 })]; p.daycareSlots = []; p.boardConfigs = {}; game.ctx.board.boardConfig = []; });

test('fila: começa vazia, mesmo para quem tinha o plano que o bot montava, e não enche sozinha', {}, async (h) => {
  await useEngine(h); await three(h); await h.page.evaluate(() => localStorage.setItem('bestiarybot-ng-plano', JSON.stringify({ steps: [{ id: 'a', do: 'zerar', who: [] }, { id: 'b', do: 'upar', who: ['urso'], mine: 1 }], gone: [], made: true }))); await h.load();
  assert.deepEqual(await titles(h), ['Upar Bear']); await h.page.getByLabel('Tirar Upar Bear').click(); await h.page.getByText('A fila está vazia').waitFor(); assert(await h.page.locator('.now .go').isDisabled());
  await h.load(); await h.page.waitForTimeout(1500); assert.deepEqual([(await titles(h)).length, (await board(h)).starts, (await h.calls()).length], [0, 0, 0]);
});
test('plano: tirar, desfazer, mudar a ordem com teclado e arrastando; e fica guardado', {}, async (h) => {
  await useEngine(h); await three(h); await plano(h, [master('rato'), up('urso'), { do: 'zerar' }], { start: false });
  await h.page.getByLabel('Tirar Upar Bear').click(); assert.deepEqual(await titles(h), ['Masterizar Rat', 'Zerar mapas']); await h.page.locator('.toast button', { hasText: 'Desfazer' }).click(); assert.deepEqual(await titles(h), ['Masterizar Rat', 'Upar Bear', 'Zerar mapas']);
  await h.page.getByLabel('Mover Zerar mapas').focus(); await h.page.keyboard.press('ArrowUp'); await h.page.waitForFunction(() => JSON.parse(localStorage.getItem('bestiarybot-ng-plano')).steps[1].do === 'zerar');
  const grip = await h.page.getByLabel('Mover Upar Bear').boundingBox(); const top = await h.page.locator('.pc').first().boundingBox();
  await h.page.mouse.move(grip.x + 5, grip.y + 5); await h.page.mouse.down(); await h.page.mouse.move(grip.x + 5, top.y + 40, { steps: 4 }); await h.page.mouse.move(grip.x + 5, top.y + 4, { steps: 3 }); await h.page.mouse.up();
  assert.deepEqual(await titles(h), ['Upar Bear', 'Masterizar Rat', 'Zerar mapas']); await h.load(); assert.deepEqual(await titles(h), ['Upar Bear', 'Masterizar Rat', 'Zerar mapas']); assert.equal((await h.calls()).length, 0);
});
test('plano: incluir um passo, escolher a criatura, o mapa e onde parar', {}, async (h) => {
  await useEngine(h); await three(h); await h.page.evaluate(() => { game.ctx.player.rooms = { r: {} }; }); await h.page.locator('.add').click(); await h.page.locator('.kinds button', { hasText: 'Upar' }).first().click();
  await h.page.locator('.picker input').fill('be'); await h.page.locator('.picker .cell').click(); await h.page.locator('select[name=room]').selectOption('boo'); await h.page.locator('select[name=until]').selectOption('25');
  const [s] = await steps(h); assert.deepEqual([s.do, s.who, s.room, s.until, s.mine], ['upar', ['urso'], 'boo', 25, 1]);
  await h.page.locator('.add').click(); await h.page.getByText('Mais tipos…').click(); await h.page.locator('.kinds button', { hasText: 'Caçar criatura' }).click(); await h.page.locator('.picker .cell', { hasText: 'Rat' }).click(); await h.page.locator('input[name=amount]').fill('3'); await h.page.locator('input[name=amount]').blur();
  const [, c] = await steps(h); assert.deepEqual([c.do, c.game, c.amount], ['cacar', 1, 3]); assert.equal((await board(h)).starts, 0);
});
test('fila: sugerir põe um passo por vez, a shiny antes das outras, e desfaz', {}, async (h) => {
  await useEngine(h); await three(h); await h.page.evaluate(() => { game.ctx.player.monsters.push(mon('brilha', 2, 9, { exp: 3, tier: 0, shiny: true })); }); await plano(h, [up('outra'), { do: 'zerar' }], { start: false });
  await h.page.getByText('Sugerir um passo').click(); let t = await titles(h); assert.equal(t.length, 3); assert.equal(t[2], 'Masterizar Bear shiny'); await h.page.locator('.toast button', { hasText: 'Desfazer' }).click(); assert.equal((await titles(h)).length, 2);
  await h.page.getByText('Sugerir um passo').click(); await h.page.getByText('Sugerir um passo').click(); t = await titles(h); assert.equal(t.length, 4); assert.notEqual(t[2], t[3]); assert.equal((await board(h)).starts, 0);
});
test('fila: caçar num mapa, com a porcentagem e quantas batalhas, e sai quando termina', { player: { flagsB: 1 << 5 } }, async (h) => {
  await useEngine(h); await three(h); await idle(h); await h.page.evaluate(() => { game.ctx.player.rooms = { r: { floor: 0 }, boo: { floor: 3 } }; game.ctx.daily = { boostedMap: { roomId: 'nenhum' } }; });
  await h.page.locator('.add').click(); await h.page.locator('.kinds button', { hasText: 'Caçar num mapa' }).click(); await h.page.locator('select[name=room]').selectOption('boo'); await h.page.locator('select[name=at]').selectOption('2'); await h.page.locator('input[name=amount]').fill('2'); await h.page.locator('input[name=amount]').blur();
  const [s] = await steps(h); assert.deepEqual([s.do, s.room, s.at, s.amount], ['mapa', 'boo', 2, 2]); await h.click('Começar'); await h.says('Autoplay iniciado', 20000); const b = await board(h); assert.deepEqual([b.room, await h.page.evaluate(() => game.ctx.board.floor)], ['boo', 2]); await h.says('Fila terminada', 20000); assert.equal((await h.game()).battles, 2);
}, { teamSeconds: 1 });
test('plano: passo pronto sai e o próximo começa; o que não dá é pulado com o motivo', {}, async (h) => {
  await useEngine(h); await three(h); await idle(h); await h.page.evaluate(() => { state.utils.getBoardMonstersFromRoomId = () => [{ gameId: 2, tileIndex: 10, level: 5, villain: true, equip: null }]; });
  await plano(h, [{ do: 'cacar', game: 3, amount: 2 }, up('rato', { until: 10 }), { do: 'cacar', game: 2, amount: 1 }]); await h.says('Fila: Upar Rat', 20000); await h.says('Autoplay iniciado');
  assert(/Por enquanto não dá: nenhum mapa aberto dá/.test(await h.page.locator('.pc .sub').first().innerText())); assert.equal(await h.page.locator('.pc.on .main2 b').innerText(), 'Upar Rat');
  await grow(h, 'rato', 12); await h.says('Passo pronto: Upar Rat', 20000); await h.says('Fila: Caçar Bear', 20000);
  await h.page.evaluate(() => { game.ctx.player = { ...game.ctx.player, monsters: [...game.ctx.player.monsters, mon('b2', 2, 9, { exp: 1 })] }; }); await h.says('Passo pronto: Caçar Bear', 20000); await h.says('Nada da fila dá para fazer agora. Caçar #3', 20000);
  assert.deepEqual(await titles(h), ['Caçar #3']); assert(!(await h.calls()).some((c) => c[0] === 'game.sellMonster'));
}, { teamSeconds: 1 });
test('plano: mudar a ordem com ele rodando troca o passo depois da batalha', {}, async (h) => {
  await useEngine(h); await three(h); await idle(h); await plano(h, [up('rato'), up('urso', { until: 25 })]); await h.says('Autoplay iniciado', 20000);
  await h.page.getByLabel('Ajustar Upar Bear').click(); await h.click('Fazer primeiro'); await h.says('Fila: Upar Bear', 20000); await h.page.waitForFunction(() => game.starts > 1, null, { timeout: 20000 });
  assert((await board(h)).allies.some((a) => a.databaseId === 'urso')); await h.click('STOP'); await h.says('PARADO'); assert.deepEqual(await titles(h), ['Upar Bear', 'Upar Rat']);
}, { teamSeconds: 1 });
test('plano: masterizar mostra em que ponto do ciclo está e vai de upar para subir o tier', {}, async (h) => {
  await useEngine(h); await herd(h); await idle(h); await h.page.evaluate(() => { game.ctx.player.monsters.find((m) => m.id === 'slime').exp = 40; });
  await plano(h, [master('slime')], { start: false }); const chips = () => h.page.locator('.cycle span').allInnerTexts(); assert.deepEqual(await chips(), ['✓ Caçar 2/2 amarelas', 'Upar 40/45', 'Subir ao tier 4']); assert.equal(await h.page.locator('.cycle .now2').innerText(), 'Upar 40/45');
  await h.click('Começar'); await h.says('Autoplay iniciado', 20000); await grow(h, 'slime', 45); await h.says('subiu para o tier 4', 20000);
  await h.page.locator('.cycle .now2', { hasText: 'Upar 45/50' }).waitFor(); await h.click('STOP');
}, { teamSeconds: 1 });
test('plano: ao começar liga o que precisa e, no STOP, volta ao que era', {}, async (h) => {
  await useEngine(h); await three(h); await plano(h, [up(['rato', 'urso'])], { helps: true, start: false }); await h.auto('quest'); await h.click('Começar'); await h.says('Venda automática LIGADA. A caçada precisa dela'); await h.says('Autoplay iniciado', 20000);
  await h.page.locator('.now .sum', { hasText: 'vitórias' }).waitFor(); await h.click('STOP'); await h.says('Continuam ligadas as que já estavam: Quests'); await h.page.locator('.now .say', { hasText: 'Ligados: quests' }).waitFor(); await h.click('STOP'); await h.says('Tudo desligado'); assert(await h.page.locator('.now .go').isVisible());
}, { teamSeconds: 1, allowFuse: 0 });
test('plano: quando acaba, segue com o que mais rende, sem trazer o que você tirou', {}, async (h) => {
  await useEngine(h); await three(h); await idle(h); await plano(h, [{ do: 'zerar' }, up('urso', { until: 25 })], { start: false }); await h.page.getByLabel('Tirar Zerar mapas').click();
  await h.click('Começar'); await h.says('Autoplay iniciado', 20000); await grow(h, 'urso', 26); await h.says('Coloquei no fim o que mais rende agora', 20000); const t = await titles(h); assert(t.includes('Masterizar Rat') && !t.includes('Zerar mapas'), t.join()); await h.click('STOP');
}, { teamSeconds: 1, queueRefill: 1 });
test('plano: caçada longa de sugestão dá a vez aos outros e volta; a que é sua fica', {}, async (h) => {
  await useEngine(h); await three(h); await idle(h); await h.page.evaluate(() => { game.ctx.player.monsters[0].exp = 30;
setInterval(() => { const a = game.ctx.board.autoplay; if (a.state === 'running') game.ctx.board.autoplay = { ...a, session: { ...a.session, completedRuns: a.session.completedRuns + 3 } }; }, 400); });
  await plano(h, [master('rato'), up('urso', { until: 29 })]); await h.says('Fila: Masterizar Rat', 20000); await h.says('Adianto os outros passos e volto', 90000); await h.says('Fila: Upar Bear', 20000);
  await h.page.locator('.pc .sub', { hasText: /^Volto já/ }).first().waitFor(); await h.click('STOP');
}, { teamSeconds: 1 });
test('plano: para no limite de batalhas e continua de onde parou', {}, async (h) => {
  await useEngine(h); await three(h); await idle(h);
  await h.page.evaluate(() => { let n = 0; setInterval(() => { if (game.ctx.gameTimer.state === 'victory' && n < game.battles) { n = game.battles; game.ctx.board.serverResults = { seed: n, rewardScreen: { victory: true, roomId: 'r', floor: 0, gameTicks: 90, expReward: 1, loot: { goldAmount: 1, droppedItems: [] } } }; game.ctx.board.openRewards = true; } }, 40); });
  await plano(h, [{ do: 'gold', amount: 50 }]); await h.says('o limite de cada vez', 30000); const [s] = await steps(h); assert(s.got >= 2 && s.got < 6, String(s.got));
}, { teamSeconds: 1, accountBattles: 2 });
test('venda: cópia útil de quem vale investir fica, mesmo com o bestiário cheio; o que não serve sai', { player: { monsterContainerTierGold: 0, monsterContainerTierCoin: 0 } }, async (h) => {
  await useEngine(h); await h.page.evaluate(() => { const list = [mon('main', 1, 17, { exp: 35, tier: 2 }), mon('roxa', 1, 14.4, { exp: 5 }), mon('amarela', 1, 16.4, { exp: 5 }), mon('verde', 1, 10.4, { exp: 5 }), mon('branca', 1, 3, { exp: 5 }), mon('urso', 2, 12, { exp: 30, tier: 0 }), mon('ursinho', 2, 4, { exp: 5, tier: 0 })];
    while (list.length < 40) list.push(mon('t' + list.length, 3, 9, { exp: 5, locked: true })); game.ctx.player = { ...game.ctx.player, monsters: list, boardConfigs: {}, daycareSlots: [] }; game.ctx.board.boardConfig = []; });
  await h.auto('sell'); await h.page.waitForTimeout(11000); const sold = (await h.calls()).map((c) => c[1]).sort(); assert.deepEqual(sold, ['branca', 'ursinho', 'verde']);
}, { freeSlots: 5 });
test('criaturas: a shiny vem primeiro; procurar, abrir e mandar para a fila ou para a caçada', {}, async (h) => {
  await useEngine(h); await three(h); await h.page.evaluate(() => { game.ctx.player.monsters.push(mon('brilha', 2, 9, { exp: 3, tier: 0, shiny: true }), mon('feita', 1, 19, { exp: 50, tier: 4 })); }); await h.tab('Criaturas'); const names = () => h.page.locator('.hline b').allInnerTexts();
  const all = await names(); assert(/^Bear shiny/.test(all[0]), all.join()); await h.page.locator('.chip', { hasText: 'Tier 4' }).click(); assert.deepEqual(await names(), ['Rat']); await h.page.locator('.chip', { hasText: 'Evoluindo' }).click();
  await h.page.locator('.find input').fill('bea'); assert((await names()).every((x) => x.startsWith('Bear'))); await h.page.locator('.hline').first().click(); await h.click('Masterizar \\(fila\\)'); assert.deepEqual(await titles(h), ['Masterizar Bear shiny']); await h.page.locator('.toast', { hasText: 'entrou no fim da fila' }).waitFor();
  await h.tab('Criaturas'); assert(/na fila/.test((await names())[0])); if (!(await h.page.locator('.more3').count())) await h.page.locator('.hline').first().click(); await h.click('Upar agora'); await h.page.locator('.fixed', { hasText: 'Bear vai sempre' }).waitFor(); assert.equal((await board(h)).starts, 0);
});
const TASK = (extra) => ({ player: { exp: 0, lastLevelReward: 1, questLog: { task: { rank: 23, points: 1, gameId: 1, killCount: 49, resetAt: 0, ...extra } } } });
test('plano: a task é feita, entregue e trocada; sem task pronta, os outros passos andam', TASK(), async (h) => {
  await useEngine(h); await herd(h, []); await idle(h); await plano(h, [{ do: 'task' }, up('urso')], { start: false }); assert.equal((await titles(h))[0], 'Task: caçar Rat'); assert.equal(await h.page.locator('.pc .sub').first().innerText(), '49 de 50 · em Sewers');
  await h.click('Começar'); await h.says('Autoplay iniciado', 20000); await h.page.evaluate(() => { const p = game.ctx.player; game.ctx.player = { ...p, questLog: { ...p.questLog, task: { ...p.questLog.task, killCount: 50 } } }; });
  await h.says('Pegou: Task de caça: Rat', 20000); assert((await steps(h)).some((s) => s.do === 'task')); await h.click('STOP');
}, { teamSeconds: 1 });
test('plano: a caçada vai ao mapa que serve à task, às cópias e à XP de uma vez, e mostra isso', TASK({ gameId: 2, killCount: 5 }), async (h) => {
  await useEngine(h); await idle(h); await h.page.evaluate(() => { const p = game.ctx.player; p.monsters = [mon('rato', 1, 17, { exp: 5, tier: 0 }), mon('urso', 2, 17, { exp: 20, tier: 0 })]; p.daycareSlots = []; p.boardConfigs = {}; p.rooms = { r: {}, boo: {} }; game.ctx.board.boardConfig = []; game.ctx.daily = { boostedMap: { roomId: 'nenhum' } };
    state.utils.getBoardMonstersFromRoomId = (id) => ({ r: [1, 1], boo: [2, 1], fim: [1, 1] })[id].map((g, i) => ({ gameId: g, tileIndex: 10 + i, level: 20, villain: true, equip: null })); });
  await plano(h, [up('rato'), master('urso'), { do: 'task' }]); await h.says('adianta as cópias de Bear, a task de Bear e a XP de 2 criaturas', 20000); await h.says('Autoplay iniciado'); const b = await board(h); assert.equal(b.room, 'boo'); assert.deepEqual(b.allies.map((a) => a.databaseId).sort(), ['rato', 'urso']);
  await h.page.locator('.pc .sub', { hasText: 'Junto nesta caçada · 5 de 50' }).waitFor(); assert.equal(await h.page.locator('.pc.joined').count(), 2); await h.page.locator('.pc').first().scrollIntoViewIfNeeded(); if (process.env.FOTO) await h.page.screenshot({ path: process.env.FOTO }); await h.click('STOP');
}, { teamSeconds: 1 });
test('plano: sobe a porcentagem na mesma caçada quando o time aguenta', { player: { flagsB: 1 << 5 } }, async (h) => {
  await useEngine(h); await three(h); await idle(h); await h.page.evaluate(() => { game.ctx.player.rooms = { r: { floor: 2 } }; game.ctx.daily = { boostedMap: { roomId: 'nenhum' } }; });
  await plano(h, [up('urso'), { do: 'subir' }]); await h.says('no andar 3', 20000); await h.says('Autoplay iniciado'); assert.equal(await h.page.evaluate(() => game.ctx.board.floor), 3); await h.click('STOP');
}, { teamSeconds: 1 });
test('plano: quem já está no tier máximo ganha o passo da selada, sem despertar sozinho', { player: { flagsB: 1 << 5 } }, async (h) => {
  await useEngine(h); await h.page.evaluate(() => { const p = game.ctx.player; p.monsters = [mon('mestre', 1, 20, { exp: 50, tier: 4 }), mon('urso', 2, 17, { exp: 20, tier: 0 })]; p.daycareSlots = []; p.boardConfigs = {}; p.rooms = { r: { floor: 0 } }; game.ctx.board.boardConfig = []; }); await plano(h, [{ do: 'zerar' }, master('urso')], { start: false }); for (let i = 0; i < 2; i++) await h.page.getByText('Sugerir um passo').click();
  assert((await titles(h)).includes('Selada de Rat'), (await titles(h)).join()); assert.equal((await h.calls()).length, 0);
});
test('plano: poções alterna treino e task', TASK({ gameId: null, resetAt: Date.now() + 1e8 }), async (h) => {
  await useEngine(h); await herd(h, []); await idle(h); await plano(h, [{ do: 'pocoes', amount: 50 }]); await h.says('Farmar enquanto a task não chega em', 20000); await h.says('Autoplay iniciado', 20000);
  await h.page.evaluate(() => { const p = game.ctx.player; game.ctx.player = { ...p, questLog: { ...p.questLog, task: { ...p.questLog.task, resetAt: 0 } } }; }); await h.says('Nova task', 20000); await h.click('STOP');
}, { teamSeconds: 1 });
test('verificação humana para o plano', {}, async (h) => {
  await useEngine(h); await three(h); await plano(h, [up('rato')]); await h.says('Autoplay iniciado', 20000);
  await h.page.evaluate(() => { const d = document.createElement('div'); d.className = 'cf-turnstile'; d.textContent = 'x'; document.body.append(d); }); await h.says('Verificação humana na tela'); await h.click('Começar').catch(() => {}); assert.equal((await board(h)).starts, 1);
}, { teamSeconds: 1 });
};
