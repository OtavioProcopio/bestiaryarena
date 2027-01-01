// Poções, pergaminhos, venda, creche, dados e itens.
const assert = require('assert');
const { useEngine, DICE } = require('../ajuda/cenarios');

module.exports = (test) => {
test('venda: só o que as regras permitem, após confirmar', {}, async (h) => {
  await useEngine(h); await h.menu('Vender criaturas');
  assert.deepEqual(await h.page.locator('.body .list div').allTextContents(), ['Rat - 10% de genes', 'Rat - 15% de genes', 'Rat - 44% de genes']);
  assert.equal((await h.calls()).length, 0); await h.click('Vender 3'); await h.says('Vendeu 3', 12000);
  assert.deepEqual((await h.calls()).map((c) => c[1]).sort(), ['boa', 'ruim', 'ruim2']);
  const p = await h.page.evaluate(() => game.ctx.player); assert.equal(p.gold, 280); assert.equal(p.soldMonsters.length, 3); assert.equal(p.monsters.length, 11);
}, { bans: 'sell:treinada=0' });
test('venda: respeita o limite de genes e a lista "nunca vender"', {}, async (h) => {
  await useEngine(h); await h.menu('Vender criaturas'); await h.says('suas regras guardam tudo');
}, { sellNever: 'bear, RAT', bans: 'sell:treinada=0' });
test('venda automática: com espaço não vende nada; passando de 90%, tira só as piores até voltar', { player: { monsterContainerTierGold: 0, monsterContainerTierCoin: 0 } }, async (h) => {
  const fill = (n) => h.page.evaluate((n) => { const p = game.ctx.player; const list = [mon('urso', 2, 17, { exp: 32, tier: 1 }), mon('rato', 1, 17, { exp: 20, tier: 0 }), ...['a', 'b', 'c'].map((id, i) => mon(id, 2, 5 + i, { exp: 5, tier: 0 }))];
    while (list.length < n) list.push(mon('t' + list.length, 1, 9, { exp: 5, tier: 0, locked: true })); game.ctx.player = { ...p, monsters: list, boardConfigs: {}, daycareSlots: [] }; game.ctx.board.boardConfig = []; }, n);
  await useEngine(h); await fill(36); await h.auto('sell'); await h.page.waitForTimeout(4500); assert.equal((await h.calls()).length, 0);
  await fill(38); await h.says('bestiário com mais de 90% ocupado', 12000); await h.page.waitForTimeout(5000); assert.deepEqual(await h.calls(), [['game.sellMonster', 'a'], ['game.sellMonster', 'b']]);
}, { freeSlots: 1 });
test('venda automática bloqueada sem dados da creche', { player: { daycareSlots: undefined } }, async (h) => {
  await h.auto('sell'); await h.says('conferir a creche');
});
test('STOP interrompe a venda no meio', {}, async (h) => {
  await useEngine(h); await h.menu('Vender criaturas'); await h.click('Vender 3');
  await h.page.waitForFunction(() => game.calls.length === 1); await h.click('STOP'); await h.page.waitForTimeout(3500);
  assert.equal((await h.calls()).length, 1); assert.equal(await h.page.evaluate(() => game.ctx.player.monsters.length), 13);
}, { bans: 'sell:treinada=0' });
test('poção automática: menores primeiro, guarda o estoque e respeita o alvo', { stamina: 5 }, async (h) => {
  await h.auto('potion'); await h.page.waitForFunction(() => game.stamina >= 40, null, { timeout: 15000 }); await h.page.waitForTimeout(2000);
  assert.deepEqual((await h.calls()).map((c) => c[1].rarity), [1, 1, 2]);
  const t = await h.page.evaluate(() => game.times); assert(t[1] - t[0] >= 2900, 'intervalo ' + (t[1] - t[0]));
});
test('poção automática para no limite', { stamina: 0 }, async (h) => {
  await h.auto('potion'); await h.says('Limite de poções', 12000); assert.equal((await h.calls()).length, 2);
}, { potionLimit: 2, potionBelow: 300 });
test('poções: a Supreme só sai quando não há outra e só quantas foram liberadas', { player: { inventory: { stamina1: 1, stamina5: 9 } } }, async (h) => {
  await h.auto('potion'); await h.says('Sem poções dentro', 20000); assert.deepEqual((await h.calls()).map((c) => c[1].rarity), [1, 5, 5]); await h.says('posso usar mais 0');
  assert.equal(await h.page.evaluate(() => JSON.parse(localStorage.getItem('bestiarybot-ng')).supremeLeft), 0);
}, { potionBelow: 300, potionKeep: 0, supremeLeft: 2 });
test('juntar pergaminhos: 13 Crude viram 3, e a soma vira 1 Refined', {}, async (h) => {
  await h.menu('Juntar pergaminhos'); assert.equal((await h.calls()).length, 0); await h.click('Juntar'); await h.says('em 1 Refined');
  assert.deepEqual((await h.calls()).map((c) => c[1].fusedAmount), [3, 1]);
  const i = await h.page.evaluate(() => game.ctx.player.inventory); assert.deepEqual([i.summonScroll1, i.summonScroll2, i.summonScroll3], [1, 2, 1]);
});
test('sem Hy\'genie, junta pelo inventário, uma por vez', { noGenie: true }, async (h) => {
  await h.menu('Juntar pergaminhos'); await h.click('Juntar'); await h.says('em 1 Refined', 12000);
  assert.deepEqual(await h.calls(), [1, 1, 1, 2].map((rarity) => ['inventory.fuseSummonScrolls', { rarity }]));
  const i = await h.page.evaluate(() => game.ctx.player.inventory); assert.deepEqual([i.summonScroll1, i.summonScroll2, i.summonScroll3], [1, 2, 1]);
});
test('sem Hy\'genie, STOP interrompe as fusões e o automático funciona', { noGenie: true }, async (h) => {
  await h.auto('fuse'); await h.page.waitForFunction(() => game.calls.length === 1); await h.click('STOP'); await h.page.waitForTimeout(3500);
  assert.equal((await h.calls()).length, 1);
});
test('usar pergaminhos para no shiny', {}, async (h) => {
  await h.menu('Usar pergaminhos'); await h.click('Usar'); await h.says('Shiny encontrado'); await h.page.waitForTimeout(2000); assert.equal((await h.calls()).length, 2);
});
test('usar pergaminhos para na criatura procurada', {}, async (h) => {
  await h.menu('Usar pergaminhos'); await h.click('Usar'); await h.says('que você procurava'); assert.equal((await h.calls()).length, 1);
}, { scrollWanted: 'bear' });
for (const [name, opts, text] of [['429', { status: 429 }, 'mais devagar'], ['recusa', { status: 400 }, 'nope'], ['queda de rede', { network: true }, 'Falha de rede']]) {
  test(name + ': desliga o automático e não repete', { stamina: 0, ...opts }, async (h) => {
    await h.auto('potion'); await h.says(text); await h.says('desligada'); await h.page.waitForTimeout(4000); assert.equal((await h.calls()).length, 1);
  });
}
const EXC = { stamina1: 7, summonScroll1: 48, summonScroll5: 3 };
test('shiny: usa só Exceptional e para no primeiro', { player: { inventory: EXC } }, async (h) => {
  await useEngine(h); await h.menu('Caça a shiny'); await h.page.getByText('Você tem 1 shiny').waitFor(); await h.page.getByText('Você tem 3: 3% de sair pelo menos um. Juntando os outros, daria 4.').waitFor();
  await h.click('Usar Exceptional até sair'); assert.equal((await h.calls()).length, 0); await h.click('Usar'); await h.says('SHINY ENCONTRADO'); await h.page.waitForTimeout(2000); assert.deepEqual((await h.calls()).map((c) => c[1].rarity), [5, 5]);
});
test('shiny: sem Exceptional, não gasta os outros', {}, async (h) => {
  await useEngine(h); await h.menu('Caça a shiny'); assert(await h.page.locator('.btn', { hasText: 'Usar Exceptional' }).isDisabled());
});
test('shiny: não gasta pergaminho com o bestiário cheio', { player: { inventory: EXC, monsterContainerTierGold: -3, monsterContainerTierCoin: 0 } }, async (h) => {
  await useEngine(h); await h.menu('Caça a shiny'); await h.click('Usar Exceptional até sair'); await h.click('Usar'); await h.says('Bestiário cheio'); assert.equal((await h.calls()).length, 0);
});
test('creche: sobe todos os níveis prontos e espera quando não está pronta', { player: { flags: 1, daycareSlots: [{ id: '0', monsterId: 'c', leftAt: Date.now() - 61000 }] } }, async (h) => {
  await useEngine(h); await h.page.evaluate(() => { game.ctx.player.monsters = [mon('c', 1, 15, { exp: 1 })]; });
  await h.auto('care'); await h.says('subiu para o nível 4', 25000); await h.page.waitForTimeout(6000);
  assert.deepEqual(await h.calls(), Array(3).fill(['inventory.levelUpAtDaycare', { slotId: '0' }])); assert.equal(await h.page.evaluate(() => game.ctx.player.monsters[0].exp), 4);
});
test('creche: quem chegou ao máximo sai e entra outra que não faz falta', { player: { daycareSlots: [{ id: '0', monsterId: 'cheia', leftAt: Date.now() }] } }, async (h) => {
  await useEngine(h); await h.page.evaluate(() => { const p = game.ctx.player; p.monsters = [mon('cheia', 1, 15, { exp: 35 }), mon('noTime', 1, 14, { exp: 30 }), mon('livre', 2, 13, { exp: 9 })]; p.boardConfigs = { r: [{ monsterId: 'noTime' }] }; game.ctx.board.boardConfig = []; });
  await h.auto('care'); await h.says('entrou para treinar', 15000);
  assert.deepEqual(await h.calls(), [['inventory.removeFromDaycare', { slotId: '0' }], ['inventory.addToDaycare', { slotId: '0', monsterId: 'livre' }]]);
});
test('creche: entra a de cor mais alta que não está no máximo, não a que falta menos XP', { player: { daycareSlots: [{ id: '0', monsterId: null }] } }, async (h) => {
  await useEngine(h); await h.page.evaluate(() => { const p = game.ctx.player; p.monsters = [mon('quase', 1, 12, { exp: 29, tier: 0 }), mon('amarela', 2, 17, { exp: 3, tier: 0 }), mon('pronta', 3, 19, { exp: 30, tier: 0 })]; p.boardConfigs = { 'boo-0': [{ monsterId: 'amarela' }] }; game.ctx.board.boardConfig = []; });
  await h.auto('care'); await h.says('85% (amarela), a prioridade', 12000); assert.deepEqual(await h.calls(), [['inventory.addToDaycare', { slotId: '0', monsterId: 'amarela' }]]);
});
test('creche: a de cor mais baixa dá a vaga a uma mais alta, só depois de confirmar o nível', { player: { daycareSlots: [{ id: '0', monsterId: 'verde', leftAt: Date.now() }] } }, async (h) => {
  await useEngine(h); await h.page.evaluate(() => { const p = game.ctx.player; p.monsters = [mon('verde', 1, 11, { exp: 5, tier: 0 }), mon('shiny', 2, 9, { exp: 3, tier: 0, shiny: true })]; p.boardConfigs = {}; game.ctx.board.boardConfig = []; });
  await h.auto('care'); await h.page.waitForTimeout(6500); assert.equal((await h.calls()).length, 0);
  await h.page.evaluate(() => { game.ctx.player.daycareSlots[0].leftAt = Date.now() - 61000; }); await h.says('entrou para treinar', 15000);
  assert.deepEqual((await h.calls()).map((c) => c[0]), ['inventory.levelUpAtDaycare', 'inventory.removeFromDaycare', 'inventory.addToDaycare']); assert.equal((await h.calls())[2][1].monsterId, 'shiny');
});
test('vagas: amarela de espécie que ainda não está no tier máximo fica, mesmo sobrando e com tudo cheio', { player: { dust: 0, monsterContainerTierGold: 0, monsterContainerTierCoin: 0 } }, async (h) => {
  await useEngine(h); await h.page.evaluate(() => { const p = game.ctx.player; p.monsters = [mon('mestre', 1, 17, { exp: 45, tier: 4 }), mon('ratAmarelo', 1, 16.4, { exp: 5, tier: 0 }), mon('urso', 2, 17, { exp: 30, tier: 3 }), ...[1, 2, 3, 4, 5].map((n) => mon('ursoAmarelo' + n, 2, 16.2, { exp: 5, tier: 0 }))];
    while (p.monsters.length < 40) p.monsters.push(mon('t' + p.monsters.length, 1, 9, { exp: 5, tier: 0, locked: true })); p.boardConfigs = {}; p.daycareSlots = []; game.ctx.board.boardConfig = []; });
  await h.auto('sell'); await h.says('por 10 de poeira', 12000); await h.page.waitForTimeout(3000); assert.deepEqual(await h.calls(), [['inventory.monsterSqueezer', ['ratAmarelo']]]);
}, { freeSlots: 5, protectGenes: 90, squeezeAuto: 1 });
test('stats: rola só as repetidas até a cor certa, nunca a principal, a trancada ou a que já serve', { player: { inventory: DICE } }, async (h) => {
  await useEngine(h); await h.page.evaluate(() => { const p = game.ctx.player; p.monsters = [mon('main', 1, 17, { exp: 30, tier: 1 }), mon('azul', 1, 12, { exp: 5, tier: 0 }), mon('f1', 1, 8, { exp: 5, tier: 0 }), mon('f2', 1, 9, { exp: 5, tier: 0 }), mon('presa', 1, 8, { exp: 5, tier: 0, locked: true })]; p.boardConfigs = {}; p.daycareSlots = []; game.ctx.board.boardConfig = []; });
  await h.menu('Rodar stats'); await h.page.locator('.tabs button', { hasText: 'Cópias' }).click(); await h.page.locator('.body .near').first().click(); assert.equal((await h.calls()).length, 0);
  await h.click('Rodar'); await h.says('Dados: ', 40000); const ids = new Set((await h.calls()).map((c) => c[1].monsterId)); assert(ids.size && [...ids].every((x) => ['f1', 'f2'].includes(x)), [...ids].join());
  assert((await h.calls()).length <= 12); assert((await h.calls()).every((c) => c[0] === 'inventory.diceManipulator' && c[1].rarity === 1));
}, { diceMax: 12 });
test('stats: numa criatura, usa o dado certo no gene mais baixo e para ao chegar', { dice: 18, player: { inventory: DICE } }, async (h) => {
  await useEngine(h); await h.page.evaluate(() => { const p = game.ctx.player; p.monsters = [mon('main', 1, 17, { exp: 30, tier: 1, armor: 2 })]; p.boardConfigs = {}; p.daycareSlots = []; });
  await h.menu('Rodar stats'); await h.page.locator('.tabs button, nav button', { hasText: 'Uma criatura' }).last().click(); await h.page.locator('input[name=diceGoal]').fill('86'); await h.click('Rodar até chegar');
  assert.equal((await h.calls()).length, 0); await h.click('Rodar'); await h.says('foi de 70% para 86% com 1 dado(s)');
  assert.deepEqual(await h.calls(), [['inventory.diceManipulator', { rarity: 5, manipStats: ['armor'], monsterId: 'main' }]]);
});
test('stats: rodar 1 dado mostra o resultado, fica na criatura e deixa rodar de novo', { dice: 11, player: { inventory: { ...DICE, diceManipulator3: 4 } } }, async (h) => {
  await useEngine(h); await h.page.evaluate(() => { const p = game.ctx.player; p.monsters = [mon('outra', 1, 17, { exp: 30, tier: 1 }), mon('urso', 2, 10, { exp: 20, tier: 1, hp: 4 })]; p.boardConfigs = {}; p.daycareSlots = []; });
  await h.menu('Rodar stats'); await h.page.locator('select.pick').selectOption('urso'); await h.page.locator('.dice button', { hasText: 'Rare' }).click();
  const gene = (g) => h.page.locator('.gene[data-gene=' + g + ']'); const on = () => h.page.locator('.gene[aria-pressed=true]').evaluateAll((l) => l.map((x) => x.dataset.gene));
  assert.deepEqual(await on(), ['hp', 'ad', 'ap']); await gene('magicResist').click(); assert.equal((await on()).length, 3); assert((await on()).includes('magicResist'));
  await h.click('Rodar 1 dado'); assert.equal((await h.calls()).length, 0); await h.click('Rodar'); await h.page.locator('.result', { hasText: 'Melhorou 44% para 53% (+9)' }).waitFor();
  assert((await gene('hp').innerText()).includes('+7')); assert.equal(await h.page.locator('select.pick').inputValue(), 'urso'); await h.click('Rodar 1 dado'); await h.page.locator('.result', { hasText: 'Ficou igual' }).waitFor();
  const calls = await h.calls(); assert.equal(calls.length, 2); assert(calls.every((c) => c[1].monsterId === 'urso' && c[1].rarity === 3 && c[1].manipStats.length === 3)); assert.equal(await h.page.locator('.rolls div').count(), 2);
});
test('stats: Parar interrompe a rolagem até a meta e a venda automática não toca na criatura', { dice: 5, player: { inventory: DICE } }, async (h) => {
  await useEngine(h); await h.auto('sell'); await h.page.evaluate(() => { const p = game.ctx.player; p.boardConfigs = {}; p.daycareSlots = []; game.ctx.board.boardConfig = []; });
  await h.page.evaluate(() => { game.ctx.player = { ...game.ctx.player, monsters: [mon('velho', 2, 19, { exp: 9, tier: 1 }), mon('novo', 2, 17, { exp: 5, tier: 0 })] }; });
  await h.menu('Rodar stats'); await h.page.locator('select.pick').selectOption('novo'); await h.page.locator('.dice button', { hasText: /^Common/ }).click(); await h.page.locator('input[name=diceGoal]').fill('90');
  await h.click('Rodar até chegar'); await h.click('Rodar'); await h.click('Parar'); await h.page.locator('.result', { hasText: 'Parado por você' }).waitFor({ timeout: 15000 }); await h.page.waitForTimeout(4000);
  const calls = await h.calls(); assert(calls.length && calls.every((c) => c[0] === 'inventory.diceManipulator'), JSON.stringify(calls));
}, { sellBelow: 60, sellKeep: 1 });
test('stats: se a repetida cair numa cor de tier mais alto, guarda e segue com a próxima', { dice: 14, player: { inventory: DICE } }, async (h) => {
  await useEngine(h); await h.page.evaluate(() => { const p = game.ctx.player; p.monsters = [mon('main', 1, 17, { exp: 30, tier: 1 }), mon('f1', 1, 8, { exp: 5, tier: 0 }), mon('f2', 1, 9, { exp: 5, tier: 0 })]; p.boardConfigs = {}; p.daycareSlots = []; game.ctx.board.boardConfig = []; });
  await h.menu('Rodar stats'); await h.page.locator('.tabs button', { hasText: 'Cópias' }).click(); await h.page.locator('.body .near').first().click(); await h.click('Rodar'); await h.says('Dados: 2 usado(s), 0 cópia(s)', 15000);
  assert.deepEqual((await h.calls()).map((c) => c[1].monsterId), ['f2', 'f1']); assert(!(await h.log()).includes('mudou'));
});
test('venda automática: espécie no tier 4 vende as repetidas; nas outras, guarda a cópia útil', { player: { monsterContainerTierGold: 0, monsterContainerTierCoin: 0 } }, async (h) => {
  await useEngine(h); await h.page.evaluate(() => { const p = game.ctx.player; p.monsters = [mon('mestre', 1, 17, { exp: 45, tier: 4 }), mon('velha', 1, 10, { exp: 5, tier: 0 }), mon('urso', 2, 15, { exp: 10, tier: 0 })]; p.boardConfigs = {}; p.daycareSlots = []; game.ctx.board.boardConfig = []; });
  await h.auto('sell'); await h.page.evaluate(() => { game.ctx.player = { ...game.ctx.player, monsters: [...game.ctx.player.monsters, mon('ratNovo', 1, 14, { exp: 5, tier: 0 }), mon('ratAlto', 1, 18.4, { exp: 5, tier: 0 }), mon('ursoVerde', 2, 10.4, { exp: 5, tier: 0 }), mon('ursoCinza', 2, 5, { exp: 5, tier: 0 })] }; });
  await h.page.waitForFunction(() => game.calls.length >= 3, null, { timeout: 12000 }); await h.page.waitForTimeout(3000); assert.deepEqual((await h.calls()).map((c) => c[1]).sort(), ['ratNovo', 'ursoCinza', 'velha']);
}, { sellAt: 0, sellBelow: 80, protectGenes: 90, bans: 'sell:roxa=0' });
test('pergaminhos: abre sozinho só os amarelos e espera com o bestiário cheio', { player: { monsterContainerTierGold: 0, monsterContainerTierCoin: 0, inventory: { summonScroll4: 1, summonScroll5: 2 } } }, async (h) => {
  await h.page.evaluate(() => { const m = game.ctx.player.monsters; while (m.length < 37) m.push(mon('x' + m.length, 2, 10)); });
  await h.auto('open'); await h.says('Pergaminho Exceptional virou Bear'); await h.page.waitForTimeout(4000); assert.deepEqual(await h.calls(), [['inventory.summonScroll', { rarity: 5 }]]);
});
test('venda manual: lista as sobras de espécie no tier 4 e deixa as cópias úteis', {}, async (h) => {
  await useEngine(h); await h.page.evaluate(() => { const p = game.ctx.player; p.monsters = [mon('mestre', 1, 17, { exp: 45, tier: 4 }), mon('sobra', 1, 14, { exp: 5, tier: 0 }), mon('presa', 1, 9, { exp: 5, tier: 0, locked: true }), mon('urso', 2, 15, { exp: 10, tier: 0 }), mon('ursoVerde', 2, 10.4, { exp: 5, tier: 0 }), mon('ursoCinza', 2, 5, { exp: 5, tier: 0 })]; p.boardConfigs = {}; p.daycareSlots = []; game.ctx.board.boardConfig = []; });
  await h.menu('Vender criaturas'); assert.deepEqual(await h.page.locator('.body .list div').allTextContents(), ['Bear - 25% de genes', 'Rat - 70% de genes']); await h.click('Vender 2'); await h.says('Vendeu 2');
}, { sellBelow: 60, protectGenes: 90, bans: 'sell:roxa=0' });
test('venda: espécie no tier 4 vende as amarelas que sobram, mas nunca a selada', {}, async (h) => {
  await useEngine(h); await h.page.evaluate(() => { const p = game.ctx.player; p.monsters = [mon('mestre', 1, 19, { exp: 45, tier: 4 }), mon('amarela', 1, 16.4, { exp: 5, tier: 0 }), mon('selada', 1, 17, { exp: 5, tier: 5 })]; p.boardConfigs = {}; p.daycareSlots = []; game.ctx.board.boardConfig = []; });
  await h.menu('Vender criaturas'); assert.deepEqual(await h.page.locator('.body .list div').allTextContents(), ['Rat - 82% de genes']);
}, { protectGenes: 90, bans: 'sell:amarela=0' });
test('vagas: com o bestiário cheio, espreme a amarela sobrando, vende o que menos vale e para ao abrir espaço', { player: { dust: 0, monsterContainerTierGold: 0, monsterContainerTierCoin: 0 } }, async (h) => {
  await useEngine(h); await h.page.evaluate(() => { const p = game.ctx.player; p.monsters = [mon('mestre', 1, 17, { exp: 45, tier: 4 }), mon('ratCinza', 1, 9, { exp: 5, tier: 0 }), mon('ratAmarelo', 1, 16.4, { exp: 5, tier: 0 }), mon('urso', 2, 17, { exp: 30, tier: 0 }), mon('ursoVerde', 2, 10.4, { exp: 5, tier: 0 }), mon('presa', 2, 3, { exp: 5, tier: 0, locked: true })];
    while (p.monsters.length < 40) p.monsters.push(mon('t' + p.monsters.length, 1, 9, { exp: 5, tier: 0, locked: true })); p.boardConfigs = {}; p.daycareSlots = []; game.ctx.board.boardConfig = []; });
  await h.auto('sell'); await h.says('por 10 de poeira', 12000); await h.page.waitForTimeout(3000);
  assert.deepEqual(await h.calls(), [['game.sellMonster', 'ratCinza'], ['inventory.monsterSqueezer', ['ratAmarelo']]]);
}, { freeSlots: 5, protectGenes: 90, squeezeAuto: 1 });
test('vagas: vende as piores de outras espécies antes de espremer, e com o ajuste desligado nunca espreme', { player: { dust: 0, monsterContainerTierGold: 0, monsterContainerTierCoin: 0 } }, async (h) => {
  await useEngine(h); await h.page.evaluate(() => { const p = game.ctx.player; p.monsters = [mon('mestre', 1, 17, { exp: 45, tier: 4 }), mon('ratAmarelo', 1, 16.4, { exp: 5, tier: 0 }), mon('urso', 2, 17, { exp: 32, tier: 1 }), mon('ursoCinza', 2, 6, { exp: 5, tier: 0 }), mon('ursoCinza2', 2, 5, { exp: 5, tier: 0 })];
    while (p.monsters.length < 38) p.monsters.push(mon('t' + p.monsters.length, 1, 9, { exp: 5, tier: 0, locked: true })); p.boardConfigs = {}; p.daycareSlots = []; game.ctx.board.boardConfig = []; });
  await h.auto('sell'); await h.says('Vendeu', 12000); await h.page.waitForTimeout(5000);
  assert.deepEqual(await h.calls(), [['game.sellMonster', 'ursoCinza2'], ['game.sellMonster', 'ursoCinza']]);
}, { freeSlots: 5, protectGenes: 90, squeezeAuto: 0 });
test('vagas: a amarela sem uso só é espremida depois que as piores saíram', { player: { dust: 0, monsterContainerTierGold: 0, monsterContainerTierCoin: 0, inventory: { diceManipulator1: 900 } } }, async (h) => {
  await useEngine(h); await h.page.evaluate(() => { const p = game.ctx.player; p.monsters = [mon('mestre', 1, 17, { exp: 45, tier: 4 }), mon('ratAmarelo', 1, 16.4, { exp: 5, tier: 0 }), mon('urso', 2, 17, { exp: 32, tier: 1 }), mon('ursoCinza', 2, 6, { exp: 5, tier: 0 }), mon('ursoCinza2', 2, 5, { exp: 5, tier: 0 })];
    while (p.monsters.length < 38) p.monsters.push(mon('t' + p.monsters.length, 1, 9, { exp: 5, tier: 0, locked: true })); p.boardConfigs = {}; p.daycareSlots = []; game.ctx.board.boardConfig = []; });
  await h.auto('sell'); await h.says('por 10 de poeira', 15000);
  assert.deepEqual(await h.calls(), [['game.sellMonster', 'ursoCinza2'], ['game.sellMonster', 'ursoCinza'], ['inventory.monsterSqueezer', ['ratAmarelo']]]);
}, { freeSlots: 5, protectGenes: 90, squeezeAuto: 1 });
test('forja: não usa item equipado e não junta sem poeira', {}, async (h) => {
  await useEngine(h); await h.page.evaluate(() => { const p = game.ctx.player; p.equips = [{ id: 'a', gameId: 3, tier: 2, stat: 'ad' }, { id: 'b', gameId: 3, tier: 2, stat: 'ad' }]; p.dust = 0; });
  await h.menu('Melhorar itens'); assert(await h.page.locator('button.btn', { hasText: /^Melhorar$/ }).evaluateAll((b) => b.every((x) => x.disabled || !x.offsetParent))); assert.equal((await h.calls()).length, 0);
});
};
