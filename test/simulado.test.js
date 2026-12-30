// Testa o mod contra uma página e um servidor FALSOS, que imitam o que a documentação descreve.
// Não acessa o jogo real. Requer o pacote playwright: node test/simulado.test.js
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const { chromium } = require('playwright');
require('child_process').execFileSync('node', [path.join(__dirname, '../ferramentas/empacotar.mjs'), '--conferir'], { stdio: 'inherit' });
const source = fs.readFileSync(path.join(__dirname, '../mod/bestiarybot-ng.js'), 'utf8');

function fakeGame(opts) {
  document.body.innerHTML = '<div title="Stamina"><span><span id="st"></span></span>/360</div>' +
    '<button id="go">Start</button><button id="pause" style="display:none"><svg class="lucide-pause"></svg></button>';
  const mon = (id, gameId, g, extra) => ({ id, gameId, hp: g, ad: g, ap: g, armor: g, magicResist: g, exp: 100, tier: 1, ...extra });
  window.mon = mon;
  const ctx = {
    player: {
      name: 'Teste', gold: 100, flags: 1, daycareSlots: [{ id: '0', monsterId: 'creche' }], soldMonsters: [],
      equips: [{ id: 'e', gameId: 3, tier: 4, stat: 'ad' }], boardConfigs: { 'x-0': [{ monsterId: 'time' }] },
      inventory: { stamina1: 7, stamina2: 9, summonScroll1: 13, summonScroll2: 2, summonScroll3: 0 },
      monsters: [
        mon('melhor', 1, 9), mon('ruim', 1, 2), mon('ruim2', 1, 3), mon('boa', 1, 8.8), mon('trava', 1, 1, { locked: true }),
        mon('shiny', 1, 1, { shiny: true }), mon('equip', 1, 1, { equipId: 'e' }), mon('selada', 1, 1, { tier: 5 }), mon('creche', 1, 1),
        mon('time', 1, 1), mon('mapa', 1, 1), mon('treinada', 1, 1, { exp: 999999 }), mon('unica', 2, 1), mon('semgene', 1, 1, { hp: undefined })
      ],
      ...opts.player
    },
    gameTimer: { state: 'initial' }, daily: { boostedMap: { roomId: 'boo' } },
    board: { mode: 'manual', floor: 0, gameStarted: false, boardConfig: [{ type: 'player', databaseId: 'mapa' }],
      selectedMap: { selectedRoom: { id: 'r', staminaCost: 3 } }, autoplay: { state: 'initial', session: { completedRuns: 0 } }, ...opts.board }
  };
  const g = window.game = { ctx, starts: 0, pauses: 0, battles: 0, stamina: opts.stamina ?? 100, calls: [], times: [], sent: [] };
  const part = (k) => ({
    getSnapshot: () => ({ context: ctx[k] }),
    send: (e) => { g.sent.push(e.type); if (e.type === 'setState') ctx[k] = e.fn(ctx[k]); if (e.type === 'setPlayMode') ctx[k].mode = e.mode;
      if (e.type === 'closeRewards') ctx[k] = { ...ctx[k], gameStarted: false, openRewards: false, serverResults: undefined };
      if (e.type === 'autoSetupBoard') ctx[k].boardConfig = [{ type: 'file', villain: true, tileIndex: 85 }, ...e.setup.map((x) => ({ type: 'player', databaseId: x.monsterId, equipId: x.equipId, tileIndex: x.tileIndex }))];
      if (k === 'board' && e.type === 'setState' && ctx.board.gameStarted && !g.world) { // batalha local; fora do sandbox seria no servidor
        g.world = true; (g.modes ||= []).push([ctx.board.mode, ctx.board.customSandboxSeed]); if (ctx.board.mode !== 'sandbox') g.stamina -= 3;
        ctx.gameTimer = { state: 'initial', currentTick: 0 };
        g.end = setTimeout(() => { ctx.gameTimer = { state: 'victory', currentTick: 200, readableGrade: 'S+', rankPoints: 5 }; }, opts.slow || 400);
      }
      if (k === 'board' && !ctx.board.gameStarted && g.world) { g.world = false; clearTimeout(g.end); }
      if (e.type === 'selectRoomById') ctx[k].selectedMap.selectedRoom.id = e.roomId; }
  });
  if (!opts.noState) window.state = { GAME_VERSION: 7, board: part('board'), player: part('player'), gameTimer: part('gameTimer'), daily: part('daily'),
    utils: { ROOMS: [{ id: 'r', type: 'single', maxTeamSize: 4, staminaCost: 3, file: { data: { hitboxes: [true, false] } } }, { id: 'boo', type: 'multi' }],
    getEquipment: () => ({ metadata: { name: 'Boots' } }), getBoardMonstersFromRoomId: (id) => { if (id === 'boo') throw new Error('x'); return [{ tileIndex: 85, villain: true, gameId: 1, level: 10, tier: 0, equip: null }]; },
    ROOM_NAME: { r: 'Sewers', boo: 'Boosted' }, getMonster: (id) => ({ metadata: { name: { 1: 'Rat', 2: 'Bear' }[id], baseStats: { hp: 10 } } }), Flags: class { isSet(k) { return k === 'sandbox' ? !opts.noSandbox : !opts.noGenie; } } } };
  const draw = () => { st.textContent = g.stamina; pause.style.display = ctx.board.autoplay.state === 'running' ? '' : 'none'; };
  g.draw = draw;
  let summons = 0;
  window.fetch = async (url, init) => {
    const proc = /trpc\/(.*)\?/.exec(url)[1];
    const json = JSON.parse(init.body)[0].json;
    g.calls.push([proc, json]); g.times.push(Date.now());
    if (opts.network) throw new TypeError('rede');
    if (opts.status) return { ok: false, status: opts.status, json: async () => [{ error: { json: { message: 'nope' } } }] };
    let data;
    if (proc === 'inventory.staminaPotion') { g.stamina += 12; draw(); data = { inventoryDiff: { ['stamina' + json.rarity]: -1 }, pointsRestored: 12, staminaExcessMsDiff: 0 }; }
    if (proc === 'inventory.useGenie') { const r = { 1: 4, 2: 3, 3: 2, 4: 2 }[json.rarityLevel]; data = { inventoryDiff: { ['summonScroll' + json.rarityLevel]: -r * json.fusedAmount, ['summonScroll' + (json.rarityLevel + 1)]: json.fusedAmount } }; }
    if (proc === 'inventory.fuseSummonScrolls') { const r = { 1: 4, 2: 3, 3: 2, 4: 2 }[json.rarity]; data = { inventoryDiff: { ['summonScroll' + json.rarity]: -r, ['summonScroll' + (json.rarity + 1)]: 1 } }; }
    if (proc === 'inventory.summonScroll') { summons++; data = { inventoryDiff: { ['summonScroll' + json.rarity]: -1 }, summonedMonster: mon('s' + summons, 2, 10, { shiny: summons === 2 }) }; }
    if (proc === 'inventory.upgradeMonsterTier') data = { nextTier: 4, goldDiff: 0, sacrificedIds: json.sacrificingMonsterIds, questLogDiff: {} };
    if (proc === 'inventory.forgeEquips') data = { nextEquip: { id: 'novo', gameId: 3, tier: 3, stat: 'ad' }, dustDiff: -100 };
    if (proc === 'inventory.diceManipulator') {
      const m = ctx.player.monsters.find((x) => x.id === json.monsterId); const roll = opts.dice || (() => 1 + Math.floor(Math.random() * 20));
      data = { inventoryDiff: { ['diceManipulator' + json.rarity]: -1 }, manipulatingMonster: { ...m, ...Object.fromEntries(json.manipStats.map((k) => [k, typeof roll === 'number' ? roll : roll()])) } };
    }
    if (proc.includes('Daycare')) {
      const slot = ctx.player.daycareSlots.find((x) => x.id === json.slotId); const m = ctx.player.monsters.find((x) => x.id === slot.monsterId);
      if (proc === 'inventory.levelUpAtDaycare') data = { nextMonster: { ...m, exp: m.exp + 1 }, updatedSlot: { ...slot, leftAt: Date.now() - (m.exp < 3 ? 61000 : 0) } };
      if (proc === 'inventory.removeFromDaycare') data = { removedMonster: m, updatedSlot: { id: slot.id }, addedExp: 0 };
      if (proc === 'inventory.addToDaycare') data = { addedMonster: json.monsterId, slotAddedTo: { id: slot.id, monsterId: json.monsterId, leftAt: Date.now() } };
    }
    if (proc === 'game.sellMonster') data = { goldValue: 60 };
    return { ok: true, status: 200, json: async () => [{ result: { data: { json: data } } }] };
  };
  const battle = () => {
    g.battles++; ctx.board.gameStarted = true; ctx.gameTimer = { state: 'initial', currentTick: 0 }; setTimeout(() => { ctx.gameTimer.currentTick = 20; }, 300); if (ctx.board.mode !== 'sandbox') g.stamina -= 3; draw();
    setTimeout(() => {
      ctx.board.gameStarted = false; ctx.gameTimer.state = opts.lose ? 'defeat' : 'victory';
      if (!opts.lose && ctx.player.rooms) ctx.player = { ...ctx.player, rooms: { ...ctx.player.rooms, [ctx.board.selectedMap.selectedRoom.id]: { count: 1 } } };
      // Como no jogo: no modo manual, a batalha só sai da tela quando as recompensas são fechadas.
      if (ctx.board.mode === 'manual') { ctx.gameTimer = { state: 'initial', currentTick: 105 }; ctx.board = { ...ctx.board, gameStarted: true, openRewards: true, serverResults: { rewardScreen: { victory: !opts.lose } } }; }
      const a = ctx.board.autoplay; if (a.state !== 'initial') a.session.completedRuns++;
      if (a.state === 'running') setTimeout(() => a.state === 'running' && battle(), 1200); // intervalo entre batalhas, como no jogo
      draw();
    }, 1500);
  };
  go.onclick = () => { g.starts++; if (ctx.board.mode === 'autoplay') ctx.board.autoplay.state = 'running'; battle(); };
  pause.onclick = () => { g.pauses++; if (!opts.stuck) ctx.board.autoplay.state = 'stopped'; draw(); };
  draw();
}

