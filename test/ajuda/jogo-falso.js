// Página e servidor FALSOS, que imitam o que a documentação descreve. Roda dentro do navegador.
function fakeGame(opts) {
  document.body.innerHTML = '<div title="Stamina"><span><span id="st"></span></span>/360</div>' +
    '<button id="go">Start</button><button id="pause" style="display:none"><svg class="lucide-pause"></svg></button><button id="pular" style="display:none">Pular<span>(<img alt="stamina">' + (opts.preco ?? 2) + ')</span></button>';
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
      if (e.type === 'selectRoomById') { ctx[k].selectedMap.selectedRoom.id = e.roomId; ctx[k].floor = 0; } if (e.type === 'setFloor') ctx[k].floor = e.floor; }
  });
  if (!opts.noState) window.state = { GAME_VERSION: 7, board: part('board'), player: part('player'), gameTimer: part('gameTimer'), daily: part('daily'),
    utils: { ROOMS: [{ id: 'r', type: 'single', isUnlocked: () => true, maxTeamSize: 4, staminaCost: 3, file: { data: { hitboxes: [true, false] } } }, { id: 'boo', type: 'multi' }],
    getEquipment: () => ({ metadata: { name: 'Boots' } }), getBoardMonstersFromRoomId: (id) => { if (id === 'boo') throw new Error('x'); return [{ tileIndex: 85, villain: true, gameId: 1, level: 10, tier: 0, equip: null }]; },
    ROOM_NAME: { r: 'Sewers', boo: 'Boosted' }, getMonster: (id) => ({ metadata: { name: { 1: 'Rat', 2: 'Bear' }[id], baseStats: { hp: 10 } } }), Flags: class { static getNextPlayerFlags(f, on, k) { (window.compradas ||= []).push(k); return f; } isSet(k) { if ((window.compradas || []).includes(k)) return true; if (opts.sem?.includes(k)) return false; return k === 'sandbox' ? !opts.noSandbox : !opts.noGenie; } } } };
  const draw = () => { st.textContent = g.stamina; pause.style.display = ctx.board.autoplay.state === 'running' ? '' : 'none'; };
  g.draw = draw;
  let summons = 0;
  window.fetch = async (url, init) => {
    const proc = /trpc\/(.*)\?/.exec(url)[1];
    const json = JSON.parse(init.body)[0].json;
    if (proc === 'game.loadSession') { g.leituras = (g.leituras || 0) + 1; return { ok: true, status: 200, json: async () => [{ result: { data: { json: { player: JSON.parse(JSON.stringify({ ...ctx.player, ...g.outroAparelho?.(ctx.player) })) } } } }] }; }
    g.calls.push([proc, json]); g.times.push(Date.now());
    if (opts.network) throw new TypeError('rede');
    if (opts.recusa === proc) return { ok: false, status: 400, json: async () => [{ error: { json: { message: 'nope' } } }] };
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
    if (proc === 'inventory.monsterSqueezer') data = { dustDiff: 10 * json.length };
    if (proc === 'game.equipsToDust') data = { dustDiff: 25 * json.length };
    if (proc === 'account.redeemPlayerLevelReward') data = { nextLastLevelReward: ctx.player.lastLevelReward + 1, nextLevelReward: 0, itemKey: 'insightStone5', inventoryDiff: { insightStone5: 1 } };
    if (proc === 'quest.seashell') data = { nextState: { streak: 2, readyAt: Date.now() + 1e8 }, expDiff: 10, itemKey: 'dust', dustDiff: 200 };
    if (proc === 'quest.finishHuntingTask') data = { task: { rank: 4, points: 2, resetAt: 0 }, expDiff: 5, inventoryDiff: { stamina2: 1 }, xmasTokensDiff: 2000 };
    if (proc === 'quest.setNewHuntingTask') data = { rank: 4, points: 2, resetAt: Date.now() + 1e8, gameId: 2, killCount: 0 };
    if (proc === 'quest.xmasCashoutBank') return { ok: true, status: 200, json: async () => [{ result: { data: { json: null } } }] };
    if (proc === 'inventory.monsterStatRune') { const k = { runeHp: 'hp', runeAr: 'armor' }[json.rune]; data = { nextStatValue: ctx.player.monsters.find((x) => x.id === json.monsterId)[k] + 1, inventoryDiff: { [json.rune]: -1 } }; }
    if (proc === 'inventory.insightStone') data = { addedExp: 20, nextExp: 0, inventoryDiff: { insightStone5: -1 } };
    if (proc.startsWith('store.buy')) data = { goldDiff: -15000 };
    if (proc === 'store.buyExtraStaminaPoints') data = { goldDiff: -100 * (ctx.player.extraStaminaPoints + 1), extraStaminaPointsDiff: 1 };
    if (proc === 'game.sellMonster') data = { goldValue: 60 };
    return { ok: true, status: 200, json: async () => [{ result: { data: { json: data } } }] };
  };
  const battle = () => {
    g.battles++; ctx.board.gameStarted = true; ctx.gameTimer = { state: 'initial', currentTick: 0 }; setTimeout(() => { ctx.gameTimer.currentTick = 20; }, 300); if (ctx.board.mode !== 'sandbox') g.stamina -= 3; draw();
    const end = () => {
      pular.style.display = 'none'; ctx.board.gameStarted = false; ctx.gameTimer.state = opts.lose ? 'defeat' : 'victory';
      if (!opts.lose && ctx.player.rooms) ctx.player = { ...ctx.player, rooms: { ...ctx.player.rooms, [ctx.board.selectedMap.selectedRoom.id]: { ...(ctx.board.floor && { floor: Math.max(ctx.board.floor, ctx.player.rooms[ctx.board.selectedMap.selectedRoom.id]?.floor ?? 0) }), count: 1 } } };
      // Como no jogo: no modo manual, a batalha só sai da tela quando as recompensas são fechadas.
      if (ctx.board.mode === 'manual') { ctx.gameTimer = { state: 'initial', currentTick: 105 }; ctx.board = { ...ctx.board, gameStarted: true, openRewards: true, serverResults: { ...(opts.longa && { seed: g.battles }), rewardScreen: { victory: !opts.lose, ...(opts.longa && { roomId: ctx.board.selectedMap.selectedRoom.id, floor: 0, gameTicks: 90, expReward: 1, loot: {} }) } } }; }
      const a = ctx.board.autoplay; if (a.state !== 'initial') a.session.completedRuns++;
      if (a.state === 'running') setTimeout(() => a.state === 'running' && battle(), 1200); // intervalo entre batalhas, como no jogo
      draw();
    };
    // Modo manual: o Pular aparece com a batalha rodando, custa 2 e mostra o resultado na hora.
    const timer = setTimeout(end, opts.longa && ctx.board.mode === 'manual' ? 20000 : 1500);
    if (ctx.board.mode === 'manual') setTimeout(() => { pular.style.display = ''; pular.onclick = () => { g.pulos = (g.pulos || 0) + 1; g.stamina -= 2; clearTimeout(timer); end(); }; }, 100);
  };
  go.onclick = () => { g.starts++; if (ctx.board.mode === 'autoplay') ctx.board.autoplay.state = 'running'; battle(); };
  pause.onclick = () => { g.pauses++; if (!opts.stuck) ctx.board.autoplay.state = 'stopped'; draw(); };
  draw();
}

module.exports = { fakeGame };
