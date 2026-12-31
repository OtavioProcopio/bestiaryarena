// Masterizar, evoluir e treinar em grupo.
const assert = require('assert');
const { useEngine, board, herd } = require('../ajuda/cenarios');

module.exports = (test) => {
test('masterizar: sugere a mais perto e sobe o tier só com as cópias mostradas', {}, async (h) => {
  await useEngine(h); await herd(h); await h.menu('Masterizar...');
assert.deepEqual(await h.page.locator('.near').allTextContents(), ['Rat', 'Bear']); assert((await h.page.locator('.near').first().getAttribute('title')).startsWith('Rat nv 45 ★3 (85%): PRONTA')); assert.equal(await h.page.locator('.near.on').textContent(), 'Rat');
  await h.page.locator('.more summary').click(); await h.click('Subir tier agora'); assert.deepEqual(await h.page.locator('.body .list:not(.teams) div').allTextContents(), ['Rat nv 5 - 81% de genes', 'Rat nv 5 - 83% de genes']);
  assert.equal((await h.calls()).length, 0); await h.click('Consumir 2'); await h.says('subiu para o tier 4');
  assert.deepEqual(await h.calls(), [['inventory.upgradeMonsterTier', { upgradingMonsterId: 'slime', sacrificingMonsterIds: ['am1', 'am2'] }]]);
  assert.deepEqual(await h.page.evaluate(() => game.ctx.player.monsters.map((m) => m.id + m.tier)), ['slime4', 'roxa1', 'trancada1', 'urso0']);
});
test('masterizar até o máximo: treina, junta as cópias, sobe o tier e termina', {}, async (h) => {
  await useEngine(h); await herd(h, []); await h.page.evaluate(() => {
    const p = game.ctx.player; p.monsters[0].exp = 44; let n = 0; // cada batalha vencida dá 1 de XP e uma amarela
    setInterval(() => { if (game.ctx.gameTimer.state === 'victory' && n < game.battles) { n = game.battles; game.ctx.player = { ...game.ctx.player, monsters: [...game.ctx.player.monsters.map((m) => (m.id === 'slime' ? { ...m, exp: Math.min(m.exp + 3, m.tier === 4 ? 50 : 45) } : m)), mon('drop' + n, 1, 16.4, { exp: 5 })] }; } if (game.ctx.board.autoplay.state === 'stopped' && !game.ctx.board.gameStarted) game.ctx.board.autoplay = { state: 'initial', session: { completedRuns: 0 } }; }, 50);
  });
  await h.menu('Masterizar...'); await h.page.locator('select.pick').selectOption('slime'); assert.equal((await board(h)).starts, 0); await h.click('Começar');
  await h.says('Rat MASTERIZADA: nível 50, tier 4', 45000); const calls = await h.calls(); assert.equal(calls.length, 1); assert.equal(calls[0][1].sacrificingMonsterIds.length, 2); assert(!calls[0][1].sacrificingMonsterIds.includes('trancada'));
}, { teamSeconds: 1 });
test('masterizar: vende só as sobras que não servem mais', {}, async (h) => {
  await useEngine(h); await herd(h); await h.menu('Masterizar...'); await h.page.locator('select.pick').selectOption('slime'); await h.page.locator('.more summary').click(); await h.click('Vender sobras dela');
  assert.deepEqual(await h.page.locator('.body .list:not(.teams) div').allTextContents(), ['Rat nv 5 - 75% de genes']); await h.click('Vender 1'); await h.says('Vendeu '); assert.deepEqual(await h.calls(), [['game.sellMonster', 'roxa']]);
});
test('fila: sobe a que está pronta e pula a que não tem como avançar', {}, async (h) => {
  await useEngine(h); await herd(h); await h.page.evaluate(() => { game.ctx.player.monsters.find((m) => m.id === 'urso').exp = 30; game.ctx.player.monsters.find((m) => m.id === 'slime').exp = 50; });
  await h.menu('Masterizar...'); await h.page.locator('select.pick').selectOption('fila'); assert.equal((await h.calls()).length, 0); await h.click('Começar'); await h.says('subiu para o tier 4'); await h.says('Pulei Bear: Nenhum mapa aberto dá Bear', 30000);
  assert.deepEqual((await h.calls())[0][1].sacrificingMonsterIds, ['am1', 'am2']); await h.click('STOP');
}, { teamSeconds: 1, masterBattles: 1 });
test('fila: sem stamina, espera voltar e continua sozinha', { stamina: 2 }, async (h) => {
  await useEngine(h); await herd(h, []); await h.page.evaluate(() => { game.ctx.player.monsters = game.ctx.player.monsters.filter((m) => m.id === 'slime'); game.ctx.player.monsters[0].exp = 40; });
  await h.menu('Masterizar...'); await h.click('Começar'); await h.says('Stamina 2 de 3', 15000); await h.page.waitForTimeout(1500); assert.equal((await board(h)).starts, 0);
  await h.page.evaluate(() => { game.stamina = 30; game.draw(); }); await h.says('Autoplay iniciado'); assert.equal((await board(h)).starts, 1); await h.click('STOP');
}, { teamSeconds: 1 });
test('grupo: leva a principal de cada espécie que precisa de XP, não as cópias', {}, async (h) => {
  await useEngine(h); await h.page.evaluate(() => { const p = game.ctx.player; p.monsters = [mon('nova1', 1, 10, { exp: 5 }), mon('copia', 1, 6, { exp: 4 }), mon('nova2', 2, 12, { exp: 9 })]; p.daycareSlots = []; p.boardConfigs = {}; game.ctx.board.boardConfig = []; });
  await h.menu('Upar...'); assert.equal(await h.page.locator('.body .head').textContent(), '2 precisam de XP'); await h.click('Começar'); await h.says('Autoplay iniciado', 20000);
  const b = await board(h); assert.deepEqual(b.allies.map((a) => a.databaseId).sort(), ['nova1', 'nova2']); assert.equal((await h.calls()).length, 0); await h.click('STOP');
}, { teamSeconds: 2 });
test('grupo: subir tier funciona na hora, com o treino ainda procurando time', {}, async (h) => {
  await useEngine(h); await herd(h); await h.menu('Upar...'); await h.click('Começar');
  await h.menu('Masterizar...'); await h.page.locator('select.pick').selectOption('slime'); await h.page.locator('.more summary').click(); await h.click('Subir tier agora'); await h.click('Consumir 2'); await h.says('subiu para o tier 4', 5000);
  assert.equal((await h.calls()).length, 1); assert(!(await h.page.locator('.log').innerText()).includes('Aguarde')); await h.click('STOP');
}, { teamSeconds: 60 });
test('evolução: sobe o tier sozinha com o autoplay rodando, e a venda não leva as cópias', { board: { mode: 'autoplay' } }, async (h) => {
  await useEngine(h); await herd(h, []); await h.page.evaluate(() => { game.ctx.board.boardConfig = [{ type: 'player', databaseId: 'urso' }]; }); await h.fight(); await h.says('Autoplay iniciado'); await h.auto('evolve'); await h.auto('sell'); await h.page.waitForTimeout(2500); assert.equal((await h.calls()).length, 0);
  await h.page.evaluate(() => { game.ctx.player = { ...game.ctx.player, monsters: [...game.ctx.player.monsters, mon('am2', 1, 16.6, { exp: 5 })] }; }); await h.says('subiu para o tier 4', 9000);
  assert.deepEqual(await h.calls(), [['inventory.upgradeMonsterTier', { upgradingMonsterId: 'slime', sacrificingMonsterIds: ['am1', 'am2'] }]]); assert.equal((await h.game()).session, 'running');
}, { battleMax: 50, sellBelow: 85, protectGenes: 90 });
test('evolução: completa as cópias com dados e nunca mexe em trancada nem em protegida', { player: { inventory: { stamina1: 0, diceManipulator1: 900 } } }, async (h) => {
  await useEngine(h); await h.page.evaluate(() => { const p = game.ctx.player; p.monsters = [mon('main', 1, 17, { exp: 45, tier: 3 }), mon('a', 1, 16.2, { exp: 5, tier: 0 }), mon('b', 1, 8, { exp: 5, tier: 0 }), mon('presa', 1, 8, { exp: 5, tier: 0, locked: true }), mon('alta', 1, 18.4, { exp: 5, tier: 0 })]; p.monsters[4].exp = 1; p.boardConfigs = {}; p.daycareSlots = []; game.ctx.board.boardConfig = []; const f = Math.random; Math.random = () => 0.8 + f() * 0.04; });
  await h.auto('evolve'); await h.says('subiu para o tier 4', 20000); const calls = await h.calls();
  assert.deepEqual([...new Set(calls.filter((c) => c[0] === 'inventory.diceManipulator').map((c) => c[1].monsterId))], ['b']); assert.deepEqual(calls.at(-1)[1].sacrificingMonsterIds.sort(), ['a', 'b']);
}, { protectGenes: 90 });
test('grupo: no limite de poções, espera a stamina em vez de parar', { stamina: 0, player: { inventory: { stamina1: 9 } } }, async (h) => {
  await useEngine(h); await herd(h); await h.auto('potion'); await h.page.waitForFunction(() => game.stamina > 0); await h.page.evaluate(() => { game.stamina = 0; game.draw(); }); await h.menu('Upar...'); await h.click('Começar'); await h.says('Espero voltar', 15000);
}, { teamSeconds: 1, potionLimit: 1, potionBelow: 5 });
test('focar: mostra o caminho inteiro e o custo com e sem dados, e lembra a escolha', { player: { inventory: { diceManipulator1: 900 } } }, async (h) => {
  await useEngine(h); await herd(h, []); await h.page.evaluate(() => { game.ctx.player.monsters = game.ctx.player.monsters.filter((m) => m.id !== 'roxa'); });
  await h.menu('Masterizar...'); await h.page.locator('select.pick').selectOption('slime');
  assert.deepEqual(await h.page.locator('.path div').allTextContents(), ['Tier 3 para 4: nível 45 ok, 1 de 2 cópias amarelas', 'Tier 4: 1 mil de XP até o nível 50']);
  const text = () => h.page.locator('.card span').allTextContents(); const [com, sem] = await text();  assert(/^~\d+ vitórias, ~\d+ de stamina, ~\d+ dados\.$/.test(com), com); assert(/nenhum dado/.test(sem), sem);
  const wins = (s) => { const [, n, k] = /~([\d.]+)( mil)? vit/.exec(s); return Number(n.replace('.', '')) * (k ? 1000 : 1); }; assert(wins(com) < wins(sem), com + ' | ' + sem);
  await h.page.locator('.card', { hasText: 'Sem dados' }).click(); assert.equal(await h.page.evaluate(() => JSON.parse(localStorage.getItem('bestiarybot-ng')).diceCopies), 0); assert.equal((await h.calls()).length, 0);
});
test('focar: a escolhida fica fixa no time e a outra vaga treina quem precisa', {}, async (h) => {
  await useEngine(h); await herd(h, []); await h.page.evaluate(() => { game.ctx.player.monsters.find((m) => m.id === 'slime').exp = 40; });
  await h.menu('Masterizar...'); await h.page.locator('select.pick').selectOption('slime'); await h.click('Começar'); await h.says('Treinando Rat em Sewers (vence 100%), onde ela também cai. As outras vagas treinam Bear.', 15000);
  await h.says('Autoplay iniciado'); assert.deepEqual((await board(h)).allies.map((a) => a.databaseId).sort(), ['slime', 'urso']); await h.click('STOP');
}, { teamSeconds: 4 });
test('focar: se os dados não cabem no limite, caça a cor certa sem gastar', { player: { inventory: { diceManipulator1: 900 } }, dice: 1 }, async (h) => {
  await useEngine(h); await herd(h, []); await h.page.evaluate(() => { game.ctx.player.monsters.push(mon('ruim', 1, 9, { exp: 5, tier: 0 })); });
  await h.menu('Masterizar...'); await h.page.locator('select.pick').selectOption('slime'); await h.click('Começar'); await h.says('Caçando cópias de Rat', 20000);
  assert.equal((await h.calls()).filter((c) => c[0] === 'inventory.diceManipulator').length, 0); await h.click('STOP');
}, { teamSeconds: 1, diceMax: 2 });
test('grupo: diz por que cada uma entrou e só troca quem chegou ao máximo', {}, async (h) => {
  await useEngine(h); await h.page.evaluate(() => { const p = game.ctx.player; p.monsters = [mon('rato', 1, 10, { exp: 5, tier: 0 }), mon('urso', 2, 12, { exp: 29, tier: 0 })]; p.daycareSlots = []; p.boardConfigs = {}; game.ctx.board.boardConfig = [];
    setInterval(() => { if (game.ctx.board.autoplay.state === 'stopped' && !game.ctx.board.gameStarted) game.ctx.board.autoplay = { state: 'initial', session: { completedRuns: 0 } }; }, 50); });
  await h.menu('Upar...'); await h.click('Começar'); await h.says(/Entrou Bear nv 29: .*falta 1 mil de XP até o nível 30/, 20000); await h.says('Entrou Rat nv 5'); await h.says('Autoplay iniciado');
  await h.page.evaluate(() => { game.ctx.player.monsters.find((m) => m.id === 'urso').exp = 30; }); await h.says('Bear chegou ao nível 30', 15000); await h.page.waitForTimeout(4000);
  const log = await h.page.locator('.log').innerText(); assert.equal(log.split('Entrou Rat').length, 2); assert(!log.includes('Saiu')); await h.click('STOP');
}, { teamSeconds: 1 });
test('masterizar: treina primeiro e só usa dados com o nível no máximo do tier', { player: { inventory: { diceManipulator1: 900 } }, dice: 17 }, async (h) => {
  await useEngine(h); await herd(h, []); await h.page.evaluate(() => { game.ctx.player.monsters.find((m) => m.id === 'slime').exp = 40; game.ctx.player.monsters.push(mon('ruim', 1, 9, { exp: 5, tier: 0 })); });
  await h.menu('Masterizar...'); await h.page.locator('select.pick').selectOption('slime'); await h.click('Começar'); await h.says('Autoplay iniciado', 15000);
  await h.page.waitForTimeout(2500); assert.equal((await h.calls()).length, 0);
  await h.page.evaluate(() => { setInterval(() => { if (game.ctx.board.autoplay.state === 'stopped' && !game.ctx.board.gameStarted) game.ctx.board.autoplay = { state: 'initial', session: { completedRuns: 0 } }; }, 50); game.ctx.player.monsters.find((m) => m.id === 'slime').exp = 45; });
  await h.says('subiu para o tier 4', 20000); assert.equal((await h.calls())[0][0], 'inventory.diceManipulator'); await h.click('STOP');
}, { teamSeconds: 1 });
test('masterizar: sem repetidas que bastem, caça antes de gastar dados', { player: { inventory: { diceManipulator1: 900 } }, dice: 17 }, async (h) => {
  await useEngine(h); await herd(h); await h.page.evaluate(() => { const p = game.ctx.player; p.monsters = [...p.monsters.filter((m) => !['am1', 'am2', 'roxa'].includes(m.id)), mon('ruim', 1, 9, { exp: 5, tier: 0 })]; });
  await h.menu('Masterizar...'); await h.page.locator('select.pick').selectOption('slime'); await h.click('Começar'); await h.says('Autoplay iniciado', 15000);
  await h.page.waitForTimeout(1500); assert.equal((await h.calls()).length, 0); await h.click('STOP');
}, { teamSeconds: 1 });
test('grupo: o segundo clique e a página recarregada começam pelo último treino, sem procurar de novo', {}, async (h) => {
  await useEngine(h); await herd(h, []); await h.page.evaluate(() => { game.ctx.player.monsters.find((m) => m.id === 'slime').exp = 40; });
  const again = async () => { await h.page.evaluate(() => { game.ctx.board.autoplay = { state: 'initial', session: { completedRuns: 0 } }; game.ctx.board.gameStarted = false; }); await h.menu('Upar...'); await h.click('Começar'); };
  await again(); await h.says('Autoplay iniciado', 20000); await h.click('STOP'); await h.says('PARADO'); await h.page.waitForTimeout(2500);
  assert(await h.page.evaluate(() => !!JSON.parse(localStorage.getItem('bestiarybot-ng-treinos')).grupo));
  await h.load(); const t0 = Date.now(); await again(); await h.says('Autoplay iniciado', 6000);
  assert(Date.now() - t0 < 6000); assert(!(await h.page.locator('.log').innerText()).includes('Testando')); await h.click('STOP');
}, { teamSeconds: 30 });
test('shiny: aparece mesmo com a principal da espécie já masterizada, e nunca consome a mais avançada', {}, async (h) => {
  await useEngine(h); await herd(h); await h.page.evaluate(() => { const p = game.ctx.player; p.monsters = [mon('pronta', 1, 17, { exp: 50, tier: 4 }), mon('brilho', 1, 10, { exp: 30, tier: 0, shiny: true }), mon('forte', 1, 10.4, { exp: 40, tier: 0 }), ...[1, 2, 3, 4].map((n) => mon('v' + n, 1, 10.2, { exp: 5, tier: 0 }))]; });
  await h.menu('Masterizar...'); assert.deepEqual(await h.page.locator('.near').allTextContents(), ['Rat shiny']);
  await h.page.locator('select.pick').selectOption('brilho'); assert((await h.page.locator('.near').first().getAttribute('title')).startsWith('Rat SHINY nv 30'));
  const path = await h.page.locator('.path div').allTextContents(); assert(/4 de 5 cópias/.test(path[0]), path[0]); assert.equal((await h.calls()).length, 0);
});
test('grupo: item novo, nível que sobe e boosted não descartam o time guardado', {}, async (h) => {
  await useEngine(h); await herd(h, []); await h.page.evaluate(() => { game.ctx.player.monsters.find((m) => m.id === 'slime').exp = 36; });
  const again = async () => { await h.page.evaluate(() => { game.ctx.board.autoplay = { state: 'initial', session: { completedRuns: 0 } }; game.ctx.board.gameStarted = false; }); await h.menu('Upar...'); await h.click('Começar'); };
  await again(); await h.says('Autoplay iniciado', 20000); await h.click('STOP'); await h.says('PARADO'); await h.page.waitForTimeout(2500);
  await h.page.evaluate(() => { const p = game.ctx.player; p.equips = [...(p.equips || []), { id: 'novo', gameId: 1, tier: 2, stat: 'ad' }]; p.monsters.find((m) => m.id === 'slime').exp = 42; });
  await h.load(); await again(); await h.says('Time guardado, sem recalcular.', 6000); await h.says('Autoplay iniciado'); await h.page.waitForTimeout(3000);
  assert(!(await h.page.locator('.log').innerText()).includes('Testando')); await h.click('STOP');
}, { teamSeconds: 5 });
test('grupo: quem chega ao máximo dá a vaga para a próxima, sem procurar de novo', {}, async (h) => {
  await useEngine(h); await h.page.evaluate(() => { const p = game.ctx.player; p.monsters = [mon('rato', 1, 10, { exp: 5, tier: 0 }), mon('urso', 2, 12, { exp: 29, tier: 0 }), mon('terceira', 3, 12, { exp: 9, tier: 0 })]; p.daycareSlots = []; p.boardConfigs = {}; game.ctx.board.boardConfig = [];
    setInterval(() => { if (game.ctx.board.autoplay.state === 'stopped' && !game.ctx.board.gameStarted) game.ctx.board.autoplay = { state: 'initial', session: { completedRuns: 0 } }; }, 50); });
  await h.menu('Upar...'); await h.click('Começar'); await h.says('Autoplay iniciado', 20000);
  const first = (await board(h)).allies.map((a) => a.databaseId); const grown = first.find((id) => id !== 'rato'); assert(grown, String(first)); const other = ['urso', 'terceira'].find((id) => id !== grown);
  await h.page.evaluate((id) => { game.ctx.player.monsters.find((m) => m.id === id).exp = 30; }, grown);
  await h.says('Time guardado, sem recalcular.', 20000); await h.page.waitForFunction((id) => game.ctx.board.boardConfig.some((b) => b.databaseId === id), other); await h.click('STOP');
}, { teamSeconds: 2 });
test('mapa escolhido: testa sem lutar e depois treina ali, com a criatura fixa e outra ganhando XP', {}, async (h) => {
  await useEngine(h); await herd(h, []); await h.page.evaluate(() => { game.ctx.player.rooms = { r: {} }; game.ctx.player.monsters.find((m) => m.id === 'slime').exp = 40; });
  await h.menu('Masterizar...'); assert(await h.page.locator('button', { hasText: 'Testar sem gastar' }).isHidden());
  await h.page.locator('select.pick').selectOption('urso'); await h.page.locator('select[name=masterRoom]').selectOption('boo'); await h.click('Testar sem gastar stamina');
  await h.page.locator('.tested', { hasText: /vence 100% com .*2 de 2 ganham XP.*Bear chega ao nível 30 em ~/ }).waitFor({ timeout: 20000 }); assert.equal((await board(h)).starts, 0);
  await h.click('Começar'); await h.says('Time guardado para Bear', 15000); await h.says('Autoplay iniciado');
  const b = await board(h); assert.equal(b.room, 'boo'); assert.deepEqual(b.allies.map((a) => a.databaseId).sort(), ['slime', 'urso']); await h.click('STOP');
}, { teamSeconds: 2 });
test('mapa escolhido: se não vence, diz a chance e não gasta stamina', {}, async (h) => {
  await useEngine(h, true); await herd(h, []); await h.menu('Masterizar...'); await h.page.locator('select.pick').selectOption('urso'); await h.page.locator('select[name=masterRoom]').selectOption('r');
  await h.click('Começar'); await h.says('O melhor time vence só 0%', 20000); assert.equal((await board(h)).starts, 0);
}, { teamSeconds: 1 });
test('mapa escolhido: Upar luta no boosted de hoje e troca quem chega ao máximo', {}, async (h) => {
  await useEngine(h); await h.page.evaluate(() => { const p = game.ctx.player; p.monsters = [mon('rato', 1, 10, { exp: 5, tier: 0 }), mon('urso', 2, 12, { exp: 29, tier: 0 })]; p.rooms = { r: {} }; p.daycareSlots = []; p.boardConfigs = {}; game.ctx.board.boardConfig = [];
    const old = state.daily?.getSnapshot?.().context ?? {}; state.daily = { getSnapshot: () => ({ context: { ...old, boostedMap: { roomId: 'boo' } } }) };
    setInterval(() => { if (game.ctx.board.autoplay.state === 'stopped' && !game.ctx.board.gameStarted) game.ctx.board.autoplay = { state: 'initial', session: { completedRuns: 0 } }; }, 50); });
  await h.menu('Upar...'); await h.page.locator('select[name=upRoom]').selectOption('boosted'); await h.click('Começar'); await h.says('Upando 2 em', 20000); await h.says('Autoplay iniciado');
  assert.equal((await board(h)).room, 'boo'); await h.page.evaluate(() => { game.ctx.player.monsters.find((m) => m.id === 'urso').exp = 30; }); await h.says('Upando 1 em', 20000); await h.click('STOP');
}, { teamSeconds: 2 });
const three = (h, slots = []) => h.page.evaluate((slots) => { const p = game.ctx.player; p.monsters = [mon('rato', 1, 10, { exp: 5, tier: 0 }), mon('urso', 2, 12, { exp: 27, tier: 0 }), mon('outra', 3, 12, { exp: 9, tier: 0 })]; p.daycareSlots = slots; p.boardConfigs = {}; game.ctx.board.boardConfig = [];
  setInterval(() => { if (game.ctx.board.autoplay.state === 'stopped' && !game.ctx.board.gameStarted) game.ctx.board.autoplay = { state: 'initial', session: { completedRuns: 0 } }; }, 50); }, slots);
test('upar escolhida: ela entra no time, sai da creche, não gasta nada e para no nível máximo', {}, async (h) => {
  await useEngine(h); await three(h, [{ id: 'v1', monsterId: 'urso' }]); await h.menu('Upar...'); await h.page.locator('.pickable input[value=urso]').check();
  assert.equal(await h.page.locator('.body .head').textContent(), '1 escolhida(s)'); await h.click('Começar'); await h.says('Autoplay iniciado', 20000);
  assert((await board(h)).allies.some((a) => a.databaseId === 'urso')); assert.deepEqual(await h.calls(), [['inventory.removeFromDaycare', { slotId: 'v1' }]]);
  await h.page.evaluate(() => { game.ctx.player.monsters.find((m) => m.id === 'urso').exp = 30; }); await h.says('as escolhidas chegaram ao nível máximo', 20000); assert.equal((await h.calls()).length, 1);
}, { teamSeconds: 2 });
test('upar escolhida: não liga a evolução nem consome cópias prontas; sem escolha, liga', {}, async (h) => {
  await useEngine(h); await herd(h); await h.menu('Upar...'); const chip = h.page.locator('input[name=ligar-evolve]'); assert(await chip.isVisible());
  await h.page.locator('.pickable input[value=urso]').check(); assert(!(await chip.isVisible())); await h.click('Começar'); await h.says('Autoplay iniciado', 20000); await h.page.waitForTimeout(6000);
  assert(!(await h.calls()).some((c) => /upgradeMonsterTier|dice/.test(c[0]))); await h.click('STOP');
}, { teamSeconds: 1 });
test('melhores: Upar abre a tela com a criatura já marcada, e trocar de objetivo pergunta antes', {}, async (h) => {
  await useEngine(h); await three(h); await h.menu('Upar...'); await h.click('Começar'); await h.says('Autoplay iniciado', 20000);
  await h.menu('Melhores criaturas...'); await h.page.locator('.step', { hasText: 'Bear' }).first().locator('button', { hasText: 'Upar' }).click();
  assert(await h.page.locator('.pickable input[value=urso]').isChecked()); assert.equal(await h.page.locator('.pickable input:checked').count(), 1);
  await h.click('Começar'); assert.equal((await board(h)).starts, 1); await h.page.locator('.end button', { hasText: /^Trocar$/ }).click();
  await h.says('Trocando para: Upar', 5000); await h.page.waitForFunction(() => game.starts > 1, null, { timeout: 40000 }); assert((await board(h)).allies.some((a) => a.databaseId === 'urso')); await h.click('STOP');
}, { teamSeconds: 1 });
test('iniciar: o critério de mais XP leva quem ainda ganha', {}, async (h) => {
  await useEngine(h); await h.page.evaluate(() => { const p = game.ctx.player; p.monsters = [mon('pronta', 1, 17, { exp: 50, tier: 4 }), mon('nova', 2, 12, { exp: 9, tier: 0 }), mon('cheia', 3, 17, { exp: 50, tier: 4 })]; p.daycareSlots = []; p.boardConfigs = {}; game.ctx.board.boardConfig = []; });
  await h.menu('Iniciar batalha...'); await h.page.locator('select[name=startGoal]').selectOption('xp'); await h.click('Começar'); await h.says('Autoplay iniciado', 20000);
  assert((await board(h)).allies.some((a) => a.databaseId === 'nova')); await h.click('STOP');
}, { teamSeconds: 2 });
test('creche: não leva quem está no último treino guardado, e o item que sumiu não descarta o time', {}, async (h) => {
  await useEngine(h); await h.page.evaluate(() => { const p = game.ctx.player; p.monsters = [mon('rato', 1, 10, { exp: 5, tier: 0 }), mon('urso', 2, 12, { exp: 29, tier: 0 }), mon('outra', 3, 12, { exp: 9, tier: 0 })]; p.daycareSlots = [{ id: 'v1', monsterId: null }]; p.boardConfigs = {}; game.ctx.board.boardConfig = [];
    localStorage.setItem('bestiarybot-ng-treinos', JSON.stringify({ grupo: { roomId: 'r', setup: [{ monsterId: 'rato', equipId: 'sumiu', equipGame: 77, tileIndex: 3 }, { monsterId: 'urso', equipId: null, tileIndex: 4 }], sign: '1', info: { since: Date.now(), count: 2, boosted: null }, em: Date.now() } })); });
  await h.auto('care'); await h.page.waitForFunction(() => game.calls.some((c) => c[0] === 'inventory.addToDaycare'), null, { timeout: 12000 }); assert.equal((await h.calls())[0][1].monsterId, 'outra');
  await h.menu('Upar...'); await h.click('Começar'); await h.says('Time guardado, sem recalcular.', 8000); await h.click('STOP');
}, { teamSeconds: 20 });
test('masterizar: o autoplay de uma não gasta dados com outra que está esperando cópias', { player: { inventory: { diceManipulator1: 900 } }, dice: 17 }, async (h) => {
  await useEngine(h); await h.page.evaluate(() => { const p = game.ctx.player; p.monsters = [mon('rato', 1, 17, { exp: 10, tier: 0 }), mon('urso', 2, 17, { exp: 45, tier: 3 }), mon('u1', 2, 8, { exp: 5, tier: 0 }), mon('u2', 2, 8, { exp: 5, tier: 0 }), mon('u3', 2, 8, { exp: 5, tier: 0 })]; p.daycareSlots = []; p.boardConfigs = {}; game.ctx.board.boardConfig = []; });
  await h.auto('evolve'); await h.page.evaluate(() => 0); await h.menu('Masterizar...'); await h.page.locator('select.pick').selectOption('rato'); await h.click('Começar'); await h.says('Autoplay iniciado', 20000);
  const n = (await h.calls()).length; await h.page.waitForTimeout(7000); assert.equal((await h.calls()).length, n); await h.click('STOP');
}, { teamSeconds: 1 });
test('mapa: usa a XP do boosted de hoje e não fica num mapa fraco só porque a cópia cai lá', { player: { inventory: { diceManipulator1: 900 } } }, async (h) => {
  await h.page.evaluate(() => localStorage.setItem('bestiarybot-ng-dados', JSON.stringify({ eventos: [], batalhas: [['r', 0, 1000], ['boo', 0, 2000], ['boo', 1, 900000]].flatMap(([m, b, x], i) => [1, 2, 3].map((n) => ({ k: i * 10 + n, t: 1, m, f: 0, b, w: 1, c: 3, x, o: 0 }))) })));
  await h.load(); await useEngine(h); await herd(h, []); await h.menu('Masterizar...'); // guarda o motor antes de trocar a tabela de XP
  await h.page.evaluate(() => { const u = state.utils; u.expAtLevel = (l) => l * 100000; u.expToCurrentLevel = (x) => Math.min(50, Math.floor(x / 100000)); const p = game.ctx.player; p.rooms = { r: {} }; p.monsters.push(mon('ruim', 1, 9, { exp: 5, tier: 0 })); for (const m of p.monsters) m.exp *= 100000; p.monsters.find((m) => m.id === 'slime').exp = 4e6;
    u.getBoardMonstersFromRoomId = (id) => [{ gameId: id === 'r' ? 1 : 2, tileIndex: 10, level: 5, villain: true, equip: null }]; state.daily = { getSnapshot: () => ({ context: { boostedMap: { roomId: 'boo' } } }) }; });
  await h.menu('Masterizar...'); await h.page.locator('select.pick').selectOption('slime'); await h.click('Começar'); await h.says('Autoplay iniciado', 20000); assert.equal((await board(h)).room, 'boo'); await h.click('STOP');
}, { teamSeconds: 1 });
};