const tests = [];
const test = (name, opts, body, cfg) => tests.push({ name, opts, body, cfg });
const procs = (calls) => calls.map((c) => c[0]);

test('começa desligado e mostra os menus', {}, async (h) => {
  await h.page.waitForTimeout(2500); assert.equal((await h.calls()).length, 0);
  assert.deepEqual(await h.page.locator('.menu > button').allTextContents(), ['Main', 'Options', 'Tools', 'Map', 'Help']);
}, { potionBelow: 360 });
test('sem estado do jogo, nada acontece', { noState: true }, async (h) => {
  await h.menu('Options', 'Poção automática'); await h.says('indisponível'); await h.menu('Tools', 'Iniciar batalha'); assert.equal((await h.calls()).length, 0);
});
test('venda: só o que as regras permitem, após confirmar', {}, async (h) => {
  await h.menu('Tools', 'Vender criaturas...');
  assert.deepEqual(await h.page.locator('.body .list div').allTextContents(), ['Rat - 10% de genes', 'Rat - 15% de genes', 'Rat - 44% de genes']);
  assert.equal((await h.calls()).length, 0); await h.click('Vender 3'); await h.says('Vendeu 3', 12000);
  assert.deepEqual((await h.calls()).map((c) => c[1]).sort(), ['boa', 'ruim', 'ruim2']);
  const p = await h.page.evaluate(() => game.ctx.player); assert.equal(p.gold, 280); assert.equal(p.soldMonsters.length, 3); assert.equal(p.monsters.length, 11);
});
test('venda: respeita o limite de genes e a lista "nunca vender"', {}, async (h) => {
  await h.menu('Tools', 'Vender criaturas...'); await h.says('Nenhuma criatura');
}, { sellNever: 'bear, RAT' });
test('venda automática só mexe em criaturas novas', {}, async (h) => {
  await h.menu('Options', 'Venda automática'); await h.page.waitForTimeout(2500); assert.equal((await h.calls()).length, 0);
  await h.page.evaluate(() => { game.ctx.player.monsters.push(mon('nova', 1, 1), mon('novaboa', 1, 15)); });
  await h.says('Vendeu 1'); await h.page.waitForTimeout(2500); assert.deepEqual(await h.calls(), [['game.sellMonster', 'nova']]);
});
test('venda automática bloqueada sem dados da creche', { player: { daycareSlots: undefined } }, async (h) => {
  await h.menu('Options', 'Venda automática'); await h.says('conferir a creche');
});
test('STOP interrompe a venda no meio', {}, async (h) => {
  await h.menu('Tools', 'Vender criaturas...'); await h.click('Vender 3');
  await h.page.waitForFunction(() => game.calls.length === 1); await h.click('STOP'); await h.page.waitForTimeout(3500);
  assert.equal((await h.calls()).length, 1); assert.equal(await h.page.evaluate(() => game.ctx.player.monsters.length), 13);
});
test('poção automática: menores primeiro, guarda o estoque e respeita o alvo', { stamina: 5 }, async (h) => {
  await h.menu('Options', 'Poção automática'); await h.page.waitForFunction(() => game.stamina >= 40, null, { timeout: 15000 }); await h.page.waitForTimeout(2000);
  assert.deepEqual((await h.calls()).map((c) => c[1].rarity), [1, 1, 2]);
  const t = await h.page.evaluate(() => game.times); assert(t[1] - t[0] >= 2900, 'intervalo ' + (t[1] - t[0]));
});
test('poção automática para no limite', { stamina: 0 }, async (h) => {
  await h.menu('Options', 'Poção automática'); await h.says('Limite de poções', 12000); assert.equal((await h.calls()).length, 2);
}, { potionLimit: 2, potionBelow: 300 });
test('juntar pergaminhos: 13 Crude viram 3, e a soma vira 1 Refined', {}, async (h) => {
  await h.menu('Tools', 'Juntar pergaminhos...'); assert.equal((await h.calls()).length, 0); await h.click('Juntar'); await h.says('em 1 Refined');
  assert.deepEqual((await h.calls()).map((c) => c[1].fusedAmount), [3, 1]);
  const i = await h.page.evaluate(() => game.ctx.player.inventory); assert.deepEqual([i.summonScroll1, i.summonScroll2, i.summonScroll3], [1, 2, 1]);
});
test('sem Hy\'genie, junta pelo inventário, uma por vez', { noGenie: true }, async (h) => {
  await h.menu('Tools', 'Juntar pergaminhos...'); await h.click('Juntar'); await h.says('em 1 Refined', 12000);
  assert.deepEqual(await h.calls(), [1, 1, 1, 2].map((rarity) => ['inventory.fuseSummonScrolls', { rarity }]));
  const i = await h.page.evaluate(() => game.ctx.player.inventory); assert.deepEqual([i.summonScroll1, i.summonScroll2, i.summonScroll3], [1, 2, 1]);
});
test('sem Hy\'genie, STOP interrompe as fusões e o automático funciona', { noGenie: true }, async (h) => {
  await h.menu('Options', 'Juntar pergaminhos'); await h.page.waitForFunction(() => game.calls.length === 1); await h.click('STOP'); await h.page.waitForTimeout(3500);
  assert.equal((await h.calls()).length, 1);
});
test('usar pergaminhos para no shiny', {}, async (h) => {
  await h.menu('Tools', 'Usar pergaminhos...'); await h.click('Usar'); await h.says('Shiny encontrado'); await h.page.waitForTimeout(2000); assert.equal((await h.calls()).length, 2);
});
test('usar pergaminhos para na criatura procurada', {}, async (h) => {
  await h.menu('Tools', 'Usar pergaminhos...'); await h.click('Usar'); await h.says('que você procurava'); assert.equal((await h.calls()).length, 1);
}, { scrollWanted: 'bear' });
for (const [name, opts, text] of [['429', { status: 429 }, 'mais devagar'], ['recusa', { status: 400 }, 'nope'], ['queda de rede', { network: true }, 'Falha de rede']]) {
  test(name + ': desliga o automático e não repete', { stamina: 0, ...opts }, async (h) => {
    await h.menu('Options', 'Poção automática'); await h.says(text); await h.says('desligada'); await h.page.waitForTimeout(4000); assert.equal((await h.calls()).length, 1);
  });
}
test('verificação humana desliga tudo', { stamina: 100 }, async (h) => {
  await h.menu('Options', 'Poção automática');
  await h.page.evaluate(() => { const d = document.createElement('div'); d.className = 'cf-turnstile'; d.textContent = 'x'; document.body.append(d); game.stamina = 0; game.draw(); });
  await h.says('Tudo desligado'); await h.page.waitForTimeout(2000); assert.equal((await h.calls()).length, 0);
  await h.menu('Tools', 'Iniciar batalha'); await h.says('Há uma verificação'); assert.equal((await h.game()).starts, 0);
});
test('batalha manual: uma só', {}, async (h) => {
  await h.menu('Tools', 'Iniciar batalha'); await h.says('vitória'); await h.page.waitForTimeout(1500); assert.deepEqual(await h.game(), { starts: 1, pauses: 0, battles: 1, session: 'initial' });
});
test('autoplay respeita o limite de batalhas', { board: { mode: 'autoplay' } }, async (h) => {
  await h.menu('Tools', 'Iniciar batalha'); await h.says('Limite de 2', 12000); await h.page.waitForTimeout(2500); assert.deepEqual(await h.game(), { starts: 1, pauses: 1, battles: 2, session: 'stopped' });
}, { battleMax: 2 });
test('STOP pausa o autoplay', { board: { mode: 'autoplay' } }, async (h) => {
  await h.menu('Tools', 'Iniciar batalha'); await h.says('Autoplay iniciado'); await h.click('STOP'); await h.says('Autoplay pausado'); assert.equal((await h.game()).session, 'stopped');
});
test('avisa quando a pausa falha', { stuck: true, board: { mode: 'autoplay' } }, async (h) => {
  await h.menu('Tools', 'Iniciar batalha'); await h.says('Autoplay iniciado'); await h.click('STOP'); await h.says('NÃO CONSEGUI PAUSAR'); assert.equal((await h.game()).pauses, 1);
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
test('sair remove a janela e pausa o autoplay do bot', { board: { mode: 'autoplay' } }, async (h) => {
  await h.menu('Tools', 'Iniciar batalha'); await h.says('Autoplay iniciado'); await h.menu('Main', 'Sair');
  assert.equal(await h.page.locator('#bestiarybot-ng').count(), 0); assert.equal((await h.game()).session, 'stopped');
});

test('exporta o deck sem dados da conta e sem chamar o servidor', {}, async (h) => {
  const wait = h.page.waitForEvent('download'); await h.menu('Main', 'Exportar deck...'); const file = await wait;
  assert.equal(file.suggestedFilename(), 'bestiary-deck.json');
  const text = fs.readFileSync(await file.path(), 'utf8'); const d = JSON.parse(text);
  assert.equal(d.formato, 'bestiary-deck/1'); assert.equal(d.criaturas.length, 14); assert(!text.includes('Teste'));
  assert.deepEqual(d.criaturas[6], { id: 'equip', nome: 'Rat', gameId: 1, exp: 100, tier: 1, genes: { hp: 1, ad: 1, ap: 1, armor: 1, magicResist: 1 }, equipId: 'e', shiny: null, awaken: null });
  assert.deepEqual(d.equipamentos, [{ id: 'e', nome: 'Boots', gameId: 3, tier: 4, stat: 'ad' }]);
  assert.equal(d.mapas[0].inimigos[0].nome, 'Rat'); assert.deepEqual(d.mapas[1].inimigos, []); assert.deepEqual(d.bases.Bear, { hp: 10 });
  assert.equal((await h.calls()).length, 0);
});

const realistic = (() => {
  // Deck inventado do otimizador, no formato do estado do jogo.
  const d = JSON.parse(fs.readFileSync(path.join(__dirname, '../otimizador/dados/deck-exemplo.json'), 'utf8'));
  d.criaturas.forEach((c, i) => { c.gameId = i + 1; });
  return { names: Object.fromEntries(d.criaturas.map((c) => [c.gameId, c.nome])), monsters: d.criaturas.map((c) => ({ ...c, ...c.genes })), equips: [] };
})();
async function useRealistic(h, withMap) {
  await h.page.evaluate(({ x, withMap }) => {
    Object.assign(game.ctx.player, { monsters: x.monsters, equips: x.equips });
    state.utils.getMonster = (id) => ({ metadata: { name: x.names[id] } }); state.utils.ROOMS = !withMap ? [] : [{ id: 'r', type: 'single', maxTeamSize: 5, staminaCost: 3, file: { data: { hitboxes: Array(165).fill(false), blocked: [] } } }];
    game.antes = JSON.stringify([game.ctx.board.mode, game.ctx.board.boardConfig]);
  }, { x: realistic, withMap });
}
test('melhor time: calcula o mapa atual sem chamar o servidor', {}, async (h) => {
  await useRealistic(h); await h.menu('Tools', 'Melhor time...'); await h.click('Mapa atual');
  await h.page.getByText('Pronto. Ordem').waitFor(); const t = await h.page.locator('.teams').textContent();
  assert(t.startsWith('Sewers') && /1\. .+ nv \d+ \(\d+%\)/.test(t), t); assert.equal((await h.calls()).length, 0);
});
test('melhor time: todos os mapas mostra progresso e STOP cancela', {}, async (h) => {
  await useRealistic(h); await h.menu('Tools', 'Melhor time...'); await h.click('Todos os mapas');
  await h.page.getByText(/Calculando\.\.\. \d+ de \d+/).waitFor(); await h.click('STOP'); await h.says('PARADO');
  const n = await h.page.locator('.teams div').count(); await h.page.waitForTimeout(1500); assert.equal(await h.page.locator('.teams div').count(), n);
  await h.click('Mapa atual'); await h.page.getByText('Pronto. Ordem').waitFor();
});
test('melhor time: avisa quando nenhuma criatura é conhecida', {}, async (h) => {
  await h.page.evaluate(() => { state.utils.getMonster = () => ({ metadata: { name: 'Inexistente' } }); });
  await h.menu('Tools', 'Melhor time...'); await h.click('Mapa atual'); await h.says('nenhuma criatura');
});

const boardNow = (h) => h.page.evaluate(() => ({ igual: JSON.stringify([game.ctx.board.mode, game.ctx.board.boardConfig]) === game.antes, fighting: game.ctx.board.gameStarted, stamina: game.stamina, starts: game.starts, modes: game.modes || [], calls: game.calls.length }));
async function calcAndTry(h) {
  await useRealistic(h, true); await h.menu('Tools', 'Melhor time...'); assert(await h.page.locator('button.try').first().isDisabled());
  await h.click('Mapa atual'); await h.page.getByText('Pronto. Ordem').waitFor(); await h.click('Testar no sandbox');
}
test('sandbox: testa os times sem gastar nada e devolve o mapa', {}, async (h) => {
  await calcAndTry(h); await h.page.getByText('Teste terminado').waitFor({ timeout: 25000 });
  const b = await boardNow(h); const times = await h.page.locator('.teams .test').allTextContents();
  assert(times.length && times.every((t) => t === 'Sandbox: venceu 3 de 3, rank 5, 200 ticks em média'), times.join('|'));
  assert.equal(b.modes.length, times.length * 3); assert(b.modes.every((m) => m[0] === 'sandbox')); assert.equal(new Set(b.modes.map((m) => m[1])).size, b.modes.length);
  assert.deepEqual([b.igual, b.fighting, b.stamina, b.starts, b.calls], [true, false, 100, 0, 0]);
});
test('sandbox: STOP interrompe a batalha e devolve o mapa', { slow: 60000 }, async (h) => {
  await calcAndTry(h); await h.page.waitForFunction(() => game.modes?.length === 1); await h.menu('Tools', 'Iniciar batalha'); await h.says('Aguarde o fim do teste');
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

// Motor FALSO, com a mesma forma dos módulos do jogo: vence quem tem Rat, e mais rápido na casa 3.
async function useEngine(h, foeWins) {
  await h.page.evaluate((foeWins) => {
    const u = state.utils;
    u.expToCurrentLevel = (exp) => Math.min(50, exp); u.expAtLevel = (l) => l;
    u.ROOMS = ['r', 'boo', 'fim'].map((id, i) => ({ id, type: 'single', staminaCost: 3, hidden: i ? () => false : undefined, isUnlocked: (p) => !i || !!p.rooms[['r', 'boo'][i - 1]] }));
    u.ROOMS.push({ id: 'dlc', type: 'single', staminaCost: 1, hidden: () => true, isUnlocked: () => true }, { id: 'raid', type: 'single', raid: true, staminaCost: 1, isUnlocked: () => true }); u.ROOM_NAME.fim = 'Final';
    game.ctx.player.rooms = {};
    u.getBoardMonstersFromRoomId = () => [{ gameId: 1, tileIndex: 10, level: 5, villain: true, equip: null }];
    class Base { constructor(o) { this.o = o; this.tickEngine={ t: 0, _advanceTick: () => { if (++this.tickEngine.t >= this.end()) this.done(this.wins() ? 'nonVillains' : 'villains'); }, getCurrentTick: () => this.tickEngine.t }; this.grid = { actors: [] }; } }
    window.lutas = 0;
    class World extends Base {
      setupGameMap() {} onGameStart = { publish() {} }; onGameEnd = { once: (f) => { this.done = f; return () => {}; } }; unsubscribeTickEngine() { lutas++; } calculateExtraRankPoints() { return 0; }
      spawnMonster(m) { const a = { m, villany: { wasSpawnVillain: m.villain }, tags: new Set(), hp: { max: 10, isAlive: true, getPercent: () => 1 } }; this.grid.actors.push(a); return a; }
      mine() { return this.grid.actors.filter((a) => !a.m.villain).map((a) => a.m); }
      wins() { return !foeWins && this.mine().some((m) => m.gameId === 1); } end() { return this.mine().some((m) => m.tileIndex === 3) ? 5 : 20; }
    }
    const f = (words) => new Function('/* ' + words + ' */');
    const mods = {
      a: [f('this.serverPlay= this.spawnMonster='), { Base }], b: [f('super({... resolveMonster: resolveEquipment:'), { World }],
      c: [{ toString: 0 }, { x: u.expToCurrentLevel, Fc: { hp: 1 }, nbd: { maxByTier: [30, 35, 40, 45, 50, 50] }, jsQ: () => false }],
      d: [f('floorFiles: maxGameDurationTicks:'), { r: u.ROOMS, aD: () => ({ maxTeamSize: 2, maxGameDurationTicks: 100, file: { data: { hitboxes: Array.from({ length: 165 }, (_, i) => i > 20), blocked: [0, 1, 2] } } }) }],
      e: [f('aliveCount: maxTeamSize: "S+"'), { yk: (x) => x.aliveCount, tE: () => 'S' }], g: [f('sacrificeCount: Invalid current tier'), { DG: () => 1 }],
      h: [f('"rarity-5" "rarity-1"'), { _e: (n) => (n >= 80 ? 5 : n >= 70 ? 4 : n >= 60 ? 3 : n >= 50 ? 2 : 1) }]
    };
    mods.c[0] = eval('(function () { ' + 'const x = ' + u.expToCurrentLevel.toString() + '; })');
    const load = (id) => mods[id][1]; load.m = Object.fromEntries(Object.entries(mods).map(([k, v]) => [k, v[0]]));
    window.webpackChunk_N_E = { push: (probe) => probe[2](load), indexOf: () => -1 };
  }, foeWins);
}
const board = (h) => h.page.evaluate(() => ({ mode: game.ctx.board.mode, room: game.ctx.board.selectedMap.selectedRoom.id, allies: game.ctx.board.boardConfig.filter((b) => b.type === 'player'), stamina: game.stamina, starts: game.starts }));
test('motor: acha o time e a casa certos, sem servidor, e só põe no mapa quando pedido', {}, async (h) => {
  await useEngine(h); await h.menu('Tools', 'Melhor time...'); await h.page.locator('select').selectOption('velocidade'); await h.click('Mapa atual'); await h.page.getByText('no motor do jogo').waitFor();
  const t = await h.page.locator('.teams').textContent(); assert(/vence em 100% das simulações, rank \d de 3, 5 ticks/.test(t) && t.includes('Rat') && t.includes('casa 3'), t);
  assert.equal((await board(h)).allies[0].databaseId, 'mapa'); await h.click('Usar o 1º'); await h.says('Time colocado');
  const b = await board(h); assert(b.allies.some((a) => a.tileIndex === 3)); assert(!b.allies.some((a) => a.databaseId === 'creche' || a.tileIndex < 3 || a.tileIndex === 10));
  assert.deepEqual([b.mode, b.stamina, b.starts, (await h.calls()).length], ['manual', 100, 0, 0]);
}, { teamSeconds: 2 });
test('motor: STOP cancela a procura', {}, async (h) => {
  await useEngine(h); await h.menu('Tools', 'Melhor time...'); await h.click('Mapa atual'); await h.page.getByText('Lutando em memória').waitFor(); await h.click('STOP');
  await h.page.getByText('Cálculo interrompido').waitFor(); const n = await h.page.evaluate(() => lutas); await h.page.waitForTimeout(500); assert.equal(await h.page.evaluate(() => lutas), n);
}, { teamSeconds: 60 });
test('boosted: monta o melhor time e farma até o limite', {}, async (h) => {
  await useEngine(h); await h.menu('Map', 'Farmar o boosted com o melhor time'); await h.says('Limite de 2', 20000); const b = await board(h);
  assert.deepEqual([b.mode, b.room, b.starts], ['autoplay', 'boo', 1]); assert(b.allies.some((a) => a.tileIndex === 3));
}, { teamSeconds: 1, battleMax: 2 });
test('boosted: não gasta stamina se nenhum time vence', {}, async (h) => {
  await useEngine(h, true); await h.menu('Map', 'Farmar o boosted com o melhor time'); await h.says('Não vou gastar stamina'); await h.page.waitForTimeout(1200);
  const b = await board(h); assert.deepEqual([b.starts, b.stamina, b.mode], [0, 100, 'manual']);
}, { teamSeconds: 1 });

test('fases: zera as abertas em ordem, abre as próximas e pula raids', {}, async (h) => {
  await useEngine(h); await h.menu('Map', 'Zerar fases...'); assert.deepEqual(await h.page.locator('.body .list div').allTextContents(), ['Sewers - 3 de stamina']);
  await h.click('Começar'); await h.says('3 zerada(s) em 3 batalha(s)', 40000); const b = await board(h);
  assert.deepEqual([b.starts, b.stamina, b.mode, Object.keys(await h.page.evaluate(() => game.ctx.player.rooms))], [3, 91, 'manual', ['r', 'boo', 'fim']]); assert.equal((await h.calls()).length, 0);
}, { teamSeconds: 1 });
test('fases: não gasta stamina na que não dá, e STOP para tudo', {}, async (h) => {
  await useEngine(h, true); await h.menu('Map', 'Zerar fases...'); await h.click('Começar'); await h.says('Travou em: Sewers (0%)'); assert.equal((await board(h)).starts, 0);
  await h.menu('Map', 'Zerar fases...'); await h.click('Começar'); await h.click('STOP'); await h.page.waitForTimeout(1500); assert.equal((await board(h)).starts, 0);
}, { teamSeconds: 1 });
test('fases: desiste após as tentativas e respeita a falta de stamina', { lose: true, stamina: 5 }, async (h) => {
  await useEngine(h); await h.menu('Map', 'Zerar fases...'); await h.click('Começar'); await h.says('Stamina insuficiente (2)', 15000); assert.equal((await board(h)).starts, 1);
}, { teamSeconds: 1 });
const herd = (h, extra) => h.page.evaluate((extra) => {
  const p = game.ctx.player; p.monsters = [mon('slime', 1, 17, { exp: 45, tier: 3 }), mon('am1', 1, 16.2, { exp: 5 }), mon('am2', 1, 16.6, { exp: 5 }), mon('roxa', 1, 15, { exp: 5 }), mon('trancada', 1, 16.1, { exp: 5, locked: true }), mon('urso', 2, 12, { exp: 20, tier: 0 }), ...(extra || [])];
  if (extra) p.monsters = p.monsters.filter((m) => m.id !== 'am2'); p.boardConfigs = {}; p.daycareSlots = []; game.ctx.board.boardConfig = [];
}, extra);
test('masterizar: sugere a mais perto e sobe o tier só com as cópias mostradas', {}, async (h) => {
  await useEngine(h); await herd(h); await h.menu('Tools', 'Masterizar criatura...');
  const near = await h.page.locator('.near').allTextContents(); assert(near[0].startsWith('Rat nv 45 ★3 (85%): PRONTA'), near.join('|')); assert(near[1].startsWith('Bear nv 20') && near[1].includes('5 cópia(s) verde'), near[1]);
  await h.click('Subir tier'); assert.deepEqual(await h.page.locator('.body .list:not(.teams) div').allTextContents(), ['Rat nv 5 - 81% de genes', 'Rat nv 5 - 83% de genes']);
  assert.equal((await h.calls()).length, 0); await h.click('Consumir 2'); await h.says('subiu para o tier 4');
  assert.deepEqual(await h.calls(), [['inventory.upgradeMonsterTier', { upgradingMonsterId: 'slime', sacrificingMonsterIds: ['am1', 'am2'] }]]);
  assert.deepEqual(await h.page.evaluate(() => game.ctx.player.monsters.map((m) => m.id + m.tier)), ['slime4', 'roxa1', 'trancada1', 'urso0']);
});
test('masterizar: treina com a criatura no time e para ao chegar na meta', {}, async (h) => {
  await useEngine(h); await herd(h, []); await h.page.evaluate(() => { game.ctx.player.monsters[0].exp = 40; });
  await h.menu('Tools', 'Masterizar criatura...'); await h.page.locator('select.pick').selectOption('slime'); await h.click('Treinar'); await h.says('Autoplay iniciado', 15000);
  const b = await board(h); assert(b.allies.some((a) => a.databaseId === 'slime')); await h.page.evaluate(() => { game.ctx.player.monsters[0].exp = 45; }); await h.says('Meta atingida'); assert.equal((await board(h)).starts, 1);
}, { teamSeconds: 4 });

test('masterizar até o máximo: treina, junta as cópias, sobe o tier e termina', {}, async (h) => {
  await useEngine(h); await herd(h, []); await h.page.evaluate(() => {
    const p = game.ctx.player; p.monsters[0].exp = 44; let n = 0; // cada batalha vencida dá 1 de XP e uma amarela
    const old = game.draw; setInterval(() => { const done = game.ctx.board.autoplay.session.completedRuns + game.battles * 0; if (game.ctx.gameTimer.state === 'victory' && n < game.battles) { n = game.battles; game.ctx.player = { ...game.ctx.player, monsters: [...game.ctx.player.monsters.map((m) => (m.id === 'slime' ? { ...m, exp: Math.min(m.exp + 3, m.tier === 4 ? 50 : 45) } : m)), mon('drop' + n, 1, 16.4, { exp: 5 })] }; } if (game.ctx.board.autoplay.state === 'stopped' && !game.ctx.board.gameStarted) game.ctx.board.autoplay = { state: 'initial', session: { completedRuns: 0 } }; }, 50);
  });
  await h.menu('Tools', 'Masterizar criatura...'); await h.page.locator('select.pick').selectOption('slime'); await h.click('Até o máximo'); assert.equal((await board(h)).starts, 0); await h.click('Começar');
  await h.says('Rat MASTERIZADA: nível 50, tier 4', 45000); const calls = await h.calls(); assert.equal(calls.length, 1); assert.equal(calls[0][1].sacrificingMonsterIds.length, 2); assert(!calls[0][1].sacrificingMonsterIds.includes('trancada'));
}, { teamSeconds: 1 });
test('masterizar: vende só as sobras que não servem mais', {}, async (h) => {
  await useEngine(h); await herd(h); await h.menu('Tools', 'Masterizar criatura...'); await h.page.locator('select.pick').selectOption('slime'); await h.click('Vender sobras');
  assert.deepEqual(await h.page.locator('.body .list:not(.teams) div').allTextContents(), ['Rat nv 5 - 75% de genes']); await h.click('Vender 1'); await h.says('Vendeu 1'); assert.deepEqual(await h.calls(), [['game.sellMonster', 'roxa']]);
});

test('dados: guarda cada batalha uma vez só, com o drop, e mostra por mapa', {}, async (h) => {
  await useEngine(h); await h.page.evaluate(() => { game.ctx.board.serverResults = { seed: 7, rewardScreen: { victory: true, roomId: 'r', floor: 0, gameTicks: 90, expReward: 3000, loot: { goldAmount: 60, droppedItems: [] }, monsterDrop: { gameId: 1, genes: { hp: 15, ad: 15, ap: 15, armor: 15, magicResist: 14 }, shiny: true } } }; game.ctx.board.gameStarted = true; });
  const saved = () => h.page.evaluate(() => JSON.parse(localStorage.getItem('bestiarybot-ng-dados'))?.batalhas ?? []);
  await h.page.waitForTimeout(1500); assert.equal((await saved()).length, 0); // ainda lutando: não adianta o resultado
  await h.page.evaluate(() => { game.ctx.board.openRewards = true; }); await h.says('SHINY! Caiu Rat shiny 74%'); await h.load(); await h.page.waitForTimeout(2500);
  const list = await saved(); assert.equal(list.length, 1); assert.deepEqual([list[0].m, list[0].x, list[0].o, list[0].c, list[0].d], ['r', 3000, 60, 3, { g: 1, q: 74, s: 1 }]);
  await h.menu('Main', 'Dados...'); const t = await h.page.locator('td').allTextContents(); assert.deepEqual(t, ['Sewers', '1', '100%', '1.000', '20', '1']);
  await h.page.locator('.tabs button', { hasText: 'Genes' }).click(); await h.page.getByText('Rat 74% SHINY').waitFor(); assert.equal((await h.calls()).length, 0);
});
test('shiny: caça do menor para o maior e para no primeiro', {}, async (h) => {
  await useEngine(h); await h.menu('Tools', 'Caça a shiny...'); await h.page.getByText('Você tem 1 shiny').waitFor(); await h.page.getByText('Você tem 15 até o tipo Refined: 14%').waitFor();
  await h.click('Usar pergaminhos até sair'); assert.equal((await h.calls()).length, 0); await h.click('Usar'); await h.says('SHINY ENCONTRADO'); await h.page.waitForTimeout(2000); assert.deepEqual((await h.calls()).map((c) => c[1].rarity), [1, 1]);
});
test('shiny: não gasta pergaminho com o bestiário cheio', { player: { monsterContainerTierGold: -3, monsterContainerTierCoin: 0 } }, async (h) => {
  await useEngine(h); await h.menu('Tools', 'Caça a shiny...'); await h.click('Usar pergaminhos até sair'); await h.click('Usar'); await h.says('Bestiário cheio'); assert.equal((await h.calls()).length, 0);
});
test('proteção: genes altos e cópia melhor que a principal nunca saem', {}, async (h) => {
  await useEngine(h); await herd(h, []); await h.page.evaluate(() => { const p = game.ctx.player; p.monsters.push(mon('rara', 1, 18.4, { exp: 5 }), mon('melhor', 1, 17.4, { exp: 5 })); p.monsters.find((m) => m.id === 'slime').tier = 4; p.monsters.find((m) => m.id === 'slime').exp = 49; });
  await h.menu('Tools', 'Masterizar criatura...'); await h.page.locator('select.pick').selectOption('slime'); await h.click('Vender sobras');
  assert.deepEqual(await h.page.locator('.body .list:not(.teams) div').allTextContents(), ['Rat nv 5 - 81% de genes', 'Rat nv 5 - 75% de genes']);
});
test('proteção: para sem gastar stamina se o time mudar antes da batalha', {}, async (h) => {
  await useEngine(h); await h.page.evaluate(() => { const send = state.board.send; state.board.send = (e) => { send(e); if (e.type === 'autoSetupBoard') { go.disabled = true; setTimeout(() => { game.ctx.board.boardConfig = [{ type: 'player', databaseId: 'ruim' }]; go.disabled = false; }, 600); } }; });
  await h.menu('Map', 'Zerar fases...'); await h.click('Começar'); await h.says('mudou antes da batalha', 15000); const b = await board(h); assert.deepEqual([b.starts, b.stamina], [0, 100]);
}, { teamSeconds: 1 });
test('fila: sobe a que está pronta e pula a que não tem como avançar', {}, async (h) => {
  await useEngine(h); await herd(h); await h.page.evaluate(() => { game.ctx.player.monsters.find((m) => m.id === 'urso').exp = 30; game.ctx.player.monsters.find((m) => m.id === 'slime').exp = 50; });
  await h.menu('Tools', 'Masterizar criatura...'); await h.click('Todas em fila'); assert.equal((await h.calls()).length, 0); await h.click('Começar'); await h.says('subiu para o tier 4'); await h.says('Pulei Bear: Nenhum mapa aberto dá Bear', 30000);
  assert.deepEqual((await h.calls())[0][1].sacrificingMonsterIds, ['am1', 'am2']); await h.click('STOP');
}, { teamSeconds: 1, masterBattles: 1 });
test('fila: sem stamina, espera voltar e continua sozinha', { stamina: 2 }, async (h) => {
  await useEngine(h); await herd(h, []); await h.page.evaluate(() => { game.ctx.player.monsters = game.ctx.player.monsters.filter((m) => m.id === 'slime'); game.ctx.player.monsters[0].exp = 40; });
  await h.menu('Tools', 'Masterizar criatura...'); await h.click('Até o máximo'); await h.click('Começar'); await h.says('Stamina 2 de 3', 15000); await h.page.waitForTimeout(1500); assert.equal((await board(h)).starts, 0);
  await h.page.evaluate(() => { game.stamina = 30; game.draw(); }); await h.says('Autoplay iniciado'); assert.equal((await board(h)).starts, 1); await h.click('STOP');
}, { teamSeconds: 1 });
test('configurações: abas numa janela só, valida todas e liga o automático ao salvar', {}, async (h) => {
  await h.page.locator('.tool[aria-label="Configurações"]').click(); await h.page.locator('.opts nav button', { hasText: 'Venda' }).click(); await h.page.locator('input[name=sellBelow]').fill('0');
  await h.page.locator('.opts nav button', { hasText: 'Poções' }).click(); await h.page.locator('select[name=potionMaxTier]').selectOption('2'); await h.page.locator('input[name=auto-potion]').check();
  await h.click('Salvar'); await h.says('fora do permitido'); assert(await h.page.locator('input[name=sellBelow]').isVisible()); await h.click('Padrão desta aba'); await h.click('Salvar'); await h.says('Poção automática LIGADA');
  assert.equal(await h.page.locator('.tool[aria-pressed=true]').count(), 1); assert.equal(await h.page.evaluate(() => JSON.parse(localStorage.getItem('bestiarybot-ng')).potionMaxTier), 2);
});

test('grupo: leva a principal de cada espécie que precisa de XP, não as cópias', {}, async (h) => {
  await useEngine(h); await h.page.evaluate(() => { const p = game.ctx.player; p.monsters = [mon('nova1', 1, 10, { exp: 5 }), mon('copia', 1, 6, { exp: 4 }), mon('nova2', 2, 12, { exp: 9 })]; p.daycareSlots = []; p.boardConfigs = {}; game.ctx.board.boardConfig = []; });
  await h.menu('Tools', 'Treinar em grupo...'); assert.equal(await h.page.locator('.body .head').textContent(), '2 precisam de XP'); await h.click('Começar'); await h.says('Autoplay iniciado', 20000);
  const b = await board(h); assert.deepEqual(b.allies.map((a) => a.databaseId).sort(), ['nova1', 'nova2']); assert.equal((await h.calls()).length, 0); await h.click('STOP');
}, { teamSeconds: 2 });
test('creche: sobe todos os níveis prontos e espera quando não está pronta', { player: { flags: 1, daycareSlots: [{ id: '0', monsterId: 'c', leftAt: Date.now() - 61000 }] } }, async (h) => {
  await useEngine(h); await h.page.evaluate(() => { game.ctx.player.monsters = [mon('c', 1, 15, { exp: 1 })]; });
  await h.menu('Options', 'Creche automática'); await h.says('subiu para o nível 4', 25000); await h.page.waitForTimeout(6000);
  assert.deepEqual(await h.calls(), Array(3).fill(['inventory.levelUpAtDaycare', { slotId: '0' }])); assert.equal(await h.page.evaluate(() => game.ctx.player.monsters[0].exp), 4);
});
test('creche: quem chegou ao máximo sai e entra outra que não faz falta', { player: { daycareSlots: [{ id: '0', monsterId: 'cheia', leftAt: Date.now() }] } }, async (h) => {
  await useEngine(h); await h.page.evaluate(() => { const p = game.ctx.player; p.monsters = [mon('cheia', 1, 15, { exp: 35 }), mon('noTime', 1, 14, { exp: 30 }), mon('livre', 2, 13, { exp: 9 })]; p.boardConfigs = { r: [{ monsterId: 'noTime' }] }; game.ctx.board.boardConfig = []; });
  await h.menu('Options', 'Creche automática'); await h.says('entrou para treinar', 15000);
  assert.deepEqual(await h.calls(), [['inventory.removeFromDaycare', { slotId: '0' }], ['inventory.addToDaycare', { slotId: '0', monsterId: 'livre' }]]);
});
const DICE = { stamina1: 0, diceManipulator1: 900, diceManipulator2: 0, diceManipulator3: 0, diceManipulator4: 0, diceManipulator5: 5 };
test('stats: rola só as repetidas até a cor certa, nunca a principal, a trancada ou a que já serve', { player: { inventory: DICE } }, async (h) => {
  await useEngine(h); await h.page.evaluate(() => { const p = game.ctx.player; p.monsters = [mon('main', 1, 17, { exp: 30, tier: 1 }), mon('azul', 1, 12, { exp: 5, tier: 0 }), mon('f1', 1, 8, { exp: 5, tier: 0 }), mon('f2', 1, 9, { exp: 5, tier: 0 }), mon('presa', 1, 8, { exp: 5, tier: 0, locked: true })]; p.boardConfigs = {}; p.daycareSlots = []; game.ctx.board.boardConfig = []; });
  await h.menu('Tools', 'Rodar stats (dados)...'); await h.page.locator('.body .near').first().click(); assert.equal((await h.calls()).length, 0);
  await h.click('Rodar'); await h.says('Dados: ', 40000); const ids = new Set((await h.calls()).map((c) => c[1].monsterId)); assert(ids.size && [...ids].every((x) => ['f1', 'f2'].includes(x)), [...ids].join());
  assert((await h.calls()).length <= 12); assert((await h.calls()).every((c) => c[0] === 'inventory.diceManipulator' && c[1].rarity === 1));
}, { diceMax: 12 });
test('stats: numa criatura, usa o dado certo no gene mais baixo e para ao chegar', { dice: 18, player: { inventory: DICE } }, async (h) => {
  await useEngine(h); await h.page.evaluate(() => { const p = game.ctx.player; p.monsters = [mon('main', 1, 17, { exp: 30, tier: 1, armor: 2 })]; p.boardConfigs = {}; p.daycareSlots = []; });
  await h.menu('Tools', 'Rodar stats (dados)...'); await h.page.locator('.tabs button, nav button', { hasText: 'Uma criatura' }).last().click(); await h.page.locator('input[name=diceGoal]').fill('86'); await h.click('Rodar até chegar');
  assert.equal((await h.calls()).length, 0); await h.click('Rodar'); await h.says('foi de 70% para 86% com 1 dado(s)');
  assert.deepEqual(await h.calls(), [['inventory.diceManipulator', { rarity: 5, manipStats: ['armor'], monsterId: 'main' }]]);
});
test('stats: se a repetida cair numa cor de tier mais alto, guarda e segue com a próxima', { dice: 14, player: { inventory: DICE } }, async (h) => {
  await useEngine(h); await h.page.evaluate(() => { const p = game.ctx.player; p.monsters = [mon('main', 1, 17, { exp: 30, tier: 1 }), mon('f1', 1, 8, { exp: 5, tier: 0 }), mon('f2', 1, 9, { exp: 5, tier: 0 })]; p.boardConfigs = {}; p.daycareSlots = []; game.ctx.board.boardConfig = []; });
  await h.menu('Tools', 'Rodar stats (dados)...'); await h.page.locator('.body .near').first().click(); await h.click('Rodar'); await h.says('Dados: 2 usado(s), 0 cópia(s)', 15000);
  assert.deepEqual((await h.calls()).map((c) => c[1].monsterId), ['f2', 'f1']); assert(!(await h.page.locator('.log').innerText()).includes('mudou'));
});
test('grupo: subir tier funciona na hora, com o treino ainda procurando time', {}, async (h) => {
  await useEngine(h); await herd(h); await h.menu('Tools', 'Treinar em grupo...'); await h.click('Começar');
  await h.menu('Tools', 'Masterizar criatura...'); await h.page.locator('select.pick').selectOption('slime'); await h.click('Subir tier'); await h.click('Consumir 2'); await h.says('subiu para o tier 4', 5000);
  assert.equal((await h.calls()).length, 1); assert(!(await h.page.locator('.log').innerText()).includes('Aguarde')); await h.click('STOP');
}, { teamSeconds: 60 });
test('evolução: sobe o tier sozinha com o autoplay rodando, e a venda não leva as cópias', { board: { mode: 'autoplay' } }, async (h) => {
  await useEngine(h); await herd(h, []); await h.page.evaluate(() => { game.ctx.board.boardConfig = [{ type: 'player', databaseId: 'urso' }]; }); await h.menu('Tools', 'Iniciar batalha'); await h.says('Autoplay iniciado'); await h.menu('Options', 'Evolução automática'); await h.menu('Options', 'Venda automática'); await h.page.waitForTimeout(2500); assert.equal((await h.calls()).length, 0);
  await h.page.evaluate(() => { game.ctx.player = { ...game.ctx.player, monsters: [...game.ctx.player.monsters, mon('am2', 1, 16.6, { exp: 5 })] }; }); await h.says('subiu para o tier 4', 9000);
  assert.deepEqual(await h.calls(), [['inventory.upgradeMonsterTier', { upgradingMonsterId: 'slime', sacrificingMonsterIds: ['am1', 'am2'] }]]); assert.equal((await h.game()).session, 'running');
}, { battleMax: 50, sellBelow: 85, protectGenes: 90 });
test('evolução: completa as cópias com dados e nunca mexe em trancada nem em protegida', { player: { inventory: { stamina1: 0, diceManipulator1: 900 } } }, async (h) => {
  await useEngine(h); await h.page.evaluate(() => { const p = game.ctx.player; p.monsters = [mon('main', 1, 17, { exp: 45, tier: 3 }), mon('a', 1, 16.2, { exp: 5, tier: 0 }), mon('b', 1, 8, { exp: 5, tier: 0 }), mon('presa', 1, 8, { exp: 5, tier: 0, locked: true }), mon('alta', 1, 18.4, { exp: 5, tier: 0 })]; p.monsters[4].exp = 1; p.boardConfigs = {}; p.daycareSlots = []; game.ctx.board.boardConfig = []; const f = Math.random; Math.random = () => 0.8 + f() * 0.04; });
  await h.menu('Options', 'Evolução automática'); await h.says('subiu para o tier 4', 20000); const calls = await h.calls();
  assert.deepEqual([...new Set(calls.filter((c) => c[0] === 'inventory.diceManipulator').map((c) => c[1].monsterId))], ['b']); assert.deepEqual(calls.at(-1)[1].sacrificingMonsterIds.sort(), ['a', 'b']);
}, { protectGenes: 90 });
test('venda automática: espécie no tier 4 vende as novas; nas outras, guarda a cópia útil', {}, async (h) => {
  await useEngine(h); await h.page.evaluate(() => { const p = game.ctx.player; p.monsters = [mon('mestre', 1, 17, { exp: 45, tier: 4 }), mon('velha', 1, 10, { exp: 5, tier: 0 }), mon('urso', 2, 15, { exp: 10, tier: 0 })]; p.boardConfigs = {}; p.daycareSlots = []; game.ctx.board.boardConfig = []; });
  await h.menu('Options', 'Venda automática'); await h.page.evaluate(() => { game.ctx.player = { ...game.ctx.player, monsters: [...game.ctx.player.monsters, mon('ratNovo', 1, 14, { exp: 5, tier: 0 }), mon('ratAlto', 1, 18.4, { exp: 5, tier: 0 }), mon('ursoVerde', 2, 10.4, { exp: 5, tier: 0 }), mon('ursoCinza', 2, 5, { exp: 5, tier: 0 })] }; });
  await h.page.waitForFunction(() => game.calls.length >= 2, null, { timeout: 12000 }); await h.page.waitForTimeout(3000); assert.deepEqual((await h.calls()).map((c) => c[1]).sort(), ['ratNovo', 'ursoCinza']);
}, { sellBelow: 60, protectGenes: 90 });
test('pergaminhos: abre sozinho só os amarelos e espera com o bestiário cheio', { player: { monsterContainerTierGold: 0, monsterContainerTierCoin: 0, inventory: { summonScroll4: 1, summonScroll5: 2 } } }, async (h) => {
  await h.page.evaluate(() => { const m = game.ctx.player.monsters; while (m.length < 37) m.push(mon('x' + m.length, 2, 10)); });
  await h.menu('Options', 'Abrir pergaminhos (Exceptional)'); await h.says('Pergaminho Exceptional: Bear'); await h.page.waitForTimeout(4000); assert.deepEqual(await h.calls(), [['inventory.summonScroll', { rarity: 5 }]]);
});
test('venda manual: lista as sobras de espécie no tier 4 e deixa as cópias úteis', {}, async (h) => {
  await useEngine(h); await h.page.evaluate(() => { const p = game.ctx.player; p.monsters = [mon('mestre', 1, 17, { exp: 45, tier: 4 }), mon('sobra', 1, 14, { exp: 5, tier: 0 }), mon('presa', 1, 9, { exp: 5, tier: 0, locked: true }), mon('urso', 2, 15, { exp: 10, tier: 0 }), mon('ursoVerde', 2, 10.4, { exp: 5, tier: 0 }), mon('ursoCinza', 2, 5, { exp: 5, tier: 0 })]; p.boardConfigs = {}; p.daycareSlots = []; game.ctx.board.boardConfig = []; });
  await h.menu('Tools', 'Vender criaturas...'); assert.deepEqual(await h.page.locator('.body .list div').allTextContents(), ['Bear - 25% de genes', 'Rat - 70% de genes']); await h.click('Vender 2'); await h.says('Vendeu 2');
}, { sellBelow: 60, protectGenes: 90 });
test('grupo: no limite de poções, espera a stamina em vez de parar', { stamina: 0, player: { inventory: { stamina1: 9 } } }, async (h) => {
  await useEngine(h); await herd(h); await h.menu('Options', 'Poção automática'); await h.page.waitForFunction(() => game.stamina > 0); await h.page.evaluate(() => { game.stamina = 0; game.draw(); }); await h.menu('Tools', 'Treinar em grupo...'); await h.click('Começar'); await h.says('Espero voltar', 15000);
}, { teamSeconds: 1, potionLimit: 1, potionBelow: 5 });
test('forja: não usa item equipado e não junta sem poeira', {}, async (h) => {
  await useEngine(h); await h.page.evaluate(() => { const p = game.ctx.player; p.equips = [{ id: 'a', gameId: 3, tier: 2, stat: 'ad' }, { id: 'b', gameId: 3, tier: 2, stat: 'ad' }]; p.dust = 0; });
  await h.menu('Tools', 'Melhorar itens...'); assert(await h.page.locator('button.btn', { hasText: /^Melhorar$/ }).isDisabled()); assert.equal((await h.calls()).length, 0);
});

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
      if (cfg) await page.evaluate((c) => localStorage.setItem('bestiarybot-ng', JSON.stringify(c)), cfg);
      // Mesma forma de execução usada pelo SuperMod Loader: new Function + with(context).
      const load = () => page.evaluate((src) => { new Function('context', 'with (context) {\n' + src + '\n}\nreturn context.exports;')({ exports: {} }); }, source);
      await load();
      const h = {
        page, load,
        click: (t) => page.locator('button.btn', { hasText: new RegExp('^' + t + '$') }).click(),
        menu: async (m, ...items) => { await page.locator('.menu > button', { hasText: m }).click(); for (const i of items) await page.locator('.drop button').filter({ has: page.getByText(i, { exact: true }) }).last().click(); },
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
  const filter = process.argv[2];
  const queue = tests.filter((t) => !filter || t.name.includes(filter));
  const total = queue.length;
  await Promise.all(Array.from({ length: Math.max(4, Math.min(10, require("os").cpus().length * 2)) }, async () => { while (queue.length) await runOne(queue.shift()); }));
  await browser.close();
  console.log((total - failed) + ' de ' + total + ' testes passaram');
  process.exit(failed ? 1 : 0);
})();
