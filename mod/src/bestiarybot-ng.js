// BestiaryBot NG - mod para o Bestiary Arena, com visual inspirado no antigo TibiaBot NG.
//
// O uso de poções, a fusão e o uso de pergaminhos e a venda foram adaptados do
// Bestiary Arena Mod Loader (TheMegafuji, MathiasBynens) e do SuperMod Loader (Muhamad),
// licença MIT. O acesso ao motor de batalha do jogo foi adaptado do Better Board Analyzer, de Orw,
// pela versão que está no SuperMod Loader. Veja THIRD_PARTY_LICENSES.md.
//
// SUPOSIÇÃO = vem do código ou da documentação da comunidade; não confirmado por nós no jogo real.
(function () {
  'use strict';

  const VERSION = '0.10.2';
  const HOST_ID = 'bestiarybot-ng';
  const OWNER = 'BestiaryBot NG';
  const STORE_KEY = 'bestiarybot-ng';
  const TICK_MS = 1000;
  const WAIT_MS = 5000;
  // Intervalo mínimo entre pedidos. É mais lento que os mods da comunidade, de propósito.
  const API_GAP_MS = 1500;
  const POTION_GAP_MS = 3000;
  const FUSE_RATIO = { 1: 4, 2: 3, 3: 2, 4: 2 }; // wiki: Summon Scroll
  const SCROLL_NAMES = ['', 'Crude', 'Ordinary', 'Refined', 'Special', 'Exceptional'];
  const DICE_NAMES = ['', 'Common', 'Uncommon', 'Rare', 'Epic', 'Legendary'];
  const YES_NO = ['Não', 'Sim'];
  const POTION_NAMES = ['', 'Mini', 'Strong', 'Great', 'Ultimate', 'Supreme'];
  const MAX_SELL_EXP = 52251; // mesmo limite do Autoseller: acima disso a criatura já foi treinada

  if (window.__bestiaryBotNG) window.__bestiaryBotNG.cleanup();

  // ---------- configuração ----------

  // [chave, rótulo, padrão, mínimo, máximo]
  const FIELDS = {
    potion: [
      ['potionBelow', 'Beber quando a stamina for menor que', 30, 1, 360],
      ['potionMaxTier', 'Usar poções até o tipo', 3, 1, 5],
      ['potionKeep', 'Guardar de cada tipo', 5, 0, 99999],
      ['potionLimit', 'Máximo de poções por ativação', 10, 1, 1000]
    ],
    fuse: [
      ['fuseMaxTier', 'Juntar até criar o tipo', 5, 2, 5],
      ['fuseKeep', 'Guardar de cada tipo', 0, 0, 99999]
    ],
    scroll: [
      ['scrollTier', 'Tipo do pergaminho', 1, 1, 5],
      ['scrollCount', 'Quantos usar', 5, 1, 500],
      ['openTier', 'Abrir sozinho a partir do tipo', 5, 1, 5],
      ['openMax', 'Máximo aberto por ativação', 30, 1, 1000]
    ],
    sell: [
      ['sellBelow', 'Vender com genes abaixo de (%)', 50, 1, 100],
      ['sellMastered', 'Vender as novas de espécie já no tier 4', 1, 0, 1],
      ['sellKeep', 'Guardar as melhores de cada espécie', 1, 0, 999],
      ['sellLimit', 'Máximo de vendas por ativação', 50, 1, 1000],
      ['protectGenes', 'Nunca vender nem consumir com genes a partir de (%)', 90, 50, 101]
    ],
    shiny: [
      ['shinyTier', 'Gastar pergaminhos até o tier', 3, 1, 5],
      ['shinyMax', 'Máximo de pergaminhos por ativação', 50, 1, 500]
    ],
    battle: [
      ['battleMax', 'Máximo de batalhas (autoplay)', 20, 1, 1000],
      ['battleReserve', 'Reserva de stamina', 0, 0, 9999]
    ],
    clear: [
      ['clearChance', 'Só tentar se vencer pelo menos (%)', 60, 10, 100],
      ['clearTries', 'Tentativas por fase', 3, 1, 20],
      ['clearBattles', 'Máximo de batalhas por ativação', 15, 1, 200]
    ],
    master: [
      ['masterChance', 'Só treinar onde vence pelo menos (%)', 85, 10, 100],
      ['copyChance', 'Para juntar cópias, aceitar a partir de (%)', 60, 10, 100],
      ['masterBattles', 'Máximo de batalhas por ativação', 60, 1, 1000]
    ],
    dice: [
      ['diceCopies', 'Usar dados nas cópias ao masterizar', 1, 0, 1],
      ['diceCopyTier', 'Nas cópias, gastar dados até o tipo', 1, 1, 5],
      ['diceMax', 'Máximo de dados por ativação', 100, 1, 5000]
    ],
    care: [
      ['careSwap', 'Trocar por outra quando chegar ao máximo', 1, 0, 1]
    ],
    team: [
      ['teamSeconds', 'Segundos procurando o melhor time', 40, 1, 600]
    ]
  };
  // Campos que viram uma lista com os nomes do jogo, em vez de um número solto.
  const CHOICES = { potionMaxTier: POTION_NAMES, fuseMaxTier: SCROLL_NAMES, scrollTier: SCROLL_NAMES, shinyTier: SCROLL_NAMES, diceCopies: YES_NO, careSwap: YES_NO, sellMastered: YES_NO, openTier: SCROLL_NAMES, diceCopyTier: DICE_NAMES };
  const defaults = { sellNever: '', scrollWanted: '', left: 80, top: 80 };
  for (const list of Object.values(FIELDS)) for (const [key, , value] of list) defaults[key] = value;

  function loadConfig() {
    const cfg = { ...defaults };
    try {
      const saved = JSON.parse(localStorage.getItem(STORE_KEY)) || {};
      for (const key of Object.keys(defaults)) if (typeof saved[key] === typeof defaults[key]) cfg[key] = saved[key];
      for (const [key, , value, min, max] of Object.values(FIELDS).flat()) {
        if (!Number.isInteger(cfg[key]) || cfg[key] < min || cfg[key] > max) cfg[key] = value;
      }
    } catch (_) { /* configuração ilegível: usa o padrão */ }
    return cfg;
  }
  const cfg = loadConfig();
  const saveConfig = () => { try { localStorage.setItem(STORE_KEY, JSON.stringify(cfg)); } catch (_) { /* sem espaço */ } };

  // ---------- leitura do jogo ----------

  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const contextOf = (name) => {
    try { return globalThis.state?.[name]?.getSnapshot?.()?.context ?? null; } catch (_) { return null; }
  };
  const player = () => contextOf('player');
  const visible = (el) => !!el && el.getClientRects().length > 0;

  // O cabeçalho é o valor que libera o Start; o cálculo serve de reserva.
  function readStamina() {
    const el = document.querySelector('[title="Stamina"]');
    const text = el?.querySelector('span span')?.textContent?.trim();
    if (/^\d+$/.test(text || '')) return Number(text);
    const p = player();
    const max = Number(/\/(\d+)/.exec(el?.textContent || '')?.[1]);
    if (!p || p.staminaWillBeFullAt == null || !max) return null;
    const missing = Math.ceil((p.staminaWillBeFullAt - Date.now()) / 60000);
    return Math.floor(Math.min(max, Math.max(0, max - missing)) + Math.max(0, Number(p.staminaExcessMs) || 0) / 60000);
  }

  function readState() {
    const board = contextOf('board');
    const p = player();
    if (!board || !p) return null;
    const room = board.selectedMap?.selectedRoom;
    const cost = Number(room?.floorRules?.[board.floor ?? 0]?.staminaCost ?? room?.staminaCost);
    return {
      name: p.name ?? '?',
      gold: p.gold ?? null,
      stamina: readStamina(),
      cost: cost > 0 ? cost : null,
      map: globalThis.state.utils?.ROOM_NAME?.[room?.id] ?? room?.id ?? null,
      mode: board.mode ?? null,
      fighting: board.gameStarted === true,
      allies: (board.boardConfig || []).filter((b) => b.type === 'player' || (b.type === 'custom' && !b.villain)).length,
      session: board.autoplay?.state ?? 'initial',
      runs: board.autoplay?.session?.completedRuns ?? 0,
      // Nas batalhas de verdade o cronômetro volta a 'initial' no fim; o resultado fica na tela de recompensas.
      rewards: board.openRewards === true && !!board.serverResults,
      result: board.openRewards === true && board.serverResults ? (board.serverResults.rewardScreen?.victory ? 'victory' : 'defeat') : contextOf('gameTimer')?.state ?? null,
      tick: contextOf('gameTimer')?.currentTick ?? 0
    };
  }

  const sessionActive = (s) => s.mode === 'autoplay' && ['running', 'refilling'].includes(s.session);
  const stock = (key) => Number(player()?.inventory?.[key]) || 0;

  // Só detecta para parar. Nunca clica nem responde à verificação.
  const humanCheckVisible = () =>
    [...document.querySelectorAll('iframe[src*="challenges.cloudflare.com"], .cf-turnstile')].some(visible);

  const findButton = (test) =>
    [...document.querySelectorAll('button')].find((b) => !b.disabled && visible(b) && test(b)) || null;
  const findStart = () => findButton((b) => ['Start', 'Iniciar'].includes(b.textContent.trim()));
  const findPause = () => findButton((b) => b.querySelector('svg.lucide-pause'));

  function speciesName(monster) {
    try { return globalThis.state.utils.getMonster(monster.gameId).metadata.name || '#' + monster.gameId; } catch (_) { return '#' + monster.gameId; }
  }
  const GENES = ['hp', 'ad', 'ap', 'armor', 'magicResist'];
  const genesOf = (m) => (GENES.every((g) => Number.isFinite(m[g])) ? GENES.reduce((sum, g) => sum + m[g], 0) : null);

  const rarityOf = (genes) => (genes >= 80 ? 5 : genes >= 70 ? 4 : genes >= 60 ? 3 : genes >= 50 ? 2 : genes >= 40 ? 1 : 0);
  // Vagas do bestiário (conta do próprio jogo). null = não deu para saber.
  function bestiary() {
    const p = player();
    const size = 40 + 10 * (p?.monsterContainerTierGold + p?.monsterContainerTierCoin);
    return Array.isArray(p?.monsters) && Number.isFinite(size) ? { have: p.monsters.length, size, full: p.monsters.length >= size } : null;
  }

  // ---------- dados: tudo fica só no navegador ----------

  const DATA_KEY = STORE_KEY + '-dados';
  const MAX_BATTLES = 2000;
  const MAX_EVENTS = 500;
  const data = (() => {
    try {
      const saved = JSON.parse(localStorage.getItem(DATA_KEY));
      if (Array.isArray(saved?.batalhas) && Array.isArray(saved?.eventos)) return { batalhas: saved.batalhas, eventos: saved.eventos };
    } catch (_) { /* ilegível: começa do zero */ }
    return { batalhas: [], eventos: [] };
  })();
  function saveData() {
    data.batalhas = data.batalhas.slice(-MAX_BATTLES);
    data.eventos = data.eventos.slice(-MAX_EVENTS);
    const write = () => localStorage.setItem(DATA_KEY, JSON.stringify(data));
    try { write(); } catch (_) {
      data.batalhas = data.batalhas.slice(-Math.ceil(data.batalhas.length / 2)); // sem espaço: solta as mais antigas
      try { write(); } catch (_) { /* fica só na memória */ }
    }
  }
  // Tudo o que sai do bestiário (vendido ou consumido) e o que sai de pergaminho fica registrado.
  function noteEvent(tipo, m) {
    data.eventos.push({ t: Date.now(), tipo, g: m.gameId, q: genesOf(m), n: globalThis.state.utils.expToCurrentLevel?.(m.exp) ?? null, s: m.shiny ? 1 : 0 });
    saveData();
  }

  const tally = { fights: 0, wins: 0 }; // batalhas terminadas desde que o bot abriu
  let pending = null; // batalha em curso: só entra nos dados depois de terminar
  function recordBattle() {
    const board = contextOf('board');
    if (!board || board.mode === 'sandbox') { pending = null; return; }
    const res = board.serverResults;
    const screen = res?.rewardScreen;
    if (screen?.roomId && res.seed !== undefined && res.seed !== pending?.seed && res.seed !== data.batalhas[data.batalhas.length - 1]?.k) {
      if (pending && board.mode === 'autoplay') commitBattle(); // a seguinte já começou
      const room = globalThis.state.utils.ROOMS.find((x) => x.id === screen.roomId);
      pending = { seed: res.seed, screen, cost: Number(room?.floorRules?.[screen.floor ?? 0]?.staminaCost ?? room?.staminaCost) || 0, boosted: contextOf('daily')?.boostedMap?.roomId === screen.roomId };
    }
    const ended = board.openRewards === true || ['victory', 'defeat'].includes(contextOf('gameTimer')?.state) || (!board.gameStarted && board.mode === 'autoplay');
    if (pending && ended) commitBattle();
  }
  function commitBattle() {
    const { seed, screen, cost, boosted } = pending;
    pending = null;
    tally.fights++;
    if (screen.victory) tally.wins++;
    const drop = screen.victory && screen.monsterDrop ? screen.monsterDrop : null;
    const genes = drop?.genes ? genesOf(drop.genes) : null;
    data.batalhas.push({
      k: seed, t: Date.now(), m: screen.roomId, f: screen.floor ?? 0, b: boosted ? 1 : 0, w: screen.victory ? 1 : 0, tk: screen.gameTicks ?? null, c: cost,
      x: screen.expReward || 0, o: screen.loot?.goldAmount || 0,
      ...(drop && { d: { g: drop.gameId, q: genes, s: drop.shiny ? 1 : 0 } }),
      ...(screen.victory && screen.equipDrop && { e: [screen.equipDrop.gameId, screen.equipDrop.tier ?? 0, screen.equipDrop.stat ?? ''] }),
      ...(screen.loot?.droppedItems?.length && { i: screen.loot.droppedItems.map((x) => [x.tooltipKey ?? '?', x.rarityLevel ?? 0, x.amount ?? 1]) })
    });
    saveData();
    if (drop) {
      const name = speciesName(drop);
      if (drop.shiny) log('SHINY! Caiu ' + name + ' shiny ' + (genes ?? '?') + '% em ' + roomName(screen.roomId) + '!', 'good');
      else if (genes >= 70) log('Caiu ' + name + ' ' + RARITY_NAMES[rarityOf(genes)] + ' (' + genes + '%).', 'good');
    }
    if (screen.victory && screen.equipDrop) log('Caiu item: ' + itemName(screen.equipDrop) + '.', 'good');
    if (screen.equipContainerIsFull) log('Arsenal cheio: os itens novos estão se perdendo.', 'bad');
    if (screen.monsterContainerIsFull) log('Bestiário cheio: as criaturas novas estão se perdendo. Venda ou use algumas.', 'bad');
    if (windows.data) windows.data.redraw?.();
  }

  // Resumo por mapa. O boosted fica separado, porque lá as recompensas são outras.
  function roomStats() {
    const map = new Map();
    for (const b of data.batalhas) {
      const key = b.m + (b.b ? '*' : '');
      const s = map.get(key) || { id: b.m, boosted: !!b.b, n: 0, wins: 0, xp: 0, xpWon: 0, gold: 0, stamina: 0, drops: 0 };
      s.n++; s.wins += b.w; s.xp += b.x; s.xpWon += b.w ? b.x : 0; s.gold += b.o; s.stamina += b.c; s.drops += b.d ? 1 : 0;
      map.set(key, s);
    }
    return map;
  }

  // ---------- chances ----------

  // Genes de um drop: 5 dados de 20. Em cada um valem dois lançamentos e fica o menor, menos em N deles.
  // N é 5 no boosted; fora dele, 1 a 5 conforme o nível do inimigo passa de 30, 35, 40, 45 e 50.
  // Fonte: código do jogo e lógica do servidor documentada pela comunidade.
  const geneTables = [];
  function geneOdds(level, boosted) {
    const best = boosted ? 5 : level < 30 ? 0 : Math.min(5, Math.floor((level - 30) / 5) + 1);
    if (geneTables[best]) return geneTables[best];
    let sum = [1];
    for (let n = 0; n < 5; n++) {
      const next = Array(sum.length + 20).fill(0);
      sum.forEach((p, total) => { for (let k = 1; k <= 20; k++) next[total + k] += p * (n < best ? 1 / 20 : (41 - 2 * k) / 400); });
      sum = next;
    }
    const byRarity = [0, 0, 0, 0, 0, 0];
    sum.forEach((p, total) => { byRarity[rarityOf(total)] += p; });
    return (geneTables[best] = byRarity);
  }

  // Fração das vitórias que dão criatura; com poucos dados, supõe que todas dão.
  function dropRate() {
    const wins = data.batalhas.filter((b) => b.w);
    return wins.length >= 20 ? wins.filter((b) => b.d).length / wins.length : 1;
  }

  // SUPOSIÇÃO: o jogo sorteia por igual entre os inimigos do mapa.
  // rarity null = qualquer raridade. Vêm primeiro os abertos com mais chance por stamina.
  function dropSpots(gameId, rarity = null) {
    const { ROOMS, getBoardMonstersFromRoomId } = globalThis.state.utils;
    const boostedId = contextOf('daily')?.boostedMap?.roomId;
    const open = new Set(openRooms().map((x) => x.id));
    const rate = dropRate();
    const spots = [];
    for (const room of ROOMS || []) {
      if (room.type !== 'single' || room.raid || !(room.staminaCost > 0)) continue;
      let pool;
      try { if (room.hidden?.(player())) continue; pool = getBoardMonstersFromRoomId(room.id).filter((v) => v.villain !== false); } catch (_) { continue; }
      const boosted = room.id === boostedId;
      const all = [...pool, ...(room.extraMonsterDrops || [])];
      const same = all.filter((v) => v.gameId === gameId);
      if (!same.length) continue;
      const chance = rate * same.reduce((sum, v) => sum + (rarity === null ? 1 : geneOdds(v.level || 0, boosted)[rarity]), 0) / all.length;
      if (chance > 0) spots.push({ room, open: open.has(room.id), boosted, chance, perStamina: chance / room.staminaCost });
    }
    return spots.sort((a, b) => Number(b.open) - Number(a.open) || b.perStamina - a.perStamina);
  }

  const SHINY = { battle: 1e-5, raid: 1e-4, scroll: 0.01 }; // código do jogo (batalha no 1º andar) e loja/wiki (pergaminho)
  const pct = (n) => (n * 100).toLocaleString('pt-BR', { maximumSignificantDigits: 2 }) + '%';
  const big = (n) => (n >= 1e6 ? (n / 1e6).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + ' mi' : n >= 1e4 ? Math.round(n / 1000).toLocaleString('pt-BR') + ' mil' : Math.round(n).toLocaleString('pt-BR'));

  // ---------- pedidos ao servidor ----------

  class Halt extends Error {} // interrompe a tarefa atual com um motivo legível
  class Stuck extends Halt {} // só esta criatura não tem como avançar; na fila, passa para a próxima

  let epoch = 0; // PARAR aumenta este número e invalida tudo o que está em andamento
  let nextCallAt = 0;
  let busy = false; // uma tarefa por vez
  let doing = ''; // o que ela está fazendo agora, para mostrar na janela principal

  const checkEpoch = (mine) => { if (mine !== epoch) throw new Halt('Parado.'); };

  // Mesmos pedidos que os mods da comunidade fazem, usando a sessão já aberta no navegador.
  // Nunca repete um pedido: se a resposta se perde, a ação pode já ter acontecido.
  async function api(procedure, json, mine) {
    while (Date.now() < nextCallAt) { await sleep(Math.min(200, nextCallAt - Date.now())); checkEpoch(mine); }
    checkEpoch(mine);
    if (humanCheckVisible()) throw new Halt('Verificação humana na tela. Resolva você mesmo.');
    nextCallAt = Date.now() + API_GAP_MS;
    let response;
    let body = null;
    try {
      response = await fetch('/api/trpc/' + procedure + '?batch=1', {
        method: 'POST',
        credentials: 'include',
        headers: { 'content-type': 'application/json', 'X-Game-Version': String(globalThis.state?.GAME_VERSION ?? '1') },
        body: JSON.stringify({ 0: { json } })
      });
      body = await response.json().catch(() => null);
    } catch (_) {
      throw new Halt('Falha de rede. Recarregue o jogo para conferir o que aconteceu.');
    }
    if (response.status === 429) {
      nextCallAt = Date.now() + 60000;
      throw new Halt('O jogo pediu para ir mais devagar (429). Espere um minuto.');
    }
    const data = body?.[0]?.result?.data?.json;
    if (!response.ok || body?.[0]?.error || data == null) {
      const why = body?.[0]?.error?.json?.message;
      throw new Halt('O jogo recusou o pedido' + (why ? ': ' + String(why).slice(0, 80) : ' (' + response.status + ')') + '.');
    }
    return data;
  }

  const updatePlayer = (fn) => globalThis.state.player.send({ type: 'setState', fn });

  function applyInventory(prev, diff, questLogDiff) {
    const inventory = { ...prev.inventory };
    for (const [key, change] of Object.entries(diff || {})) inventory[key] = Math.max(0, (inventory[key] || 0) + Number(change || 0));
    return { ...prev, inventory, ...(questLogDiff && { questLog: { ...prev.questLog, ...questLogDiff } }) };
  }

  function hasFlag(name) {
    try { return new globalThis.state.utils.Flags(player().flags).isSet(name) === true; } catch (_) { return false; }
  }

  // Executa uma tarefa por vez e devolve true se ela terminou bem.
  // Ações curtas que você confirmou na janela não esperam o treino nem a procura de time: rodam junto.
  // Cada uma confere de novo as criaturas antes de pedir ao jogo, e os pedidos continuam um por vez.
  let quick = false;
  async function runQuick(name, fn) {
    const mine = epoch;
    while (quick) { await sleep(200); if (mine !== epoch) return false; } // uma por vez, na ordem dos cliques
    quick = true;
    try {
      if (!player()) throw new Halt('Estado do jogo indisponível.');
      await fn(mine);
      return true;
    } catch (error) {
      if (!(error instanceof Halt)) console.error('[BestiaryBot NG]', error);
      if (mine === epoch) log(name + ': ' + (error instanceof Halt ? error.message : 'erro inesperado, veja o console.'), 'bad');
      return false;
    } finally {
      quick = false;
      refresh();
    }
  }

  // Dentro de uma tarefa longa: espera a vez para não mexer nas criaturas junto com um automático.
  async function exclusive(mine, fn) {
    while (quick) { await sleep(200); checkEpoch(mine); }
    quick = true;
    try { return await fn(); } finally { quick = false; }
  }
  // Entre procurar o time e começar a luta, os automáticos não mexem nas criaturas. Com a batalha rodando, o time
  // já está no mapa e fica protegido, então o resto do inventário pode ser cuidado.
  const herdFree = () => !busy || run.phase !== 'idle';

  async function runTask(name, fn) {
    if (busy) { log('Aguarde: ' + (doing || 'outra tarefa') + ' em andamento. STOP cancela.', 'warn'); return false; }
    busy = true;
    doing = name;
    const mine = epoch;
    try {
      if (!player()) throw new Halt('Estado do jogo indisponível.');
      await fn(mine);
      return true;
    } catch (error) {
      if (!(error instanceof Halt)) console.error('[BestiaryBot NG]', error);
      if (mine === epoch) log(name + ': ' + (error instanceof Halt ? error.message : 'erro inesperado, veja o console.'), 'bad');
      return false;
    } finally {
      busy = false;
      refresh();
    }
  }

  // ---------- poção de stamina ----------

  const count = { dice: 0, potion: 0, sold: 0, gold: 0, fused: 0, scrolls: 0 };

  function nextPotion() {
    for (let tier = 1; tier <= cfg.potionMaxTier; tier++) if (stock('stamina' + tier) > cfg.potionKeep) return tier;
    return null;
  }

  async function drinkPotion(mine) {
    const tier = nextPotion();
    if (!tier) throw new Halt('Sem poções dentro das suas regras.');
    const data = await api('inventory.staminaPotion', { rarity: tier, amount: 1 }, mine);
    nextCallAt = Date.now() + POTION_GAP_MS;
    updatePlayer((prev) => {
      const next = applyInventory(prev, data.inventoryDiff, data.questLogDiff);
      if (data.nextStaminaWillBeFullAt) next.staminaWillBeFullAt = data.nextStaminaWillBeFullAt;
      if (Number.isFinite(Number(data.staminaExcessMsDiff))) {
        next.staminaExcessMs = Math.max(0, (prev.staminaExcessMs || 0) + Number(data.staminaExcessMsDiff));
      }
      return next;
    });
    count.potion++;
    log('Poção ' + POTION_NAMES[tier] + ' usada' + (data.pointsRestored ? ': +' + data.pointsRestored + ' de stamina.' : '.'), 'good');
  }

  // ---------- pergaminhos ----------

  // Devolve as fusões possíveis agora, do tier menor para o maior, contando o que cada uma gera.
  function planFusions() {
    const plan = [];
    let made = 0;
    for (let tier = 1; tier < cfg.fuseMaxTier; tier++) {
      const amount = Math.floor(Math.max(0, stock('summonScroll' + tier) + made - cfg.fuseKeep) / FUSE_RATIO[tier]);
      if (amount > 0) plan.push({ tier, amount, uses: amount * FUSE_RATIO[tier] });
      made = amount;
    }
    return plan;
  }

  // O Hy'genie só acelera: junta várias de uma vez. Sem ele, é uma fusão por pedido, como no inventário.
  const hasGenie = () => hasFlag('genie');

  async function fuseScrolls(mine) {
    const genie = hasGenie();
    for (let tier = 1; tier < cfg.fuseMaxTier; tier++) {
      const amount = Math.floor(Math.max(0, stock('summonScroll' + tier) - cfg.fuseKeep) / FUSE_RATIO[tier]);
      if (!amount) continue;
      let done = 0;
      try {
        while (done < amount) {
          // Confere o estoque de novo: você pode ter usado pergaminhos enquanto isso.
          if (stock('summonScroll' + tier) - cfg.fuseKeep < FUSE_RATIO[tier]) break;
          const data = genie
            ? await api('inventory.useGenie', { type: 'summonScroll', rarityLevel: tier, fusedAmount: amount }, mine)
            : await api('inventory.fuseSummonScrolls', { rarity: tier }, mine);
          if (!data.inventoryDiff) throw new Halt('Resposta inesperada na fusão. Recarregue o jogo.');
          updatePlayer((prev) => applyInventory(prev, data.inventoryDiff));
          done += genie ? amount : 1;
        }
      } finally {
        count.fused += done;
        if (done) log('Juntou ' + done * FUSE_RATIO[tier] + ' ' + SCROLL_NAMES[tier] + ' em ' + done + ' ' + SCROLL_NAMES[tier + 1] + '.', 'good');
      }
    }
  }

  const splitNames = (text) => text.split(',').map((x) => x.trim().toLowerCase()).filter(Boolean);

  // Usa um pergaminho e devolve a criatura que saiu.
  async function summon(tier, label, mine) {
    if (bestiary()?.full) throw new Halt('Bestiário cheio. Libere espaço antes de usar pergaminhos.');
    const reply = await api('inventory.summonScroll', { rarity: tier }, mine);
    const monster = reply.summonedMonster;
    updatePlayer((prev) => {
      const next = applyInventory(prev, reply.inventoryDiff, reply.questLogDiff);
      if (monster) next.monsters = [...prev.monsters, monster];
      return next;
    });
    count.scrolls++;
    if (!monster) throw new Halt('Resposta inesperada do pergaminho. Recarregue o jogo.');
    noteEvent('pergaminho', monster);
    log(label + ': ' + speciesName(monster) + ' ' + (genesOf(monster) ?? '?') + '%' + (monster.shiny ? ' SHINY!' : ''), monster.shiny ? 'good' : '');
    return monster;
  }

  async function useScrolls(mine) {
    const tier = cfg.scrollTier;
    const wanted = splitNames(cfg.scrollWanted);
    for (let i = 0; i < cfg.scrollCount; i++) {
      if (!stock('summonScroll' + tier)) { log('Acabaram os pergaminhos ' + SCROLL_NAMES[tier] + '.', 'warn'); return; }
      const monster = await summon(tier, 'Pergaminho ' + (i + 1) + '/' + cfg.scrollCount, mine);
      if (monster.shiny) { log('Shiny encontrado. Parei de usar pergaminhos.', 'good'); return; }
      if (wanted.includes(speciesName(monster).toLowerCase())) { log('Saiu ' + speciesName(monster) + ', que você procurava. Parei.', 'good'); return; }
    }
  }

  const shinyScrolls = () => {
    let total = 0;
    for (let tier = 1; tier <= cfg.shinyTier; tier++) total += stock('summonScroll' + tier);
    return total;
  };
  async function huntShiny(mine) {
    let used = 0;
    for (let tier = 1; tier <= cfg.shinyTier; tier++) {
      while (stock('summonScroll' + tier)) {
        if (used >= cfg.shinyMax) return log('Limite de ' + cfg.shinyMax + ' pergaminhos atingido, sem shiny.', 'warn');
        used++;
        const monster = await summon(tier, SCROLL_NAMES[tier] + ' (' + used + 'º)', mine);
        if (monster.shiny) return log('SHINY ENCONTRADO: ' + speciesName(monster) + ', no ' + used + 'º pergaminho!', 'good');
      }
    }
    log('Acabaram os pergaminhos: ' + used + ' usado(s), sem shiny desta vez.', 'warn');
  }

  // ---------- venda ----------

  // Criaturas no mapa, em times salvos ou na creche.
  function inUseIds(p) {
    const inUse = new Set();
    for (const b of contextOf('board')?.boardConfig || []) for (const id of [b.databaseId, b.monsterId, b.id]) if (id != null) inUse.add(String(id));
    for (const setup of Object.values(p.boardConfigs || {})) for (const b of setup || []) if (b?.monsterId != null) inUse.add(String(b.monsterId));
    for (const slot of p.daycareSlots || []) if (slot?.monsterId != null) inUse.add(String(slot.monsterId));
    return inUse;
  }

  // onlyIds: limita a venda a essas criaturas (usado pela venda automática).
  // below: limite de genes; as sobras da maestria usam 101, porque o critério delas é outro.
  function sellable(onlyIds, below = cfg.sellBelow) {
    const p = player();
    if (!p || !Array.isArray(p.monsters)) return [];
    const inUse = inUseIds(p);

    // As N melhores de cada espécie ficam, contando todas as que você tem.
    const best = new Set();
    const bySpecies = new Map();
    for (const m of p.monsters) if (genesOf(m) !== null) bySpecies.set(m.gameId, [...(bySpecies.get(m.gameId) || []), m]);
    for (const list of bySpecies.values()) {
      list.sort((a, b) => genesOf(b) - genesOf(a) || (b.exp || 0) - (a.exp || 0));
      list.slice(0, cfg.sellKeep).forEach((m) => best.add(String(m.id)));
    }
    const never = splitNames(cfg.sellNever);
    return p.monsters.filter((m) => {
      const id = String(m.id);
      const genes = genesOf(m);
      return m.id != null && genes !== null && genes < Math.min(below, cfg.protectGenes) &&
        !m.locked && !m.shiny && !m.metadata?.shiny && !m.awaken && !m.awakened &&
        !(Number(m.tier) >= 5) && !m.equipId && !(Number(m.exp) >= MAX_SELL_EXP) &&
        !inUse.has(id) && !best.has(id) && !never.includes(speciesName(m).toLowerCase()) &&
        (!onlyIds || onlyIds.has(id));
    });
  }

  const daycareKnown = () => Array.isArray(player()?.daycareSlots);

  // ids: exatamente as criaturas mostradas na prévia (ou as novas, na venda automática).
  async function sellCreatures(ids, limit, mine, below) {
    let sold = 0;
    let gold = 0;
    try {
      for (const id of ids) {
        if (sold >= limit) break;
        // As regras são conferidas de novo antes de cada venda.
        const monster = sellable(new Set([id]), below)[0];
        if (!monster) continue;
        const data = await api('game.sellMonster', monster.id, mine);
        if (data.goldValue == null) throw new Halt('Resposta inesperada na venda. Recarregue o jogo.');
        updatePlayer((prev) => ({
          ...prev,
          gold: (prev.gold || 0) + Number(data.goldValue),
          monsters: prev.monsters.filter((m) => m.id !== monster.id),
          // Mantém a lista de vendidas do jogo, de onde dá para recomprar.
          ...(Array.isArray(prev.soldMonsters) && { soldMonsters: [{ ...monster, soldAt: Date.now() }, ...prev.soldMonsters].slice(0, 100) })
        }));
        noteEvent('venda', monster);
        sold++;
        gold += Number(data.goldValue);
      }
    } finally {
      count.sold += sold;
      count.gold += gold;
      if (sold) log('Vendeu ' + sold + ' criatura(s) por ' + gold + ' gold.', 'good');
    }
    return sold;
  }

  // ---------- batalha: aperta o Start e a pausa do próprio jogo ----------

  const run = { phase: 'idle', mode: null, control: false, fresh: false, last: null, until: null, runs: 0 }; // idle | starting | watching | stopping

  function battleBlocker(s) {
    if (humanCheckVisible()) return 'Há uma verificação humana na tela. Resolva você mesmo.';
    if (!s) return 'Estado do jogo indisponível.';
    if (testing) return 'Aguarde o fim do teste no sandbox.';
    if (!['sandbox', 'manual', 'autoplay'].includes(s.mode)) return 'Modo de jogo desconhecido.';
    if (s.fighting || sessionActive(s)) return 'Já existe uma batalha em andamento.';
    if (!s.allies) return 'Coloque suas criaturas no mapa antes.';
    if (s.mode !== 'sandbox') {
      if (cfg.battleReserve > 0 && (s.stamina === null || s.cost === null)) return 'Não consegui ler a stamina para garantir a reserva.';
      if (s.stamina !== null && s.cost !== null && s.stamina - s.cost < cfg.battleReserve) return 'A stamina ficaria abaixo da reserva.';
    }
    if (s.mode === 'autoplay' && window.AutoplayManager?.isControlledByOther?.(OWNER)) return 'Outro mod está controlando o autoplay.';
    if (!findStart()) return 'Botão Start/Iniciar não encontrado ou desativado.';
    return null;
  }

  function endBattle(text, level) {
    if (run.control) window.AutoplayManager?.releaseControl?.(OWNER);
    Object.assign(run, { phase: 'idle', mode: null, control: false, until: null });
    log(text, level);
  }

  // until: no autoplay, para quando esta função devolver true.
  // max: limite só desta ativação, além do geral.
  async function startBattle(until = null, max = Infinity) {
    if (run.phase !== 'idle') return;
    const s = readState();
    const problem = battleBlocker(s);
    if (problem) return log(problem, 'bad');
    if (s.mode === 'autoplay' && window.AutoplayManager?.requestControl) {
      if (!window.AutoplayManager.requestControl(OWNER)) return log('Outro mod está controlando o autoplay.', 'bad');
      run.control = true;
    }
    Object.assign(run, { phase: 'starting', mode: s.mode, fresh: false, last: null, runs: 0 });
    run.until = until;
    run.max = Math.min(cfg.battleMax, max);
    findStart().click(); // um clique só; nunca é repetido
    const deadline = Date.now() + WAIT_MS;
    while (Date.now() < deadline) {
      await sleep(100);
      if (run.phase !== 'starting') return;
      const now = readState();
      if (now && (now.fighting || sessionActive(now))) {
        run.phase = 'watching';
        return log(s.mode === 'autoplay' ? 'Autoplay iniciado.' : 'Batalha iniciada (' + s.mode + ').', 'good');
      }
    }
    endBattle('Cliquei em Start, mas o jogo não iniciou. Não vou repetir.', 'bad');
  }

  async function stopBattle(reason) {
    if (run.phase === 'stopping') return;
    run.phase = 'stopping';
    const begin = Date.now();
    let clicked = false;
    while (Date.now() - begin < WAIT_MS) {
      const s = readState();
      if (s && s.mode !== 'autoplay') return endBattle(reason + (s.fighting ? ' A batalha atual termina sozinha.' : ''), 'warn');
      // A espera cobre o PARAR apertado logo após o clique em Start.
      if (s && !sessionActive(s) && (clicked || Date.now() - begin > 1500)) return endBattle(reason, 'warn');
      if (s && sessionActive(s) && !clicked) {
        const pause = findPause();
        if (pause) { pause.click(); clicked = true; } // uma vez só: outro clique poderia retomar
      }
      await sleep(100);
      if (run.phase !== 'stopping') return;
    }
    endBattle('NÃO CONSEGUI PAUSAR o autoplay. Pause pelo botão do próprio jogo.', 'bad');
  }

  function watchBattle(s) {
    if (run.phase !== 'watching') return;
    if (!s) return stopBattle('Estado do jogo sumiu.');
    run.runs = Math.max(run.runs, s.runs);
    if (s.mode !== run.mode) return endBattle('Você trocou o modo de jogo. Parei de acompanhar.', 'warn');
    if (s.mode !== 'autoplay') {
      if (s.result === 'initial') run.fresh = true; // o resultado da batalha anterior já saiu da tela
      if (!s.fighting || s.rewards || (run.fresh && s.result !== 'initial')) {
        run.last = s.result;
        endBattle('Batalha encerrada: ' + ({ victory: 'vitória', defeat: 'derrota' }[s.result] || 'sem resultado') + '.', 'good');
      }
      return;
    }
    if (sessionActive(s) && run.until?.()) return stopBattle('Meta atingida.');
    if (!sessionActive(s)) return endBattle('Autoplay encerrado pelo jogo após ' + s.runs + ' batalha(s).', 'warn');
    // Pausar deixa a batalha atual terminar. A pausa sai com a última já em curso:
    // no intervalo entre duas batalhas, ela impediria a última de começar.
    if (s.runs >= run.max || (s.runs === run.max - 1 && s.fighting && s.result === 'initial' && s.tick >= 16)) return stopBattle('Limite de ' + run.max + ' batalha(s).');
    if (cfg.battleReserve > 0 && (s.stamina === null || s.cost === null)) return stopBattle('Leitura de stamina perdida.');
    // Com a poção automática ligada, ela repõe a stamina; a reserva continua valendo.
    if (s.stamina !== null && s.cost !== null && cfg.battleReserve > 0 && s.stamina - s.cost < cfg.battleReserve) return stopBattle('Reserva de stamina.');
  }

  // ---------- motor de batalha do próprio jogo ----------

  // Roda batalhas inteiras em memória com as classes do jogo, sem tela, sem servidor e sem gastar nada.
  // Os nomes minificados mudam entre versões; se algo não bater, lança erro e o mod usa a estimativa antiga.
  let engineCache = null;
  function engine() {
    if (engineCache) return engineCache;
    const utils = globalThis.state.utils;
    const chunks = globalThis.webpackChunk_N_E;
    const fail = () => { throw new Halt('Motor de batalha do jogo não encontrado.'); };
    if (!chunks?.push) fail();
    let load;
    const probe = [['bestiarybot-' + Math.random()], {}, (x) => { load = x; }];
    chunks.push(probe);
    if (chunks.indexOf(probe) !== -1) chunks.splice(chunks.indexOf(probe), 1);
    if (!load?.m) fail();
    const text = (fn) => Function.prototype.toString.call(fn);
    const find = (words, valid) => {
      for (const [id, factory] of Object.entries(load.m)) {
        const code = text(factory);
        if (!words.every((w) => code.includes(w))) continue;
        const found = load(id);
        if (valid(found)) return found;
      }
      return fail();
    };
    const pick = (words, valid) => Object.values(find(words, (m) => Object.values(m).some(valid))).find(valid);
    const Base = pick(['this.serverPlay=', 'this.spawnMonster='], (v) => typeof v === 'function' && text(v).includes('this.tickEngine='));
    const World = pick(['super({...', 'resolveMonster:', 'resolveEquipment:'], (v) => typeof v === 'function' && Object.getPrototypeOf(v) === Base);
    const rules = find([text(utils.expToCurrentLevel)], (m) => Object.values(m).includes(utils.expToCurrentLevel));
    const maps = find(['floorFiles:', 'maxGameDurationTicks:'], (m) => Object.values(m).includes(utils.ROOMS) && typeof m.aD === 'function');
    const ranks = find(['aliveCount:', 'maxTeamSize:', '"S+"'], (m) => typeof m.yk === 'function' && typeof m.tE === 'function');
    const tiers = find(['sacrificeCount:', 'Invalid current tier'], (m) => typeof m.DG === 'function');
    const caps = [rules.nbd, rules.nb].find((v) => v?.maxByTier)?.maxByTier;
    const isAwaken = [rules.jsQ, rules.js].find((v) => typeof v === 'function');
    const rarity = find(['"rarity-5"', '"rarity-1"'], (m) => typeof m._e === 'function')._e;
    if (!rules.Fc || !caps || !isAwaken) fail();

    // Só o primeiro andar.
    function arena(roomId) {
      const room = maps.aD({ roomId, floor: 0 });
      const villains = utils.getBoardMonstersFromRoomId(roomId).filter((v) => v.villain !== false).map((v) => ({
        ...v, tier: tiers.DG({ floor: 0, level: v.level }), genes: { ...rules.Fc }, awaken: false, equip: v.equip ? { ...v.equip } : null
      }));
      const { hitboxes, blocked } = room.file.data;
      const taken = new Set([...(blocked || []), ...villains.map((v) => v.tileIndex)]);
      return {
        roomId, villains, file: room.file, maxTeam: room.maxTeamSize, maxTicks: room.maxGameDurationTicks,
        tiles: hitboxes.map((h, i) => (h || taken.has(i) ? -1 : i)).filter((i) => i >= 0)
      };
    }
    function ally(m) {
      const tier = m.tier ?? 0;
      return {
        gameId: m.gameId, villain: false, genes: Object.fromEntries(GENES.map((g) => [g, m[g]])), tier, shiny: m.shiny,
        level: Math.min(utils.expToCurrentLevel(m.exp), caps[tier]), direction: 'south', nickname: null, awaken: isAwaken(tier)
      };
    }
    // team: [{ m, e, tile }], com m e e vindos do estado do jogador.
    function fight(place, team, seed) {
      const pieces = [...place.villains, ...team.map(({ m, e, tile }) => ({
        ...ally(m), tileIndex: tile, equip: e ? { gameId: e.gameId, tier: e.tier, stat: e.stat, id: e.id } : null
      }))].sort((a, b) => Number(b.villain) - Number(a.villain) || a.tileIndex - b.tileIndex);
      const world = new World({ seed, floor: 0, maxDurationTicks: place.maxTicks, perfMode: true, sandbox: true });
      let winner = null;
      let off;
      try {
        world.setupGameMap(place.roomId, place.file);
        for (const piece of pieces) world.spawnMonster({ ...piece, genes: { ...piece.genes } }).tags.add('playerMonster');
        const foes = [...world.grid.actors].filter((a) => a.villany.wasSpawnVillain);
        off = world.onGameEnd.once((side) => { winner = side; });
        world.onGameStart.publish();
        for (let i = 0; !winner; i++) {
          if (i > place.maxTicks + 1000) throw new Halt('A simulação não terminou.');
          world.tickEngine._advanceTick();
        }
        let alive = 0;
        for (const a of world.grid.actors) if (!a.villany.wasSpawnVillain && a.hp.isAlive && a.tags.has('playerMonster')) alive++;
        const won = winner === 'nonVillains';
        const total = foes.reduce((sum, a) => sum + a.hp.max, 0);
        const left = foes.reduce((sum, a) => sum + (a.hp.isAlive ? a.hp.getPercent() * a.hp.max : 0), 0);
        return {
          won, alive, ticks: world.tickEngine.getCurrentTick(), foesLeft: total ? left / total : 0,
          rank: won ? ranks.yk({ aliveCount: alive, maxTeamSize: place.maxTeam, playerTeamSize: team.length }) + world.calculateExtraRankPoints() : 0
        };
      } finally {
        off?.();
        world.unsubscribeTickEngine?.();
      }
    }
    engineCache = { arena, fight, caps, rarity: (genes) => rarity(genes) ?? 0 };
    return engineCache;
  }

  const pause = () => new Promise((resolve) => {
    const channel = new MessageChannel(); // não sofre o atraso dos timers quando a aba está escondida
    channel.port1.onmessage = () => { channel.port1.close(); resolve(); };
    channel.port2.postMessage(0);
  });

  const SEARCH_GOALS = {
    rank: (f, a) => 20 * f.rank + 10 * (1 - f.ticks / a.maxTicks),
    velocidade: (f, a) => 300 * (1 - f.ticks / a.maxTicks),
    seguranca: (f, a) => 100 * f.alive / a.maxTeam + 10 * (1 - f.ticks / a.maxTicks)
  };
  const SCREEN_SEEDS = 3;
  const RACE_SEEDS = 12; // quem vence todas as primeiras é posto à prova em mais batalhas, para não ser só sorte
  const TEAMS_KEY = STORE_KEY + '-times'; // melhores times já achados, por mapa
  const loadTeams = () => { try { return JSON.parse(localStorage.getItem(TEAMS_KEY)) || {}; } catch (_) { return {}; } };
  const FINAL_SEEDS = 20;
  const randomSeed = () => Math.floor(Math.random() * 2147483647);

  // Procura o melhor time lutando de verdade no motor do jogo: muda criatura, item e casa e guarda o que melhora.
  // learners: ids das que precisam de XP; aí vale o time que vence levando o máximo delas.
  // must: criatura obrigatória no time. quick: para assim que um time vencer todas as batalhas de triagem.
  async function searchTeams(roomId, goal, onProgress, mine, { seconds = cfg.teamSeconds, must = null, quick = false, learners = null } = {}) {
    const sim = engine();
    const p = player();
    const place = sim.arena(roomId);
    const inDaycare = new Set((p.daycareSlots || []).map((d) => String(d?.monsterId)));
    // O jogo não aceita a mesma espécie duas vezes; de cada uma vai só a mais forte.
    const strongest = new Map();
    for (const m of p.monsters) {
      if (genesOf(m) === null || !Number.isFinite(m.exp) || inDaycare.has(String(m.id))) continue;
      const power = (x) => globalThis.state.utils.expToCurrentLevel(x.exp) * (100 + genesOf(x));
      const name = speciesName(m).replace('Barrel ', '');
      if (!strongest.has(name) || power(m) > power(strongest.get(name))) strongest.set(name, m);
    }
    if (learners) for (const m of p.monsters) if (learners.has(m.id) && !inDaycare.has(String(m.id))) strongest.set(speciesName(m).replace('Barrel ', ''), m);
    if (must) strongest.set(speciesName(must).replace('Barrel ', ''), must);
    const creatures = [...strongest.values()];
    const students = learners ? creatures.filter((m) => learners.has(m.id)) : [];
    const items = [null, ...new Map(p.equips.map((e) => [e.gameId + '|' + e.tier + '|' + e.stat, e])).values()];
    if (!creatures.length || !place.tiles.length) throw new Halt('Não há criaturas ou casas livres para calcular.');

    const any = (list) => list[Math.floor(Math.random() * list.length)];
    const legal = (t) => t.length > 0 && (!must || t.some((x) => x.m === must)) && t.length <= place.maxTeam && new Set(t.map((x) => x.m)).size === t.length &&
      new Set(t.map((x) => x.tile)).size === t.length && new Set(t.map((x) => x.e).filter(Boolean)).size === t.filter((x) => x.e).length;
    const anyone = () => any(students.length && Math.random() < 0.7 ? students : creatures);
    const fresh = () => ({ m: anyone(), e: any(items), tile: any(place.tiles) });
    // Casas perto da atual, para ajustar a posição aos poucos.
    const near = (tile) => {
      const close = place.tiles.filter((x) => x !== tile && Math.abs(Math.floor(x / 15) - Math.floor(tile / 15)) <= 2 && Math.abs((x % 15) - (tile % 15)) <= 2);
      return close.length ? any(close) : any(place.tiles);
    };
    function mutate(team) {
      const t = team.map((x) => ({ ...x }));
      for (let n = 1 + Math.floor(Math.random() * 2); n > 0; n--) {
        const a = any(t);
        const b = any(t);
        const kind = Math.random();
        if (t.length < place.maxTeam && kind < 0.3) t.push(fresh());
        else if (kind < 0.35 && t.length > 1) t.splice(t.indexOf(a), 1);
        else if (kind < 0.55) a.m = anyone();
        else if (kind < 0.75) a.e = any(items);
        else if (kind < 0.9) a.tile = near(a.tile);
        else if (kind < 0.95) [a.tile, b.tile] = [b.tile, a.tile];
        else [a.e, b.e] = [b.e, a.e];
      }
      return t;
    }
    const seeds = Array.from({ length: RACE_SEEDS }, randomSeed);
    let fights = 0;
    let sliceEnd = 0;
    async function score(team, list) {
      const all = [];
      for (const seed of list) {
        if (performance.now() > sliceEnd) { await pause(); checkEpoch(mine); sliceEnd = performance.now() + 12; }
        all.push(sim.fight(place, team, seed));
        fights++;
      }
      const share = learners ? team.filter((x) => learners.has(x.m.id)).length / place.maxTeam : 0;
      const value = (f) => learners ? (f.won ? 200 + 800 * share + 5 * (1 - f.ticks / place.maxTicks) : 150 * (1 - f.foesLeft)) : (f.won ? 1000 + SEARCH_GOALS[goal](f, place) : 400 * (1 - f.foesLeft));
      return { points: all.reduce((sum, f) => sum + value(f), 0) / all.length, all };
    }

    const KEEP = 12;
    let best = []; // os melhores, um por combinação de espécies
    const group = (t) => t.map((x) => x.m.id).sort().join('+');
    const keyOf = (t) => t.map((x) => x.m.id + '/' + (x.e?.id ?? '') + '/' + x.tile).sort().join('+');
    const tried = new Set();
    async function consider(team) {
      if (!legal(team) || tried.has(keyOf(team))) return;
      tried.add(keyOf(team));
      const first = await score(team, seeds.slice(0, 1));
      const bar = best.find((x) => x.group === group(team))?.points ?? (best.length < KEEP ? -1 : best[best.length - 1].points);
      if (first.points < bar - 60) return;
      let { points, all } = await score(team, seeds.slice(0, SCREEN_SEEDS));
      if (points <= bar - 60) return;
      if (all.every((f) => f.won)) ({ points } = await score(team, seeds));
      if (points <= bar) return;
      best = [...best.filter((x) => x.group !== group(team)), { team, points, group: group(team) }].sort((a, b) => b.points - a.points).slice(0, KEEP);
    }
    // Começa também pelos times que já existem: o que está no mapa, o que você salvou e os que o bot já achou aqui.
    const byId = (list, id) => list.find((x) => String(x.id) === String(id));
    const onBoard = roomNow()?.id === roomId ? (contextOf('board').boardConfig || []).filter((b) => b.type === 'player').map((b) => ({ monsterId: b.databaseId, equipId: b.equipId, tileIndex: b.tileIndex })) : [];
    for (const setup of [onBoard, p.boardConfigs?.[roomId + '-0'] || [], ...(loadTeams()[roomId] || [])]) {
      const team = setup.map((b) => ({ m: byId(p.monsters, b.monsterId), e: b.equipId ? byId(p.equips, b.equipId) ?? null : null, tile: b.tileIndex }));
      if (team.length && team.every((x) => x.m && !inDaycare.has(String(x.m.id)) && place.tiles.includes(x.tile))) await consider(team);
    }

    const begin = Date.now();
    const limit = seconds * 1000;
    while (Date.now() - begin < limit && !(quick && best[0]?.points >= (learners ? 200 + 800 * Math.min(1, students.length / place.maxTeam) : 1000))) {
      // No começo sorteia mais; depois refina os melhores.
      const wild = !best.length || Math.random() < (Date.now() - begin < limit / 5 ? 0.6 : 0.08);
      const team = wild ? Array.from({ length: Math.min(place.maxTeam, creatures.length) }, (_, i) => (must && !i ? { ...fresh(), m: must } : fresh())) : mutate(best[Math.floor(Math.random() ** 2 * best.length)].team);
      await consider(team);
      if (performance.now() > sliceEnd) { await pause(); checkEpoch(mine); sliceEnd = performance.now() + 12; }
      onProgress(Math.min(99, Math.round((Date.now() - begin) / limit * 100)), fights);
    }
    // Sementes novas: a nota final não pode vir das mesmas batalhas que escolheram o time.
    const finalSeeds = Array.from({ length: FINAL_SEEDS }, randomSeed);
    const checked = [];
    for (const { team } of best.slice(0, 6)) checked.push({ team, ...(await score(team, finalSeeds)) });
    checked.sort((a, b) => b.points - a.points);
    if (!must && !learners) try {
      const teams = checked.slice(0, 3).map(({ team }) => team.map((x) => ({ monsterId: x.m.id, equipId: x.e?.id ?? null, tileIndex: x.tile })));
      localStorage.setItem(TEAMS_KEY, JSON.stringify({ ...loadTeams(), [roomId]: teams }));
    } catch (_) { /* sem espaço: só não lembra */ }
    return {
      fights, maxRank: 2 * place.maxTeam - 1,
      teams: checked.slice(0, 3).map(({ team, all }) => {
        const won = all.filter((f) => f.won);
        return {
          vitoria: won.length / all.length, rank: won.length ? Math.min(...won.map((f) => f.rank)) : 0,
          ticks: won.length ? Math.round(won.reduce((sum, f) => sum + f.ticks, 0) / won.length) : null,
          casas: team.map((x) => x.tile), presas: 0,
          criaturas: team.map(({ m, e }) => ({
            id: m.id, nome: speciesName(m), nivel: globalThis.state.utils.expToCurrentLevel(m.exp), genes: genesOf(m),
            item: e ? { id: e.id, nome: globalThis.state.utils.getEquipment(e.gameId).metadata.name, tier: e.tier, atributo: e.stat } : null
          }))
        };
      })
    };
  }

  // Refaz uma batalha do sandbox no motor. false = o motor não bate com o jogo; null = não deu para comparar.
  function engineAgrees(roomId, team, result) {
    try {
      const p = player();
      const same = engine().fight(engine().arena(roomId), team.criaturas.map((c, i) => ({
        m: p.monsters.find((m) => m.id === c.id), e: c.item ? p.equips.find((e) => e.id === c.item.id) : null, tile: team.casas[i]
      })), result.seed);
      return same.won === result.vitoria && same.ticks === result.ticks;
    } catch (_) { return null; }
  }

  // ---------- teste dos times no sandbox ----------

  const TEST_RUNS = 3; // batalhas por time
  const TEST_TIMEOUT_MS = 300000;
  let testing = false;
  const testResults = []; // o que cada batalha deu, para calibrar o otimizador

  const updateBoard = (fn) => globalThis.state.board.send({ type: 'setState', fn });
  const roomNow = () => contextOf('board')?.selectedMap?.selectedRoom;

  // Lança se algo mudou desde o começo do teste: nunca segue fora do sandbox nem em outro mapa.
  function checkSandbox(roomId, mine) {
    checkEpoch(mine);
    if (humanCheckVisible()) throw new Halt('Verificação humana na tela. Resolva você mesmo.');
    if (contextOf('board')?.mode !== 'sandbox' || roomNow()?.id !== roomId) throw new Halt('O mapa ou o modo de jogo mudou. Parei o teste.');
  }

  function setupTeam(team) {
    updateBoard((prev) => ({ ...prev, floor: 0 }));
    // Mesmo comando que o jogo usa para montar um time salvo. Não fala com o servidor.
    globalThis.state.board.send({
      type: 'autoSetupBoard',
      setup: team.criaturas.map((c, i) => ({ monsterId: c.id, equipId: c.item?.id ?? null, tileIndex: team.casas[i] }))
    });
    const placed = (contextOf('board')?.boardConfig || []).filter((b) => b.type === 'player');
    const ok = placed.length === team.criaturas.length &&
      team.criaturas.every((c, i) => placed.some((b) => String(b.databaseId) === String(c.id) && b.tileIndex === team.casas[i]));
    if (!ok) throw new Halt('O jogo não aceitou o time nas casas sugeridas.');
  }

  async function sandboxBattle(roomId, mine) {
    const seed = Math.floor(Math.random() * 2147483647);
    checkSandbox(roomId, mine);
    // Não clica em Start: a troca é feita de uma vez e só vale se o modo for sandbox, então não há como gastar stamina.
    updateBoard((prev) => (prev.mode === 'sandbox' ? { ...prev, customSandboxSeed: seed, gameStarted: true } : prev));
    const deadline = Date.now() + TEST_TIMEOUT_MS;
    let fresh = false; // ignora o resultado que sobrou da batalha anterior
    try {
      while (Date.now() < deadline) {
        await sleep(100);
        checkSandbox(roomId, mine);
        const t = contextOf('gameTimer');
        if (t?.state === 'initial') fresh = true;
        else if (fresh && t) return { seed, vitoria: t.state === 'victory', ticks: t.currentTick ?? null, nota: t.readableGrade ?? null, rank: t.rankPoints ?? null };
        if (contextOf('board')?.gameStarted !== true) throw new Halt('A batalha foi interrompida no jogo. Parei o teste.');
      }
      throw new Halt('A batalha não terminou a tempo.');
    } finally {
      updateBoard((prev) => (prev.mode === 'sandbox' ? { ...prev, gameStarted: false } : prev));
    }
  }

  // teams: times calculados para o mapa atual. report(i, texto, venceuTodas) atualiza a janela.
  async function testTeams(mapName, teams, report, mine) {
    const s = readState();
    const room = roomNow();
    if (humanCheckVisible()) throw new Halt('Há uma verificação humana na tela. Resolva você mesmo.');
    if (!s || !room) throw new Halt('Estado do jogo indisponível.');
    if (!hasFlag('sandbox')) throw new Halt('Sua conta ainda não tem o sandbox do jogo.');
    if (s.map !== mapName) throw new Halt('Volte para o mapa ' + mapName + ' ou calcule de novo.');
    if (s.fighting || sessionActive(s) || run.phase !== 'idle') throw new Halt('Termine a batalha atual antes.');
    const { mode, floor, boardConfig, customSandboxSeed } = contextOf('board');
    testing = true;
    refresh();
    try {
      if (mode !== 'sandbox') globalThis.state.board.send({ type: 'setPlayMode', mode: 'sandbox' });
      for (const [i, team] of teams.entries()) {
        const results = [];
        for (let n = 1; n <= TEST_RUNS; n++) {
          report(i, 'batalha ' + n + ' de ' + TEST_RUNS + '...');
          checkSandbox(room.id, mine);
          setupTeam(team);
          await sleep(300); // deixa a tela do jogo acompanhar
          const result = await sandboxBattle(room.id, mine);
          results.push(result);
          const bate = engineAgrees(room.id, team, result);
          if (bate === false) log('O motor deu um resultado diferente do jogo nesta batalha.', 'warn');
          testResults.push({ mapa: mapName, time: team.criaturas, casas: team.casas, ...result, bate });
        }
        const won = results.filter((x) => x.vitoria);
        const ticks = won.map((x) => x.ticks).filter(Number.isFinite);
        const ranks = won.map((x) => x.rank).filter(Number.isFinite);
        const text = 'venceu ' + won.length + ' de ' + TEST_RUNS +
          (ranks.length ? ', rank ' + Math.min(...ranks) + (Math.max(...ranks) > Math.min(...ranks) ? ' a ' + Math.max(...ranks) : '') : '') +
          (ticks.length ? ', ' + Math.round(ticks.reduce((a, b) => a + b, 0) / ticks.length) + ' ticks em média' : '');
        report(i, text, won.length === TEST_RUNS);
        log('Sandbox, ' + mapName + ', ' + (i + 1) + 'º time: ' + text + '.', won.length ? 'good' : 'warn');
      }
    } finally {
      testing = false;
      // Devolve o mapa como estava, a menos que você já tenha mudado de mapa ou de modo.
      if (roomNow()?.id === room.id && contextOf('board').mode === 'sandbox') {
        updateBoard((prev) => ({ ...prev, gameStarted: false, mode, floor, boardConfig, customSandboxSeed }));
      }
    }
  }

  // ---------- automáticos ----------

  // Sempre começam desligados: recarregar a página nunca religa nada.
  const auto = { potion: false, fuse: false, sell: false, care: false, evolve: false, open: false };
  const autoStart = { potion: 0, sell: 0, dice: 0, open: 0 };
  let knownIds = new Set(); // criaturas que já existiam ao ligar a venda automática
  const AUTO_NAMES = { potion: 'Poção automática', fuse: 'Juntar pergaminhos', sell: 'Venda automática', care: 'Creche automática', evolve: 'Evolução automática', open: 'Abrir pergaminhos' };

  function setAuto(key, on, reason) {
    if (auto[key] === on) return;
    if (on) {
      try {
        if (!player()) throw new Halt('Estado do jogo indisponível.');
        if (key === 'sell') {
          if (!daycareKnown()) throw new Halt('Não consegui conferir a creche, então a venda automática fica bloqueada.');
          knownIds = new Set(player().monsters.map((m) => String(m.id)));
        }
      } catch (error) { return log(AUTO_NAMES[key] + ': ' + error.message, 'bad'); }
      if (key === 'potion') autoStart.potion = count.potion;
      if (key === 'sell') autoStart.sell = count.sold;
      if (key === 'open') autoStart.open = count.scrolls;
      if (key === 'evolve') { autoStart.dice = count.dice; evolveWait.clear(); }
    }
    auto[key] = on;
    log(AUTO_NAMES[key] + (on ? ' LIGADA.' : ' desligada.') + (reason ? ' ' + reason : ''), on ? 'good' : 'warn');
    refresh();
  }

  async function autoTask(key, fn) {
    if (!(await runQuick(AUTO_NAMES[key], fn))) setAuto(key, false); // qualquer erro desliga
  }

  function runAutos(s) {
    if (quick || !s || !player() || Date.now() < nextCallAt) return;
    // Numa tarefa longa, quem bebe poção é a própria tarefa, na hora em que falta stamina.
    if (auto.potion && !busy && s.mode !== 'sandbox' && s.session !== 'refilling' && s.stamina !== null && s.stamina < Math.max(cfg.potionBelow, s.cost || 0)) {
      if (count.potion - autoStart.potion >= cfg.potionLimit) return setAuto('potion', false, 'Limite de poções atingido.');
      return autoTask('potion', drinkPotion);
    }
    if (auto.fuse && planFusions().length) return autoTask('fuse', fuseScrolls);
    if (!herdFree()) return;
    if (auto.evolve && Date.now() >= evolveAt) {
      evolveAt = Date.now() + 5000;
      let next = null;
      try { next = evolveNext(); } catch (error) { return setAuto('evolve', false, error instanceof Halt ? error.message : 'Não consegui ler as criaturas.'); }
      if (next) return autoTask('evolve', (mine) => evolveOne(next, mine));
    }
    if (auto.open) {
      const tier = [5, 4, 3, 2, 1].find((t) => t >= cfg.openTier && stock('summonScroll' + t));
      if (tier && count.scrolls - autoStart.open >= cfg.openMax) return setAuto('open', false, 'Limite de pergaminhos atingido.');
      // Com o bestiário quase cheio, só espera abrir vaga: com batalha rodando, o jogo recusa antes da última (visto com 119 de 120).
      const room = bestiary();
      if (tier && !(room && room.size - room.have < 3)) return autoTask('open', (mine) => summon(tier, 'Pergaminho ' + SCROLL_NAMES[tier], mine));
    }
    if (auto.sell) {
      const left = cfg.sellLimit - (count.sold - autoStart.sell);
      if (left <= 0) return setAuto('sell', false, 'Limite de vendas atingido.');
      const fresh = new Set(player().monsters.map((m) => String(m.id)).filter((id) => !knownIds.has(id)));
      const { keep, mastered } = herdNeeds();
      const ids = sellable(fresh).map((m) => String(m.id)).filter((id) => !keep.has(id));
      // Espécie que já chegou ao tier 4 não precisa mais de cópias: as novas saem com qualquer gene, até o protegido.
      if (!ids.length && cfg.sellMastered && mastered.size) {
        const extra = sellable(fresh, 101).filter((m) => mastered.has(m.gameId)).map((m) => String(m.id));
        if (extra.length) return autoTask('sell', (mine) => sellCreatures(extra, left, mine, 101));
      }
      if (ids.length) return autoTask('sell', (mine) => sellCreatures(ids, left, mine));
    }
  }

  // ---------- evolução automática ----------

  // Quem está no nível máximo do tier sobe assim que tiver as cópias. Se faltam, os dados completam com as repetidas.
  let evolveAt = 0;
  const evolveWait = new Map(); // criatura -> quando tentar de novo, se os dados não resolveram
  const diceLeftAuto = () => cfg.diceMax - (count.dice - autoStart.dice);

  // Só vale rolar se as repetidas bastam para fechar o tier e a conta média de dados cabe no que resta do limite.
  function diceWorth(plan) {
    const spare = rollable(plan);
    if (spare.length < plan.missing) return false;
    const roll = bestRoll(spare[0], RARITY_FROM[plan.rarity], rarityTop(plan.rarity), copyTiers());
    return !!roll && plan.missing / roll.chance <= Math.min(diceLeftAuto(), roll.have);
  }

  function evolveNext() {
    const plans = masteryList().filter((x) => x.tier < 4 && !x.expLeft);
    return plans.find((x) => x.ready) ||
      plans.find((x) => copyTiers().length && diceWorth(x) && !(Date.now() < evolveWait.get(x.m.id))) || null;
  }

  async function evolveOne({ m }, mine) {
    if (planOf(m.id)?.missing) await rollCopies(m.id, diceLeftAuto(), mine);
    checkEpoch(mine);
    const plan = planOf(m.id);
    if (plan?.ready) await upgradeTier(m.id, plan.copies.map((x) => x.id), mine);
    else evolveWait.set(m.id, Date.now() + 600000);
  }

  // Cópias que a venda automática deixa quietas: as que já têm cor útil e, para quem
  // só espera cópias, as que os dados ainda podem acertar (se sobrar espaço no bestiário).
  function herdNeeds() {
    const keep = new Set();
    const mastered = new Set();
    for (const m of player().monsters) if ((m.tier ?? 0) >= 4) mastered.add(m.gameId);
    const room = bestiary();
    const roomy = !room || room.size - room.have > 5;
    let plans;
    try { plans = masteryList(); } catch (_) { // sem o motor do jogo: guarda tudo que tem cor útil
      for (const m of player().monsters) if (!mastered.has(m.gameId) && genesOf(m) >= 50) keep.add(String(m.id));
      return { keep, mastered };
    }
    for (const plan of plans) {
      if (plan.tier >= 4) continue;
      for (const c of plan.copies) keep.add(String(c.id));
      if ((plan.tier || roomy && !plan.expLeft) && plan.missing && copyTiers().length) rollable(plan).slice(0, plan.missing).forEach((c) => keep.add(String(c.id)));
    }
    return { keep, mastered };
  }

  // ---------- creche ----------

  // A creche dá XP até o próximo nível e trava até alguém confirmar. Conta do próprio jogo.
  const CARE_XP = 3000; // por minuto; com premium, o dobro (constantes do jogo)
  let tending = false;

  function careState(slot) {
    const m = player().monsters.find((x) => String(x.id) === String(slot.monsterId));
    if (!m) return null;
    const { expToCurrentLevel, expAtLevel } = globalThis.state.utils;
    const level = expToCurrentLevel(m.exp);
    const cap = engine().caps[m.tier ?? 0];
    const earned = Math.floor((Date.now() - slot.leftAt) / 60000) * CARE_XP * (hasFlag('premium') ? 2 : 1);
    return { m, level, cap, full: level >= cap, ready: level < cap && earned >= expAtLevel(level + 1) - m.exp };
  }

  // Quem entra na vaga: a mais perto do nível máximo que não faz falta (fora do mapa, dos times salvos e dos que o bot usa).
  function careNext() {
    if (!herdFree()) return null; // não tira do deck alguém que a procura de time pode escolher
    const p = player();
    const inUse = inUseIds(p);
    for (const list of Object.values(loadTeams())) for (const team of list) for (const x of team) inUse.add(String(x.monsterId));
    return learnersNow().find((x) => !inUse.has(String(x.m.id)))?.m ?? null;
  }

  async function tendDaycare(mine) {
    const put = (reply) => {
      const slot = reply.updatedSlot || reply.slotAddedTo;
      const m = reply.nextMonster || reply.removedMonster;
      if (!slot) throw new Halt('Resposta inesperada da creche. Recarregue o jogo.');
      updatePlayer((prev) => ({
        ...prev,
        daycareSlots: prev.daycareSlots.map((x) => (x.id === slot.id ? slot : x)),
        monsters: m ? prev.monsters.map((x) => (x.id === m.id ? { ...x, ...m } : x)) : prev.monsters
      }));
    };
    for (const { id } of player().daycareSlots) {
      const slotNow = () => player().daycareSlots.find((x) => x.id === id);
      if (slotNow()?.monsterId != null) {
        const c = careState(slotNow());
        if (!c) continue;
        if (c.ready) {
          put(await api('inventory.levelUpAtDaycare', { slotId: id }, mine));
          const now = player().monsters.find((x) => x.id === c.m.id);
          const level = globalThis.state.utils.expToCurrentLevel(now.exp);
          log('Creche: ' + speciesName(c.m) + ' subiu para o nível ' + level + (level >= c.cap ? ', o máximo do tier.' : '.'), 'good');
        } else if (c.full && cfg.careSwap && careNext()) {
          put(await api('inventory.removeFromDaycare', { slotId: id }, mine));
          const x = planOf(c.m.id);
          log('Creche: ' + speciesName(c.m) + ' saiu no nível máximo (' + c.cap + ').' + (x ? ' ' + (x.ready ? 'PRONTA para o tier ' + (x.tier + 1) + '.' : 'Agora ' + missingText(x) + '.') : ''), 'good');
        }
      }
      if (slotNow() && slotNow().monsterId == null && cfg.careSwap) {
        const next = careNext();
        if (!next) continue;
        put(await api('inventory.addToDaycare', { slotId: id, monsterId: next.id }, mine));
        log('Creche: ' + speciesName(next) + ' entrou para treinar.', 'good');
      }
    }
  }

  function careWork() {
    return (player()?.daycareSlots || []).some((slot) => {
      if (slot.monsterId == null) return cfg.careSwap && !!careNext();
      const c = careState(slot);
      return c && (c.ready || (c.full && cfg.careSwap && !!careNext()));
    });
  }

  // Roda junto com as outras tarefas: a creche não mexe no mapa nem no time.
  let careCheckAt = 0;
  async function runCare() {
    if (!auto.care || tending || Date.now() < careCheckAt || !player()) return;
    careCheckAt = Date.now() + 5000;
    const mine = epoch;
    tending = true;
    try {
      if (!daycareKnown()) throw new Halt('Não consegui ler a creche.');
      if (careWork()) await tendDaycare(mine);
    } catch (error) {
      if (!(error instanceof Halt)) console.error('[BestiaryBot NG]', error);
      if (mine === epoch) { log('Creche: ' + (error instanceof Halt ? error.message : 'erro inesperado, veja o console.'), 'bad'); setAuto('care', false); }
    } finally { tending = false; }
  }

  function stopAll(reason) {
    epoch++;
    for (const key of Object.keys(auto)) auto[key] = false;
    stopOptimizer();
    closeWindow('confirm');
    log(reason || 'PARADO. Tudo desligado.', 'warn');
    const s = readState();
    if (run.phase !== 'idle' || (s && sessionActive(s))) stopBattle('Autoplay pausado.');
    refresh();
  }

  // ---------- interface ----------

  const CSS = `
    :host { all: initial; }
    * { box-sizing: border-box; font: 11px Tahoma, Verdana, 'DejaVu Sans', sans-serif; }
    .win { position: fixed; z-index: 99990; min-width: 240px; background: #ece9e4; color: #000; border: 1px solid #1d2536;
      border-radius: 5px 5px 0 0; box-shadow: 0 0 0 2px #5d6b8a, 2px 3px 8px 2px #0008; }
    .bar { display: flex; align-items: center; height: 24px; padding: 0 5px; cursor: move; user-select: none; touch-action: none;
      border-radius: 4px 4px 0 0; color: #fff; background: linear-gradient(#a9b5cd, #64749a 45%, #3c4a6c 50%, #56678f); }
    .bar b { flex: 1; font-size: 13px; font-weight: bold; text-shadow: 1px 1px 1px #000; padding-left: 5px; }
    .bar i { width: 9px; height: 9px; border-radius: 50%; background: radial-gradient(circle at 35% 30%, #fff, #8292b6 45%, #26304a); }
    .bar button { width: 17px; height: 16px; padding: 0; line-height: 12px; border: 1px solid #28324c; border-radius: 3px; color: #fff; background: linear-gradient(#8e9cbb, #44527a); }
    .menu { display: flex; background: linear-gradient(#fdfdfd, #d9d8d8); border-bottom: 1px solid #9a9a9a; }
    img { image-rendering: pixelated; vertical-align: middle; flex: none; } .ico { width: 14px; height: 14px; object-fit: contain; }
    .face { width: 24px; height: 24px; object-fit: contain; border: 1px solid #7f8bab; border-radius: 2px; background: #3b4256; }
    .face.r1 { border-color: #888; } .face.r2 { border-color: #2f9e3a; } .face.r3 { border-color: #2d6fe0; } .face.r4 { border-color: #9a3fd6; } .face.r5 { border-color: #d9a400; }
    .tools { display: flex; align-items: center; gap: 2px; padding: 3px 5px; border-bottom: 1px solid #b5b1a9; background: #e2dfd9; }
    .tools hr { width: 1px; height: 18px; margin: 0 3px; border: 0; background: #a5a199; }
    .tool { position: relative; display: flex; align-items: center; justify-content: center; width: 26px; height: 24px; padding: 0; color: #000; background: linear-gradient(#fff, #d4d2cd); border: 1px solid #98a0b5; border-radius: 3px; }
    .tool:hover { border-color: #44527a; background: linear-gradient(#fff, #c6d0e8); } .tool .ico { width: 16px; height: 16px; }
    .tool[aria-pressed=true] { background: linear-gradient(#bfe8b4, #7fc46d); border-color: #2c7a1c; box-shadow: inset 0 1px 3px #0005; }
    .gauges { display: flex; gap: 10px; padding: 4px 7px 0; } .gauges span { display: inline-flex; align-items: center; gap: 3px; white-space: nowrap; } .gauges .bad { color: #b01005; font-weight: bold; }
    .opts { display: flex; min-height: 210px; } .opts nav { display: flex; flex-direction: column; padding: 4px; background: #fff; border-right: 1px solid #b5b1a9; }
    .opts nav button { display: flex; align-items: center; gap: 6px; padding: 5px 10px 5px 6px; border: 0; border-radius: 3px; background: none; color: #000; text-align: left; white-space: nowrap; }
    .opts nav button:hover { background: #dfe5f2; } .opts nav [aria-selected=true], .tabs [aria-selected=true] { background: linear-gradient(#8d9bbb, #54648c); color: #fff; }
    .opts section { width: 300px; padding: 10px; } .opts section[hidden] { display: none; } .opts section > b { display: flex; align-items: center; gap: 6px; margin-bottom: 8px; font-size: 12px; font-weight: bold; }
    .opts .row span { flex: 1; line-height: 1.3; } input[type=checkbox] { width: auto; }
    .foot { display: flex; justify-content: flex-end; gap: 6px; padding: 7px 8px; border-top: 1px solid #b5b1a9; }
    .tabs { display: flex; gap: 3px; margin-bottom: 7px; } .tabs button { display: flex; align-items: center; gap: 5px; padding: 4px 9px; border: 1px solid #98a0b5; border-radius: 3px; background: linear-gradient(#fff, #d4d2cd); color: #000; }
    .sum { display: grid; grid-template-columns: repeat(4, 1fr); gap: 4px; margin-bottom: 7px; } .sum div { padding: 4px; text-align: center; background: #f7f6f3; border: 1px solid #c5c1b8; border-radius: 3px; } .sum b { display: block; font-size: 13px; font-weight: bold; }
    table { width: 100%; border-collapse: collapse; } th { position: sticky; top: -4px; padding: 3px 4px; font-weight: bold; text-align: right; background: #e2dfd9; } td { padding: 2px 4px; text-align: right; border-bottom: 1px solid #eee; } th:first-child, td:first-child { text-align: left; }
    .list.wide { width: 420px; height: 190px; } .hero { display: flex; align-items: center; gap: 8px; margin-bottom: 7px; } .hero .face { width: 40px; height: 40px; } .hero p { margin: 0; }
    .meter { height: 7px; margin: 3px 0; background: #c9c6be; border: 1px solid #7f8bab; } .meter i { display: block; height: 100%; background: linear-gradient(#8ad07a, #3f9130); }
    .line { display: flex; align-items: center; gap: 6px; } .bars div { display: grid; grid-template-columns: 62px 1fr 150px; align-items: center; gap: 6px; }
    .menu > button { border: 0; background: none; padding: 4px 7px; color: #000; }
    .menu > button::first-letter { text-decoration: underline; }
    .menu > button.open, .menu > button:hover, .drop button:hover:not(:disabled), .drop button:focus-visible { background: linear-gradient(#8d9bbb, #54648c); color: #fff; outline: 0; }
    .drop { position: fixed; z-index: 99995; min-width: 170px; padding: 2px; background: #fff; border: 1px solid #555; box-shadow: 2px 2px 4px #0006; }
    .drop button { display: flex; width: 100%; border: 0; background: none; padding: 4px 8px 4px 4px; text-align: left; color: #000; white-space: nowrap; }
    .drop button span:first-child { width: 20px; text-align: center; } .drop button[aria-checked=true] span:first-child { background: #bfe8b4; border-radius: 3px; } .drop button span:nth-child(2) { flex: 1; padding-right: 14px; }
    .drop button:disabled { color: #999; } .drop hr { border: 0; border-top: 1px solid #ccc; margin: 3px 2px 3px 22px; }
    .strip { display: flex; align-items: center; gap: 6px; padding: 4px 6px; }
    .strip div { flex: 1; } .on { color: #060; font-weight: bold; } .off { color: #666; }
    .btn { display: inline-flex; align-items: center; gap: 5px; padding: 4px 10px; color: #000; background: linear-gradient(#fff, #d4d2cd); border: 1px solid #6c7690; border-radius: 3px; }
    .btn:disabled { color: #999; } .stop { color: #fff; font-weight: bold; background: linear-gradient(#e06a5c, #9d1c10); border-color: #570c05; }
    .btn:disabled img { opacity: .4; } .body { max-height: calc(100vh - 34px); overflow: auto; padding: 8px; max-width: 470px; } .body p { margin: 0 0 7px; line-height: 1.4; max-width: 400px; }
    .row { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 5px; }
    input { width: 64px; padding: 2px 4px; background: #fff; color: #000; border: 1px solid #7f8bab; } input.text { width: 150px; }
    input[aria-invalid=true] { background: #fcc; }
    .list { width: 300px; height: 130px; overflow: auto; padding: 4px; margin-bottom: 7px; background: #fff; border: 1px solid #7f8bab; line-height: 1.45; }
    .log { width: 100%; background: #000; color: #c0c0c0; } .log .good { color: #5cf25c; } .log .bad { color: #ff6b5c; } .log .warn { color: #f7d74a; }
    .teams { width: 100%; min-width: 340px; height: 210px; user-select: text; } .teams .head { font-weight: bold; margin-top: 5px; } .teams .unit { padding-left: 14px; }
    .near { display: flex; align-items: center; gap: 6px; width: 100%; padding: 2px 4px; border: 0; background: none; color: #000; text-align: left; } .near.on { color: #060; font-weight: bold; } .near:hover { background: #dfe5f2; }
    select.pick { max-width: 250px; }
    select { padding: 2px; background: #fff; color: #000; border: 1px solid #7f8bab; }
    .end { display: flex; justify-content: flex-end; gap: 6px; }
    button:focus-visible, input:focus-visible { outline: 1px dotted #000; outline-offset: -3px; }`;

  const host = document.createElement('div');
  host.id = HOST_ID;
  const root = host.attachShadow({ mode: 'open' });
  // Digitar aqui não pode acionar os atalhos do jogo.
  for (const type of ['keydown', 'keyup', 'keypress']) host.addEventListener(type, (e) => e.stopPropagation());

  function make(tag, className, text, onClick) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    if (onClick) node.addEventListener('click', onClick);
    return node;
  }

  // Os ícones e retratos vêm do próprio jogo, já aberto na página. Se um sumir numa atualização, fica só o texto.
  function image(src, className, title) {
    const img = make('img', className);
    img.alt = '';
    if (title) img.title = title;
    img.addEventListener('error', () => img.remove());
    img.src = src;
    return img;
  }
  const ico = (name) => image('/assets/icons/' + name + '.png', 'ico');
  const face = (gameId, genes, shiny) => image('/assets/portraits/' + gameId + (shiny ? '-shiny' : '') + '.png', 'face r' + rarityOf(genes || 0));
  function button(className, icon, text, onClick) {
    const node = make('button', className, null, onClick);
    if (icon) node.append(ico(icon));
    node.append(text);
    return node;
  }
  // Linha com o retrato da criatura, usada nas listas.
  function creatureLine(m, text) {
    const line = make('div', 'line');
    line.append(face(m.gameId, genesOf(m), m.shiny), text);
    return line;
  }
  function tabs(options, onPick) {
    const bar = make('div', 'tabs');
    const pick = (key) => { for (const b of bar.children) b.setAttribute('aria-selected', String(b.dataset.key === key)); onPick(key); };
    for (const [key, icon, label] of options) { const b = button('', icon, label, () => pick(key)); b.dataset.key = key; bar.append(b); }
    return { bar, pick };
  }

  const windows = {};
  function place(node, left, top) {
    node.style.left = Math.max(0, Math.min(left, innerWidth - node.offsetWidth)) + 'px';
    node.style.top = Math.max(0, Math.min(top, innerHeight - node.offsetHeight)) + 'px';
  }
  function closeWindow(key) { windows[key]?.remove(); delete windows[key]; }

  function openWindow(key, title, onClose = () => closeWindow(key)) {
    closeWindow(key);
    const win = make('div', 'win');
    win.setAttribute('role', 'dialog');
    win.setAttribute('aria-label', title);
    const bar = make('div', 'bar');
    const close = make('button', '', '×', onClose);
    close.setAttribute('aria-label', 'Fechar');
    bar.append(make('i'), make('b', '', title), close);
    bar.addEventListener('pointerdown', (e) => {
      if (e.target === close) return;
      const dx = e.clientX - win.offsetLeft;
      const dy = e.clientY - win.offsetTop;
      const move = (ev) => place(win, ev.clientX - dx, ev.clientY - dy);
      const up = () => {
        bar.removeEventListener('pointermove', move);
        if (key === 'main') { cfg.left = win.offsetLeft; cfg.top = win.offsetTop; saveConfig(); }
      };
      bar.setPointerCapture(e.pointerId);
      bar.addEventListener('pointermove', move);
      bar.addEventListener('lostpointercapture', up, { once: true });
      closeMenu();
    });
    win.appendChild(bar);
    root.appendChild(win);
    windows[key] = win;
    return win;
  }

  // Abre uma janela secundária com um corpo e a posiciona ao lado da principal.
  function openPanel(key, title, build, onClosed) {
    const win = openWindow(key, title, () => { onClosed?.(); closeWindow(key); });
    const body = make('div', 'body');
    build(body);
    win.appendChild(body);
    beside(win);
    return win;
  }

  function beside(win) {
    const main = windows.main;
    const right = main.offsetLeft + main.offsetWidth + 10;
    if (right + win.offsetWidth <= innerWidth) place(win, right, main.offsetTop);
    else if (main.offsetLeft - win.offsetWidth - 10 >= 0) place(win, main.offsetLeft - win.offsetWidth - 10, main.offsetTop);
    else place(win, main.offsetLeft + 16, main.offsetTop + main.offsetHeight + 10);
  }

  // Uma janela só para tudo: cada parte do bot é uma aba. Nada muda antes de Salvar.
  const SECTIONS = [
    ['potion', 'stamina3', 'Poções', 'Usa primeiro as menores.', null, 'potion'],
    ['fuse', 'summonscroll3', 'Juntar pergaminhos', 'Quem quer shiny não deve juntar: cada pergaminho tem 1% de chance, seja qual for o tipo.', null, 'fuse'],
    ['scroll', 'summonscroll1', 'Usar pergaminhos', 'Abrir sozinho começa pelos melhores e espera se o bestiário encher. Não abre abaixo do tipo escolhido.', ['scrollWanted', 'Parar se sair'], 'open'],
    ['sell', 'goldpile', 'Venda', 'Nunca vende: travada, shiny, selada, despertada, equipada, treinada, em time salvo ou na creche. A venda automática só mexe em criaturas obtidas depois de ligada e guarda as cópias úteis de quem ainda não está no tier 4.', ['sellNever', 'Nunca vender'], 'sell'],
    ['battle', 'autoplay', 'Batalha', null],
    ['clear', 'map', 'Zerar fases', null],
    ['master', 'star-tier-4', 'Masterizar', 'A evolução automática sobe o tier de quem já está no nível máximo e usa dados nas repetidas, mesmo com batalha rodando. Consome as cópias sem perguntar. Nunca usa travada, shiny, equipada, treinada, em time salvo ou com genes protegidos.', null, 'evolve'],
    ['dice', 'mini-dicemanipulator', 'Dados', 'Rolam os genes. O jogo sempre fica com o resultado novo, mesmo pior; por isso o bot só rola repetidas sozinho, nunca a principal.'],
    ['care', 'daycare', 'Creche', 'Confirma cada nível para a creche não travar. Funciona junto com as outras tarefas.', null, 'care'],
    ['shiny', 'shiny-star', 'Caça a shiny', 'Gasta do menor para o maior e para no primeiro shiny.'],
    ['team', 'autosetup', 'Melhor time', 'Mais tempo acha times melhores.']
  ];

  function openSettings(first = 'potion') {
    closeWindow('settings');
    const win = openWindow('settings', 'Configurações');
    const area = make('div', 'opts');
    const nav = make('nav');
    const inputs = [];
    const texts = [];
    const toggles = [];
    const pages = {};
    const show = (key) => {
      for (const [k, page] of Object.entries(pages)) page.section.hidden = k !== key;
      for (const [k, page] of Object.entries(pages)) page.tab.setAttribute('aria-selected', String(k === key));
    };
    area.append(nav);
    for (const [key, icon, name, note, textField, autoKey] of SECTIONS) {
      const section = make('section');
      const head = make('b');
      head.append(ico(icon), name);
      section.append(head);
      if (note) section.append(make('p', 'off', note));
      if (autoKey) {
        const row = make('label', 'row');
        const box = make('input');
        Object.assign(box, { type: 'checkbox', checked: auto[autoKey], name: 'auto-' + autoKey });
        row.append(make('span', '', AUTO_NAMES[autoKey] + ' ligada'), box);
        section.append(row);
        toggles.push({ key: autoKey, box, was: auto[autoKey] });
      }
      for (const [field, label, fallback, min, max] of FIELDS[key]) {
        const row = make('label', 'row');
        const choices = CHOICES[field];
        const input = make(choices ? 'select' : 'input');
        if (choices) for (let n = min; n <= max; n++) { const o = make('option', '', choices === YES_NO ? choices[n] : n + ' - ' + choices[n]); o.value = n; input.append(o); }
        else Object.assign(input, { type: 'number', min, max });
        input.name = field;
        input.value = cfg[field];
        input.title = 'De ' + min + ' a ' + max + '. Padrão: ' + fallback + '.';
        row.append(make('span', '', label), input);
        section.append(row);
        inputs.push({ name: field, input, min, max, fallback, key });
      }
      if (textField) {
        const row = make('label', 'row');
        const text = make('input', 'text');
        Object.assign(text, { value: cfg[textField[0]], placeholder: 'ex.: Dragon, Rat', name: textField[0] });
        row.append(make('span', '', textField[1]), text);
        section.append(row);
        texts.push({ name: textField[0], text });
      }
      const tab = button('', icon, name, () => show(key));
      nav.append(tab);
      area.append(section);
      pages[key] = { section, tab };
    }
    const foot = make('div', 'foot');
    foot.append(
      make('button', 'btn', 'Padrão desta aba', () => { for (const x of inputs) if (!pages[x.key].section.hidden) { x.input.value = x.fallback; x.input.removeAttribute('aria-invalid'); } }),
      make('button', 'btn', 'Cancelar', () => closeWindow('settings')),
      button('btn', 'yes', 'Salvar', () => {
        let wrong = null;
        for (const x of inputs) {
          const n = Number(x.input.value);
          const ok = x.input.value !== '' && Number.isInteger(n) && n >= x.min && n <= x.max;
          x.input.setAttribute('aria-invalid', String(!ok));
          if (!ok && !wrong) wrong = x;
        }
        if (wrong) { show(wrong.key); return log('Valor fora do permitido (de ' + wrong.min + ' a ' + wrong.max + '), marcado em vermelho.', 'bad'); }
        for (const { name, input } of inputs) cfg[name] = Number(input.value);
        for (const { name, text } of texts) cfg[name] = text.value;
        saveConfig();
        closeWindow('settings');
        log('Configuração salva.');
        for (const { key, box, was } of toggles) if (box.checked !== was) setAuto(key, box.checked);
      })
    );
    win.append(area, foot);
    show(first);
    beside(win);
  }

  function confirmAction(title, text, lines, action, onYes) {
    openPanel('confirm', title, (body) => {
      body.append(make('p', '', text));
      if (lines.length) {
        const list = make('div', 'list');
        list.append(...lines.map((line) => (line instanceof Node ? line : make('div', '', line))));
        body.append(list);
      }
      const end = make('div', 'end');
      end.append(
        make('button', 'btn', 'Cancelar', () => closeWindow('confirm')),
        make('button', 'btn', action, () => { closeWindow('confirm'); onYes(); })
      );
      body.append(end);
    });
  }

  function askSell() {
    const { keep, mastered } = herdNeeds();
    const found = [...new Set([...sellable().filter((m) => !keep.has(String(m.id))), ...(cfg.sellMastered ? sellable(null, 101).filter((m) => mastered.has(m.gameId)) : [])])]
      .sort((a, b) => genesOf(a) - genesOf(b)).slice(0, cfg.sellLimit);
    if (!found.length) return log('Nenhuma criatura se encaixa nas regras de venda.', 'warn');
    const ids = found.map((m) => String(m.id));
    confirmAction(
      'Vender criaturas',
      'Confira a lista. Só estas serão vendidas.' + (daycareKnown() ? '' : ' ATENÇÃO: não consegui conferir quais estão na creche.'),
      found.map((m) => creatureLine(m, speciesName(m) + ' - ' + genesOf(m) + '% de genes')),
      'Vender ' + ids.length,
      () => runQuick('Venda', (mine) => sellCreatures(ids, ids.length, mine, 101))
    );
  }

  function askFuse() {
    const plan = planFusions();
    if (!plan.length) return log('Não há pergaminhos suficientes para juntar.', 'warn');
    const total = plan.reduce((sum, f) => sum + f.amount, 0);
    const seconds = Math.ceil((total * API_GAP_MS) / 1000);
    const pace = hasGenie() ? '' : ' São ' + total + ' fusões, uma por vez: cerca de ' + (seconds < 60 ? seconds + ' segundos.' : Math.ceil(seconds / 60) + ' minutos.');
    confirmAction('Juntar pergaminhos', 'A fusão não pode ser desfeita.' + pace,
      plan.map((f) => f.uses + ' ' + SCROLL_NAMES[f.tier] + ' viram ' + f.amount + ' ' + SCROLL_NAMES[f.tier + 1]),
      'Juntar', () => runQuick('Fusão', fuseScrolls));
  }

  function askScrolls() {
    const amount = Math.min(cfg.scrollCount, stock('summonScroll' + cfg.scrollTier));
    if (!amount) return log('Você não tem pergaminhos ' + SCROLL_NAMES[cfg.scrollTier] + '.', 'warn');
    confirmAction('Usar pergaminhos',
      'Usar até ' + amount + ' ' + SCROLL_NAMES[cfg.scrollTier] + '? Para antes se sair um shiny' + (splitNames(cfg.scrollWanted).length ? ' ou uma criatura procurada' : '') + '.',
      [], 'Usar', () => runQuick('Pergaminhos', useScrolls));
  }

  function goToBoosted() {
    const roomId = contextOf('daily')?.boostedMap?.roomId;
    const s = readState();
    if (!roomId || !s) return log('Mapa boosted não encontrado.', 'bad');
    if (s.fighting || sessionActive(s) || run.phase !== 'idle' || testing) return log('Termine a batalha atual antes de trocar de mapa.', 'warn');
    if (roomNow()?.id !== roomId) globalThis.state.board.send({ type: 'selectRoomById', roomId }); // reabrir o mesmo mapa tiraria seu time
    log('Mapa boosted: ' + (globalThis.state.utils?.ROOM_NAME?.[roomId] ?? roomId) + '.', 'good');
    return true;
  }

  // Só leitura: baixa um arquivo para o otimizador de times. Sem nome de jogador nem dados da conta.
  function buildDeck() {
    const p = player();
    if (!p || !Array.isArray(p.monsters) || !Array.isArray(p.equips)) return null;
    const utils = globalThis.state.utils || {};
    const attempt = (fn) => { try { return fn() ?? null; } catch (_) { return null; } };
    const itemName = (gameId) => attempt(() => utils.getEquipment(gameId).metadata.name);
    const genes = (m) => Object.fromEntries(GENES.map((g) => [g, m?.[g] ?? null]));
    const bases = {};
    const addBase = (gameId) => {
      const meta = attempt(() => utils.getMonster(gameId).metadata);
      if (meta?.name && meta.baseStats) bases[meta.name] = meta.baseStats;
      return meta?.name ?? null;
    };
    const mapas = (attempt(() => [...utils.ROOMS]) || []).map((room) => ({
      id: room.id,
      nome: utils.ROOM_NAME?.[room.id] ?? null,
      tipo: room.type ?? null, // "multi": time e custo variam por andar; inimigos podem faltar
      maxTeamSize: room.maxTeamSize ?? null,
      staminaCost: room.staminaCost ?? null,
      hitboxes: attempt(() => room.file.data.hitboxes),
      bloqueadas: attempt(() => [...room.file.data.blocked]), // só não aceitam aliados fora do sandbox
      inimigos: (attempt(() => utils.getBoardMonstersFromRoomId(room.id)) || []).filter((e) => e.villain !== false).map((e) => ({
        tileIndex: e.tileIndex ?? null,
        nome: addBase(e.gameId),
        level: e.level ?? null,
        tier: e.tier ?? null,
        genes: e.genes ? genes(e.genes) : null,
        equip: e.equip ? { nome: itemName(e.equip.gameId), tier: e.equip.tier ?? null, stat: e.equip.stat ?? null } : null
      }))
    }));
    return {
      formato: 'bestiary-deck/1',
      criaturas: p.monsters.map((m) => ({
        id: m.id, nome: addBase(m.gameId), gameId: m.gameId, exp: m.exp ?? null, tier: m.tier ?? null,
        genes: genes(m), equipId: m.equipId ?? null, shiny: m.shiny ?? null, awaken: m.awaken ?? m.awakened ?? null
      })),
      equipamentos: p.equips.map((e) => ({ id: e.id, nome: itemName(e.gameId), gameId: e.gameId, tier: e.tier ?? null, stat: e.stat ?? null })),
      mapas,
      bases
    };
  }

  function exportDeck() {
    const deck = buildDeck();
    if (!deck) return log('Não consegui ler suas criaturas e equipamentos.', 'bad');
    saveFile('bestiary-deck.json', 'application/json', JSON.stringify(deck));
    log('Deck exportado: ' + deck.criaturas.length + ' criaturas, ' + deck.equipamentos.length + ' equipamentos, ' + deck.mapas.length + ' mapas.', 'good');
  }

  // ---------- melhor time ----------

  const OPTIMIZER_SOURCE = '__OTIMIZADOR__'; // preenchido por ferramentas/empacotar.mjs
  const GOALS = [['rank', 'Mais pontos de rank'], ['velocidade', 'Vencer mais rápido (farm)'], ['seguranca', 'Vencer com mais folga']];
  const STAT_NAMES = { ad: 'ataque', hp: 'vida', ap: 'habilidade' };
  let worker = null;
  let suggested = null; // últimas sugestões do mapa calculado sozinho, com casas

  const unlock = () => root.querySelectorAll('.calc').forEach((b) => { b.disabled = busy || (b.classList.contains('try') && !suggested); });

  function stopOptimizer() {
    worker?.terminate();
    worker = null;
    unlock();
  }

  const describe = (c) => c.nome + ' nv ' + c.nivel + ' (' + c.genes + '%)' +
    (c.item ? ' + ' + c.item.nome + ' T' + c.item.tier + ' ' + STAT_NAMES[c.item.atributo] : '');

  function showTeams(list, r) {
    list.append(make('div', 'head', r.nome + (r.soPrimeiroAndar ? ' (só o 1º andar)' : '')));
    if (r.motivo) return list.append(make('div', 'off', 'Sem cálculo: ' + r.motivo));
    r.times.forEach((team, i) => {
      const wins = Math.round(team.vitoria * 100);
      list.append(make('div', wins === 100 ? 'on' : 'off',
        (r.times.length > 1 ? (i + 1) + 'º: ' : '') + 'vence em ' + wins + '% das simulações, rank ' + team.rank + ' de ' + r.maxRank + (team.ticks ? ', ' + team.ticks + ' ticks' : '')));
      team.criaturas.forEach((c, j) => list.append(make('div', 'unit', (j + 1) + '. ' + describe(c) + (team.casas ? ', casa ' + team.casas[j] : ''))));
      if (team.presas) list.append(make('div', 'off', 'Corredor: ' + team.presas + ' criatura(s) não alcançam o inimigo. O cálculo está otimista.'));
      list.append(make('div', 'test'));
    });
    if (r.ignorados) list.append(make('div', 'off', 'Confiança baixa: inimigos com habilidade ou item fora do cálculo.'));
    if (r.times.length > 1 && r.foraDoCalculo.length) list.append(make('div', 'off', 'Suas criaturas fora do cálculo: ' + r.foraDoCalculo.join(', ') + '.'));
  }

  function calculate(mapName, goal, list, status) {
    const deck = buildDeck();
    if (!deck) return log('Não consegui ler suas criaturas e equipamentos.', 'bad');
    suggested = null;
    stopOptimizer();
    list.replaceChildren();
    status.textContent = 'Calculando...';
    root.querySelectorAll('.calc').forEach((b) => { b.disabled = true; });
    const fail = (why) => { stopOptimizer(); status.textContent = 'Não consegui calcular.'; log('Melhor time: ' + why, 'bad'); refresh(); };
    try {
      const url = URL.createObjectURL(new Blob([OPTIMIZER_SOURCE], { type: 'text/javascript' }));
      worker = new Worker(url);
      URL.revokeObjectURL(url);
    } catch (error) { return fail('o navegador bloqueou o cálculo.'); }
    worker.onerror = () => fail('erro inesperado no cálculo.');
    let won = 0;
    let total = 0;
    worker.onmessage = ({ data }) => {
      if (data.erro) return fail(data.erro);
      if (data.fim) {
        stopOptimizer();
        status.textContent = mapName ? 'Pronto. Ordem: da frente para trás.' : 'Pronto: vitória em todas as simulações em ' + won + ' de ' + total + ' mapas calculados.';
        for (const notice of data.avisos) log('Deck: ' + notice, 'warn');
        return refresh();
      }
      if (data.times) { total++; if (data.times[0].vitoria === 1) won++; }
      if (mapName && data.times?.every((t) => t.casas)) suggested = { map: mapName, teams: data.times };
      if (mapName || data.times) showTeams(list, data);
      status.textContent = 'Calculando... ' + data.feito + ' de ' + data.total;
    };
    worker.postMessage({ deck, mapa: mapName, criterio: goal });
    refresh();
  }

  // Mapa atual: usa o motor do jogo. Se ele não existir nesta versão do jogo, cai na estimativa antiga.
  async function searchCurrent(goal, list, status) {
    const s = readState();
    const room = roomNow();
    if (!s?.map || !room) { log('Escolha um mapa no jogo antes.', 'warn'); return false; }
    if (busy) { log('Aguarde: ' + (doing || 'outra tarefa') + ' em andamento. STOP cancela.', 'warn'); return false; }
    try { engine(); } catch (error) {
      log('Motor de batalha do jogo indisponível. Usando a estimativa.', 'warn');
      calculate(s.map, goal, list, status);
      return false;
    }
    stopOptimizer();
    suggested = null;
    list.replaceChildren();
    root.querySelectorAll('.calc').forEach((b) => { b.disabled = true; });
    let shown = -1;
    const ok = await runTask('Melhor time', async (mine) => {
      const r = await searchTeams(room.id, goal, (percent, fights) => {
        if (percent === shown) return;
        shown = percent;
        status.textContent = 'Lutando em memória... ' + percent + '% (' + fights + ' batalhas)';
      }, mine);
      suggested = { map: s.map, teams: r.teams };
      showTeams(list, { nome: s.map, maxRank: r.maxRank, times: r.teams, foraDoCalculo: [], soPrimeiroAndar: room.type === 'multi' });
      status.textContent = 'Pronto: ' + r.fights + ' batalhas no motor do jogo.';
      log('Melhor time, ' + s.map + ': vence ' + Math.round(r.teams[0].vitoria * 100) + '%.', r.teams[0].vitoria > 0 ? 'good' : 'warn');
    });
    if (!ok) status.textContent = 'Cálculo interrompido.';
    unlock();
    return ok;
  }

  // Põe o time no mapa, como o botão Autoconfigurar do jogo. Não começa a batalha.
  function useTeam(team, mode) {
    const s = readState();
    if (!s || s.fighting || sessionActive(s) || run.phase !== 'idle' || testing) { log('Termine a batalha atual antes.', 'warn'); return false; }
    if (s.map !== suggested?.map) { log('Volte para o mapa do cálculo antes de usar o time.', 'warn'); return false; }
    try {
      if (s.mode !== mode) globalThis.state.board.send({ type: 'setPlayMode', mode });
      setupTeam(team);
    } catch (error) { log('Usar o time: ' + (error instanceof Halt ? error.message : 'erro inesperado.'), 'bad'); return false; }
    log('Time colocado no mapa: ' + team.criaturas.map((c) => c.nome).join(', ') + '.', 'good');
    return true;
  }

  async function farmBoosted() {
    const s = readState();
    if (busy || run.phase !== 'idle' || !s || s.fighting || sessionActive(s)) return log('Termine o que está em andamento antes.', 'warn');
    if (!goToBoosted()) return;
    const mine = epoch;
    const ui = openTeams('velocidade');
    if (!(await searchCurrent('velocidade', ui.list, ui.status)) || mine !== epoch) return;
    const team = suggested.teams[0];
    if (team.vitoria < 0.9) return log('Nenhum time vence o boosted com segurança (melhor: ' + Math.round(team.vitoria * 100) + '%). Não vou gastar stamina.', 'warn');
    if (!useTeam(team, 'autoplay')) return;
    await sleep(800); // deixa a tela do jogo acompanhar
    if (mine === epoch) startBattle();
  }

  // ---------- fases ----------

  const openRooms = () => (globalThis.state.utils.ROOMS || []).filter((room) => {
    if (room.type !== 'single' || room.raid || !(room.staminaCost > 0)) return false;
    try { return !room.hidden?.(player()) && room.isUnlocked(player()) === true; } catch (_) { return false; }
  });
  const roomName = (id) => globalThis.state.utils.ROOM_NAME?.[id] ?? id;
  const tooHard = new Set(); // fases sem time bom o bastante nesta sessão: ficam para o fim da fila
  const pendingRooms = () => openRooms().filter((room) => !player().rooms?.[room.id]).sort((a, b) => Number(tooHard.has(a.id)) - Number(tooHard.has(b.id)));

  function gotoRoom(roomId) {
    const s = readState();
    if (!s || s.fighting || sessionActive(s) || run.phase !== 'idle' || testing) throw new Halt('Termine a batalha atual antes.');
    if (roomNow()?.id !== roomId) globalThis.state.board.send({ type: 'selectRoomById', roomId });
    if (roomNow()?.id !== roomId) throw new Halt('O jogo não abriu o mapa ' + roomName(roomId) + '.');
  }

  function placeTeam(team, mode) {
    if (contextOf('board').mode !== mode) globalThis.state.board.send({ type: 'setPlayMode', mode });
    setupTeam(team);
  }

  async function waitFor(test, ms, mine) {
    for (const end = Date.now() + ms; Date.now() < end;) {
      checkEpoch(mine);
      if (test()) return true;
      await sleep(100);
    }
    return false;
  }

  // wait: sem poção automática, espera a stamina voltar sozinha em vez de encerrar a tarefa.
  async function ensureStamina(cost, mine, wait = false) {
    for (let told = false; ;) {
      const now = readStamina();
      if (now === null) throw new Halt('Não consegui ler a stamina.');
      if (now >= cost + cfg.battleReserve) return;
      // Sem poção para beber (desligada, no limite ou acabou), quem pode esperar espera a stamina voltar.
      if (wait && !(auto.potion && count.potion - autoStart.potion < cfg.potionLimit && nextPotion())) {
        if (!told) log('Stamina ' + now + ' de ' + (cost + cfg.battleReserve) + '. Espero voltar e continuo sozinho.', 'warn');
        told = true;
        doing = 'esperando stamina (' + now + ' de ' + (cost + cfg.battleReserve) + ')';
        await sleep(1000);
        checkEpoch(mine);
        continue;
      }
      if (!auto.potion) throw new Halt('Stamina insuficiente (' + now + '). Com a Poção automática ligada, eu continuo.');
      if (count.potion - autoStart.potion >= cfg.potionLimit) throw new Halt('Stamina insuficiente e o limite de poções acabou.');
      await drinkPotion(mine);
      await sleep(500);
    }
  }

  // Última conferência antes de gastar stamina: o mapa e o time na tela têm de ser os que eu coloquei.
  async function readyToFight(roomId, team, mine) {
    if (!(await waitFor(findStart, WAIT_MS, mine))) throw new Halt('O jogo não liberou o botão Iniciar com este time.');
    const onBoard = (contextOf('board').boardConfig || []).filter((b) => b.type === 'player').map((b) => String(b.databaseId)).sort().join();
    if (roomNow()?.id !== roomId || onBoard !== team.criaturas.map((c) => String(c.id)).sort().join()) throw new Halt('O mapa ou o time mudou antes da batalha. Parei sem gastar stamina.');
  }

  // Uma batalha de verdade no modo manual. Devolve true se venceu.
  async function fightOnce(roomId, team, mine) {
    await readyToFight(roomId, team, mine);
    await startBattle();
    if (run.phase !== 'watching') throw new Halt('A batalha não começou.');
    await waitFor(() => run.phase === 'idle', TEST_TIMEOUT_MS, mine);
    if (!['victory', 'defeat'].includes(run.last)) throw new Halt('Não consegui ler o resultado da batalha.');
    await sleep(1500); // o jogo guarda o resultado e abre a tela de recompensas
    globalThis.state.board.send({ type: 'closeRewards' });
    return run.last === 'victory';
  }

  const percentOf = (team) => Math.round(team.vitoria * 100);

  async function clearRooms(mine) {
    const stuck = new Map(); // fases em que nenhum time serve por enquanto
    let battles = 0;
    let cleared = 0;
    try {
      for (;;) {
        checkEpoch(mine);
        const room = pendingRooms().find((x) => !stuck.has(x.id));
        if (!room) return;
        if (battles >= cfg.clearBattles) throw new Halt('Limite de ' + cfg.clearBattles + ' batalhas atingido.');
        gotoRoom(room.id);
        log('Fase ' + roomName(room.id) + ': procurando um time...');
        const { teams } = await searchTeams(room.id, 'seguranca', (percent) => { doing = 'fase ' + roomName(room.id) + ': time ' + percent + '%'; }, mine);
        const team = teams[0];
        if (percentOf(team) < cfg.clearChance) {
          stuck.set(room.id, percentOf(team));
          tooHard.add(room.id);
          log(roomName(room.id) + ': o melhor time vence só ' + percentOf(team) + '%. Pulei, sem gastar stamina.', 'warn');
          continue;
        }
        let won = false;
        for (let n = 1; n <= cfg.clearTries && !won; n++) {
          if (battles >= cfg.clearBattles) throw new Halt('Limite de ' + cfg.clearBattles + ' batalhas atingido.');
          await ensureStamina(room.staminaCost, mine);
          gotoRoom(room.id);
          placeTeam(team, 'manual');
          log(roomName(room.id) + ', tentativa ' + n + ' (' + percentOf(team) + '%): ' + team.criaturas.map((c) => c.nome).join(', ') + '.');
          battles++;
          doing = 'fase ' + roomName(room.id) + ': lutando';
          won = await fightOnce(room.id, team, mine);
        }
        if (won && !(await waitFor(() => player().rooms?.[room.id], 10000, mine))) throw new Halt('Venci, mas o jogo não registrou a fase. Recarregue a página.');
        if (won) { cleared++; tooHard.delete(room.id); log('FASE ZERADA: ' + roomName(room.id) + '!', 'good'); } else stuck.set(room.id, percentOf(team));
      }
    } finally {
      log('Zerar fases: ' + cleared + ' zerada(s) em ' + battles + ' batalha(s).' +
        (stuck.size ? ' Travou em: ' + [...stuck].map(([id, n]) => roomName(id) + ' (' + n + '%)').join(', ') + '.' : ''), cleared ? 'good' : 'warn');
    }
  }

  function askClear() {
    if (!player()) return log('Estado do jogo indisponível.', 'bad');
    const rooms = pendingRooms();
    if (!rooms.length) return log('Nenhuma fase aberta por zerar. Raids e mapas de vários andares ficam de fora.', 'warn');
    confirmAction('Zerar fases', 'Para cada fase, acho um time no motor do jogo e luto de verdade se a chance for de ' + cfg.clearChance + '% ou mais. Gasta stamina. As próximas vão abrindo.',
      rooms.map((x) => roomName(x.id) + ' - ' + x.staminaCost + ' de stamina'), 'Começar', () => runTask('Zerar fases', clearRooms));
  }

  // ---------- masterizar criatura ----------

  // Regra do jogo (Mountain Fortress): no nível máximo do tier, consome cópias da mesma espécie
  // com a raridade exata: 5 verdes, 4 azuis, 3 roxas e 2 amarelas, do tier 0 ao 3.
  const RARITY_NAMES = ['', 'cinza', 'verde', 'azul', 'roxa', 'amarela'];
  const COPY_EFFORT = [0, 1, 2, 5, 12, 30]; // peso aproximado de achar uma cópia, só para ordenar as sugestões

  function mastery(m, inUse = inUseIds(player())) {
    const sim = engine();
    const tier = m.tier ?? 0;
    if (tier > 4 || genesOf(m) === null) return null;
    const utils = globalThis.state.utils;
    const goalExp = utils.expAtLevel(sim.caps[tier]);
    const expLeft = Math.max(0, goalExp - m.exp);
    const plan = { m, tier, level: utils.expToCurrentLevel(m.exp), cap: sim.caps[tier], expLeft, rarity: 0, need: 0, copies: [] };
    if (tier < 4) {
      plan.rarity = tier + 2;
      plan.need = 5 - tier;
      plan.copies = player().monsters.filter((x) => x.gameId === m.gameId && x.id !== m.id && !((x.tier ?? 0) > 4) && genesOf(x) !== null && sim.rarity(genesOf(x)) === plan.rarity &&
        genesOf(x) < cfg.protectGenes && !x.locked && !x.shiny && !x.equipId && !(Number(x.exp) >= MAX_SELL_EXP) && !inUse.has(String(x.id)))
        .sort((a, b) => genesOf(a) - genesOf(b)).slice(0, plan.need);
    }
    plan.missing = plan.need - plan.copies.length;
    plan.done = tier === 4 && !expLeft;
    plan.ready = tier < 4 && !expLeft && !plan.missing;
    plan.effort = expLeft / 100000 + plan.missing * COPY_EFFORT[plan.rarity];
    return plan;
  }

  // A melhor criatura de cada espécie, da mais perto de evoluir para a mais longe.
  function masteryList() {
    const p = player();
    const inUse = inUseIds(p);
    const main = new Map();
    const rank = (m) => (m.tier ?? 0) * 1e10 + m.exp + genesOf(m);
    for (const m of p.monsters) if (genesOf(m) !== null && !((m.tier ?? 0) > 4) && !(main.has(m.gameId) && rank(main.get(m.gameId)) >= rank(m))) main.set(m.gameId, m);
    return [...main.values()].map((m) => mastery(m, inUse)).filter((x) => x && !x.done).sort((a, b) => a.effort - b.effort);
  }

  const shortExp = (n) => (n >= 1e6 ? (n / 1e6).toFixed(1).replace('.', ',') + ' mi' : Math.ceil(n / 1000) + ' mil');
  const title = (x) => speciesName(x.m) + ' nv ' + x.level + ' ★' + x.tier + ' (' + genesOf(x.m) + '%)';
  function missingText(x) {
    if (x.done) return 'já está no máximo antes de despertar';
    if (x.ready) return 'PRONTA para o tier ' + (x.tier + 1);
    const parts = [];
    if (x.expLeft) parts.push(shortExp(x.expLeft) + ' de XP até o nível ' + x.cap);
    if (x.missing) parts.push(x.missing + ' cópia(s) ' + RARITY_NAMES[x.rarity]);
    return 'falta ' + parts.join(' e ');
  }

  async function upgradeTier(id, ids, mine) {
    // Confere tudo de novo: a lista mostrada tem de ser exatamente a que o jogo vai consumir.
    const m = player().monsters.find((x) => x.id === id);
    const plan = m && mastery(m);
    if (!plan?.ready || plan.copies.map((x) => x.id).join() !== ids.join()) throw new Halt('Suas criaturas mudaram. Abra a janela de novo.');
    const consumed = plan.copies;
    const data = await api('inventory.upgradeMonsterTier', { upgradingMonsterId: id, sacrificingMonsterIds: ids }, mine);
    if (!Array.isArray(data.sacrificedIds) || data.nextTier == null) throw new Halt('Resposta inesperada. Recarregue o jogo para conferir.');
    updatePlayer((prev) => ({
      ...prev,
      gold: (prev.gold || 0) + Number(data.goldDiff || 0),
      monsters: prev.monsters.filter((x) => !data.sacrificedIds.includes(x.id)).map((x) => (x.id === id ? { ...x, tier: data.nextTier } : x)),
      questLog: { ...prev.questLog, ...data.questLogDiff }
    }));
    for (const x of consumed) if (data.sacrificedIds.includes(x.id)) noteEvent('consumo', x);
    log(speciesName(m) + ' subiu para o tier ' + data.nextTier + '! Novo nível máximo: ' + (engine().caps[data.nextTier] ?? '?') + '.', 'good');
  }

  // Inimigo acima do nível 50 conta como 50 (conferido em 12 batalhas reais: Dragon 500 e Corym 120/170).
  const xpLevels = (roomId) => globalThis.state.utils.getBoardMonstersFromRoomId(roomId).filter((v) => v.villain !== false).reduce((sum, v) => sum + Math.min(50, v.level || 0), 0);
  const XP_PER_LEVEL = 562.5; // wiki, Experience Formula: soma dos níveis vencidos x 562,5, com sorteio de -9% a +10%

  // Mapas abertos onde vale treinar. Com XP faltando, usa a XP por stamina que você já teve em cada mapa
  // e, nos que ainda não conhece, estima pelo nível dos inimigos. Se também faltam cópias, os mapas onde
  // elas caem vêm antes. Só com cópias faltando, vale a chance por stamina de cair a raridade certa.
  function trainingRooms(plan) {
    const forExp = plan.expLeft > 0;
    const drops = new Map(plan.missing ? dropSpots(plan.m.gameId, copyTiers().length ? null : plan.rarity).map((x) => [x.room.id, x.perStamina]) : []);
    const stats = roomStats();
    const rooms = openRooms().map((room) => {
      return { room, same: drops.get(room.id) || 0, levels: xpLevels(room.id), seen: stats.get(room.id) };
    });
    for (const x of rooms) x.value = forExp ? (x.seen?.wins ? x.seen.xpWon / x.seen.wins : x.levels * XP_PER_LEVEL) / x.room.staminaCost : x.same;
    return rooms.filter((x) => x.value > 0).sort((a, b) => Number(b.same > 0) - Number(a.same > 0) || b.value - a.value).slice(0, 15);
  }

  // Diz onde a espécie cai entre os mapas ainda fechados.
  function lockedText(plan) {
    const closed = dropSpots(plan.m.gameId, plan.rarity || null).filter((x) => !x.open).slice(0, 3).map((x) => roomName(x.room.id));
    return closed.length ? ' Cai também em: ' + closed.join(', ') + ' (ainda fechado). Use Zerar fases para abrir.' : '';
  }

  async function findTraining(plan, status, mine) {
    const { m } = plan;
    const forExp = plan.expLeft > 0;
    const name = speciesName(m);
    if (inDaycareNow(m.id) && forExp) throw new Stuck(name + ' está na creche. Tire de lá para treinar em batalha.');
    const rooms = trainingRooms(plan);
    if (!forExp && bestiary()?.full) throw new Stuck('Bestiário cheio: as cópias de ' + name + ' se perderiam. Venda as sobras antes.');
    if (!rooms.length) throw new Stuck('Nenhum mapa aberto dá ' + name + '.' + lockedText(plan));
    let closest = null;
    for (const [i, { room, same }] of rooms.entries()) {
      doing = 'treino: testando ' + roomName(room.id);
      status('Testando ' + roomName(room.id) + ' (' + (i + 1) + ' de ' + rooms.length + ')...');
      // Mapa onde a espécie cai merece mais tempo de procura: costuma ser o único.
      const seconds = Math.max(5, Math.round(cfg.teamSeconds / (same || !forExp ? 1 : 4)));
      const { teams } = await searchTeams(room.id, 'velocidade', () => {}, mine, { seconds, quick: true, must: forExp ? m : null });
      if (!teams.length) continue;
      if (percentOf(teams[0]) >= (forExp ? cfg.masterChance : cfg.copyChance)) return { room, team: teams[0], forExp };
      if (!closest || teams[0].vitoria > closest.vitoria) closest = { ...teams[0], name: roomName(room.id) };
    }
    throw new Stuck('Nenhum time vence com segurança para ' + (forExp ? 'treinar ' : 'juntar cópias de ') + name +
      (closest ? '. O mais perto foi ' + closest.name + ', com ' + percentOf(closest) + '%.' : '.'));
  }

  const planOf = (id) => { const m = player()?.monsters.find((x) => x.id === id); return m ? mastery(m) : null; };

  async function beginTraining(id, { room, team, forExp }, status, mine, max) {
    // Uma batalha que ainda estava rodando pode ter completado a meta durante a procura.
    const latest = planOf(id);
    if (!latest || (forExp ? !latest.expLeft : !latest.missing)) return false;
    const name = speciesName(latest.m);
    gotoRoom(room.id);
    placeTeam(team, 'autoplay');
    log('Treino de ' + name + ' em ' + roomName(room.id) + ' (vence ' + percentOf(team) + '%) para ' + (forExp ? 'ganhar XP' : 'juntar cópias') + '.', 'good');
    status('Treinando em ' + roomName(room.id) + '. STOP pausa.');
    doing = 'treino de ' + name + ' em ' + roomName(room.id);
    await readyToFight(room.id, team, mine);
    await startBattle(() => {
      const now = planOf(id);
      return !now || (forExp ? now.expLeft === 0 : bodiesMissing(now) === 0 || bestiary()?.full);
    }, max);
    return true;
  }

  async function train(id, status, mine) {
    const plan = planOf(id);
    if (!plan) throw new Halt('Criatura não encontrada.');
    if (plan.ready || plan.done) throw new Halt(speciesName(plan.m) + ' ' + missingText(plan) + '. Não precisa treinar.');
    if (!(await beginTraining(id, await findTraining(plan, status, mine), status, mine))) throw new Halt(speciesName(plan.m) + ' já chegou na meta: ' + missingText(planOf(id)) + '.');
  }

  // Espera o autoplay parar e a última batalha terminar.
  async function sessionEnd(cost, mine) {
    for (;;) {
      await sleep(500);
      checkEpoch(mine);
      const s = readState();
      if (run.phase === 'idle' && s && !sessionActive(s) && !s.fighting) break;
      if (run.phase === 'watching' && auto.potion && s?.session === 'refilling') await ensureStamina(cost, mine);
    }
    await sleep(1500);
  }

  // Treina, junta as cópias e sobe o tier em sequência, até o tier 4 no nível 50.
  // id null = fila: sempre a criatura mais perto de evoluir, pulando as que não têm como avançar.
  async function masterFully(id, status, mine) {
    const skipped = new Set();
    let diceLeft = cfg.diceMax;
    let battles = 0;
    let failed = 0;
    let spot = null; // reaproveita o mapa enquanto a meta for a mesma
    for (;;) {
      checkEpoch(mine);
      const plan = id === null ? masteryList().find((x) => !skipped.has(x.m.id)) : planOf(id);
      if (!plan) throw new Halt(id === null ? 'Nenhuma outra criatura tem como avançar agora.' : 'Criatura não encontrada.');
      const name = speciesName(plan.m);
      if (plan.done) return log(name + ' MASTERIZADA: nível ' + plan.level + ', tier ' + plan.tier + '!', 'good');
      if (plan.ready) {
        await exclusive(mine, async () => { const x = planOf(plan.m.id); if (x?.ready) await upgradeTier(x.m.id, x.copies.map((c) => c.id), mine); });
        spot = null;
        continue;
      }
      // Antes de gastar stamina, os dados transformam as repetidas que já existem nas cópias que faltam.
      if (plan.missing && diceLeft > 0 && rollable(plan).length && copyTiers().length) {
        const spent = await exclusive(mine, () => rollCopies(plan.m.id, diceLeft, mine));
        diceLeft -= spent;
        if (spent) continue;
      }
      if (battles >= cfg.masterBattles) throw new Halt('Limite de ' + cfg.masterBattles + ' batalhas atingido. Ainda ' + missingText(plan) + '.');
      if (spot?.id !== plan.m.id || spot.forExp !== plan.expLeft > 0) {
        try { spot = { ...(await findTraining(plan, status, mine)), id: plan.m.id }; } catch (error) {
          if (id !== null || !(error instanceof Stuck)) throw error;
          skipped.add(plan.m.id);
          log('Pulei ' + name + ': ' + error.message, 'warn');
          continue;
        }
      }
      await ensureStamina(spot.room.staminaCost, mine, true);
      const before = { ...tally };
      if (!(await beginTraining(plan.m.id, spot, status, mine, cfg.masterBattles - battles))) continue;
      if (run.phase === 'idle') throw new Halt('O treino não começou.');
      await sessionEnd(spot.room.staminaCost, mine);
      const fought = tally.fights - before.fights || run.runs;
      const won = tally.fights > before.fights ? tally.wins - before.wins : run.runs;
      battles += Math.max(1, fought);
      // Várias seguidas sem vencer é sinal de azar grande ou de time recusado.
      failed = won ? 0 : failed + Math.max(1, fought);
      if (failed >= 5) throw new Halt('Foram 5 batalhas sem vencer. Parei para não gastar mais stamina.');
    }
  }

  // ---------- treino em grupo ----------

  // Cada criatura do time ganha a XP cheia da batalha, e quem já está no nível máximo do tier não ganha nada.
  // Então rende mais o time que ainda vence levando o máximo de criaturas que precisam de XP.
  const learnersNow = () => masteryList().filter((x) => x.expLeft && !inDaycareNow(x.m.id)).sort((a, b) => a.expLeft - b.expLeft);

  async function findGroup(status, mine) {
    const list = learnersNow();
    if (!list.length) throw new Halt('Nenhuma criatura precisa de XP: todas estão no nível máximo do tier delas.');
    const ids = new Set(list.map((x) => x.m.id));
    const stats = roomStats();
    const rooms = openRooms().map((room) => {
      const seen = stats.get(room.id);
      const xp = seen?.wins ? seen.xpWon / seen.wins : xpLevels(room.id) * XP_PER_LEVEL;
      return { room, xp, seen: !!seen?.wins, top: xp * Math.min(room.maxTeamSize || 4, list.length) / room.staminaCost };
    }).filter((x) => x.top > 0).sort((a, b) => b.top - a.top).slice(0, 8);
    let best = null;
    for (const [i, x] of rooms.entries()) {
      // Nem vencendo sempre com o time todo aprendendo este mapa passaria do melhor: os próximos também não.
      if (best && x.top <= best.gain) break;
      doing = 'treino em grupo: testando ' + roomName(x.room.id);
      status('Testando ' + roomName(x.room.id) + ' (' + (i + 1) + ' de até ' + rooms.length + ')...' + (best ? ' Melhor até agora: ' + roomName(best.room.id) + ', com ' + best.count + ' aprendendo.' : ''));
      const { teams } = await searchTeams(x.room.id, 'velocidade', () => {}, mine, { seconds: Math.max(1, Math.round(cfg.teamSeconds / 5)), quick: true, learners: ids });
      for (const team of teams) {
        const count = team.criaturas.filter((c) => ids.has(c.id)).length;
        const gain = team.vitoria * count * x.xp / x.room.staminaCost; // XP somada, por stamina
        if (count && percentOf(team) >= cfg.masterChance && !(best && best.gain >= gain)) best = { ...x, team, count, gain, ids: team.criaturas.map((c) => c.id).filter((id) => ids.has(id)) };
      }
    }
    if (!best) throw new Halt('Nenhum time vence ' + cfg.masterChance + '% ou mais levando criaturas que precisam de XP.');
    return best;
  }

  async function trainGroup(status, mine) {
    let battles = 0;
    let failed = 0;
    let total = 0;
    const levels = () => new Map(player().monsters.map((m) => [m.id, m.exp]));
    try {
      for (;;) {
        const left = cfg.masterBattles - battles;
        if (left <= 0) throw new Halt('Limite de ' + cfg.masterBattles + ' batalhas atingido.');
        // Sobe quem já pode antes de escolher o time: com o tier novo, volta a ganhar XP.
        if (auto.evolve) await exclusive(mine, async () => { for (let next; (next = evolveNext());) await evolveOne(next, mine); });
        const spot = await findGroup(status, mine);
        const missing = () => spot.ids.filter((id) => planOf(id)?.expLeft > 0).length;
        while (missing() === spot.ids.length && battles < cfg.masterBattles) {
          await ensureStamina(spot.room.staminaCost, mine, true);
          const gone = spot.team.criaturas.some((c) => !player().monsters.some((m) => m.id === c.id) || inDaycareNow(c.id));
          if (gone) { log('Uma criatura do time saiu do deck. Vou procurar outro time.', 'warn'); break; }
          gotoRoom(spot.room.id);
          placeTeam(spot.team, 'autoplay');
          const names = spot.team.criaturas.filter((c) => spot.ids.includes(c.id)).map((c) => c.nome + ' ' + c.nivel).join(', ');
          log('Treino em grupo em ' + roomName(spot.room.id) + ' (vence ' + percentOf(spot.team) + '%): ' + spot.count + ' ganhando ~' + big(spot.xp) + ' de XP cada: ' + names + '.', 'good');
          status('Treinando ' + spot.count + ' em ' + roomName(spot.room.id) + '. STOP pausa.');
          doing = 'treino em grupo em ' + roomName(spot.room.id);
          await readyToFight(spot.room.id, spot.team, mine);
          const before = { ...tally };
          const exp = levels();
          // Para quando alguma chega ao nível máximo, para outra entrar no lugar, ou se o mapa novo render bem menos que o previsto.
          const worse = () => { const s = roomStats().get(spot.room.id); return !spot.seen && s?.wins && s.xpWon / s.wins < spot.xp * 0.8; };
          await startBattle(() => missing() < spot.ids.length || worse(), cfg.masterBattles - battles);
          if (run.phase === 'idle') throw new Halt('O treino não começou.');
          await sessionEnd(spot.room.staminaCost, mine);
          const fought = tally.fights - before.fights || run.runs;
          battles += Math.max(1, fought);
          failed = tally.wins > before.wins || run.runs && tally.fights === before.fights ? 0 : failed + Math.max(1, fought);
          for (const m of player().monsters) if (exp.has(m.id)) total += Math.max(0, m.exp - exp.get(m.id));
          if (failed >= 5) throw new Halt('Foram 5 batalhas sem vencer. Parei para não gastar mais stamina.');
          if (worse()) { log(roomName(spot.room.id) + ' rende menos XP do que o previsto. Vou recalcular.', 'warn'); break; }
        }
        for (const id of spot.ids) { const x = planOf(id); if (x && !x.expLeft) log(speciesName(x.m) + ' chegou ao nível ' + x.cap + '. ' + (x.done ? 'MASTERIZADA!' : x.ready ? 'PRONTA para o tier ' + (x.tier + 1) + ', em Masterizar criatura.' : 'Agora ' + missingText(x) + '.'), 'good'); }
      }
    } finally {
      if (battles) log('Treino em grupo: ' + battles + ' batalha(s), ' + big(total) + ' de XP somada.', 'good');
    }
  }

  function openGroup() {
    let list;
    try { list = learnersNow(); } catch (error) { return log('Treino em grupo: ' + (error instanceof Halt ? error.message : 'erro ao ler as criaturas.'), 'bad'); }
    if (!list.length) return log('Nenhuma criatura precisa de XP: todas estão no nível máximo do tier delas.', 'warn');
    openPanel('group', 'Treinar em grupo', (body) => {
      const status = make('p', 'off');
      const box = make('div', 'list teams');
      box.append(make('div', 'head', list.length + ' precisam de XP'), ...list.map((x) => creatureLine(x.m, title(x) + ': ' + shortExp(x.expLeft) + ' até o nível ' + x.cap)));
      const go = button('btn calc', 'fight', 'Começar', async () => {
        const ok = await runTask('Treino em grupo', (mine) => trainGroup((text) => { status.textContent = text; }, mine));
        if (!ok) status.textContent = 'Parou. Veja o log.';
      });
      const end = make('div', 'end');
      end.append(button('btn', 'upgrades', 'Configurar', () => openSettings('master')), go);
      body.append(make('p', '', 'Cada criatura do time ganha a XP inteira da batalha. Procuro o mapa e o time que vencem ' + cfg.masterChance + '% ou mais levando o máximo de criaturas que ainda sobem de nível, e troco quem chegar ao máximo. Gasta stamina, até ' + cfg.masterBattles + ' batalhas. Não consome criaturas.'), box, status, end);
    });
  }

  // ---------- itens ----------

  // Regra do jogo (forja): dois itens iguais do mesmo tier viram um do tier seguinte, por 50 de poeira x tier.
  // Se os atributos forem diferentes, o resultado fica com um dos dois, no sorteio.
  const forgeCost = (tier) => 50 * Math.max(tier, 1);
  const itemName = (e) => {
    let name = '#' + e.gameId;
    try { name = globalThis.state.utils.getEquipment(e.gameId).metadata.name; } catch (_) { /* item desconhecido */ }
    return name + ' T' + e.tier + (e.stat ? ' ' + (STAT_NAMES[e.stat] ?? e.stat) : '');
  };

  // Em cada time que o bot já achou, repete as mesmas batalhas com um item um tier acima e soma o que melhora.
  async function rankItems(status, mine) {
    const sim = engine();
    const p = player();
    const byId = (all, id) => all.find((x) => String(x.id) === String(id));
    const known = Object.entries(loadTeams()).filter(([roomId]) => openRooms().some((x) => x.id === roomId));
    const jobs = [];
    for (const [roomId, teams] of known) {
      const team = (teams[0] || []).map((b) => ({ m: byId(p.monsters, b.monsterId), e: b.equipId ? byId(p.equips, b.equipId) ?? null : null, tile: b.tileIndex }));
      if (team.length && team.every((x) => x.m)) jobs.push({ roomId, team });
    }
    if (!jobs.length) throw new Halt('Ainda não conheço nenhum time seu. Use Melhor time em um ou mais mapas antes.');
    const found = new Map();
    let sliceEnd = 0;
    for (const [i, { roomId, team }] of jobs.entries()) {
      status('Testando os itens em ' + roomName(roomId) + ' (' + (i + 1) + ' de ' + jobs.length + ')...');
      if (!busy) doing = 'itens: testando em ' + roomName(roomId);
      const place = sim.arena(roomId);
      const seeds = Array.from({ length: FINAL_SEEDS }, randomSeed);
      const test = async (list) => {
        let wins = 0;
        let points = 0;
        for (const seed of seeds) {
          if (performance.now() > sliceEnd) { await pause(); checkEpoch(mine); sliceEnd = performance.now() + 12; }
          const f = sim.fight(place, list, seed);
          wins += f.won ? 1 : 0;
          points += f.won ? 1 + 0.3 * (1 - f.ticks / place.maxTicks) : 0.3 * (1 - f.foesLeft);
        }
        return { wins: wins / seeds.length, points: points / seeds.length };
      };
      const base = await test(team);
      for (const x of team) {
        if (!x.e || x.e.tier >= 5) continue;
        const better = await test(team.map((y) => (y === x ? { ...y, e: { ...y.e, tier: y.e.tier + 1 } } : y)));
        const item = found.get(x.e.id) || { e: x.e, gain: 0, rooms: 0, best: null };
        const gain = better.points - base.points;
        item.gain += gain;
        item.rooms++;
        if (!item.best || gain > item.best.gain) item.best = { gain, roomId, from: base.wins, to: better.wins };
        found.set(x.e.id, item);
      }
    }
    return [...found.values()].sort((a, b) => b.gain - a.gain);
  }

  // Itens iguais que servem de par; o do mesmo atributo vem primeiro. Item de time salvo ou equipado não é gasto.
  function forgePair(e) {
    const p = player();
    const used = new Set(p.monsters.map((m) => m.equipId).filter(Boolean).map(String));
    for (const setup of Object.values(p.boardConfigs || {})) for (const b of setup || []) if (b?.equipId) used.add(String(b.equipId));
    return p.equips.filter((x) => x.id !== e.id && x.gameId === e.gameId && x.tier === e.tier && !used.has(String(x.id)))
      .sort((a, b) => Number(b.stat === e.stat) - Number(a.stat === e.stat))[0] ?? null;
  }

  // Mapas onde o item cai. Conta do painel de chances do jogo: stamina / 720 por vitória, dobro no boosted, dividido entre os itens do mapa.
  function itemSpots(gameId) {
    const boosted = contextOf('daily')?.boostedMap;
    return openRooms().map((room) => {
      if (room.id === boosted?.roomId) return { room, boosted: true, stat: boosted.equipStat, chance: boosted.equipId === gameId ? room.staminaCost * 2 / 720 : 0 };
      const pool = globalThis.state.utils.getBoardMonstersFromRoomId(room.id).filter((v) => v.villain !== false && v.equip).map((v) => v.equip.gameId);
      return { room, chance: pool.length ? room.staminaCost / 720 * pool.filter((x) => x === gameId).length / pool.length : 0 };
    }).filter((x) => x.chance > 0).sort((a, b) => b.chance / b.room.staminaCost - a.chance / a.room.staminaCost);
  }

  async function forge(idA, idB, mine) {
    const p = player();
    const a = p.equips.find((x) => x.id === idA);
    const b = a && forgePair(a);
    if (!b || b.id !== idB || a.tier >= 5) throw new Halt('Seus itens mudaram. Abra a janela de novo.');
    if (!hasFlag('forge')) throw new Halt('A forja ainda não está liberada na sua conta.');
    if ((p.dust || 0) < forgeCost(a.tier)) throw new Halt('Falta poeira: ' + (p.dust || 0) + ' de ' + forgeCost(a.tier) + '.');
    const reply = await api('inventory.forgeEquips', { equipA: idA, equipB: idB }, mine);
    if (!reply.nextEquip?.id || !Number.isFinite(Number(reply.dustDiff))) throw new Halt('Resposta inesperada da forja. Recarregue o jogo para conferir.');
    const gone = [idA, idB];
    const next = reply.nextEquip;
    updatePlayer((prev) => ({
      ...prev,
      dust: Math.max(0, (prev.dust || 0) + Number(reply.dustDiff)),
      equips: [...prev.equips.filter((x) => !gone.includes(x.id)), next],
      // Como o jogo faz: os times salvos perdem o item que não existe mais.
      boardConfigs: Object.fromEntries(Object.entries(prev.boardConfigs || {}).map(([k, list]) => [k, Array.isArray(list) ? list.map((x) => (gone.includes(x?.equipId) ? { ...x, equipId: undefined } : x)) : list]))
    }));
    // Os times que o bot lembra passam a usar o item novo.
    try {
      const teams = loadTeams();
      for (const list of Object.values(teams)) for (const team of list) for (const x of team) if (x.equipId === idA) x.equipId = next.id;
      localStorage.setItem(TEAMS_KEY, JSON.stringify(teams));
    } catch (_) { /* só não lembra */ }
    log('Item melhorado: ' + itemName(next) + '!', 'good');
  }

  // Luta no mapa que dá o item até cair um.
  async function farmItem(gameId, status, mine) {
    const count = () => player().equips.filter((e) => e.gameId === gameId).length;
    const start = count();
    const [spot] = itemSpots(gameId);
    if (!spot) throw new Halt('Nenhum mapa aberto dá este item.');
    status('Procurando um time para ' + roomName(spot.room.id) + '...');
    const { teams: [team] } = await searchTeams(spot.room.id, 'velocidade', () => {}, mine, { quick: true });
    if (percentOf(team) < cfg.copyChance) throw new Halt('O melhor time vence só ' + percentOf(team) + '% em ' + roomName(spot.room.id) + '. Não vou gastar stamina.');
    let battles = 0;
    let failed = 0;
    while (count() === start) {
      if (battles >= cfg.masterBattles) throw new Halt('Limite de ' + cfg.masterBattles + ' batalhas atingido, e o item ainda não caiu.');
      await ensureStamina(spot.room.staminaCost, mine, true);
      gotoRoom(spot.room.id);
      placeTeam(team, 'autoplay');
      status('Lutando em ' + roomName(spot.room.id) + ' até cair. STOP pausa.');
      doing = 'buscar item em ' + roomName(spot.room.id);
      await readyToFight(spot.room.id, team, mine);
      const before = { ...tally };
      await startBattle(() => count() > start, cfg.masterBattles - battles);
      if (run.phase === 'idle') throw new Halt('A batalha não começou.');
      await sessionEnd(spot.room.staminaCost, mine);
      const fought = tally.fights - before.fights || run.runs;
      battles += Math.max(1, fought);
      failed = tally.wins > before.wins || run.runs && tally.fights === before.fights ? 0 : failed + Math.max(1, fought);
      if (failed >= 5) throw new Halt('Foram 5 batalhas sem vencer. Parei para não gastar mais stamina.');
    }
    log('O item caiu depois de ' + battles + ' batalha(s)!', 'good');
  }

  function openItems() {
    if (!Array.isArray(player()?.equips)) return log('Não consegui ler seus itens.', 'bad');
    openPanel('items', 'Melhorar itens', (body) => {
      const status = make('p', '', 'Repito suas batalhas no motor do jogo com cada item um tier acima, para ver qual melhora mais os seus times.');
      const box = make('div', 'list teams');
      const info = make('p');
      const say = (text) => { status.textContent = text; };
      let ranked = [];
      let current = null;
      const up = button('btn', 'up', 'Melhorar', () => {
        const { e } = current;
        const pair = forgePair(e);
        confirmAction('Melhorar item', 'Os dois itens somem e viram um T' + (e.tier + 1) + ', por ' + forgeCost(e.tier) + ' de poeira (você tem ' + (player().dust || 0) + '). Não dá para desfazer.' +
          (pair.stat !== e.stat ? ' ATENÇÃO: os atributos são diferentes, então o jogo sorteia qual dos dois fica.' : ''), [itemName(e), itemName(pair)], 'Juntar os 2',
          () => runQuick('Melhorar item', (mine) => forge(e.id, pair.id, mine)).then((ok) => { if (ok) openItems(); }));
      });
      const farm = button('btn', 'fight', 'Buscar o par', () => runTask('Buscar item', (mine) => farmItem(current.e.gameId, say, mine)).then((ok) => say(ok ? 'Pronto. Analise de novo.' : 'Parou. Veja o log.')));
      const pick = (item) => {
        current = item;
        const { e } = item;
        const pair = forgePair(e);
        const cost = forgeCost(e.tier);
        const dust = player().dust || 0;
        const [spot] = itemSpots(e.gameId);
        const wins = spot && Math.ceil(1 / spot.chance);
        info.textContent = itemName(e) + ' para T' + (e.tier + 1) + ': ' + (pair ? 'você já tem o par (' + itemName(pair) + ')' : 'falta outro ' + itemName({ ...e, stat: '' })) + ', e custa ' + cost + ' de poeira (você tem ' + dust + ').' +
          (spot ? ' Cai em ' + roomName(spot.room.id) + (spot.boosted ? ' (boosted' + (spot.stat ? ', sempre com ' + (STAT_NAMES[spot.stat] ?? spot.stat) : '') + ')' : '') + ': ' + pct(spot.chance) + ' por vitória, em média ' + big(wins) + ' vitórias e ' + big(wins * spot.room.staminaCost) + ' de stamina, de qualquer tier.' : ' Nenhum mapa aberto dá este item hoje.');
        up.disabled = !pair || dust < cost || !hasFlag('forge');
        farm.disabled = !spot;
        box.querySelectorAll('.near').forEach((n) => n.classList.toggle('on', n.dataset.id === String(e.id)));
      };
      const show = () => {
        box.replaceChildren(make('div', 'head', 'Do que mais ajuda para o que menos ajuda'), ...ranked.map((item) => {
          const { e, best } = item;
          const change = Math.round(best.from * 100) !== Math.round(best.to * 100) ? 'vitória de ' + Math.round(best.from * 100) + '% para ' + Math.round(best.to * 100) + '% em ' + roomName(best.roomId) : item.gain > 0.01 ? 'vence um pouco mais rápido' : 'quase não muda';
          const row = make('button', 'near', null, () => pick(item));
          row.dataset.id = e.id;
          row.append(ico(forgePair(e) ? 'yes' : 'equips'), itemName(e) + ': ' + change + ' (em ' + item.rooms + ' mapa' + (item.rooms > 1 ? 's' : '') + ')');
          return row;
        }));
        if (ranked.length) pick(ranked[0]); else box.append(make('div', 'off', 'Seus times não usam itens que ainda possam subir.'));
      };
      up.disabled = farm.disabled = true;
      const go = button('btn', 'graph', 'Analisar', async () => {
        const ok = await runQuick('Analisar itens', async (mine) => { ranked = await rankItems(say, mine); });
        say(ok ? 'Pronto. Escolha um item para ver o que falta.' : 'Parou. Veja o log.');
        if (ok) show();
      });
      const end = make('div', 'end');
      end.append(farm, up, go);
      body.append(status, box, info, end);
    });
  }

  // ---------- dados que rodam os stats ----------

  // O dado Common rola os 5 genes, o Uncommon 4, o Rare 3, o Epic 2 e o Legendary 1. O jogo sempre fica com
  // o resultado novo, mesmo pior. SUPOSIÇÃO: cada gene sai de 1 a 20 com a mesma chance.
  const rollCache = [[1]];
  function rollOdds(dice) { // chance de cada soma com N dados de 20
    for (let n = rollCache.length; n <= dice; n++) {
      const next = Array(20 * n + 1).fill(0);
      rollCache[n - 1].forEach((p, sum) => { for (let k = 1; k <= 20; k++) next[sum + k] += p / 20; });
      rollCache[n] = next;
    }
    return rollCache[dice];
  }
  const range = (dice, lo, hi) => rollOdds(dice).reduce((sum, p, i) => sum + (i >= lo && i <= hi ? p : 0), 0);

  // Melhor jogada para a soma cair entre lo e hi: rola os genes mais baixos (ou os mais altos, se for para descer),
  // e entre os tipos prefere o que tem mais chance pelo quanto você tem dele.
  function bestRoll(m, lo, hi, tiers) {
    const genes = GENES.map((g) => ({ g, v: m[g] })).sort((a, b) => a.v - b.v);
    const total = genesOf(m);
    let best = null;
    for (const tier of tiers) {
      const have = stock('diceManipulator' + tier);
      if (!have) continue;
      const n = 6 - tier;
      const picked = total > hi ? genes.slice(-n) : genes.slice(0, n);
      const kept = total - picked.reduce((sum, x) => sum + x.v, 0);
      const chance = range(n, lo - kept, hi - kept);
      const better = range(n, total + 1 - kept, 100);
      if (chance > 0 && !(best && best.chance * best.have >= chance * have)) best = { tier, stats: picked.map((x) => x.g), chance, better, have };
    }
    return best;
  }

  const canRoll = (m) => m && !m.shiny && !m.locked && !((m.tier ?? 0) > 4) && !m.awaken && genesOf(m) !== null && genesOf(m) < 100;

  // Rola até a soma dos genes cair entre lo e hi. Devolve quantos dados gastou.
  async function rollUntil(id, lo, hi, tiers, max, mine, allowed = () => true) {
    let used = 0;
    for (;;) {
      const m = player().monsters.find((x) => x.id === id);
      const genes = m && genesOf(m);
      if (!canRoll(m)) throw new Halt('A criatura mudou no meio. Parei de usar dados.');
      if (genes >= lo && genes <= hi) return { used, done: true, genes };
      if (!allowed(m)) return { used, done: false, kept: true, genes };
      if (used >= max) return { used, done: false, genes, why: 'Limite de ' + max + ' dados atingido.' };
      const roll = bestRoll(m, lo, hi, tiers);
      if (!roll) return { used, done: false, genes, why: 'Acabaram os dados que servem.' };
      const reply = await api('inventory.diceManipulator', { rarity: roll.tier, manipStats: roll.stats, monsterId: id }, mine);
      const next = reply.manipulatingMonster;
      if (!next || next.id !== id || genesOf(next) === null) throw new Halt('Resposta inesperada do dado. Recarregue o jogo.');
      updatePlayer((prev) => ({ ...applyInventory(prev, reply.inventoryDiff, reply.questLogDiff), monsters: prev.monsters.map((x) => (x.id === id ? { ...x, ...next } : x)) }));
      used++;
      count.dice++;
    }
  }

  const tiersUpTo = (n) => Array.from({ length: n }, (_, i) => i + 1);
  const copyTiers = () => (cfg.diceCopies ? tiersUpTo(cfg.diceCopyTier).filter((t) => stock('diceManipulator' + t)) : []);

  // Repetidas que podem ser roladas: nunca a principal nem as protegidas, e nunca uma que já tem a raridade certa
  // para este tier ou para os próximos.
  function rollable(plan) {
    if (plan.tier >= 4 || !cfg.diceCopies) return [];
    const inUse = inUseIds(player());
    const free = player().monsters.filter((x) => x.gameId === plan.m.gameId && x.id !== plan.m.id && canRoll(x) && !x.equipId && !((x.tier ?? 0) > 0) &&
      genesOf(x) < cfg.protectGenes && genesOf(x) <= genesOf(plan.m) && !(Number(x.exp) >= MAX_SELL_EXP) && !inUse.has(String(x.id)));
    const kept = new Set();
    for (let tier = plan.tier; tier < 4; tier++) free.filter((x) => rarityOf(genesOf(x)) === tier + 2).sort((a, b) => genesOf(a) - genesOf(b)).slice(0, 5 - tier).forEach((x) => kept.add(x.id));
    return free.filter((x) => !kept.has(x.id)).sort((a, b) => genesOf(b) - genesOf(a));
  }
  const RARITY_FROM = [0, 40, 50, 60, 70, 80];
  const rarityTop = (rarity) => Math.min(rarity === 5 ? 100 : RARITY_FROM[rarity] + 9, cfg.protectGenes - 1);
  // Quantas cópias ainda precisam cair, já contando as que os dados conseguem acertar.
  const bodiesMissing = (plan) => Math.max(0, plan.missing - (copyTiers().length ? rollable(plan).length : 0));

  // Rola as repetidas até terem a raridade que a principal pede agora. Devolve quantos dados gastou.
  async function rollCopies(id, max, mine) {
    let used = 0;
    let made = 0;
    try {
      for (;;) {
        const plan = planOf(id);
        const target = plan?.missing ? rollable(plan)[0] : null;
        if (!target || !copyTiers().length || used >= max) return used;
        const from = genesOf(target);
        if (!busy) doing = 'dados: ' + speciesName(target) + ' até ficar ' + RARITY_NAMES[plan.rarity];
        const r = await rollUntil(target.id, RARITY_FROM[plan.rarity], rarityTop(plan.rarity), copyTiers(), max - used, mine, (m) => rollable(planOf(id)).some((x) => x.id === m.id));
        used += r.used;
        // Saiu numa cor que ainda vai servir (ou melhor que a principal): guarda e segue com outra repetida.
        if (r.kept) { log(speciesName(target) + ' foi de ' + from + '% para ' + r.genes + '% (' + RARITY_NAMES[rarityOf(r.genes)] + ') com ' + r.used + ' dado(s). Guardei, porque serve para um tier mais alto.', 'good'); continue; }
        if (!r.done) { log(speciesName(target) + ' foi de ' + from + '% para ' + r.genes + '%, ainda sem ficar ' + RARITY_NAMES[plan.rarity] + '. ' + r.why, 'warn'); return used; }
        made++;
        log(speciesName(target) + ' foi de ' + from + '% para ' + r.genes + '% (' + RARITY_NAMES[plan.rarity] + ') com ' + r.used + ' dado(s).', 'good');
      }
    } finally {
      if (used) log('Dados: ' + used + ' usado(s), ' + made + ' cópia(s) pronta(s).');
    }
  }

  function openDice(selected) {
    let plans;
    try { plans = masteryList().filter((x) => x.missing && rollable(x).length); } catch (error) { return log('Dados: ' + (error instanceof Halt ? error.message : 'erro ao ler as criaturas.'), 'bad'); }
    openPanel('dice', 'Rodar stats', (body) => {
      const have = make('div', 'gauges');
      for (let t = 1; t <= 5; t++) { const g = make('span'); g.title = DICE_NAMES[t] + ': rola ' + (6 - t) + (t < 5 ? ' genes' : ' gene'); g.append(ico('mini-dicemanipulator'), DICE_NAMES[t] + ' ' + stock('diceManipulator' + t)); have.append(g); }
      const area = make('div');
      const showCopies = () => {
        area.replaceChildren(make('p', '', 'Rola as repetidas fracas até ficarem na cor que a principal pede para subir de tier. Assim quase toda cópia que cai serve.'));
        const list = make('div', 'list teams');
        if (!plans.length) list.append(make('div', 'off', 'Nenhuma repetida para rolar agora.'));
        for (const x of plans) {
          const spare = rollable(x);
          const uses = Math.min(spare.length, x.missing);
          const roll = bestRoll(spare[0], RARITY_FROM[x.rarity], rarityTop(x.rarity), copyTiers());
          const row = make('button', 'near', null, () => {
            if (!roll) return log('Você não tem dados do tipo permitido em Configurações > Dados.', 'warn');
            confirmAction('Rodar cópias', 'Vou rolar ' + speciesName(x.m) + ' até ' + uses + ' ficar(em) ' + RARITY_NAMES[x.rarity] + '. Gasta em média ' + big(Math.ceil(uses / roll.chance)) + ' dados, no máximo ' + cfg.diceMax + '. Os genes antigos se perdem. A principal (' + genesOf(x.m) + '%) não é rolada.',
              spare.slice(0, uses).map((c) => creatureLine(c, speciesName(c) + ' - ' + genesOf(c) + '% de genes')), 'Rodar', () => runQuick('Dados', (mine) => rollCopies(x.m.id, cfg.diceMax, mine)).then(() => openDice()));
          });
          row.append(face(x.m.gameId, genesOf(x.m), x.m.shiny), title(x) + ': ' + uses + ' de ' + x.missing + ' ' + RARITY_NAMES[x.rarity] + '(s) que faltam, ' + (roll ? pct(roll.chance) + ' por dado' : 'sem dados'));
          list.append(row);
        }
        area.append(list);
      };
      const showOne = () => {
        const inCare = new Set(player().daycareSlots?.map((d) => String(d?.monsterId)));
        const all = player().monsters.filter((m) => canRoll(m) && !inCare.has(String(m.id))).sort((a, b) => speciesName(a).localeCompare(speciesName(b)) || genesOf(b) - genesOf(a));
        const pick = make('select', 'pick');
        for (const m of all) { const o = make('option', '', speciesName(m) + ' nv ' + globalThis.state.utils.expToCurrentLevel(m.exp) + ' (' + genesOf(m) + '%)'); o.value = m.id; pick.append(o); }
        if (all.some((m) => m.id === selected)) pick.value = selected;
        const goal = make('input');
        Object.assign(goal, { type: 'number', min: 1, max: 100, name: 'diceGoal' });
        const rows = [make('label', 'row', 'Criatura'), make('label', 'row', 'Parar com genes a partir de (%)'), make('label', 'row', 'Tipo de dado')];
        const top = make('select');
        for (let t = 1; t <= 5; t++) { const o = make('option', '', DICE_NAMES[t] + ': rola ' + (6 - t) + ', você tem ' + stock('diceManipulator' + t)); o.value = t; o.disabled = !stock('diceManipulator' + t); top.append(o); }
        top.value = [5, 4, 3, 2, 1].find((t) => stock('diceManipulator' + t)) ?? 5;
        rows[0].append(pick); rows[1].append(goal); rows[2].append(top);
        const info = make('p');
        const now = () => player().monsters.find((m) => String(m.id) === pick.value);
        const rollNow = () => (now() ? bestRoll(now(), Number(goal.value), 100, [Number(top.value)]) : null);
        const show = () => {
          const m = now();
          if (!m) return;
          const roll = rollNow();
          info.textContent = 'Genes: vida ' + m.hp + ', ataque ' + m.ad + ', habilidade ' + m.ap + ', armadura ' + m.armor + ', resistência ' + m.magicResist + '. ' +
            (genesOf(m) >= Number(goal.value) ? 'Já chegou nesse valor.' : roll ? 'Próximo dado: ' + DICE_NAMES[roll.tier] + ', ' + pct(roll.chance) + ' de chegar lá e ' + pct(roll.better) + ' de melhorar.' : 'Com este dado não dá para chegar lá.');
        };
        const restart = () => { goal.value = Math.min(100, genesOf(now()) + 5); show(); };
        if (all.length) { pick.addEventListener('change', restart); goal.addEventListener('input', show); top.addEventListener('change', show); restart(); }
        const go = button('btn', 'mini-dicemanipulator', 'Rodar até chegar', () => {
          const m = now();
          const want = Number(goal.value);
          const tier = Number(top.value); // só o tipo escolhido: se acabar, para, sem passar para um dado que rola mais genes
          const roll = rollNow();
          if (!Number.isInteger(want) || want > 100 || !roll || genesOf(m) >= want) return log('Escolha um valor de genes acima do atual e que os dados alcancem.', 'warn');
          confirmAction('Rodar stats', speciesName(m) + ' tem ' + genesOf(m) + '%. Vou rolar até ' + want + '% ou mais, só com dados ' + DICE_NAMES[tier] + ', no máximo ' + Math.min(cfg.diceMax, roll.have) + '. ATENÇÃO: cada dado troca os genes na hora, e não dá para voltar. Se os dados acabarem antes, ela pode ficar pior do que está.',
            [creatureLine(m, 'Primeiro dado: ' + pct(roll.chance) + ' de chegar lá, ' + pct(1 - roll.better) + ' de não melhorar')], 'Rodar', () => runQuick('Dados', async (mine) => {
              const from = genesOf(m);
              const r = await rollUntil(m.id, want, 100, [tier], cfg.diceMax, mine);
              log(speciesName(m) + ' foi de ' + from + '% para ' + r.genes + '% com ' + r.used + ' dado(s).' + (r.why ? ' ' + r.why : ''), r.done ? 'good' : 'warn');
            }).then(() => openDice(m.id)));
        });
        const end = make('div', 'end');
        end.append(go);
        area.replaceChildren(...rows, info, end);
      };
      const nav = tabs([['copias', 'star-tier-4', 'Cópias para o tier'], ['uma', 'creature', 'Uma criatura']], (key) => (key === 'uma' ? showOne() : showCopies()));
      body.append(have, make('p'), nav.bar, area);
      nav.pick(selected ? 'uma' : 'copias');
    });
  }

  // Repetidas que a criatura principal nunca mais vai poder consumir: raridade abaixo da que ela pede agora.
  // Uma com genes melhores que a principal nunca entra.
  function leftovers(plan) {
    const sim = engine();
    const ids = new Set(player().monsters.filter((x) => x.gameId === plan.m.gameId && x.id !== plan.m.id && genesOf(x) !== null &&
      genesOf(x) <= genesOf(plan.m) && (plan.tier >= 4 || sim.rarity(genesOf(x)) < plan.rarity)).map((x) => String(x.id)));
    return sellable(ids, 101);
  }
  const inDaycareNow = (id) => (player()?.daycareSlots || []).some((d) => String(d?.monsterId) === String(id));

  // Onde caem as cópias que faltam e quanto deve custar, em média.
  function copyOdds(x) {
    if (!x.missing) return x.done ? '' : 'Não falta nenhuma cópia.';
    const name = RARITY_NAMES[x.rarity];
    const better = player().monsters.some((m) => m.gameId === x.m.gameId && m.id !== x.m.id && genesOf(m) > genesOf(x.m)) ? ' Você tem outra com genes melhores que esta.' : '';
    const dice = copyTiers().length > 0;
    const [best] = dropSpots(x.m.gameId, dice ? null : x.rarity);
    const spare = dice ? Math.min(x.missing, rollable(x).length) : 0;
    if (spare === x.missing) return 'Os dados resolvem as cópias que faltam com as repetidas que você já tem.' + better;
    if (!best?.open) return 'Nenhum mapa aberto dá cópias.' + lockedText(x) + better;
    const wins = (x.missing - spare) / best.chance;
    return (dice ? 'Com dados, qualquer uma que cair serve' + (spare ? ' e ' + spare + ' já dá(ão) para rolar' : '') + ': ' : 'Cópia ' + name + ': ') + pct(best.chance) + ' a cada vitória em ' + roomName(best.room.id) + (best.boosted ? ' (boosted)' : '') + '. Em média ' + big(Math.ceil(wins)) + ' vitórias, ' + big(Math.ceil(wins * best.room.staminaCost)) + ' de stamina.' + better;
  }

  function openMastery(selected) {
    let plans;
    try { plans = masteryList(); } catch (error) { return log('Masterizar: ' + (error instanceof Halt ? error.message : 'erro ao ler as criaturas.'), 'bad'); }
    if (!plans.length) return log('Nenhuma criatura para masterizar.', 'warn');
    openPanel('mastery', 'Masterizar criatura', (body) => {
      const row = make('label', 'row', 'Criatura');
      const pick = make('select', 'pick');
      for (const x of plans) { const o = make('option', '', title(x)); o.value = x.m.id; pick.append(o); }
      if (plans.some((x) => x.m.id === selected)) pick.value = selected;
      row.append(pick);
      const hero = make('div', 'hero');
      const info = make('p');
      const meter = make('div', 'meter');
      const odds = make('p', 'off');
      const status = make('p', 'off');
      const list = make('div', 'list teams');
      const up = make('button', 'btn', 'Subir tier', () => {
        const x = current();
        const ids = x.copies.map((c) => c.id);
        confirmAction('Subir tier', speciesName(x.m) + ' vai para o tier ' + (x.tier + 1) + '. Estas criaturas serão consumidas e não voltam:',
          x.copies.map((c) => creatureLine(c, speciesName(c) + ' nv ' + globalThis.state.utils.expToCurrentLevel(c.exp) + ' - ' + genesOf(c) + '% de genes')), 'Consumir ' + ids.length,
          () => runQuick('Subir tier', (mine) => upgradeTier(x.m.id, ids, mine)).then(() => openMastery(x.m.id)));
      });
      const say = (text) => { status.textContent = text; };
      const start = async (name, fn) => {
        const id = pick.value;
        const ok = await runTask(name, (mine) => fn(id, say, mine));
        if (!ok) say('Parou. Veja o log.');
        return ok;
      };
      const go = make('button', 'btn', 'Treinar', () => start('Treinar', train));
      const all = make('button', 'btn', 'Até o máximo', () => {
        const x = current();
        confirmAction('Masterizar até o máximo', 'Vou treinar ' + speciesName(x.m) + ', juntar cópias e subir o tier em sequência, até o nível 50. Gasta stamina' + (cfg.diceCopies ? ', dados (até ' + cfg.diceMax + ') nas repetidas' : '') + ' e CONSOME cópias de ' + speciesName(x.m) + ' sem perguntar de novo. Não entram: travadas, shiny, equipadas, treinadas, em time salvo, na creche ou com ' + cfg.protectGenes + '% de genes ou mais.',
          ['Agora: ' + missingText(x), 'Limite: ' + cfg.masterBattles + ' batalhas'], 'Começar', () => start('Masterizar', masterFully).then((ok) => { if (ok) openMastery(x.m.id); }));
      });
      const extra = make('button', 'btn', 'Vender sobras', () => {
        const x = current();
        const list = leftovers(x);
        const ids = list.map((c) => String(c.id));
        confirmAction('Vender sobras', 'Estas ' + speciesName(x.m) + ' não servem mais para subir o tier da principal:',
          list.map((c) => creatureLine(c, speciesName(c) + ' nv ' + globalThis.state.utils.expToCurrentLevel(c.exp) + ' - ' + genesOf(c) + '% de genes')), 'Vender ' + ids.length,
          () => runQuick('Venda', (mine) => sellCreatures(ids, ids.length, mine, 101)).then(() => openMastery(x.m.id)));
      });
      const current = () => plans.find((x) => x.m.id === pick.value);
      const show = () => {
        const x = current();
        const { m } = x;
        const floor = x.tier ? globalThis.state.utils.expAtLevel(engine().caps[x.tier - 1]) : 0;
        const goalExp = m.exp + x.expLeft;
        const fill = make('i');
        fill.style.width = Math.round(100 * Math.min(1, Math.max(0, (m.exp - floor) / Math.max(1, goalExp - floor)))) + '%';
        meter.replaceChildren(fill);
        hero.replaceChildren(face(m.gameId, genesOf(m), m.shiny), info);
        odds.textContent = copyOdds(x);
        info.textContent = title(x) + ': ' + missingText(x) + '.' + (x.need ? ' Cópias ' + RARITY_NAMES[x.rarity] + 's: ' + x.copies.length + ' de ' + x.need + '.' : '');
        up.disabled = !x.ready;
        go.disabled = x.ready;
        extra.disabled = !leftovers(x).length;
      };
      pick.addEventListener('change', show);
      list.append(make('div', 'head', 'Mais perto de evoluir'));
      for (const x of plans.slice(0, 12)) {
        const near = make('button', 'near ' + (x.ready ? 'on' : ''), null, () => { pick.value = x.m.id; show(); });
        near.append(face(x.m.gameId, genesOf(x.m), x.m.shiny), title(x) + ': ' + missingText(x));
        list.append(near);
      }
      const end = make('div', 'end');
      const queue = make('button', 'btn', 'Todas em fila', () => {
        confirmAction('Masterizar em fila', 'Vou sempre na criatura mais perto de evoluir: treino, junto cópias e subo o tier, uma depois da outra. Gasta stamina' + (cfg.diceCopies ? ', dados (até ' + cfg.diceMax + ') nas repetidas' : '') + ' e CONSOME cópias repetidas sem perguntar de novo. Não entram: travadas, shiny, equipadas, treinadas, em time salvo, na creche ou com ' + cfg.protectGenes + '% de genes ou mais.',
          [...plans.slice(0, 6).map((x) => creatureLine(x.m, title(x) + ': ' + missingText(x))), 'Limite: ' + cfg.masterBattles + ' batalhas'], 'Começar', () => runTask('Masterizar em fila', (mine) => masterFully(null, say, mine)).then(() => say('Parou. Veja o log.')));
      });
      end.append(extra, up, go, all, queue);
      body.append(row, hero, meter, odds, list, status, end);
      show();
    });
  }

  async function trySandbox(list, status) {
    if (!suggested) return log('Calcule o mapa atual antes de testar.', 'warn');
    const { map, teams } = suggested;
    const lines = list.querySelectorAll('.test');
    lines.forEach((l) => { l.textContent = ''; });
    const buttons = root.querySelectorAll('.calc');
    buttons.forEach((b) => { b.disabled = true; });
    status.textContent = 'Testando no sandbox. Não gasta stamina. STOP interrompe.';
    const report = (i, text, all) => { lines[i].textContent = 'Sandbox: ' + text; lines[i].className = 'test ' + (all ? 'on' : 'off'); };
    const ok = await runTask('Teste no sandbox', (mine) => testTeams(map, teams, report, mine));
    unlock();
    status.textContent = ok ? 'Teste terminado. Seu mapa voltou como estava.' : 'Teste interrompido. Veja o log.';
  }

  function openTeams(initialGoal) {
    const ui = {};
    if (testing) return log('Aguarde o fim do teste no sandbox.', 'warn');
    suggested = null;
    openPanel('team', 'Melhor time', (body) => {
      const row = make('label', 'row', 'Objetivo');
      const goal = make('select');
      for (const [value, label] of GOALS) { const o = make('option', '', label); o.value = value; goal.append(o); }
      row.append(goal);
      if (typeof initialGoal === 'string') goal.value = initialGoal;
      const status = make('p', '', 'Usa suas criaturas e todos os seus itens, até os já equipados.');
      const list = make('div', 'list teams');
      Object.assign(ui, { list, status });
      const end = make('div', 'end');
      const tryIt = make('button', 'btn calc try', 'Testar no sandbox', () => trySandbox(list, status));
      tryIt.disabled = true;
      const use = make('button', 'btn calc try', 'Usar o 1º', () => useTeam(suggested.teams[0], 'manual'));
      use.disabled = true;
      end.append(
        use,
        tryIt,
        make('button', 'btn calc', 'Todos os mapas', () => calculate(null, goal.value, list, status)),
        make('button', 'btn calc', 'Mapa atual', () => searchCurrent(goal.value, list, status))
      );
      body.append(row, status, list, make('p', 'off', 'Mapa atual luta no motor do próprio jogo. Todos os mapas é só uma estimativa, sem habilidades nem posição.'), end);
    }, stopOptimizer);
    return ui;
  }

  // ---------- janelas de dados e shiny ----------

  const EVENT_NAMES = { venda: 'vendida', consumo: 'consumida', pergaminho: 'pergaminho' };
  const when = (t) => new Date(t).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
  const averages = (list) => list.reduce((a, b) => a + b, 0) / (list.length || 1);

  function openData(first = 'mapas') {
    let current = first;
    const win = openPanel('data', 'Dados', (body) => {
      const sum = make('div', 'sum');
      const list = make('div', 'list wide');
      const note = make('p', 'off');
      const draw = () => {
        const all = data.batalhas;
        const drops = all.filter((b) => b.d && b.d.q !== null);
        const box = (value, label) => { const d = make('div'); d.append(make('b', '', value), label); return d; };
        const stamina = all.reduce((n, b) => n + b.c, 0);
        sum.replaceChildren(
          box(big(all.length), 'batalhas'), box(all.length ? Math.round(100 * averages(all.map((b) => b.w))) + '%' : '-', 'vitórias'),
          box(big(stamina), 'de stamina'), box(drops.length ? Math.round(averages(drops.map((b) => b.d.q))) + '%' : '-', 'genes, em média'));
        const top = list.scrollTop;
        list.replaceChildren(...(all.length || current === 'historico' ? views[current](drops) : [make('div', 'off', 'Nada guardado ainda. Cada batalha que terminar com o bot aberto entra aqui, mesmo as que você jogar na mão.')]));
        list.scrollTop = top;
        note.textContent = { mapas: 'Ordenado por XP por stamina. A XP é por criatura do time.', genes: 'O esperado vem da regra de genes do jogo para os mapas onde você lutou.', historico: 'Tudo o que o bot vendeu ou consumiu e o que saiu dos pergaminhos.' }[current];
      };
      const views = {
        mapas: () => {
          const table = make('table');
          const row = (cells, tag) => { const tr = make('tr'); tr.append(...cells.map((c) => make(tag, '', c))); return tr; };
          table.append(row(['Mapa', 'Lutas', 'Vitórias', 'XP/st.', 'Gold/st.', 'Criaturas'], 'th'));
          const per = (value, s) => (s.stamina ? big(value / s.stamina) : '-');
          for (const s of [...roomStats().values()].sort((a, b) => b.xp / (b.stamina || 1) - a.xp / (a.stamina || 1))) {
            table.append(row([roomName(s.id) + (s.boosted ? ' (boosted)' : ''), s.n, Math.round(100 * s.wins / s.n) + '%', per(s.xp, s), per(s.gold, s), s.drops], 'td'));
          }
          return [table];
        },
        genes: (drops) => {
          const got = [0, 0, 0, 0, 0, 0];
          const hoped = [0, 0, 0, 0, 0, 0];
          for (const b of drops) {
            got[rarityOf(b.d.q)]++;
            // Nível do inimigo daquela espécie no mapa; com vários níveis, a média das chances.
            let foes = [];
            try { foes = globalThis.state.utils.getBoardMonstersFromRoomId(b.m).filter((v) => v.gameId === b.d.g && v.villain !== false); } catch (_) { /* mapa sumiu */ }
            for (const v of foes.length ? foes : [{ level: 0 }]) geneOdds(v.level || 0, !!b.b).forEach((p, i) => { hoped[i] += p / (foes.length || 1); });
          }
          const most = Math.max(1, ...got, ...hoped);
          const box = make('div', 'bars');
          ['abaixo de 40%', ...RARITY_NAMES.slice(1)].forEach((name, i) => {
            const line = make('div');
            const meter = make('span', 'meter');
            const fill = make('i');
            fill.style.width = 100 * got[i] / most + '%';
            meter.append(fill);
            line.append(make('span', '', name), meter, make('span', '', got[i] + ' (esperado: ' + hoped[i].toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + ')'));
            box.append(line);
          });
          const best = [...drops].sort((a, b) => b.d.s - a.d.s || b.d.q - a.d.q).slice(0, 20);
          return [box, make('div', 'head', 'Melhores que caíram'), ...best.map((b) => {
            const line = make('div', 'line');
            line.append(face(b.d.g, b.d.q, b.d.s), speciesName({ gameId: b.d.g }) + ' ' + b.d.q + '%' + (b.d.s ? ' SHINY' : '') + ', ' + roomName(b.m) + ', ' + when(b.t));
            return line;
          })];
        },
        historico: () => {
          const lines = [...data.eventos].reverse().slice(0, 200).map((e) => {
            const line = make('div', 'line');
            line.append(face(e.g, e.q, e.s), when(e.t) + ' ' + EVENT_NAMES[e.tipo] + ': ' + speciesName({ gameId: e.g }) + (e.n ? ' nv ' + e.n : '') + ' ' + (e.q ?? '?') + '%' + (e.s ? ' SHINY' : ''));
            return line;
          });
          return lines.length ? lines : [make('div', 'off', 'Nada vendido nem consumido ainda.')];
        }
      };
      const nav = tabs([['mapas', 'map', 'Mapas'], ['genes', 'grade', 'Genes'], ['historico', 'hourglass', 'Histórico']], (key) => { current = key; draw(); });
      const end = make('div', 'end');
      end.append(button('btn', 'shiny-star', 'Caça a shiny', () => openShiny()), button('btn', 'graph', 'Exportar CSV', exportData));
      body.append(nav.bar, sum, list, note, end);
      nav.pick(first);
      body.draw = draw;
    });
    win.redraw = win.querySelector('.body').draw;
  }

  function saveFile(name, type, text) {
    const link = make('a');
    link.href = URL.createObjectURL(new Blob([text], { type }));
    link.download = name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 10000);
  }
  function exportData() {
    if (!data.batalhas.length) return log('Ainda não há batalhas guardadas.', 'warn');
    const quote = (v) => '"' + String(v ?? '').replace(/"/g, '""') + '"';
    const rows = data.batalhas.map((b) => [new Date(b.t).toISOString(), roomName(b.m), b.b ? 'sim' : 'não', b.w ? 'vitória' : 'derrota', b.tk, b.c, b.x, b.o,
      b.d ? speciesName({ gameId: b.d.g }) : '', b.d?.q ?? '', b.d?.s ? 'sim' : '', (b.i || []).map(([k, n, a]) => a + 'x ' + k + ' ' + n).join('; ')]);
    saveFile('bestiary-dados.csv', 'text/csv', '\ufeff' + [['data', 'mapa', 'boosted', 'resultado', 'ticks', 'stamina', 'xp', 'gold', 'criatura', 'genes', 'shiny', 'itens'], ...rows].map((x) => x.map(quote).join(',')).join('\n'));
    log('Dados exportados: ' + rows.length + ' batalhas.', 'good');
  }

  function openShiny() {
    if (!player() || !globalThis.state.utils?.ROOMS) return log('Estado do jogo indisponível.', 'bad');
    const { getBoardMonstersFromRoomId } = globalThis.state.utils;
    const species = new Map();
    for (const room of openRooms()) try {
      for (const v of getBoardMonstersFromRoomId(room.id)) if (v.villain !== false) species.set(v.gameId, speciesName(v));
    } catch (_) { /* mapa sem dados */ }
    openPanel('shiny', 'Caça a shiny', (body) => {
      const mine = player().monsters.filter((m) => m.shiny);
      const have = make('div', 'hero');
      have.append(...mine.slice(0, 10).map((m) => face(m.gameId, genesOf(m), true)), mine.length ? 'Você tem ' + mine.length + ' shiny. O bot nunca vende nem consome.' : 'Você ainda não tem shiny.');
      const scrolls = shinyScrolls();
      const chance = 1 - (1 - SHINY.scroll) ** scrolls;
      const best = make('p', '', 'Pergaminho é o melhor caminho: 1 em 100 cada, seja qual for o tipo. Você tem ' + scrolls + ' até o tipo ' + SCROLL_NAMES[cfg.shinyTier] + ': ' + pct(chance) + ' de sair pelo menos um. Juntar pergaminhos diminui essa chance.');
      const row = make('label', 'row', 'Procurar uma espécie');
      const pick = make('select', 'pick');
      for (const [id, name] of [...species].sort((a, b) => a[1].localeCompare(b[1]))) { const o = make('option', '', name); o.value = id; pick.append(o); }
      row.append(pick);
      const hero = make('div', 'hero');
      const show = () => {
        const id = Number(pick.value);
        const [spot] = dropSpots(id);
        if (!spot) return hero.replaceChildren();
        const wins = 1 / (spot.chance * SHINY.battle);
        hero.replaceChildren(face(id, 0, true), make('p', '', 'Melhor mapa: ' + roomName(spot.room.id) + ', ' + pct(spot.chance) + ' de cair por vitória. Shiny em batalha é 1 em 100 mil drops: em média ' + big(wins) + ' vitórias e ' + big(wins * spot.room.staminaCost) + ' de stamina. Trate como sorte enquanto você upa.'));
      };
      pick.addEventListener('change', show);
      const won = data.batalhas.filter((b) => b.d);
      const luck = make('p', 'off', 'Até agora: ' + won.length + ' drops e ' + data.eventos.filter((e) => e.tipo === 'pergaminho').length + ' pergaminhos guardados, ' + (won.filter((b) => b.d.s).length + data.eventos.filter((e) => e.tipo === 'pergaminho' && e.s).length) + ' shiny. Raids dão 1 em 10 mil.');
      const go = button('btn', 'mini-summonscroll-shiny', 'Usar pergaminhos até sair', askShiny);
      go.disabled = !scrolls;
      const end = make('div', 'end');
      end.append(button('btn', 'upgrades', 'Configurar', () => openSettings('shiny')), go);
      body.append(have, best, row, hero, luck, end);
      show();
    });
  }

  function askShiny() {
    const lines = [];
    for (let tier = 1; tier <= cfg.shinyTier; tier++) if (stock('summonScroll' + tier)) lines.push(stock('summonScroll' + tier) + ' ' + SCROLL_NAMES[tier]);
    const total = Math.min(shinyScrolls(), cfg.shinyMax);
    if (!total) return log('Você não tem pergaminhos até o tipo ' + SCROLL_NAMES[cfg.shinyTier] + '.', 'warn');
    const room = bestiary();
    confirmAction('Caça a shiny', 'Usar até ' + total + ' pergaminhos, do menor para o maior, parando no primeiro shiny? A chance total é de ' + pct(1 - (1 - SHINY.scroll) ** total) + '. Pergaminho usado não volta.' +
      (room && room.size - room.have < total ? ' Só há ' + (room.size - room.have) + ' vagas no bestiário; paro quando encher.' : ''), lines, 'Usar', () => runQuick('Caça a shiny', huntShiny));
  }

  function showStatus() {
    openPanel('status', 'Status', (body) => { body.append(make('div', 'list')); });
    refresh();
  }

  const logLines = [];
  function log(text, level) {
    logLines.push({ text: new Date().toTimeString().slice(0, 8) + ' ' + text, level: level || '' });
    if (logLines.length > 200) logLines.shift();
    renderLog();
  }
  function renderLog() {
    const box = root.querySelector('.log');
    if (!box) return;
    box.replaceChildren(...logLines.map((l) => make('div', l.level, l.text)));
    box.scrollTop = box.scrollHeight;
  }

  // Item: [rótulo, ação, marcado?] ou submenu [rótulo, lista]; null é um separador.
  const MENUS = {
    Main: () => [
      ['Dados...', () => openData(), undefined, 'graph'],
      ['Status', showStatus, undefined, 'monster-list'],
      ['Exportar deck...', exportDeck, undefined, 'bag'],
      ['Limpar log', () => { logLines.length = 0; renderLog(); }, undefined, 'refresh'],
      null,
      ['Restaurar padrões', () => confirmAction('Restaurar padrões', 'Todas as configurações voltam ao padrão. Seus dados e times guardados ficam.', [], 'Restaurar', () => { Object.assign(cfg, defaults, { left: cfg.left, top: cfg.top }); saveConfig(); log('Configurações restauradas.'); }), undefined, 'upgrades'],
      null,
      ['Sair', () => cleanup(), undefined, 'no']
    ],
    Options: () => [
      ['Poção automática', () => setAuto('potion', !auto.potion), auto.potion, 'stamina3'],
      ['Juntar pergaminhos', () => setAuto('fuse', !auto.fuse), auto.fuse, 'summonscroll3'],
      ['Abrir pergaminhos (' + SCROLL_NAMES[cfg.openTier] + (cfg.openTier < 5 ? ' ou melhor)' : ')'), () => setAuto('open', !auto.open), auto.open, 'summonscroll5'],
      ['Venda automática', () => setAuto('sell', !auto.sell), auto.sell, 'goldpile'],
      ['Creche automática', () => setAuto('care', !auto.care), auto.care, 'daycare'],
      ['Evolução automática', () => setAuto('evolve', !auto.evolve), auto.evolve, 'up'],
      null,
      ['Configurar', SECTIONS.map(([key, icon, name]) => [name + '...', () => openSettings(key), undefined, icon])]
    ],
    Tools: () => [
      ['Melhor time...', () => openTeams(), undefined, 'autosetup'],
      ['Masterizar criatura...', () => openMastery(), undefined, 'star-tier-4'],
      ['Treinar em grupo...', openGroup, undefined, 'creature'],
      ['Rodar stats (dados)...', () => openDice(), undefined, 'mini-dicemanipulator'],
      ['Melhorar itens...', openItems, undefined, 'equips'],
      ['Caça a shiny...', openShiny, undefined, 'shiny-star'],
      null,
      ['Iniciar batalha', () => startBattle(), undefined, 'fight'],
      null,
      ['Beber uma poção', () => runQuick('Poção', drinkPotion), undefined, 'stamina1'],
      ['Juntar pergaminhos...', askFuse, undefined, 'summonscroll3'],
      ['Usar pergaminhos...', askScrolls, undefined, 'summonscroll1'],
      ['Vender criaturas...', askSell, undefined, 'goldpile']
    ],
    Map: () => [['Ir para o mapa boosted', goToBoosted, undefined, 'boosted-map'], ['Farmar o boosted com o melhor time', farmBoosted, undefined, 'autoplay'], null, ['Zerar fases...', askClear, undefined, 'map']],
    Help: () => [
      ['Sobre', () => openPanel('about', 'Sobre', (body) => {
        body.append(
          make('p', '', 'BestiaryBot NG ' + VERSION + '. Homenagem ao TibiaBot NG, sem ligação com ele nem com o jogo.'),
          make('p', '', 'Funções adaptadas do Bestiary Arena Mod Loader (TheMegafuji, MathiasBynens) e do SuperMod Loader (Muhamad), licença MIT. Ícones e retratos são os do próprio jogo.'),
          make('p', '', 'STOP desliga tudo. Os automáticos voltam desligados quando a página recarrega.')
        );
      }), undefined, 'info']
    ]
  };

  let openMenuName = null;
  function closeMenu() {
    root.querySelectorAll('.drop').forEach((d) => d.remove());
    root.querySelectorAll('.menu .open').forEach((b) => b.classList.remove('open'));
    openMenuName = null;
  }

  function dropdown(items, left, top, level) {
    root.querySelectorAll('.drop').forEach((d) => { if (Number(d.dataset.level) >= level) d.remove(); });
    const drop = make('div', 'drop');
    drop.dataset.level = level;
    drop.setAttribute('role', 'menu');
    for (const item of items) {
      if (!item) { drop.append(make('hr')); continue; }
      const [label, action, checked, icon] = item;
      const sub = Array.isArray(action);
      const button = make('button');
      button.setAttribute('role', checked === undefined ? 'menuitem' : 'menuitemcheckbox');
      if (checked !== undefined) button.setAttribute('aria-checked', String(checked));
      const mark = make('span', '', icon ? null : checked ? '✓' : '');
      if (icon) mark.append(ico(icon));
      button.append(mark, make('span', '', label), make('span', '', sub ? '▸' : checked ? '✓' : ''));
      const openSub = () => { const r = button.getBoundingClientRect(); dropdown(action, r.right - 2, r.top - 3, level + 1); };
      button.addEventListener('click', () => { if (sub) return openSub(); closeMenu(); action(); });
      button.addEventListener('pointerenter', (e) => {
        if (e.pointerType !== 'mouse') return;
        if (sub) openSub();
        else root.querySelectorAll('.drop').forEach((d) => { if (Number(d.dataset.level) > level) d.remove(); });
      });
      drop.append(button);
    }
    root.append(drop);
    place(drop, left, top);
  }

  function toggleMenu(name, button) {
    const same = openMenuName === name;
    closeMenu();
    if (same) return;
    openMenuName = name;
    button.classList.add('open');
    const r = button.getBoundingClientRect();
    dropdown(MENUS[name](), r.left, r.bottom, 1);
  }

  function buildMain() {
    const win = openWindow('main', 'BestiaryBot NG', () => cleanup());
    const menu = make('div', 'menu');
    for (const name of Object.keys(MENUS)) {
      const button = make('button', '', name, () => toggleMenu(name, button));
      button.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && openMenuName && openMenuName !== name) toggleMenu(name, button); });
      menu.append(button);
    }
    const tools = make('div', 'tools');
    const tool = (icon, name, action, autoKey) => {
      const node = make('button', 'tool', null, () => { closeMenu(); action(); });
      node.title = name;
      node.setAttribute('aria-label', name);
      if (autoKey) node.dataset.auto = autoKey;
      node.append(ico(icon));
      return node;
    };
    const toggle = (icon, key) => tool(icon, AUTO_NAMES[key] + ' (liga e desliga)', () => setAuto(key, !auto[key]), key);
    tools.append(
      toggle('stamina3', 'potion'), toggle('summonscroll3', 'fuse'), toggle('summonscroll5', 'open'), toggle('goldpile', 'sell'), toggle('daycare', 'care'), toggle('up', 'evolve'), make('hr'),
      tool('autosetup', 'Melhor time', () => openTeams()), tool('boosted-map', 'Farmar o boosted', farmBoosted), tool('map', 'Zerar fases', askClear), make('hr'),
      tool('star-tier-4', 'Masterizar criatura', () => openMastery()), tool('creature', 'Treinar em grupo', openGroup), tool('mini-dicemanipulator', 'Rodar stats (dados)', () => openDice()), tool('equips', 'Melhorar itens', openItems), tool('shiny-star', 'Caça a shiny', openShiny), tool('graph', 'Dados', () => openData()), make('hr'),
      tool('upgrades', 'Configurações', () => openSettings())
    );
    const gauges = make('div', 'gauges');
    for (const [key, icon, name] of [['stamina', 'stamina', 'Stamina'], ['bestiary', 'creature', 'Vagas no bestiário'], ['scrolls', 'summonscroll1', 'Pergaminhos (tipos 1 a 5)'], ['potions', 'stamina1', 'Poções (tipos 1 a 5)']]) {
      const g = make('span');
      g.title = name;
      g.append(ico(icon), make('span', key, '-'));
      gauges.append(g);
    }
    const strip = make('div', 'strip');
    strip.append(make('div', 'off'), make('button', 'btn stop', 'STOP', () => stopAll()));
    const box = make('div', 'list log');
    box.style.cssText = 'margin:0;border-width:1px 0 0;height:84px';
    box.setAttribute('role', 'log');
    win.style.width = '448px'; // fixa: texto longo no log não pode empurrar o STOP para baixo de outra janela
    win.append(menu, tools, gauges, strip, box);
    place(win, cfg.left, cfg.top);
  }

  function refresh() {
    const line = windows.main?.querySelector('.strip div');
    if (!line) return;
    const active = [auto.potion && 'poção', auto.fuse && 'juntar', auto.open && 'abrir', auto.sell && 'venda', auto.care && 'creche', auto.evolve && 'evolução', run.phase !== 'idle' && 'batalha', testing ? 'teste no sandbox' : busy && doing, worker && 'calculando'].filter(Boolean);
    line.textContent = active.length ? 'Ativo: ' + active.join(', ') : 'Parado';
    line.className = active.length ? 'on' : 'off';
    for (const node of windows.main.querySelectorAll('[data-auto]')) node.setAttribute('aria-pressed', String(auto[node.dataset.auto]));
    const s = readState();
    const show = (v) => v ?? '?';
    const space = bestiary();
    const sumOf = (prefix) => [1, 2, 3, 4, 5].reduce((n, t) => n + stock(prefix + t), 0);
    const gauge = (key, text, bad) => { const g = windows.main.querySelector('.gauges .' + key); g.textContent = text; g.classList.toggle('bad', !!bad); };
    gauge('stamina', show(s?.stamina), false);
    gauge('bestiary', space ? space.have + '/' + space.size : '?', space?.full);
    gauge('scrolls', sumOf('summonScroll'), false);
    gauge('potions', sumOf('stamina'), false);
    const list = windows.status?.querySelector('.list');
    if (!list) return;
    list.replaceChildren(...(!s ? ['Aguardando o estado do jogo...'] : [
      'Jogador: ' + s.name + ' | Gold: ' + show(s.gold),
      'Stamina: ' + show(s.stamina) + ' | Custo do mapa: ' + show(s.cost),
      'Mapa: ' + show(s.map) + ' | Modo: ' + show(s.mode),
      'Autoplay: ' + s.session + ' | Batalhas: ' + s.runs,
      'Poções (1 a 5): ' + [1, 2, 3, 4, 5].map((t) => stock('stamina' + t)).join(' / '),
      'Pergaminhos (1 a 5): ' + [1, 2, 3, 4, 5].map((t) => stock('summonScroll' + t)).join(' / '),
      'Nesta sessão: ' + count.potion + ' poções, ' + count.fused + ' fusões, ' + count.scrolls + ' pergaminhos',
      'Vendidas: ' + count.sold + ' por ' + count.gold + ' gold'
    ]).map((t) => make('div', '', t)));
  }

  const onOutside = (e) => { if (openMenuName && !e.composedPath().some((n) => n.classList?.contains('drop') || n.classList?.contains('menu'))) closeMenu(); };
  // Se a janela do navegador encolher, nenhuma janela do bot pode ficar fora da tela.
  const onResize = () => { for (const win of Object.values(windows)) place(win, win.offsetLeft, win.offsetTop); };
  let timer = null;

  function tick() {
    if ((Object.values(auto).some(Boolean) || busy || run.phase === 'watching') && humanCheckVisible()) stopAll('Verificação humana na tela. Tudo desligado; resolva você mesmo.');
    const s = readState();
    try { recordBattle(); } catch (error) { pending = null; console.error('[BestiaryBot NG]', error); }
    watchBattle(s);
    runCare();
    runAutos(s);
    refresh();
  }

  function cleanup() {
    clearInterval(timer);
    stopOptimizer();
    epoch++;
    for (const key of Object.keys(auto)) auto[key] = false;
    // Sair não pode deixar rodando um autoplay que o bot começou.
    const s = readState();
    if (['starting', 'watching'].includes(run.phase) && run.mode === 'autoplay' && s && sessionActive(s)) findPause()?.click();
    if (run.control) window.AutoplayManager?.releaseControl?.(OWNER);
    Object.assign(run, { phase: 'idle', control: false });
    document.removeEventListener('pointerdown', onOutside, true);
    removeEventListener('resize', onResize);
    host.remove();
    if (window.__bestiaryBotNG === handle) delete window.__bestiaryBotNG;
  }

  const handle = { cleanup, testes: testResults };
  window.__bestiaryBotNG = handle;
  const style = make('style', '', CSS);
  root.append(style);
  document.body.append(host);
  document.addEventListener('pointerdown', onOutside, true);
  addEventListener('resize', onResize);
  buildMain();
  log('BestiaryBot NG ' + VERSION + ' carregado. Tudo começa desligado.');
  timer = setInterval(tick, TICK_MS);
  refresh();
  // O mod loader chama cleanup() ao desativar; colado no console, "context" não existe.
  if (typeof context !== 'undefined' && context) context.exports = { cleanup };
})();
