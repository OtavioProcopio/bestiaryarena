// ARQUIVO GERADO por ferramentas/empacotar.mjs. Edite mod/src/ e otimizador/src/.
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

  const VERSION = '0.7.0';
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
  const POTION_NAMES = ['', 'Mini', 'Strong', 'Great', 'Ultimate', 'Supreme'];
  const MAX_SELL_EXP = 52251; // mesmo limite do Autoseller: acima disso a criatura já foi treinada

  if (window.__bestiaryBotNG) window.__bestiaryBotNG.cleanup();

  // ---------- configuração ----------

  // [chave, rótulo, padrão, mínimo, máximo]
  const FIELDS = {
    potion: [
      ['potionBelow', 'Beber quando a stamina for menor que', 30, 1, 360],
      ['potionMaxTier', 'Usar poções até o tier (1 a 5)', 3, 1, 5],
      ['potionKeep', 'Guardar de cada tipo', 5, 0, 99999],
      ['potionLimit', 'Máximo de poções por ativação', 10, 1, 1000]
    ],
    fuse: [
      ['fuseMaxTier', 'Juntar até criar o tier (2 a 5)', 5, 2, 5],
      ['fuseKeep', 'Guardar de cada tipo', 0, 0, 99999]
    ],
    scroll: [
      ['scrollTier', 'Tier do pergaminho (1 a 5)', 1, 1, 5],
      ['scrollCount', 'Quantos usar', 5, 1, 500]
    ],
    sell: [
      ['sellBelow', 'Vender com genes abaixo de (%)', 50, 1, 100],
      ['sellKeep', 'Guardar as melhores de cada espécie', 1, 0, 999],
      ['sellLimit', 'Máximo de vendas por ativação', 50, 1, 1000]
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
      ['masterBattles', 'Máximo de batalhas por ativação', 60, 1, 1000]
    ],
    team: [
      ['teamSeconds', 'Segundos procurando o melhor time', 40, 1, 600]
    ]
  };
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

  // ---------- pedidos ao servidor ----------

  class Halt extends Error {} // interrompe a tarefa atual com um motivo legível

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

  const count = { potion: 0, sold: 0, gold: 0, fused: 0, scrolls: 0 };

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

  async function useScrolls(mine) {
    const tier = cfg.scrollTier;
    const wanted = splitNames(cfg.scrollWanted);
    for (let i = 0; i < cfg.scrollCount; i++) {
      if (!stock('summonScroll' + tier)) { log('Acabaram os pergaminhos ' + SCROLL_NAMES[tier] + '.', 'warn'); return; }
      const data = await api('inventory.summonScroll', { rarity: tier }, mine);
      const monster = data.summonedMonster;
      updatePlayer((prev) => {
        const next = applyInventory(prev, data.inventoryDiff, data.questLogDiff);
        if (monster) next.monsters = [...prev.monsters, monster];
        return next;
      });
      count.scrolls++;
      if (!monster) throw new Halt('Resposta inesperada do pergaminho. Recarregue o jogo.');
      const name = speciesName(monster);
      log('Pergaminho ' + (i + 1) + '/' + cfg.scrollCount + ': ' + name + ' ' + (genesOf(monster) ?? '?') + '%' + (monster.shiny ? ' SHINY!' : ''), monster.shiny ? 'good' : '');
      if (monster.shiny) { log('Shiny encontrado. Parei de usar pergaminhos.', 'good'); return; }
      if (wanted.includes(name.toLowerCase())) { log('Saiu ' + name + ', que você procurava. Parei.', 'good'); return; }
    }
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
      return m.id != null && genes !== null && genes < below &&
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
  async function startBattle(until = null) {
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
    if (s.runs >= cfg.battleMax || (s.runs === cfg.battleMax - 1 && s.fighting && s.result === 'initial' && s.tick >= 16)) return stopBattle('Limite de ' + cfg.battleMax + ' batalha(s).');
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
  // must: criatura obrigatória no time. quick: para assim que um time vencer todas as batalhas de triagem.
  async function searchTeams(roomId, goal, onProgress, mine, { seconds = cfg.teamSeconds, must = null, quick = false } = {}) {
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
    if (must) strongest.set(speciesName(must).replace('Barrel ', ''), must);
    const creatures = [...strongest.values()];
    const items = [null, ...new Map(p.equips.map((e) => [e.gameId + '|' + e.tier + '|' + e.stat, e])).values()];
    if (!creatures.length || !place.tiles.length) throw new Halt('Não há criaturas ou casas livres para calcular.');

    const any = (list) => list[Math.floor(Math.random() * list.length)];
    const legal = (t) => t.length > 0 && (!must || t.some((x) => x.m === must)) && t.length <= place.maxTeam && new Set(t.map((x) => x.m)).size === t.length &&
      new Set(t.map((x) => x.tile)).size === t.length && new Set(t.map((x) => x.e).filter(Boolean)).size === t.filter((x) => x.e).length;
    const fresh = () => ({ m: any(creatures), e: any(items), tile: any(place.tiles) });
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
        else if (kind < 0.55) a.m = any(creatures);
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
      const value = (f) => (f.won ? 1000 + SEARCH_GOALS[goal](f, place) : 400 * (1 - f.foesLeft));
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
    while (Date.now() - begin < limit && !(quick && best[0]?.points >= 1000)) {
      // No começo sorteia mais; depois refina os melhores.
      const wild = !best.length || Math.random() < (Date.now() - begin < limit / 5 ? 0.6 : 0.08);
      const team = wild ? Array.from({ length: place.maxTeam }, (_, i) => (must && !i ? { ...fresh(), m: must } : fresh())) : mutate(best[Math.floor(Math.random() ** 2 * best.length)].team);
      await consider(team);
      if (performance.now() > sliceEnd) { await pause(); checkEpoch(mine); sliceEnd = performance.now() + 12; }
      onProgress(Math.min(99, Math.round((Date.now() - begin) / limit * 100)), fights);
    }
    // Sementes novas: a nota final não pode vir das mesmas batalhas que escolheram o time.
    const finalSeeds = Array.from({ length: FINAL_SEEDS }, randomSeed);
    const checked = [];
    for (const { team } of best.slice(0, 6)) checked.push({ team, ...(await score(team, finalSeeds)) });
    checked.sort((a, b) => b.points - a.points);
    if (!must) try {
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
  const auto = { potion: false, fuse: false, sell: false };
  const autoStart = { potion: 0, sell: 0 };
  let knownIds = new Set(); // criaturas que já existiam ao ligar a venda automática
  const AUTO_NAMES = { potion: 'Poção automática', fuse: 'Juntar pergaminhos', sell: 'Venda automática' };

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
    }
    auto[key] = on;
    log(AUTO_NAMES[key] + (on ? ' LIGADA.' : ' desligada.') + (reason ? ' ' + reason : ''), on ? 'good' : 'warn');
    refresh();
  }

  async function autoTask(key, fn) {
    if (!(await runTask(AUTO_NAMES[key], fn))) setAuto(key, false); // qualquer erro desliga
  }

  function runAutos(s) {
    if (busy || !s || !player() || Date.now() < nextCallAt) return;
    if (auto.potion && s.mode !== 'sandbox' && s.session !== 'refilling' && s.stamina !== null && s.stamina < Math.max(cfg.potionBelow, s.cost || 0)) {
      if (count.potion - autoStart.potion >= cfg.potionLimit) return setAuto('potion', false, 'Limite de poções atingido.');
      return autoTask('potion', drinkPotion);
    }
    if (auto.fuse && planFusions().length) return autoTask('fuse', fuseScrolls);
    if (auto.sell) {
      const left = cfg.sellLimit - (count.sold - autoStart.sell);
      if (left <= 0) return setAuto('sell', false, 'Limite de vendas atingido.');
      const fresh = new Set(player().monsters.map((m) => String(m.id)).filter((id) => !knownIds.has(id)));
      const ids = sellable(fresh).map((m) => String(m.id));
      if (ids.length) return autoTask('sell', (mine) => sellCreatures(ids, left, mine));
    }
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
    .menu > button { border: 0; background: none; padding: 4px 7px; color: #000; }
    .menu > button::first-letter { text-decoration: underline; }
    .menu > button.open, .menu > button:hover, .drop button:hover:not(:disabled), .drop button:focus-visible { background: linear-gradient(#8d9bbb, #54648c); color: #fff; outline: 0; }
    .drop { position: fixed; z-index: 99995; min-width: 170px; padding: 2px; background: #fff; border: 1px solid #555; box-shadow: 2px 2px 4px #0006; }
    .drop button { display: flex; width: 100%; border: 0; background: none; padding: 4px 8px 4px 4px; text-align: left; color: #000; white-space: nowrap; }
    .drop button span:first-child { width: 18px; text-align: center; } .drop button span:nth-child(2) { flex: 1; padding-right: 14px; }
    .drop button:disabled { color: #999; } .drop hr { border: 0; border-top: 1px solid #ccc; margin: 3px 2px 3px 22px; }
    .strip { display: flex; align-items: center; gap: 6px; padding: 4px 6px; }
    .strip div { flex: 1; } .on { color: #060; font-weight: bold; } .off { color: #666; }
    .btn { padding: 4px 10px; color: #000; background: linear-gradient(#fff, #d4d2cd); border: 1px solid #6c7690; border-radius: 3px; }
    .btn:disabled { color: #999; } .stop { color: #fff; font-weight: bold; background: linear-gradient(#e06a5c, #9d1c10); border-color: #570c05; }
    .body { padding: 8px; } .body p { margin: 0 0 7px; line-height: 1.4; max-width: 300px; }
    .row { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 5px; }
    input { width: 64px; padding: 2px 4px; background: #fff; color: #000; border: 1px solid #7f8bab; } input.text { width: 150px; }
    input[aria-invalid=true] { background: #fcc; }
    .list { width: 300px; height: 130px; overflow: auto; padding: 4px; margin-bottom: 7px; background: #fff; border: 1px solid #7f8bab; line-height: 1.45; }
    .log { background: #000; color: #c0c0c0; } .log .good { color: #5cf25c; } .log .bad { color: #ff6b5c; } .log .warn { color: #f7d74a; }
    .teams { width: 340px; height: 210px; user-select: text; } .teams .head { font-weight: bold; margin-top: 5px; } .teams .unit { padding-left: 14px; }
    .near { display: block; width: 100%; padding: 2px 4px; border: 0; background: none; color: #000; text-align: left; } .near.on { color: #060; font-weight: bold; } .near:hover { background: #dfe5f2; }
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
    const main = windows.main;
    const right = main.offsetLeft + main.offsetWidth + 10;
    if (right + win.offsetWidth <= innerWidth) place(win, right, main.offsetTop);
    else place(win, main.offsetLeft + 16, main.offsetTop + main.offsetHeight + 10);
  }

  function openSettings(key, title, note, textField) {
    openPanel('settings', title, (body) => {
      if (note) body.append(make('p', '', note));
      const inputs = FIELDS[key].map(([name, label, , min, max]) => {
        const row = make('label', 'row', label);
        const input = make('input');
        Object.assign(input, { type: 'number', value: cfg[name], min, max, name });
        row.append(input);
        body.append(row);
        return { name, input, min, max };
      });
      let text = null;
      if (textField) {
        const row = make('label', 'row', textField[1]);
        text = make('input', 'text');
        Object.assign(text, { value: cfg[textField[0]], placeholder: 'ex.: Dragon, Rat', name: textField[0] });
        row.append(text);
        body.append(row);
      }
      const end = make('div', 'end');
      end.append(make('button', 'btn', 'Salvar', () => {
        let valid = true;
        for (const { input, min, max } of inputs) {
          const n = Number(input.value);
          const ok = input.value !== '' && Number.isInteger(n) && n >= min && n <= max;
          input.setAttribute('aria-invalid', String(!ok));
          if (!ok) valid = false;
        }
        if (!valid) return log('Valor fora do permitido, marcado em vermelho.', 'bad');
        for (const { name, input } of inputs) cfg[name] = Number(input.value);
        if (text) cfg[textField[0]] = text.value;
        saveConfig();
        closeWindow('settings');
        log(title + ': configuração salva.');
      }));
      body.append(end);
    });
  }

  function confirmAction(title, text, lines, action, onYes) {
    openPanel('confirm', title, (body) => {
      body.append(make('p', '', text));
      if (lines.length) {
        const list = make('div', 'list');
        list.append(...lines.map((line) => make('div', '', line)));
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
    const found = sellable().sort((a, b) => genesOf(a) - genesOf(b)).slice(0, cfg.sellLimit);
    if (!found.length) return log('Nenhuma criatura se encaixa nas regras de venda.', 'warn');
    const ids = found.map((m) => String(m.id));
    confirmAction(
      'Vender criaturas',
      'Confira a lista. Só estas serão vendidas.' + (daycareKnown() ? '' : ' ATENÇÃO: não consegui conferir quais estão na creche.'),
      found.map((m) => speciesName(m) + ' - ' + genesOf(m) + '% de genes'),
      'Vender ' + ids.length,
      () => runTask('Venda', (mine) => sellCreatures(ids, ids.length, mine))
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
      'Juntar', () => runTask('Fusão', fuseScrolls));
  }

  function askScrolls() {
    const amount = Math.min(cfg.scrollCount, stock('summonScroll' + cfg.scrollTier));
    if (!amount) return log('Você não tem pergaminhos ' + SCROLL_NAMES[cfg.scrollTier] + '.', 'warn');
    confirmAction('Usar pergaminhos',
      'Usar até ' + amount + ' ' + SCROLL_NAMES[cfg.scrollTier] + '? Para antes se sair um shiny' + (splitNames(cfg.scrollWanted).length ? ' ou uma criatura procurada' : '') + '.',
      [], 'Usar', () => runTask('Pergaminhos', useScrolls));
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
    const link = make('a');
    link.href = URL.createObjectURL(new Blob([JSON.stringify(deck)], { type: 'application/json' }));
    link.download = 'bestiary-deck.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 10000);
    log('Deck exportado: ' + deck.criaturas.length + ' criaturas, ' + deck.equipamentos.length + ' equipamentos, ' + deck.mapas.length + ' mapas.', 'good');
  }

  // ---------- melhor time ----------

  const OPTIMIZER_SOURCE = "'use strict';\nconst M = {};\nM[\"formulas\"] = (() => {\n// Só entram aqui fórmulas publicadas na wiki. Suposições ficam em simulador.js, com o código S#.\nconst TICKS_POR_SEGUNDO = 16; // wiki: Ticks\n\n// wiki: Creature Value (scaleStat). Confere com os 448 pares de atributos do Module:CreatureData/Data.\nfunction escalarAtributo(base, nivel, gene) {\n  const elastico = base * 0.8;\n  const fator = (nivel / 50 + gene / 20) / 2;\n  // o toFixed evita que erro de ponto flutuante empurre um inteiro exato para cima\n  return Math.ceil(Number((base - elastico + elastico * fator).toFixed(9)));\n}\n\n// wiki: Armor e Magic Resist (sempre arredonda para baixo)\nconst danoRecebido = (dano, defesa) => Math.floor((dano * 100) / (100 + defesa));\n\n// wiki: Rank points. Derrota vale 0.\nconst pontosDeRank = (maxTime, jogados, vivos) =>\n  vivos > 0 ? 2 * maxTime - (jogados - vivos) - jogados : 0;\n\n// wiki: Experience Formula, valor médio, sem o sorteio de cerca de ±10%\nconst xpMedio = (inimigos) => inimigos.reduce((s, i) => s + i.nivel, 0) * 562.5;\n\n// wiki: Module:EquipmentData/data (_Tiers)\nconst BONUS_TIER = {\n  1: { hp: 20, ad: 1, ap: 2 }, 2: { hp: 40, ad: 2, ap: 5 }, 3: { hp: 60, ad: 4, ap: 10 },\n  4: { hp: 90, ad: 6, ap: 15 }, 5: { hp: 120, ad: 8, ap: 20 },\n};\n\n// wiki: Experience Formula (expAtLevel). Confere com a tabela da página Experience.\nfunction expNoNivel(nivel) {\n  const inclinacao = nivel * (nivel > 50 ? 8 + (nivel - 50) : 0.00970941 * Math.pow(1.14111, nivel) + 1);\n  const r = Math.round(inclinacao * (nivel - 1) * 562.5);\n  return r - (r % 250);\n}\nfunction nivelPorExp(exp) {\n  let n = 1;\n  while (n < 100 && expNoNivel(n + 1) <= exp) n++;\n  return n;\n}\n\nreturn { TICKS_POR_SEGUNDO, escalarAtributo, danoRecebido, pontosDeRank, xpMedio, BONUS_TIER, expNoNivel, nivelPorExp };\n})();\nM[\"deck\"] = (() => {\n// Lê o deck exportado pelo mod (formato \"bestiary-deck/1\") e devolve { elenco, inventario, avisos }.\nconst { nivelPorExp } = M[\"formulas\"];\n\nfunction lerDeck(deck, criaturas) {\n  if (deck?.formato !== 'bestiary-deck/1') throw new Error('Arquivo não está no formato bestiary-deck/1.');\n  const avisos = [], elenco = [];\n  for (const m of deck.criaturas ?? []) {\n    if (!criaturas[m.nome]) { avisos.push(`${m.nome ?? `criatura ${m.gameId}`}: não está na base da wiki.`); continue; }\n    const g = m.genes ?? {};\n    const genes = { hp: g.hp, ad: g.ad, ap: g.ap, armor: g.armor, mr: g.magicResist };\n    if (Object.values(genes).some((v) => !Number.isFinite(v)) || !Number.isFinite(m.exp)) { avisos.push(`${m.nome}: genes ou experiência ausentes.`); continue; }\n    if (m.awaken) avisos.push(`${m.nome}: está despertada, e o bônus do despertar não entra na conta.`);\n    elenco.push({ id: m.id, criatura: m.nome, nivel: nivelPorExp(m.exp), genes });\n  }\n  const inventario = [];\n  for (const e of deck.equipamentos ?? []) {\n    if (!e.nome || !['hp', 'ad', 'ap'].includes(e.stat) || !(e.tier >= 1 && e.tier <= 5)) { avisos.push(`Item ${e.nome ?? e.gameId}: dados incompletos.`); continue; }\n    inventario.push({ id: e.id, nome: e.nome, tier: e.tier, atributo: e.stat });\n  }\n  return { elenco, inventario, avisos };\n}\n\n// Troca os dados de mapa da wiki pelos do próprio jogo, quando vieram completos.\n// Mapas \"multi\" (vários andares) ficam com a wiki, porque o time e os inimigos mudam por andar.\nfunction aplicarMapas(base, deck) {\n  const mapas = { ...base.mapas }, avisos = [], semPar = [];\n  let trocados = 0;\n  for (const m of deck.mapas ?? []) {\n    if (m.tipo === 'multi' || !m.nome || !m.inimigos?.length || !(m.maxTeamSize >= 1)) continue;\n    if (m.inimigos.some((i) => !i.nome || !Number.isFinite(i.level))) continue;\n    if (!mapas[m.nome]) semPar.push(m.nome);\n    const inimigos = m.inimigos.map((i) => {\n      const g = i.genes, r = { criatura: i.nome, nivel: i.level, casa: i.tileIndex };\n      if (g && ['hp', 'ad', 'ap', 'armor', 'magicResist'].every((k) => Number.isFinite(g[k])))\n        r.genes = { hp: g.hp, ad: g.ad, ap: g.ap, armor: g.armor, mr: g.magicResist };\n      const e = i.equip;\n      if (e?.nome) {\n        if (e.tier >= 1 && e.tier <= 5 && ['hp', 'ad', 'ap'].includes(e.stat)) r.equipamento = { nome: e.nome, tier: e.tier, atributo: e.stat };\n        else r.equipamentos = [e.nome];\n      }\n      return r;\n    });\n    mapas[m.nome] = {\n      ...(mapas[m.nome] ?? { regiao: 'região não informada', formacoes: 1, dicaWiki: null }), nome: m.nome, inimigos, hitboxes: m.hitboxes ?? null, doJogo: true,\n      maxTime: m.maxTeamSize, maxRank: 2 * m.maxTeamSize - 1, stamina: m.staminaCost ?? mapas[m.nome]?.stamina ?? null,\n    };\n    trocados++;\n  }\n  if (semPar.length) avisos.push(`Mapas que só existem no arquivo do jogo: ${semPar.join(', ')}.`);\n  return { base: { ...base, mapas }, avisos, trocados };\n}\n\nreturn { lerDeck, aplicarMapas };\n})();\nM[\"itens\"] = (() => {\n// Efeitos de item que a wiki descreve com números e que agem no ataque comum ou na vida.\n// Os demais itens só dão o bônus de atributo e aparecem como \"efeito ignorado\". Ver S12.\nconst porTier = (v) => (tier) => v[tier - 1];\nconst EFEITOS = {\n  'Fire Axe': () => ({ danoVerdadeiro: 5 }),\n  'Ice Rapier': () => ({ primeiroGolpe: 20 }),\n  'Giant Sword': () => ({ multAD: 1.16, intervaloMin: 80 }), // teto de 0,2 ataque por segundo\n  Ratana: () => ({ adPorGolpe: 1, danoProprio: 1 }),\n  'Amulet of Loss': () => ({ imortalTicks: 80 }),\n  'White Skull': () => ({ fragsIniciais: 1, fragsAlvo: 3, multVelocidade: 1.35 }),\n  'Twin Axe': (tier) => ({ duploAbaixoDe: porTier([0.06, 0.08, 0.1, 0.12, 0.15])(tier), soCorpoACorpo: true }),\n  'Amazon Helmet': (tier) => ({ reducao: porTier([5, 6, 7, 8, 10])(tier) }),\n  'Glass of Goo': () => ({ dobraBonusSeVenenosa: true }),\n};\nfunction efeitoDe(equipamento, criatura) {\n  const e = EFEITOS[equipamento?.nome]?.(equipamento.tier) ?? null;\n  return e?.soCorpoACorpo && criatura.distancia ? null : e;\n}\n\nreturn { EFEITOS, efeitoDe };\n})();\nM[\"simulador\"] = (() => {\n// Combate por ticks SEM tabuleiro: a wiki não publica casas, posições nem alcance.\n// Cada decisão que não vem da wiki leva um código S#, explicado em SUPOSICOES.md.\nconst { TICKS_POR_SEGUNDO, escalarAtributo, danoRecebido, BONUS_TIER } = M[\"formulas\"];\nconst { efeitoDe } = M[\"itens\"];\n\nconst ATRIBUTOS = ['hp', 'ad', 'ap', 'armor', 'mr'];\nconst usaAuto = (escala) => escala === 'auto' || escala === 'both';\n\nconst temAutoAtaque = (c) =>\n  c.ataquesPorSegundo > 0 && ((usaAuto(c.escalaAD) && c.base.ad > 0) || (usaAuto(c.escalaAP) && c.base.ap > 0));\n\nfunction criarCombatente(criaturas, { criatura, nivel, genes = 20, equipamento }) {\n  const c = criaturas[criatura];\n  if (!c) throw new Error(`Criatura desconhecida: ${criatura}`);\n  const at = {};\n  for (const k of ATRIBUTOS) {\n    if (c.base[k] == null) throw new Error(`${criatura}: a wiki não informa ${k}`);\n    at[k] = escalarAtributo(c.base[k], nivel, typeof genes === 'number' ? genes : genes[k]); // S7 (inimigos)\n  }\n  const efeito = efeitoDe(equipamento, c); // S12\n  if (equipamento) at[equipamento.atributo] += BONUS_TIER[equipamento.tier][equipamento.atributo] * (efeito?.dobraBonusSeVenenosa && c.venenosa ? 2 : 1); // S6\n  if (efeito?.multAD) at.ad = Math.floor(at.ad * efeito.multAD);\n  return {\n    nome: criatura, nivel, ...at, efeito, distancia: c.distancia,\n    adAuto: usaAuto(c.escalaAD) ? at.ad : 0,\n    apAuto: usaAuto(c.escalaAP) ? at.ap : 0, // S2: só soma ao golpe nos cenários com apNoGolpe\n    intervalo: Math.max(efeito?.intervaloMin ?? 3, Math.round(TICKS_POR_SEGUNDO / c.ataquesPorSegundo)), // S3 (3 = teto de 5,33/s)\n  };\n}\n\n// S2, S4 e S5: não sabemos se o poder de habilidade soma ao golpe, quem cada lado ataca\n// nem quem bate primeiro. Testamos todas as combinações.\nconst CENARIOS = [];\nfor (const alvo of ['frente', 'espalhado', 'mais-fraco'])\n  for (const atraso of [0, 16])\n    for (const apNoGolpe of [false, true])\n      CENARIOS.push({ nome: `inimigo mira ${alvo}, aliado bate ${atraso} ticks depois, poder de habilidade ${apNoGolpe ? 'soma' : 'não soma'} ao golpe`, alvo, atraso, apNoGolpe });\n\nfunction escolher(vivos, regra, indice) {\n  if (regra === 'espalhado') return vivos[indice % vivos.length];\n  if (regra === 'mais-fraco') return vivos.reduce((a, b) => (b.vida < a.vida ? b : a));\n  return vivos[0];\n}\n\nfunction ferir(u, dano, t) {\n  if (u.morreEm) return;\n  u.vida -= Math.max(0, dano - (u.c.efeito?.reducao ?? 0));\n  if (u.vida <= 0 && u.c.efeito?.imortalTicks) { u.vida = 1; u.morreEm = t + u.c.efeito.imortalTicks; }\n}\n\nfunction golpear(u, alvo, apNoGolpe, t) {\n  const e = u.c.efeito;\n  let ad = u.c.adAuto;\n  if (e && ad) ad += (e.primeiroGolpe && !u.golpes ? e.primeiroGolpe : 0) + (e.adPorGolpe ?? 0) * u.golpes;\n  let dano = danoRecebido(ad, alvo.c.armor) + (e?.danoVerdadeiro ?? 0);\n  if (apNoGolpe || !u.c.adAuto) dano += danoRecebido(u.c.apAuto, alvo.c.mr);\n  if (e?.duploAbaixoDe && Math.min(u.vida / u.c.hp, alvo.vida / alvo.c.hp) <= e.duploAbaixoDe) dano *= 2;\n  ferir(alvo, dano, t);\n  u.golpes++;\n  if (alvo.vida <= 0 && e?.fragsAlvo && ++u.frags === e.fragsAlvo) u.intervalo = Math.max(3, Math.round(u.intervalo / e.multVelocidade));\n  if (e?.danoProprio) ferir(u, e.danoProprio, t);\n}\n\nfunction simular(aliados, inimigos, cenario, limite = TICKS_POR_SEGUNDO * 60 * 4 /* S8 */) {\n  const montar = (lado, atraso) => lado.map((c, i) => ({ c, i, vida: c.hp, proximo: atraso, intervalo: c.intervalo, golpes: 0, frags: c.efeito?.fragsIniciais ?? 0, morreEm: 0 }));\n  const A = montar(aliados, cenario.atraso), I = montar(inimigos, 0);\n  const vivo = (u) => u.vida > 0;\n  let vivosA = A, vivosI = I, t = 0;\n  const temAmuleto = [...aliados, ...inimigos].some((c) => c.efeito?.imortalTicks);\n  while (t <= limite) {\n    if (temAmuleto) { // Amulet of Loss: a imortalidade acaba e a criatura morre\n      for (const u of [...vivosA, ...vivosI]) if (u.morreEm && u.morreEm <= t) u.vida = 0;\n      vivosA = vivosA.filter(vivo); vivosI = vivosI.filter(vivo);\n    }\n    for (const aliado of [true, false]) {\n      const regra = aliado ? 'frente' : cenario.alvo;\n      for (const u of aliado ? vivosA : vivosI) {\n        if (u.proximo !== t || u.vida <= 0) continue;\n        const vivos = aliado ? vivosI : vivosA;\n        if (!vivos.length) break;\n        const alvo = escolher(vivos, regra, u.i);\n        golpear(u, alvo, cenario.apNoGolpe, t);\n        u.proximo += u.intervalo;\n        if (alvo.vida <= 0) { if (aliado) vivosI = vivosI.filter(vivo); else vivosA = vivosA.filter(vivo); }\n        if (u.vida <= 0) { if (aliado) vivosA = vivosA.filter(vivo); else vivosI = vivosI.filter(vivo); }\n      }\n    }\n    if (!vivosI.length || !vivosA.length)\n      return { venceu: !vivosI.length, ticks: t, vivos: vivosA.length, vidaRestante: vivosA.reduce((s, u) => s + u.vida, 0), vidaInimiga: vivosI.reduce((s, u) => s + u.vida, 0) };\n    t = Infinity;\n    for (const u of vivosA) if (u.proximo < t) t = u.proximo;\n    for (const u of vivosI) if (u.proximo < t) t = u.proximo;\n    if (temAmuleto) for (const u of [...vivosA, ...vivosI]) if (u.morreEm && u.morreEm < t) t = u.morreEm;\n  }\n  return { venceu: false, ticks: limite, vivos: 0, vidaRestante: 0, vidaInimiga: I.reduce((s, u) => s + Math.max(0, u.vida), 0) };\n}\n\nreturn { temAutoAtaque, criarCombatente, CENARIOS, simular };\n})();\nM[\"criterios\"] = (() => {\n// Um critério recebe o resumo de um time e devolve uma lista de números.\n// Listas são comparadas da esquerda para a direita e o maior vence.\n// Todos começam por `vitoria`: taxa de cenários vencidos e, nas derrotas, quanto de vida sobrou aos inimigos.\n// Para criar outro critério, acrescente uma entrada aqui: a CLI passa a aceitá-lo sozinha.\nconst vitoria = (r) => [r.taxaVitoria, -r.vidaInimigaPior];\n\nconst CRITERIOS = {\n  rank: {\n    descricao: 'Vencer em todos os cenários, depois mais pontos de rank, depois mais folga e menos ticks.',\n    pontuar: (r) => [...vitoria(r), r.rankPior, r.folga, -r.ticksPior],\n  },\n  velocidade: {\n    descricao: 'Vencer em todos os cenários, depois menos ticks (speedrun).',\n    pontuar: (r) => [...vitoria(r), -r.ticksPior, r.folga],\n  },\n  seguranca: {\n    descricao: 'Vencer com a maior folga de nível do inimigo; o rank só desempata.',\n    pontuar: (r) => [...vitoria(r), r.folga, r.vidaPior, r.rankPior],\n  },\n  xpPorMinuto: {\n    descricao: 'Mais XP média por minuto de batalha. O XP depende do mapa, então o time só muda o tempo.',\n    pontuar: (r) => [...vitoria(r), r.xpPorMinuto ?? -r.ticksPior, r.folga],\n  },\n};\n\nfunction comparar(a, b) {\n  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return b[i] - a[i];\n  return 0;\n}\n\nreturn { CRITERIOS, comparar };\n})();\nM[\"posicoes\"] = (() => {\n// Propõe uma casa (tileIndex) para cada criatura. É uma heurística (S14): a simulação não usa posições.\nconst LARGURA = 15, CASAS = 165; // linha a linha, da esquerda para a direita\n\nfunction vizinhas(casa) {\n  const l = Math.floor(casa / LARGURA), c = casa % LARGURA, r = [];\n  for (let dl = -1; dl <= 1; dl++) for (let dc = -1; dc <= 1; dc++) {\n    const nl = l + dl, nc = c + dc;\n    if ((dl || dc) && nl >= 0 && nl < CASAS / LARGURA && nc >= 0 && nc < LARGURA) r.push(nl * LARGURA + nc);\n  }\n  return r;\n}\nconst distancia = (a, b) =>\n  Math.max(Math.abs(Math.floor(a / LARGURA) - Math.floor(b / LARGURA)), Math.abs((a % LARGURA) - (b % LARGURA)));\n\n// Passos andando, desviando de casas bloqueadas.\nfunction passosAte(origem, livre) {\n  const d = new Map([[origem, 0]]);\n  for (const x of d.keys()) for (const v of vizinhas(x)) if (livre(v) && !d.has(v)) d.set(v, d.get(x) + 1);\n  return d;\n}\n\n// Devolve { casas, alvo, contato, presas } ou null se faltar dado ou espaço.\n// casas: um tileIndex por criatura, na ordem do time. contato: casas livres encostadas no alvo.\n// presas: criaturas corpo a corpo que não cabem encostadas no alvo (corredor). A simulação supõe\n// que todas batem juntas, então presas > 0 quer dizer resultado otimista.\nfunction posicionar(mapa, time) {\n  const h = mapa.hitboxes, casasInimigas = mapa.inimigos.map((i) => i.casa);\n  if (h?.length !== CASAS || casasInimigas.some((x) => !Number.isInteger(x))) return null;\n  const livre = (x) => !h[x];\n  const vagas = [...Array(CASAS).keys()].filter((x) => livre(x) && !casasInimigas.includes(x));\n\n  // Concentra o time num inimigo só: o mais isolado dos outros, para levar menos golpes juntos.\n  const isolamento = (x) => casasInimigas.reduce((s, y) => s + Math.min(6, distancia(x, y)), 0);\n  const alvos = [...new Set(casasInimigas)].sort((a, b) => isolamento(b) - isolamento(a) || a - b);\n  for (const alvo of alvos) {\n    const passos = passosAte(alvo, livre);\n    const outros = casasInimigas.filter((x) => x !== alvo);\n    const perigo = (x) => outros.reduce((s, y) => s + Math.max(0, 4 - distancia(x, y)), 0);\n    const usadas = new Set(), casas = [];\n    let minimo = 1; // no corpo a corpo, quem vem depois na ordem nunca fica mais perto do alvo\n    for (const c of time) {\n      const ideal = Math.max(minimo, c.distancia ? 3 : 1);\n      const opcoes = vagas.filter((x) => passos.has(x) && passos.get(x) >= minimo && !usadas.has(x));\n      if (!opcoes.length) break;\n      const nota = (x) => Math.abs(passos.get(x) - ideal) * 100 + perigo(x) * 10;\n      const casa = opcoes.reduce((a, b) => (nota(b) < nota(a) ? b : a));\n      usadas.add(casa); casas.push(casa);\n      if (!c.distancia) minimo = Math.max(minimo, passos.get(casa));\n    }\n    if (casas.length === time.length) {\n      const contato = vagas.filter((x) => passos.get(x) === 1).length;\n      const presas = time.filter((c, i) => !c.distancia && passos.get(casas[i]) > 1).length;\n      return { casas, alvo, contato, presas };\n    }\n  }\n  return null;\n}\n\nreturn { LARGURA, vizinhas, posicionar };\n})();\nM[\"otimizador\"] = (() => {\nconst { criarCombatente, simular, temAutoAtaque, CENARIOS } = M[\"simulador\"];\nconst { pontosDeRank, xpMedio, TICKS_POR_SEGUNDO } = M[\"formulas\"];\nconst { CRITERIOS, comparar } = M[\"criterios\"];\nconst { EFEITOS } = M[\"itens\"];\nconst { posicionar } = M[\"posicoes\"];\n\nconst FOLGA_MAX = 100;\n\n// Elenco hipotético: toda criatura comum que o modelo sabe avaliar, com o mesmo investimento.\n// Com tier, cada criatura entra em duas versões (item de ataque e item de vida) e o time usa só uma delas.\nfunction elencoPadrao(criaturas, { nivel = 25, genes = 14, tier = 0 } = {}) {\n  const itens = tier ? [{ atributo: 'ad', tier }, { atributo: 'hp', tier }] : [undefined];\n  return Object.entries(criaturas)\n    .filter(([, c]) => c.obtenivel && temAutoAtaque(c))\n    .flatMap(([criatura]) => itens.map((equipamento) => ({ criatura, nivel, genes, equipamento, grupo: criatura })));\n}\n\nfunction* combinacoes(lista, k, inicio = 0, atual = []) {\n  if (atual.length === k) { yield atual; return; }\n  for (let i = inicio; i < lista.length; i++)\n    if (!lista[i].grupo || !atual.some((x) => x.grupo === lista[i].grupo)) yield* combinacoes(lista, k, i + 1, [...atual, lista[i]]);\n}\nfunction permutacoes(l) {\n  return l.length < 2 ? [l] : l.flatMap((x, i) => permutacoes([...l.slice(0, i), ...l.slice(i + 1)]).map((r) => [x, ...r]));\n}\n\n// Por que o modelo não consegue avaliar um mapa. null = consegue.\nfunction motivoDeRecusa(mapa, criaturas) {\n  if (!mapa.maxTime) return 'a wiki não informa a pontuação máxima, de onde sai o tamanho do time.';\n  if (!mapa.inimigos.length) return 'a wiki não lista os inimigos.';\n  const nomes = [...new Set(mapa.inimigos.map((e) => e.criatura))];\n  const semDados = nomes.filter((n) => !criaturas[n] || Object.values(criaturas[n].base).includes(null));\n  if (semDados.length) return `${semDados.join(', ')}: não há atributos por nível na base.`;\n  const cegos = nomes.filter((n) => !temAutoAtaque(criaturas[n]));\n  if (cegos.length) return `${cegos.join(', ')}: o dano vem só da habilidade, que o modelo não simula. O resultado seria uma vitória falsa.`;\n  return null;\n}\n\n// O que os inimigos têm e o modelo ignora. Vazio = estimativa mais confiável.\nfunction pontosCegos(mapa, criaturas) {\n  const magia = new Set(), item = new Set();\n  for (const e of mapa.inimigos) {\n    if (['spell', 'both'].some((x) => criaturas[e.criatura].escalaAP === x || criaturas[e.criatura].escalaAD === x)) magia.add(e.criatura);\n    for (const q of e.equipamentos ?? []) item.add(q);\n    if (e.equipamento && !EFEITOS[e.equipamento.nome]) item.add(e.equipamento.nome);\n  }\n  return { habilidades: [...magia], itens: [...item] };\n}\n\nfunction criarOtimizador({ criaturas, mapas }) {\n  const cache = new Map();\n  const inimigosDe = (mapa, extra) => {\n    const chave = `${mapa.nome}|${extra}`;\n    if (!cache.has(chave))\n      cache.set(chave, mapa.inimigos.map((e) => criarCombatente(criaturas, { criatura: e.criatura, nivel: e.nivel + extra, genes: e.genes, equipamento: e.equipamento })));\n    return cache.get(chave);\n  };\n  const venceTudo = (time, inimigos) => CENARIOS.every((c) => simular(time, inimigos, c).venceu);\n\n  function avaliar(mapa, time) {\n    // folga: quantos níveis os inimigos podem subir e o time ainda vence em todos os cenários (-1 = já não vence)\n    let lo = -1, hi = FOLGA_MAX;\n    if (!venceTudo(time, inimigosDe(mapa, 0))) hi = -1;\n    while (lo < hi) {\n      const m = Math.ceil((lo + hi) / 2);\n      if (venceTudo(time, inimigosDe(mapa, m))) lo = m; else hi = m - 1;\n    }\n    const rs = CENARIOS.map((c) => simular(time, inimigosDe(mapa, 0), c));\n    const ticksPior = Math.max(...rs.map((r) => r.ticks));\n    return {\n      taxaVitoria: rs.filter((r) => r.venceu).length / rs.length,\n      rankPior: Math.min(...rs.map((r) => (r.venceu ? pontosDeRank(mapa.maxTime, time.length, r.vivos) : 0))),\n      ticksPior, ticksMelhor: Math.min(...rs.map((r) => r.ticks)),\n      vidaInimigaPior: Math.max(...rs.map((r) => r.vidaInimiga)),\n      vidaPior: Math.min(...rs.map((r) => r.vidaRestante)), folga: lo,\n      xpPorMinuto: (xpMedio(mapa.inimigos) * TICKS_POR_SEGUNDO * 60) / ticksPior,\n    };\n  }\n\n  return {\n    avaliar,\n    sugerir(nomeMapa, { elenco, inventario = [], criterio = 'rank', quantos = 3, filtro = 12, feixe = 8 } = {}) {\n      const mapa = mapas[nomeMapa];\n      if (!mapa) throw new Error(`Mapa desconhecido: ${nomeMapa}`);\n      const crit = CRITERIOS[criterio];\n      if (!crit) throw new Error(`Critério desconhecido: ${criterio}`);\n      const motivo = motivoDeRecusa(mapa, criaturas);\n      if (motivo) return { mapa, avaliavel: false, motivo };\n\n      const ignoradas = [];\n      const prontos = elenco.flatMap((e) => {\n        if (!criaturas[e.criatura]) throw new Error(`Criatura desconhecida no elenco: ${e.criatura}`);\n        if (!temAutoAtaque(criaturas[e.criatura])) { ignoradas.push(e.criatura); return []; }\n        return [Object.assign(criarCombatente(criaturas, e), { equipamento: e.equipamento, grupo: e.grupo, origem: e })];\n      });\n      const ordenar = (l) => l.sort((a, b) => comparar(a.nota, b.nota));\n      const testar = (time) => { const r = avaliar(mapa, time); return { time, r, nota: crit.pontuar(r) }; };\n\n      // S9: até 3 criaturas, testa todas as ordens entre as melhores sozinhas.\n      // De 4 em diante, só amplia os melhores times do tamanho anterior, pondo a nova criatura em cada posição.\n      let camada = ordenar(prontos.map((c) => testar([c])));\n      const avaliados = [...camada];\n      const melhores = camada.slice(0, filtro).map((x) => x.time[0]);\n      for (let k = 2; k <= mapa.maxTime; k++) {\n        const times = [];\n        if (k <= 3) for (const combo of combinacoes(melhores, k)) times.push(...permutacoes(combo));\n        else for (const { time } of camada.slice(0, feixe)) for (const c of melhores) {\n          if (time.includes(c) || (c.grupo && time.some((x) => x.grupo === c.grupo))) continue;\n          for (let i = 0; i <= time.length; i++) times.push([...time.slice(0, i), c, ...time.slice(i)]);\n        }\n        camada = ordenar(times.map(testar));\n        avaliados.push(...camada);\n      }\n      ordenar(avaliados);\n\n      // Itens do jogador: parte dos melhores times e troca um item por vez enquanto a nota melhorar.\n      // Cada item físico é usado uma vez só.\n      if (inventario.length) {\n        const equipar = (c, item) => Object.assign(criarCombatente(criaturas, { ...c.origem, equipamento: item }), { equipamento: item, grupo: c.grupo, origem: c.origem });\n        const base = [], jaVisto = new Set();\n        for (const a of avaliados) {\n          const chave = a.time.map((c) => c.origem.id ?? c.nome).sort().join('+');\n          if (jaVisto.has(chave)) continue;\n          jaVisto.add(chave); base.push(a);\n          if (base.length === Math.max(feixe, quantos * 2)) break;\n        }\n        for (let atual of base) {\n          for (let melhorou = true; melhorou;) {\n            melhorou = false;\n            const usados = new Set(atual.time.map((c) => c.equipamento));\n            const tentativas = [];\n            atual.time.forEach((c, i) => {\n              const tipos = new Set();\n              for (const item of inventario) {\n                const tipo = `${item.nome}|${item.tier}|${item.atributo}`; // itens idênticos dão o mesmo resultado\n                if (usados.has(item) || tipos.has(tipo)) continue;\n                tipos.add(tipo);\n                tentativas.push(testar(atual.time.map((x, j) => (j === i ? equipar(c, item) : x))));\n              }\n            });\n            avaliados.push(...tentativas);\n            const melhor = ordenar(tentativas)[0];\n            if (melhor && comparar(melhor.nota, atual.nota) < 0) { atual = melhor; melhorou = true; }\n          }\n        }\n        ordenar(avaliados);\n      }\n\n      const vistos = new Set(), sugestoes = [];\n      for (const a of avaliados) {\n        const chave = a.time.map((c) => c.nome).sort().join('+');\n        if (vistos.has(chave)) continue;\n        vistos.add(chave); sugestoes.push({ ...a, posicao: posicionar(mapa, a.time) });\n        if (sugestoes.length === quantos) break;\n      }\n      return { mapa, avaliavel: true, sugestoes, testados: avaliados.length, ignoradas, cegos: pontosCegos(mapa, criaturas) };\n    },\n  };\n}\n\nreturn { elencoPadrao, motivoDeRecusa, pontosCegos, criarOtimizador };\n})();\nconst BASE = {\"criaturas\":{\"Amazon\":{\"base\":{\"hp\":415,\"ad\":42,\"ap\":40,\"armor\":22,\"mr\":24},\"ataquesPorSegundo\":0.33,\"escalaAD\":\"auto\",\"escalaAP\":\"spell\",\"distancia\":true,\"venenosa\":false,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Amazon\"},\"Ancient Scarab\":{\"base\":{\"hp\":460,\"ad\":42,\"ap\":60,\"armor\":28,\"mr\":22},\"ataquesPorSegundo\":0.33,\"escalaAD\":\"auto\",\"escalaAP\":\"spell\",\"distancia\":false,\"venenosa\":true,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Ancient_Scarab\"},\"Banshee\":{\"base\":{\"hp\":530,\"ad\":46,\"ap\":60,\"armor\":24,\"mr\":24},\"ataquesPorSegundo\":0.33,\"escalaAD\":\"auto\",\"escalaAP\":\"spell\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Banshee\"},\"Bear\":{\"base\":{\"hp\":620,\"ad\":56,\"ap\":60,\"armor\":32,\"mr\":28},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"spell\",\"escalaAP\":\"spell\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Bear\"},\"Behemoth\":{\"base\":{\"hp\":620,\"ad\":61,\"ap\":0,\"armor\":34,\"mr\":30},\"ataquesPorSegundo\":0.25,\"escalaAD\":\"auto\",\"escalaAP\":\"spell\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Behemoth\"},\"Blue Djinn\":{\"base\":{\"hp\":480,\"ad\":44,\"ap\":60,\"armor\":24,\"mr\":22},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"auto\",\"escalaAP\":\"spell\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Blue_Djinn\"},\"Bog Raider\":{\"base\":{\"hp\":430,\"ad\":26,\"ap\":0,\"armor\":36,\"mr\":32},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"auto\",\"escalaAP\":\"spell\",\"distancia\":false,\"venenosa\":true,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Bog_Raider\"},\"Bonelord\":{\"base\":{\"hp\":510,\"ad\":0,\"ap\":60,\"armor\":22,\"mr\":20},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"auto\",\"escalaAP\":\"spell\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Bonelord\"},\"Bug\":{\"base\":{\"hp\":520,\"ad\":48,\"ap\":60,\"armor\":34,\"mr\":28},\"ataquesPorSegundo\":0.33,\"escalaAD\":\"auto\",\"escalaAP\":\"\",\"distancia\":false,\"venenosa\":true,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Bug\"},\"Clot\":{\"base\":{\"hp\":620,\"ad\":55,\"ap\":60,\"armor\":18,\"mr\":26},\"ataquesPorSegundo\":0.25,\"escalaAD\":\"auto\",\"escalaAP\":\"spell\",\"distancia\":false,\"venenosa\":true,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Clot\"},\"Corym Charlatan\":{\"base\":{\"hp\":470,\"ad\":46,\"ap\":60,\"armor\":26,\"mr\":22},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"auto\",\"escalaAP\":\"spell\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Corym_Charlatan\"},\"Corym Skirmisher\":{\"base\":{\"hp\":465,\"ad\":46,\"ap\":0,\"armor\":26,\"mr\":24},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"auto\",\"escalaAP\":\"\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Corym_Skirmisher\"},\"Corym Vanguard\":{\"base\":{\"hp\":560,\"ad\":49,\"ap\":60,\"armor\":30,\"mr\":28},\"ataquesPorSegundo\":0.25,\"escalaAD\":\"both\",\"escalaAP\":\"spell\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Corym_Vanguard\"},\"Cyclops\":{\"base\":{\"hp\":560,\"ad\":76,\"ap\":60,\"armor\":36,\"mr\":30},\"ataquesPorSegundo\":0.2,\"escalaAD\":\"auto\",\"escalaAP\":\"spell\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Cyclops\"},\"Cyclops Drone\":{\"base\":{\"hp\":560,\"ad\":64,\"ap\":60,\"armor\":29,\"mr\":30},\"ataquesPorSegundo\":0.2,\"escalaAD\":\"auto\",\"escalaAP\":\"spell\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Cyclops_Drone\"},\"Cyclops Smith\":{\"base\":{\"hp\":560,\"ad\":41,\"ap\":20,\"armor\":29,\"mr\":30},\"ataquesPorSegundo\":0.25,\"escalaAD\":\"auto\",\"escalaAP\":\"spell\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Cyclops_Smith\"},\"Deer\":{\"base\":{\"hp\":160,\"ad\":0,\"ap\":60,\"armor\":24,\"mr\":24},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"\",\"escalaAP\":\"spell\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Deer\"},\"Demon\":{\"base\":{\"hp\":540,\"ad\":32,\"ap\":60,\"armor\":32,\"mr\":30},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"auto\",\"escalaAP\":\"spell\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Demon\"},\"Demon Skeleton\":{\"base\":{\"hp\":540,\"ad\":50,\"ap\":60,\"armor\":26,\"mr\":26},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"auto\",\"escalaAP\":\"\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Demon_Skeleton\"},\"Dragon\":{\"base\":{\"hp\":560,\"ad\":36,\"ap\":60,\"armor\":28,\"mr\":24},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"auto\",\"escalaAP\":\"spell\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Dragon\"},\"Dragon Lord\":{\"base\":{\"hp\":580,\"ad\":43,\"ap\":60,\"armor\":28,\"mr\":30},\"ataquesPorSegundo\":0.33,\"escalaAD\":\"auto\",\"escalaAP\":\"spell\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Dragon_Lord\"},\"Druid\":{\"base\":{\"hp\":515,\"ad\":0,\"ap\":60,\"armor\":28,\"mr\":26},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"\",\"escalaAP\":\"spell\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Druid\"},\"Dwarf\":{\"base\":{\"hp\":475,\"ad\":0,\"ap\":60,\"armor\":25,\"mr\":25},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"\",\"escalaAP\":\"spell\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Dwarf\"},\"Dwarf Geomancer\":{\"base\":{\"hp\":380,\"ad\":20,\"ap\":60,\"armor\":22,\"mr\":18},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"both\",\"escalaAP\":\"spell\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Dwarf_Geomancer\"},\"Dwarf Guard\":{\"base\":{\"hp\":505,\"ad\":44,\"ap\":0,\"armor\":30,\"mr\":24},\"ataquesPorSegundo\":0.33,\"escalaAD\":\"auto\",\"escalaAP\":\"\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Dwarf_Guard\"},\"Dwarf Soldier\":{\"base\":{\"hp\":570,\"ad\":52,\"ap\":0,\"armor\":24,\"mr\":22},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"auto\",\"escalaAP\":\"\",\"distancia\":true,\"venenosa\":false,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Dwarf_Soldier\"},\"Elf\":{\"base\":{\"hp\":470,\"ad\":48,\"ap\":60,\"armor\":24,\"mr\":26},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"auto\",\"escalaAP\":\"spell\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Elf\"},\"Elf Arcanist\":{\"base\":{\"hp\":495,\"ad\":15,\"ap\":60,\"armor\":27,\"mr\":30},\"ataquesPorSegundo\":0.33,\"escalaAD\":\"auto\",\"escalaAP\":\"auto\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Elf_Arcanist\"},\"Elf Scout\":{\"base\":{\"hp\":540,\"ad\":40,\"ap\":40,\"armor\":23,\"mr\":28},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"auto\",\"escalaAP\":\"spell\",\"distancia\":true,\"venenosa\":false,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Elf_Scout\"},\"Fire Devil\":{\"base\":{\"hp\":590,\"ad\":0,\"ap\":60,\"armor\":22,\"mr\":30},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"\",\"escalaAP\":\"spell\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Fire_Devil\"},\"Fire Elemental\":{\"base\":{\"hp\":530,\"ad\":0,\"ap\":60,\"armor\":24,\"mr\":30},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"\",\"escalaAP\":\"spell\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Fire_Elemental\"},\"Firestarter\":{\"base\":{\"hp\":500,\"ad\":26,\"ap\":60,\"armor\":24,\"mr\":26},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"auto\",\"escalaAP\":\"spell\",\"distancia\":true,\"venenosa\":false,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Firestarter\"},\"Frost Troll\":{\"base\":{\"hp\":550,\"ad\":38,\"ap\":60,\"armor\":26,\"mr\":28},\"ataquesPorSegundo\":0.25,\"escalaAD\":\"auto\",\"escalaAP\":\"spell\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Frost_Troll\"},\"Ghost\":{\"base\":{\"hp\":530,\"ad\":0,\"ap\":60,\"armor\":24,\"mr\":24},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"\",\"escalaAP\":\"spell\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Ghost\"},\"Ghoul\":{\"base\":{\"hp\":580,\"ad\":46,\"ap\":40,\"armor\":38,\"mr\":28},\"ataquesPorSegundo\":0.33,\"escalaAD\":\"auto\",\"escalaAP\":\"spell\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Ghoul\"},\"Giant Spider\":{\"base\":{\"hp\":310,\"ad\":68,\"ap\":0,\"armor\":32,\"mr\":30},\"ataquesPorSegundo\":0.25,\"escalaAD\":\"auto\",\"escalaAP\":\"\",\"distancia\":false,\"venenosa\":true,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Giant_Spider\"},\"Goblin\":{\"base\":{\"hp\":470,\"ad\":20,\"ap\":0,\"armor\":24,\"mr\":26},\"ataquesPorSegundo\":1,\"escalaAD\":\"auto\",\"escalaAP\":\"\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Goblin\"},\"Goblin Assassin\":{\"base\":{\"hp\":470,\"ad\":25,\"ap\":0,\"armor\":24,\"mr\":26},\"ataquesPorSegundo\":1,\"escalaAD\":\"auto\",\"escalaAP\":\"\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Goblin_Assassin\"},\"Goblin Scavenger\":{\"base\":{\"hp\":470,\"ad\":18,\"ap\":40,\"armor\":24,\"mr\":26},\"ataquesPorSegundo\":1,\"escalaAD\":\"auto\",\"escalaAP\":\"spell\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Goblin_Scavenger\"},\"Green Djinn\":{\"base\":{\"hp\":480,\"ad\":20,\"ap\":60,\"armor\":24,\"mr\":22},\"ataquesPorSegundo\":0.33,\"escalaAD\":\"auto\",\"escalaAP\":\"spell\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Green_Djinn\"},\"Healer\":{\"base\":{\"hp\":null,\"ad\":null,\"ap\":null,\"armor\":null,\"mr\":null},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"\",\"escalaAP\":\"\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":false,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Healer\"},\"Hero\":{\"base\":{\"hp\":520,\"ad\":42,\"ap\":0,\"armor\":28,\"mr\":28},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"auto\",\"escalaAP\":\"spell\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Hero\"},\"Hunter\":{\"base\":{\"hp\":505,\"ad\":46,\"ap\":40,\"armor\":24,\"mr\":22},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"auto\",\"escalaAP\":\"spell\",\"distancia\":true,\"venenosa\":false,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Hunter\"},\"Knight\":{\"base\":{\"hp\":530,\"ad\":58,\"ap\":40,\"armor\":28,\"mr\":30},\"ataquesPorSegundo\":0.25,\"escalaAD\":\"auto\",\"escalaAP\":\"spell\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Knight\"},\"Minotaur\":{\"base\":{\"hp\":600,\"ad\":54,\"ap\":60,\"armor\":36,\"mr\":32},\"ataquesPorSegundo\":0.33,\"escalaAD\":\"auto\",\"escalaAP\":\"spell\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Minotaur\"},\"Minotaur Archer\":{\"base\":{\"hp\":520,\"ad\":58,\"ap\":0,\"armor\":22,\"mr\":26},\"ataquesPorSegundo\":0.2,\"escalaAD\":\"auto\",\"escalaAP\":\"\",\"distancia\":true,\"venenosa\":false,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Minotaur_Archer\"},\"Minotaur Guard\":{\"base\":{\"hp\":560,\"ad\":46,\"ap\":60,\"armor\":36,\"mr\":32},\"ataquesPorSegundo\":0.33,\"escalaAD\":\"auto\",\"escalaAP\":\"spell\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Minotaur_Guard\"},\"Minotaur Mage\":{\"base\":{\"hp\":620,\"ad\":0,\"ap\":60,\"armor\":21,\"mr\":30},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"\",\"escalaAP\":\"spell\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Minotaur_Mage\"},\"Monk\":{\"base\":{\"hp\":570,\"ad\":32,\"ap\":60,\"armor\":28,\"mr\":26},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"auto\",\"escalaAP\":\"spell\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Monk\"},\"Mummy\":{\"base\":{\"hp\":580,\"ad\":33,\"ap\":60,\"armor\":34,\"mr\":32},\"ataquesPorSegundo\":0.33,\"escalaAD\":\"auto\",\"escalaAP\":\"spell\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Mummy\"},\"Nightstalker\":{\"base\":{\"hp\":415,\"ad\":36,\"ap\":60,\"armor\":28,\"mr\":30},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"auto\",\"escalaAP\":\"spell\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Nightstalker\"},\"Nomad\":{\"base\":{\"hp\":475,\"ad\":37,\"ap\":0,\"armor\":26,\"mr\":24},\"ataquesPorSegundo\":0.33,\"escalaAD\":\"auto\",\"escalaAP\":\"spell\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Nomad\"},\"Orc Berserker\":{\"base\":{\"hp\":420,\"ad\":46,\"ap\":0,\"armor\":14,\"mr\":22},\"ataquesPorSegundo\":0.33,\"escalaAD\":\"auto\",\"escalaAP\":\"\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Orc_Berserker\"},\"Orc Leader\":{\"base\":{\"hp\":570,\"ad\":44,\"ap\":60,\"armor\":34,\"mr\":36},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"auto\",\"escalaAP\":\"spell\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Orc_Leader\"},\"Orc Rider\":{\"base\":{\"hp\":540,\"ad\":18,\"ap\":60,\"armor\":28,\"mr\":22},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"auto\",\"escalaAP\":\"spell\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Orc_Rider\"},\"Orc Shaman\":{\"base\":{\"hp\":405,\"ad\":0,\"ap\":60,\"armor\":20,\"mr\":24},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"both\",\"escalaAP\":\"spell\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Orc_Shaman\"},\"Orc Spearman\":{\"base\":{\"hp\":615,\"ad\":52,\"ap\":0,\"armor\":24,\"mr\":22},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"both\",\"escalaAP\":\"\",\"distancia\":true,\"venenosa\":false,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Orc_Spearman\"},\"Orc Warlord\":{\"base\":{\"hp\":530,\"ad\":47,\"ap\":60,\"armor\":30,\"mr\":28},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"auto\",\"escalaAP\":\"both\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Orc_Warlord\"},\"Orshabaal\":{\"base\":{\"hp\":null,\"ad\":null,\"ap\":null,\"armor\":null,\"mr\":null},\"ataquesPorSegundo\":0.33,\"escalaAD\":\"\",\"escalaAP\":\"\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":false,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Orshabaal\"},\"Paladin\":{\"base\":{\"hp\":495,\"ad\":51,\"ap\":60,\"armor\":24,\"mr\":22},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"auto\",\"escalaAP\":\"spell\",\"distancia\":true,\"venenosa\":false,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Paladin\"},\"Poison Spider\":{\"base\":{\"hp\":550,\"ad\":60,\"ap\":60,\"armor\":27,\"mr\":30},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"auto\",\"escalaAP\":\"spell\",\"distancia\":false,\"venenosa\":true,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Poison_Spider\"},\"Polar Bear\":{\"base\":{\"hp\":580,\"ad\":0,\"ap\":60,\"armor\":26,\"mr\":30},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"\",\"escalaAP\":\"spell\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Polar_Bear\"},\"Rat\":{\"base\":{\"hp\":540,\"ad\":57,\"ap\":40,\"armor\":32,\"mr\":30},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"auto\",\"escalaAP\":\"\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Rat\"},\"Rorc\":{\"base\":{\"hp\":490,\"ad\":70,\"ap\":60,\"armor\":26,\"mr\":24},\"ataquesPorSegundo\":0.25,\"escalaAD\":\"auto\",\"escalaAP\":\"spell\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Rorc\"},\"Rostein\":{\"base\":{\"hp\":null,\"ad\":null,\"ap\":null,\"armor\":null,\"mr\":null},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"\",\"escalaAP\":\"\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":false,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Rostein\"},\"Rotworm\":{\"base\":{\"hp\":600,\"ad\":56,\"ap\":60,\"armor\":33,\"mr\":30},\"ataquesPorSegundo\":0.33,\"escalaAD\":\"auto\",\"escalaAP\":\"spell\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Rotworm\"},\"Scorpion\":{\"base\":{\"hp\":550,\"ad\":48,\"ap\":60,\"armor\":32,\"mr\":32},\"ataquesPorSegundo\":0.33,\"escalaAD\":\"auto\",\"escalaAP\":\"spell\",\"distancia\":false,\"venenosa\":true,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Scorpion\"},\"Sheep\":{\"base\":{\"hp\":60,\"ad\":0,\"ap\":60,\"armor\":18,\"mr\":22},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"\",\"escalaAP\":\"spell\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Sheep\"},\"Shooter\":{\"base\":{\"hp\":null,\"ad\":null,\"ap\":null,\"armor\":null,\"mr\":null},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"\",\"escalaAP\":\"\",\"distancia\":true,\"venenosa\":false,\"obtenivel\":false,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Shooter\"},\"Skeleton\":{\"base\":{\"hp\":285,\"ad\":36,\"ap\":60,\"armor\":36,\"mr\":36},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"auto\",\"escalaAP\":\"spell\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Skeleton\"},\"Slime\":{\"base\":{\"hp\":620,\"ad\":55,\"ap\":60,\"armor\":18,\"mr\":26},\"ataquesPorSegundo\":0.25,\"escalaAD\":\"auto\",\"escalaAP\":\"spell\",\"distancia\":false,\"venenosa\":true,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Slime\"},\"Snake\":{\"base\":{\"hp\":540,\"ad\":42,\"ap\":60,\"armor\":26,\"mr\":32},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"auto\",\"escalaAP\":\"spell\",\"distancia\":false,\"venenosa\":true,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Snake\"},\"Spider\":{\"base\":{\"hp\":650,\"ad\":46,\"ap\":60,\"armor\":28,\"mr\":32},\"ataquesPorSegundo\":0.33,\"escalaAD\":\"auto\",\"escalaAP\":\"spell\",\"distancia\":false,\"venenosa\":true,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Spider\"},\"Stalker\":{\"base\":{\"hp\":580,\"ad\":46,\"ap\":60,\"armor\":22,\"mr\":26},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"both\",\"escalaAP\":\"spell\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Stalker\"},\"Swamp Troll\":{\"base\":{\"hp\":525,\"ad\":44,\"ap\":60,\"armor\":26,\"mr\":24},\"ataquesPorSegundo\":0.33,\"escalaAD\":\"auto\",\"escalaAP\":\"spell\",\"distancia\":false,\"venenosa\":true,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Swamp_Troll\"},\"Thalas\":{\"base\":{\"hp\":455,\"ad\":32,\"ap\":60,\"armor\":26,\"mr\":22},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"auto\",\"escalaAP\":\"spell\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Thalas\"},\"Tortoise\":{\"base\":{\"hp\":415,\"ad\":52,\"ap\":0,\"armor\":8,\"mr\":30},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"auto\",\"escalaAP\":\"\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Tortoise\"},\"Troll\":{\"base\":{\"hp\":515,\"ad\":44,\"ap\":60,\"armor\":26,\"mr\":24},\"ataquesPorSegundo\":0.33,\"escalaAD\":\"both\",\"escalaAP\":\"both\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Troll\"},\"Valkyrie\":{\"base\":{\"hp\":570,\"ad\":32,\"ap\":30,\"armor\":30,\"mr\":26},\"ataquesPorSegundo\":0.29,\"escalaAD\":\"auto\",\"escalaAP\":\"spell\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Valkyrie\"},\"Warlock\":{\"base\":{\"hp\":360,\"ad\":0,\"ap\":60,\"armor\":22,\"mr\":18},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"\",\"escalaAP\":\"spell\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Warlock\"},\"Wasp\":{\"base\":{\"hp\":630,\"ad\":53,\"ap\":60,\"armor\":18,\"mr\":32},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"auto\",\"escalaAP\":\"spell\",\"distancia\":false,\"venenosa\":true,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Wasp\"},\"Water Elemental\":{\"base\":{\"hp\":520,\"ad\":30,\"ap\":60,\"armor\":26,\"mr\":28},\"ataquesPorSegundo\":0.33,\"escalaAD\":\"auto\",\"escalaAP\":\"spell\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Water_Elemental\"},\"Werefox\":{\"base\":{\"hp\":475,\"ad\":31,\"ap\":40,\"armor\":23,\"mr\":26},\"ataquesPorSegundo\":0.33,\"escalaAD\":\"auto\",\"escalaAP\":\"spell\",\"distancia\":true,\"venenosa\":false,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Werefox\"},\"Winter Wolf\":{\"base\":{\"hp\":580,\"ad\":56,\"ap\":60,\"armor\":28,\"mr\":26},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"auto\",\"escalaAP\":\"spell\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Winter_Wolf\"},\"Witch\":{\"base\":{\"hp\":550,\"ad\":0,\"ap\":60,\"armor\":21,\"mr\":30},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"\",\"escalaAP\":\"spell\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Witch\"},\"Wolf\":{\"base\":{\"hp\":580,\"ad\":56,\"ap\":60,\"armor\":28,\"mr\":26},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"auto\",\"escalaAP\":\"spell\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Wolf\"},\"Wyvern\":{\"base\":{\"hp\":500,\"ad\":36,\"ap\":60,\"armor\":24,\"mr\":24},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"auto\",\"escalaAP\":\"spell\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Wyvern\"},\"Yeti\":{\"base\":{\"hp\":590,\"ad\":70,\"ap\":60,\"armor\":30,\"mr\":26},\"ataquesPorSegundo\":0.2,\"escalaAD\":\"auto\",\"escalaAP\":\"spell\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Yeti\"},\"Dwarf Merrymancer\":{\"base\":{\"hp\":380,\"ad\":20,\"ap\":60,\"armor\":22,\"mr\":18},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"both\",\"escalaAP\":\"spell\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":false,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Dwarf_Merrymancer\"},\"Football Elemental\":{\"base\":{\"hp\":520,\"ad\":30,\"ap\":60,\"armor\":26,\"mr\":28},\"ataquesPorSegundo\":0.33,\"escalaAD\":\"auto\",\"escalaAP\":\"spell\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":false,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Football_Elemental\"},\"Goblin Gumslinger\":{\"base\":{\"hp\":470,\"ad\":20,\"ap\":0,\"armor\":24,\"mr\":26},\"ataquesPorSegundo\":1,\"escalaAD\":\"auto\",\"escalaAP\":\"\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":false,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Goblin_Gumslinger\"},\"Goblin Hood\":{\"base\":{\"hp\":470,\"ad\":20,\"ap\":0,\"armor\":24,\"mr\":26},\"ataquesPorSegundo\":1,\"escalaAD\":\"auto\",\"escalaAP\":\"\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":false,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Goblin_Hood\"},\"Goblin Saboteur\":{\"base\":{\"hp\":470,\"ad\":25,\"ap\":0,\"armor\":24,\"mr\":26},\"ataquesPorSegundo\":1,\"escalaAD\":\"auto\",\"escalaAP\":\"\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":false,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Goblin_Saboteur\"},\"Gummy Raider\":{\"base\":{\"hp\":430,\"ad\":26,\"ap\":0,\"armor\":36,\"mr\":32},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"auto\",\"escalaAP\":\"spell\",\"distancia\":false,\"venenosa\":true,\"obtenivel\":false,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Gummy_Raider\"},\"Reindeer\":{\"base\":{\"hp\":160,\"ad\":0,\"ap\":60,\"armor\":24,\"mr\":24},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"\",\"escalaAP\":\"spell\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":false,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Reindeer\"},\"Unionized Goblin\":{\"base\":{\"hp\":470,\"ad\":18,\"ap\":40,\"armor\":24,\"mr\":26},\"ataquesPorSegundo\":1,\"escalaAD\":\"auto\",\"escalaAP\":\"spell\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":false,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Unionized_Goblin\"},\"Astronis\":{\"base\":{\"hp\":null,\"ad\":null,\"ap\":null,\"armor\":null,\"mr\":null},\"ataquesPorSegundo\":0.33,\"escalaAD\":\"\",\"escalaAP\":\"\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":false,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Astronis\"},\"Barrel\":{\"base\":{\"hp\":null,\"ad\":null,\"ap\":null,\"armor\":null,\"mr\":null},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"\",\"escalaAP\":\"\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":false,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Barrel\"},\"Barrel Goblin\":{\"base\":{\"hp\":null,\"ad\":null,\"ap\":null,\"armor\":null,\"mr\":null},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"\",\"escalaAP\":\"\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":false,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Barrel_Goblin\"},\"Beer Barrel\":{\"base\":{\"hp\":null,\"ad\":null,\"ap\":null,\"armor\":null,\"mr\":null},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"\",\"escalaAP\":\"\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":false,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Beer_Barrel\"},\"Black Knight\":{\"base\":{\"hp\":null,\"ad\":null,\"ap\":null,\"armor\":null,\"mr\":null},\"ataquesPorSegundo\":2,\"escalaAD\":\"\",\"escalaAP\":\"\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":false,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Black_Knight\"},\"Cake Drake\":{\"base\":{\"hp\":null,\"ad\":null,\"ap\":null,\"armor\":null,\"mr\":null},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"\",\"escalaAP\":\"\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":false,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Cake_Drake\"},\"Cobra Statue\":{\"base\":{\"hp\":null,\"ad\":null,\"ap\":null,\"armor\":null,\"mr\":null},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"\",\"escalaAP\":\"\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":false,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Cobra_Statue\"},\"Dark Apprentice\":{\"base\":{\"hp\":475,\"ad\":0,\"ap\":60,\"armor\":22,\"mr\":24},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"\",\"escalaAP\":\"spell\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Dark_Apprentice\"},\"Dark Magician\":{\"base\":{\"hp\":475,\"ad\":0,\"ap\":60,\"armor\":22,\"mr\":24},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"\",\"escalaAP\":\"spell\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Dark_Magician\"},\"Dead Tree\":{\"base\":{\"hp\":null,\"ad\":null,\"ap\":null,\"armor\":null,\"mr\":null},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"\",\"escalaAP\":\"\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":false,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Dead_Tree\"},\"Dharalion\":{\"base\":{\"hp\":null,\"ad\":null,\"ap\":null,\"armor\":null,\"mr\":null},\"ataquesPorSegundo\":0.33,\"escalaAD\":\"\",\"escalaAP\":\"\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":false,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Dharalion\"},\"Dwarf Henchman\":{\"base\":{\"hp\":null,\"ad\":null,\"ap\":null,\"armor\":null,\"mr\":null},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"\",\"escalaAP\":\"\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":false,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Dwarf_Henchman\"},\"Earth Crystal\":{\"base\":{\"hp\":null,\"ad\":null,\"ap\":null,\"armor\":null,\"mr\":null},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"\",\"escalaAP\":\"\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":false,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Earth_Crystal\"},\"Energy Crystal\":{\"base\":{\"hp\":null,\"ad\":null,\"ap\":null,\"armor\":null,\"mr\":null},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"\",\"escalaAP\":\"\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":false,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Energy_Crystal\"},\"Grynch Clan Commander\":{\"base\":{\"hp\":null,\"ad\":null,\"ap\":null,\"armor\":null,\"mr\":null},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"\",\"escalaAP\":\"\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":false,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Grynch_Clan_Commander\"},\"Grynch Clan Mastermind\":{\"base\":{\"hp\":null,\"ad\":null,\"ap\":null,\"armor\":null,\"mr\":null},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"\",\"escalaAP\":\"\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":false,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Grynch_Clan_Mastermind\"},\"Larva\":{\"base\":{\"hp\":null,\"ad\":null,\"ap\":null,\"armor\":null,\"mr\":null},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"\",\"escalaAP\":\"\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":false,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Larva\"},\"Lavahole\":{\"base\":{\"hp\":null,\"ad\":null,\"ap\":null,\"armor\":null,\"mr\":null},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"\",\"escalaAP\":\"\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":false,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Lavahole\"},\"Magma Crystal\":{\"base\":{\"hp\":null,\"ad\":null,\"ap\":null,\"armor\":null,\"mr\":null},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"\",\"escalaAP\":\"\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":false,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Magma_Crystal\"},\"Mateusz Dragon Wielki\":{\"base\":{\"hp\":null,\"ad\":null,\"ap\":null,\"armor\":null,\"mr\":null},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"\",\"escalaAP\":\"\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":false,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Mateusz_Dragon_Wielki\"},\"Monster Cauldron\":{\"base\":{\"hp\":null,\"ad\":null,\"ap\":null,\"armor\":null,\"mr\":null},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"\",\"escalaAP\":\"\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":false,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Module:CreatureData/Data\"},\"Monster Cauldron (creature)\":{\"base\":{\"hp\":null,\"ad\":null,\"ap\":null,\"armor\":null,\"mr\":null},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"\",\"escalaAP\":\"\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":false,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Monster_Cauldron_(creature)\"},\"Morguthis\":{\"base\":{\"hp\":null,\"ad\":null,\"ap\":null,\"armor\":null,\"mr\":null},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"\",\"escalaAP\":\"\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":false,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Morguthis\"},\"Obelisk\":{\"base\":{\"hp\":null,\"ad\":null,\"ap\":null,\"armor\":null,\"mr\":null},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"\",\"escalaAP\":\"\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":false,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Obelisk\"},\"Old Giant Spider\":{\"base\":{\"hp\":null,\"ad\":null,\"ap\":null,\"armor\":null,\"mr\":null},\"ataquesPorSegundo\":0.25,\"escalaAD\":\"\",\"escalaAP\":\"\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":false,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Old_Giant_Spider\"},\"Omruc\":{\"base\":{\"hp\":null,\"ad\":null,\"ap\":null,\"armor\":null,\"mr\":null},\"ataquesPorSegundo\":1,\"escalaAD\":\"\",\"escalaAP\":\"\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":false,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Omruc\"},\"Orc\":{\"base\":{\"hp\":null,\"ad\":null,\"ap\":null,\"armor\":null,\"mr\":null},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"\",\"escalaAP\":\"\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":false,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Orc\"},\"Orc Warrior\":{\"base\":{\"hp\":null,\"ad\":null,\"ap\":null,\"armor\":null,\"mr\":null},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"\",\"escalaAP\":\"\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":false,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Orc_Warrior\"},\"Rahemos\":{\"base\":{\"hp\":null,\"ad\":null,\"ap\":null,\"armor\":null,\"mr\":null},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"\",\"escalaAP\":\"\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":false,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Rahemos\"},\"Regeneration Tank\":{\"base\":{\"hp\":null,\"ad\":null,\"ap\":null,\"armor\":null,\"mr\":null},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"\",\"escalaAP\":\"\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":false,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Regeneration_Tank\"},\"Scarab\":{\"base\":{\"hp\":null,\"ad\":null,\"ap\":null,\"armor\":null,\"mr\":null},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"\",\"escalaAP\":\"\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":false,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Scarab\"},\"Setzer Gambler\":{\"base\":{\"hp\":null,\"ad\":null,\"ap\":null,\"armor\":null,\"mr\":null},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"\",\"escalaAP\":\"\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":false,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Setzer_Gambler\"},\"Snowman\":{\"base\":{\"hp\":null,\"ad\":null,\"ap\":null,\"armor\":null,\"mr\":null},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"\",\"escalaAP\":\"\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":false,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Snowman\"},\"Squidgy Slime\":{\"base\":{\"hp\":null,\"ad\":null,\"ap\":null,\"armor\":null,\"mr\":null},\"ataquesPorSegundo\":0.25,\"escalaAD\":\"\",\"escalaAP\":\"\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":false,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Squidgy_Slime\"},\"Stone Golem\":{\"base\":{\"hp\":null,\"ad\":null,\"ap\":null,\"armor\":null,\"mr\":null},\"ataquesPorSegundo\":0.33,\"escalaAD\":\"\",\"escalaAP\":\"\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":false,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Stone_Golem\"},\"Sweaty Cyclops\":{\"base\":{\"hp\":null,\"ad\":null,\"ap\":null,\"armor\":null,\"mr\":null},\"ataquesPorSegundo\":0.25,\"escalaAD\":\"\",\"escalaAP\":\"\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":false,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Sweaty_Cyclops\"},\"Tentugly\":{\"base\":{\"hp\":null,\"ad\":null,\"ap\":null,\"armor\":null,\"mr\":null},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"\",\"escalaAP\":\"\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":false,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Tentugly\"},\"The Pale Count\":{\"base\":{\"hp\":505,\"ad\":46,\"ap\":60,\"armor\":25,\"mr\":28},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"auto\",\"escalaAP\":\"spell\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/The_Pale_Count\"},\"The Percht Queen\":{\"base\":{\"hp\":null,\"ad\":null,\"ap\":null,\"armor\":null,\"mr\":null},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"\",\"escalaAP\":\"\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":false,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/The_Percht_Queen\"},\"Ti\":{\"base\":{\"hp\":null,\"ad\":null,\"ap\":null,\"armor\":null,\"mr\":null},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"\",\"escalaAP\":\"\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":false,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Ti\"},\"Troll-Trained Salamander\":{\"base\":{\"hp\":null,\"ad\":null,\"ap\":null,\"armor\":null,\"mr\":null},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"\",\"escalaAP\":\"\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":false,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Troll-Trained_Salamander\"},\"Vampire Bride\":{\"base\":{\"hp\":875,\"ad\":28,\"ap\":60,\"armor\":18,\"mr\":16},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"auto\",\"escalaAP\":\"spell\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Vampire_Bride\"},\"Vladrukh\":{\"base\":{\"hp\":null,\"ad\":null,\"ap\":null,\"armor\":null,\"mr\":null},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"\",\"escalaAP\":\"\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":false,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Vladrukh\"},\"War Wolf\":{\"base\":{\"hp\":null,\"ad\":null,\"ap\":null,\"armor\":null,\"mr\":null},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"\",\"escalaAP\":\"\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":false,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/War_Wolf\"},\"Willi Wasp\":{\"base\":{\"hp\":null,\"ad\":null,\"ap\":null,\"armor\":null,\"mr\":null},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"\",\"escalaAP\":\"\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":false,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Willi_Wasp\"},\"Albino Gazer\":{\"base\":{\"hp\":84,\"ad\":0,\"ap\":0,\"armor\":0,\"mr\":17},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"auto\",\"escalaAP\":\"\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Albino_Gazer\"},\"Chubby Gazer\":{\"base\":{\"hp\":150,\"ad\":0,\"ap\":0,\"armor\":0,\"mr\":0},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"auto\",\"escalaAP\":\"\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Chubby_Gazer\"},\"Mystic Gazer\":{\"base\":{\"hp\":100,\"ad\":0,\"ap\":0,\"armor\":0,\"mr\":20},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"auto\",\"escalaAP\":\"\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Mystic_Gazer\"},\"Psychic Gazer\":{\"base\":{\"hp\":100,\"ad\":0,\"ap\":40,\"armor\":0,\"mr\":0},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"auto\",\"escalaAP\":\"\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Psychic_Gazer\"},\"Spiky Gazer\":{\"base\":{\"hp\":100,\"ad\":20,\"ap\":0,\"armor\":0,\"mr\":0},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"auto\",\"escalaAP\":\"\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Spiky_Gazer\"},\"Sturdy Gazer\":{\"base\":{\"hp\":100,\"ad\":0,\"ap\":0,\"armor\":20,\"mr\":0},\"ataquesPorSegundo\":0.5,\"escalaAD\":\"auto\",\"escalaAP\":\"\",\"distancia\":false,\"venenosa\":false,\"obtenivel\":true,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Sturdy_Gazer\"}},\"mapas\":{\"Sewers\":{\"regiao\":\"Rookgaard\",\"tipo\":\"normal\",\"ordem\":0,\"stamina\":3,\"maxRank\":1,\"maxTime\":1,\"inimigos\":[{\"criatura\":\"Rat\",\"nivel\":10}],\"formacoes\":1,\"dicaWiki\":\"Orc Spearman\",\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Sewers\"},\"Rat Plague\":{\"regiao\":\"Rookgaard\",\"tipo\":\"raid\",\"ordem\":1,\"stamina\":15,\"maxRank\":13,\"maxTime\":7,\"inimigos\":[{\"criatura\":\"Rat\",\"nivel\":30,\"equipamentos\":[\"Ratana\"]},{\"criatura\":\"Rat\",\"nivel\":30,\"equipamentos\":[\"Ratana\"]},{\"criatura\":\"Rat\",\"nivel\":30,\"equipamentos\":[\"Ratana\"]},{\"criatura\":\"Rat\",\"nivel\":30,\"equipamentos\":[\"Ratana\"]},{\"criatura\":\"Rat\",\"nivel\":30,\"equipamentos\":[\"Ratana\"]},{\"criatura\":\"Rat\",\"nivel\":30,\"equipamentos\":[\"Ratana\"]},{\"criatura\":\"Rat\",\"nivel\":30,\"equipamentos\":[\"Bloody Edge\"]},{\"criatura\":\"Rat\",\"nivel\":30,\"equipamentos\":[\"Bloody Edge\"]},{\"criatura\":\"Rat\",\"nivel\":30,\"equipamentos\":[\"Bloody Edge\"]},{\"criatura\":\"Rat\",\"nivel\":30,\"equipamentos\":[\"Bloody Edge\"]},{\"criatura\":\"Rat\",\"nivel\":30,\"equipamentos\":[\"Bloody Edge\"]}],\"formacoes\":1,\"dicaWiki\":null,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Rat_Plague\"},\"Wheat Field\":{\"regiao\":\"Rookgaard\",\"tipo\":\"normal\",\"ordem\":2,\"stamina\":3,\"maxRank\":1,\"maxTime\":1,\"inimigos\":[{\"criatura\":\"Snake\",\"nivel\":15}],\"formacoes\":1,\"dicaWiki\":\"Orc Spearman\",\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Wheat_Field\"},\"Evergreen Fields\":{\"regiao\":\"Rookgaard\",\"tipo\":\"normal\",\"ordem\":3,\"stamina\":6,\"maxRank\":3,\"maxTime\":2,\"inimigos\":[{\"criatura\":\"Rat\",\"nivel\":15},{\"criatura\":\"Sheep\",\"nivel\":20}],\"formacoes\":1,\"dicaWiki\":null,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Evergreen_Fields\"},\"Wolf's Den\":{\"regiao\":\"Rookgaard\",\"tipo\":\"normal\",\"ordem\":4,\"stamina\":6,\"maxRank\":3,\"maxTime\":2,\"inimigos\":[{\"criatura\":\"Wolf\",\"nivel\":15},{\"criatura\":\"Wolf\",\"nivel\":15}],\"formacoes\":1,\"dicaWiki\":\"Orc Spearman, Bear\",\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Wolf's_Den\"},\"Honeyflower Tower\":{\"regiao\":\"Rookgaard\",\"tipo\":\"normal\",\"ordem\":5,\"stamina\":9,\"maxRank\":5,\"maxTime\":3,\"inimigos\":[{\"criatura\":\"Wasp\",\"nivel\":15},{\"criatura\":\"Wasp\",\"nivel\":15},{\"criatura\":\"Bear\",\"nivel\":15}],\"formacoes\":1,\"dicaWiki\":\"Orc Spearman, Bear, Rat\",\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Honeyflower_Tower\"},\"Spider Lair\":{\"regiao\":\"Rookgaard\",\"tipo\":\"normal\",\"ordem\":6,\"stamina\":9,\"maxRank\":5,\"maxTime\":3,\"inimigos\":[{\"criatura\":\"Poison Spider\",\"nivel\":10},{\"criatura\":\"Poison Spider\",\"nivel\":10},{\"criatura\":\"Spider\",\"nivel\":15}],\"formacoes\":1,\"dicaWiki\":\"Orc Spearman, Bear, Rat\",\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Spider_Lair\"},\"Goblin Bridge\":{\"regiao\":\"Rookgaard\",\"tipo\":\"normal\",\"ordem\":7,\"stamina\":9,\"maxRank\":5,\"maxTime\":3,\"inimigos\":[{\"criatura\":\"Minotaur\",\"nivel\":10},{\"criatura\":\"Goblin\",\"nivel\":15},{\"criatura\":\"Goblin\",\"nivel\":15}],\"formacoes\":1,\"dicaWiki\":\"Orc Spearman, Bear, Snake\",\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Goblin_Bridge\"},\"Goblin Temple\":{\"regiao\":\"Rookgaard\",\"tipo\":\"normal\",\"ordem\":8,\"stamina\":9,\"maxRank\":5,\"maxTime\":3,\"inimigos\":[{\"criatura\":\"Orc Spearman\",\"nivel\":15},{\"criatura\":\"Wasp\",\"nivel\":15},{\"criatura\":\"Goblin\",\"nivel\":15}],\"formacoes\":1,\"dicaWiki\":\"Orc Spearman, Bear, Rat\",\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Goblin_Temple\"},\"Minotaur Mage Room\":{\"regiao\":\"Rookgaard\",\"tipo\":\"normal\",\"ordem\":9,\"stamina\":9,\"maxRank\":5,\"maxTime\":3,\"inimigos\":[{\"criatura\":\"Minotaur\",\"nivel\":20},{\"criatura\":\"Minotaur\",\"nivel\":20},{\"criatura\":\"Minotaur Mage\",\"nivel\":25}],\"formacoes\":1,\"dicaWiki\":\"Orc Spearman, Bear, Rat\",\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Minotaur_Mage_Room\"},\"Rotten Graveyard\":{\"regiao\":\"Rookgaard\",\"tipo\":\"normal\",\"ordem\":10,\"stamina\":12,\"maxRank\":7,\"maxTime\":4,\"inimigos\":[{\"criatura\":\"Skeleton\",\"nivel\":20},{\"criatura\":\"Skeleton\",\"nivel\":20},{\"criatura\":\"Rotworm\",\"nivel\":20},{\"criatura\":\"Rotworm\",\"nivel\":20}],\"formacoes\":1,\"dicaWiki\":\"Orc Spearman, Bear, Rat, Goblin\",\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Rotten_Graveyard\"},\"Katana Quest\":{\"regiao\":\"Rookgaard\",\"tipo\":\"normal\",\"ordem\":11,\"stamina\":15,\"maxRank\":9,\"maxTime\":5,\"inimigos\":[{\"criatura\":\"Skeleton\",\"nivel\":25},{\"criatura\":\"Skeleton\",\"nivel\":25},{\"criatura\":\"Rotworm\",\"nivel\":25},{\"criatura\":\"Rotworm\",\"nivel\":25},{\"criatura\":\"Troll\",\"nivel\":25}],\"formacoes\":1,\"dicaWiki\":\"Orc Spearman, Bear, Rat, Goblin, Wolf\",\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Katana_Quest\"},\"Bear Room\":{\"regiao\":\"Rookgaard\",\"tipo\":\"normal\",\"ordem\":12,\"stamina\":6,\"maxRank\":3,\"maxTime\":2,\"inimigos\":[{\"criatura\":\"Minotaur Mage\",\"nivel\":70},{\"criatura\":\"Bear\",\"nivel\":70}],\"formacoes\":1,\"dicaWiki\":\"Demon Skeleton, Minotaur Archer\",\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Bear_Room\"},\"Minotaur Hell\":{\"regiao\":\"Rookgaard\",\"tipo\":\"normal\",\"ordem\":13,\"stamina\":9,\"maxRank\":5,\"maxTime\":3,\"inimigos\":[{\"criatura\":\"Minotaur\",\"nivel\":75},{\"criatura\":\"Minotaur\",\"nivel\":75},{\"criatura\":\"Wolf\",\"nivel\":75}],\"formacoes\":1,\"dicaWiki\":null,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Minotaur_Hell\"},\"Amazon.com Warehouse\":{\"regiao\":\"Venore\",\"tipo\":\"raid\",\"ordem\":105,\"stamina\":12,\"maxRank\":null,\"maxTime\":null,\"inimigos\":[{\"criatura\":\"Amazon\",\"nivel\":99,\"equipamentos\":[\"Dreaded Cleaver\"]},{\"criatura\":\"Amazon\",\"nivel\":99,\"equipamentos\":[\"Sanguine Bow\"]},{\"criatura\":\"Witch\",\"nivel\":99,\"equipamentos\":[\"Blue Robe\"]}],\"formacoes\":16,\"dicaWiki\":null,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Amazon.com_Warehouse\"},\"Amber's Raft\":{\"regiao\":\"Rookgaard\",\"tipo\":\"normal\",\"ordem\":14,\"stamina\":9,\"maxRank\":5,\"maxTime\":3,\"inimigos\":[{\"criatura\":\"Poison Spider\",\"nivel\":80},{\"criatura\":\"Snake\",\"nivel\":80},{\"criatura\":\"Bug\",\"nivel\":80}],\"formacoes\":1,\"dicaWiki\":null,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Amber's_Raft\"},\"Stonehome Cave\":{\"regiao\":\"Edron\",\"tipo\":\"normal\",\"ordem\":110,\"stamina\":2,\"maxRank\":null,\"maxTime\":null,\"inimigos\":[{\"criatura\":\"Bog Raider\",\"nivel\":140},{\"criatura\":\"Bog Raider\",\"nivel\":140},{\"criatura\":\"Bog Raider\",\"nivel\":140}],\"formacoes\":16,\"dicaWiki\":null,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Stonehome_Cave\"},\"Swampy Path\":{\"regiao\":\"Rookgaard\",\"tipo\":\"normal\",\"ordem\":15,\"stamina\":9,\"maxRank\":5,\"maxTime\":3,\"inimigos\":[{\"criatura\":\"Skeleton\",\"nivel\":80},{\"criatura\":\"Rotworm\",\"nivel\":80},{\"criatura\":\"Slime\",\"nivel\":80}],\"formacoes\":1,\"dicaWiki\":null,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Swampy_Path\"},\"Lonesome Dragon\":{\"regiao\":\"Rookgaard\",\"tipo\":\"normal\",\"ordem\":16,\"stamina\":12,\"maxRank\":7,\"maxTime\":4,\"inimigos\":[{\"criatura\":\"Dragon\",\"nivel\":500}],\"formacoes\":1,\"dicaWiki\":null,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Lonesome_Dragon\"},\"Grim Theater\":{\"regiao\":\"Edron\",\"tipo\":\"raid\",\"ordem\":107,\"stamina\":15,\"maxRank\":null,\"maxTime\":null,\"inimigos\":[{\"criatura\":\"Vladrukh\",\"nivel\":666}],\"formacoes\":1,\"dicaWiki\":null,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Grim_Theater\"},\"Halloween Mansion\":{\"regiao\":\"Carlin\",\"tipo\":\"event\",\"ordem\":17,\"stamina\":6,\"maxRank\":15,\"maxTime\":8,\"inimigos\":[{\"criatura\":\"Regeneration Tank\",\"nivel\":99},{\"criatura\":\"Gummy Raider\",\"nivel\":50},{\"criatura\":\"Monster Cauldron\",\"nivel\":99}],\"formacoes\":16,\"dicaWiki\":null,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Halloween_Mansion\"},\"City Boardgames\":{\"regiao\":\"Carlin\",\"tipo\":\"normal\",\"ordem\":18,\"stamina\":12,\"maxRank\":7,\"maxTime\":4,\"inimigos\":[{\"criatura\":\"Bug\",\"nivel\":25},{\"criatura\":\"Bug\",\"nivel\":25},{\"criatura\":\"Wasp\",\"nivel\":30},{\"criatura\":\"Wasp\",\"nivel\":30}],\"formacoes\":1,\"dicaWiki\":\"Orc Spearman, Bear, Goblin, Wolf\",\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/City_Boardgames\"},\"Buzzing Madness\":{\"regiao\":\"Carlin\",\"tipo\":\"raid\",\"ordem\":19,\"stamina\":6,\"maxRank\":5,\"maxTime\":3,\"inimigos\":[{\"criatura\":\"Wasp\",\"nivel\":10,\"equipamentos\":[\"Skull Helmet\"]},{\"criatura\":\"Wasp\",\"nivel\":10,\"equipamentos\":[\"Skull Helmet\"]},{\"criatura\":\"Wasp\",\"nivel\":10,\"equipamentos\":[\"Skull Helmet\"]},{\"criatura\":\"Wasp\",\"nivel\":10,\"equipamentos\":[\"Skull Helmet\"]},{\"criatura\":\"Wasp\",\"nivel\":10,\"equipamentos\":[\"Skull Helmet\"]},{\"criatura\":\"Wasp\",\"nivel\":10,\"equipamentos\":[\"Skull Helmet\"]},{\"criatura\":\"Wasp\",\"nivel\":10,\"equipamentos\":[\"Skull Helmet\"]},{\"criatura\":\"Wasp\",\"nivel\":10,\"equipamentos\":[\"Skull Helmet\"]},{\"criatura\":\"Willi Wasp\",\"nivel\":100,\"equipamentos\":[\"Boots of Haste\"]}],\"formacoes\":1,\"dicaWiki\":null,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Buzzing_Madness\"},\"Carlin Sewers\":{\"regiao\":\"Carlin\",\"tipo\":\"normal\",\"ordem\":20,\"stamina\":6,\"maxRank\":3,\"maxTime\":2,\"inimigos\":[{\"criatura\":\"Bug\",\"nivel\":30},{\"criatura\":\"Slime\",\"nivel\":30}],\"formacoes\":1,\"dicaWiki\":\"Orc Spearman, Rat\",\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Carlin_Sewers\"},\"White Wave Cellar\":{\"regiao\":\"Carlin\",\"tipo\":\"event\",\"ordem\":21,\"stamina\":9,\"maxRank\":7,\"maxTime\":4,\"inimigos\":[{\"criatura\":\"Beer Barrel\",\"nivel\":1},{\"criatura\":\"Beer Barrel\",\"nivel\":1},{\"criatura\":\"Beer Barrel\",\"nivel\":1},{\"criatura\":\"Beer Barrel\",\"nivel\":1},{\"criatura\":\"Beer Barrel\",\"nivel\":1},{\"criatura\":\"Goblin Gumslinger\",\"nivel\":5},{\"criatura\":\"Goblin Gumslinger\",\"nivel\":5},{\"criatura\":\"Goblin Gumslinger\",\"nivel\":5},{\"criatura\":\"Goblin Gumslinger\",\"nivel\":5},{\"criatura\":\"Grynch Clan Mastermind\",\"nivel\":200}],\"formacoes\":1,\"dicaWiki\":null,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/White_Wave_Cellar\"},\"Isle of Kings\":{\"regiao\":\"Carlin\",\"tipo\":\"normal\",\"ordem\":22,\"stamina\":6,\"maxRank\":3,\"maxTime\":2,\"inimigos\":[{\"criatura\":\"Monk\",\"nivel\":30},{\"criatura\":\"Monk\",\"nivel\":30}],\"formacoes\":1,\"dicaWiki\":null,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Isle_of_Kings\"},\"Monastery Catacombs\":{\"regiao\":\"Carlin\",\"tipo\":\"raid\",\"ordem\":23,\"stamina\":12,\"maxRank\":9,\"maxTime\":5,\"inimigos\":[{\"criatura\":\"Ghost\",\"nivel\":50,\"equipamentos\":[\"Blue Robe\"]},{\"criatura\":\"Ghost\",\"nivel\":50,\"equipamentos\":[\"Blue Robe\"]},{\"criatura\":\"Ghost\",\"nivel\":50,\"equipamentos\":[\"Blue Robe\"]},{\"criatura\":\"Ghost\",\"nivel\":50,\"equipamentos\":[\"Blue Robe\"]},{\"criatura\":\"Ghost\",\"nivel\":50,\"equipamentos\":[\"Blue Robe\"]},{\"criatura\":\"Stalker\",\"nivel\":50,\"equipamentos\":[\"Ectoplasmic Shield\"]},{\"criatura\":\"Stalker\",\"nivel\":50,\"equipamentos\":[\"Ectoplasmic Shield\"]}],\"formacoes\":1,\"dicaWiki\":null,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Monastery_Catacombs\"},\"Ghostlands Surface\":{\"regiao\":\"Carlin\",\"tipo\":\"normal\",\"ordem\":24,\"stamina\":9,\"maxRank\":5,\"maxTime\":3,\"inimigos\":[{\"criatura\":\"Rat\",\"nivel\":30},{\"criatura\":\"Rat\",\"nivel\":30},{\"criatura\":\"Ghost\",\"nivel\":30}],\"formacoes\":1,\"dicaWiki\":\"Orc Spearman, Bear, Rat\",\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Ghostlands_Surface\"},\"Ghostlands Library\":{\"regiao\":\"Carlin\",\"tipo\":\"normal\",\"ordem\":25,\"stamina\":9,\"maxRank\":5,\"maxTime\":3,\"inimigos\":[{\"criatura\":\"Poison Spider\",\"nivel\":30},{\"criatura\":\"Poison Spider\",\"nivel\":30},{\"criatura\":\"Ghoul\",\"nivel\":35}],\"formacoes\":1,\"dicaWiki\":\"Orc Spearman, Bear, Rat\",\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Ghostlands_Library\"},\"Ghostlands Ritual Site\":{\"regiao\":\"Carlin\",\"tipo\":\"normal\",\"ordem\":26,\"stamina\":9,\"maxRank\":5,\"maxTime\":3,\"inimigos\":[{\"criatura\":\"Fire Devil\",\"nivel\":30},{\"criatura\":\"Fire Devil\",\"nivel\":30},{\"criatura\":\"Ghoul\",\"nivel\":35}],\"formacoes\":1,\"dicaWiki\":\"Orc Spearman, Bear, Rat\",\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Ghostlands_Ritual_Site\"},\"Ghostlands Boneyard\":{\"regiao\":\"Carlin\",\"tipo\":\"raid\",\"ordem\":27,\"stamina\":12,\"maxRank\":11,\"maxTime\":6,\"inimigos\":[{\"criatura\":\"Skeleton\",\"nivel\":30,\"equipamentos\":[\"Jester Hat\"]},{\"criatura\":\"Skeleton\",\"nivel\":30,\"equipamentos\":[\"Jester Hat\"]},{\"criatura\":\"Skeleton\",\"nivel\":30,\"equipamentos\":[\"Jester Hat\"]},{\"criatura\":\"Skeleton\",\"nivel\":30,\"equipamentos\":[\"Jester Hat\"]},{\"criatura\":\"Skeleton\",\"nivel\":30,\"equipamentos\":[\"Jester Hat\"]},{\"criatura\":\"Skeleton\",\"nivel\":30,\"equipamentos\":[\"Jester Hat\"]},{\"criatura\":\"Rotworm\",\"nivel\":50,\"equipamentos\":[\"White Skull\"]}],\"formacoes\":1,\"dicaWiki\":null,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Ghostlands_Boneyard\"},\"Demon Skeleton Hell\":{\"regiao\":\"Carlin\",\"tipo\":\"normal\",\"ordem\":28,\"stamina\":9,\"maxRank\":5,\"maxTime\":3,\"inimigos\":[{\"criatura\":\"Demon Skeleton\",\"nivel\":30},{\"criatura\":\"Demon Skeleton\",\"nivel\":30},{\"criatura\":\"Demon Skeleton\",\"nivel\":30}],\"formacoes\":1,\"dicaWiki\":null,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Demon_Skeleton_Hell\"},\"Zathroth's Throne\":{\"regiao\":\"Carlin\",\"tipo\":\"normal\",\"ordem\":29,\"stamina\":9,\"maxRank\":5,\"maxTime\":3,\"inimigos\":[{\"criatura\":\"Scorpion\",\"nivel\":35},{\"criatura\":\"Stalker\",\"nivel\":35},{\"criatura\":\"Mummy\",\"nivel\":35}],\"formacoes\":1,\"dicaWiki\":\"Orc Spearman, Bear, Rat\",\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Zathroth's_Throne\"},\"Demonrage Seal\":{\"regiao\":\"Carlin\",\"tipo\":\"normal\",\"ordem\":30,\"stamina\":12,\"maxRank\":7,\"maxTime\":4,\"inimigos\":[{\"criatura\":\"Demon Skeleton\",\"nivel\":35},{\"criatura\":\"Demon Skeleton\",\"nivel\":35},{\"criatura\":\"Ghost\",\"nivel\":35},{\"criatura\":\"Ghost\",\"nivel\":35}],\"formacoes\":1,\"dicaWiki\":\"Orc Spearman, Bear, Rat, Goblin\",\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Demonrage_Seal\"},\"Banshee's Last Room\":{\"regiao\":\"Carlin\",\"tipo\":\"normal\",\"ordem\":31,\"stamina\":12,\"maxRank\":7,\"maxTime\":4,\"inimigos\":[{\"criatura\":\"Banshee\",\"nivel\":40},{\"criatura\":\"Banshee\",\"nivel\":40},{\"criatura\":\"Banshee\",\"nivel\":40},{\"criatura\":\"Dragon Lord\",\"nivel\":40}],\"formacoes\":1,\"dicaWiki\":\"Orc Spearman, Bear, Goblin, Wolf\",\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Banshee's_Last_Room\"},\"Mamma Longlegs Nest\":{\"regiao\":\"Venore\",\"tipo\":\"raid\",\"ordem\":108,\"stamina\":12,\"maxRank\":null,\"maxTime\":null,\"inimigos\":[{\"criatura\":\"Giant Spider\",\"nivel\":150,\"equipamentos\":[\"Dreaded Cleaver\"]}],\"formacoes\":16,\"dicaWiki\":null,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Mamma_Longlegs_Nest\"},\"Maze Gates\":{\"regiao\":\"Carlin\",\"tipo\":\"normal\",\"ordem\":32,\"stamina\":9,\"maxRank\":5,\"maxTime\":3,\"inimigos\":[{\"criatura\":\"Ghoul\",\"nivel\":85},{\"criatura\":\"Dragon Lord\",\"nivel\":85},{\"criatura\":\"Minotaur Guard\",\"nivel\":85}],\"formacoes\":1,\"dicaWiki\":null,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Maze_Gates\"},\"Labyrinth Depths\":{\"regiao\":\"Carlin\",\"tipo\":\"normal\",\"ordem\":33,\"stamina\":9,\"maxRank\":5,\"maxTime\":3,\"inimigos\":[{\"criatura\":\"Monk\",\"nivel\":90},{\"criatura\":\"Minotaur Archer\",\"nivel\":90},{\"criatura\":\"Cyclops\",\"nivel\":90}],\"formacoes\":1,\"dicaWiki\":null,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Labyrinth_Depths\"},\"Hidden City of Demona\":{\"regiao\":\"Carlin\",\"tipo\":\"normal\",\"ordem\":34,\"stamina\":9,\"maxRank\":5,\"maxTime\":3,\"inimigos\":[{\"criatura\":\"Elf Arcanist\",\"nivel\":95},{\"criatura\":\"Warlock\",\"nivel\":95},{\"criatura\":\"Warlock\",\"nivel\":95}],\"formacoes\":1,\"dicaWiki\":null,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Hidden_City_of_Demona\"},\"Teleporter Trap\":{\"regiao\":\"Carlin\",\"tipo\":\"normal\",\"ordem\":35,\"stamina\":18,\"maxRank\":7,\"maxTime\":4,\"inimigos\":[{\"criatura\":\"Druid\",\"nivel\":30},{\"criatura\":\"Druid\",\"nivel\":30},{\"criatura\":\"Fire Devil\",\"nivel\":35},{\"criatura\":\"Fire Devil\",\"nivel\":35},{\"criatura\":\"Fire Devil\",\"nivel\":35},{\"criatura\":\"Monk\",\"nivel\":50}],\"formacoes\":1,\"dicaWiki\":null,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Teleporter_Trap\"},\"Tibia Ball League\":{\"regiao\":\"Carlin\",\"tipo\":\"event\",\"ordem\":36,\"stamina\":12,\"maxRank\":5,\"maxTime\":3,\"inimigos\":[{\"criatura\":\"Football Elemental\",\"nivel\":30,\"equipamentos\":[\"Grey Tome\"]}],\"formacoes\":1,\"dicaWiki\":null,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Tibia_Ball_League\"},\"Folda Boat\":{\"regiao\":\"Folda\",\"tipo\":\"normal\",\"ordem\":37,\"stamina\":9,\"maxRank\":5,\"maxTime\":3,\"inimigos\":[{\"criatura\":\"Druid\",\"nivel\":40},{\"criatura\":\"Fire Elemental\",\"nivel\":40},{\"criatura\":\"Fire Elemental\",\"nivel\":40}],\"formacoes\":1,\"dicaWiki\":\"Orc Spearman, Demon Skeleton, Fire Devil/Goblin\",\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Folda_Boat\"},\"Orshabaal Raid\":{\"regiao\":\"Edron\",\"tipo\":\"raid\",\"ordem\":109,\"stamina\":6,\"maxRank\":null,\"maxTime\":null,\"inimigos\":[{\"criatura\":\"Orshabaal\",\"nivel\":300},{\"criatura\":\"Rostein\",\"nivel\":120},{\"criatura\":\"Shooter\",\"nivel\":89},{\"criatura\":\"Healer\",\"nivel\":55}],\"formacoes\":1,\"dicaWiki\":null,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Orshabaal_Raid\"},\"Permafrosted Hole\":{\"regiao\":\"Folda\",\"tipo\":\"raid\",\"ordem\":38,\"stamina\":12,\"maxRank\":7,\"maxTime\":4,\"inimigos\":[{\"criatura\":\"Polar Bear\",\"nivel\":90,\"equipamentos\":[\"Hailstorm Rod\"]},{\"criatura\":\"Polar Bear\",\"nivel\":90,\"equipamentos\":[\"Hailstorm Rod\"]},{\"criatura\":\"Polar Bear\",\"nivel\":90,\"equipamentos\":[\"Hailstorm Rod\"]},{\"criatura\":\"Polar Bear\",\"nivel\":90,\"equipamentos\":[\"Hailstorm Rod\"]},{\"criatura\":\"Polar Bear\",\"nivel\":90,\"equipamentos\":[\"Hailstorm Rod\"]},{\"criatura\":\"Polar Bear\",\"nivel\":90,\"equipamentos\":[\"Hailstorm Rod\"]},{\"criatura\":\"Polar Bear\",\"nivel\":90,\"equipamentos\":[\"Hailstorm Rod\"]}],\"formacoes\":1,\"dicaWiki\":null,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Permafrosted_Hole\"},\"Cave Entrance\":{\"regiao\":\"Folda\",\"tipo\":\"normal\",\"ordem\":39,\"stamina\":6,\"maxRank\":3,\"maxTime\":2,\"inimigos\":[{\"criatura\":\"Frost Troll\",\"nivel\":40},{\"criatura\":\"Winter Wolf\",\"nivel\":45}],\"formacoes\":1,\"dicaWiki\":\"Bear, Demon Skeleton\",\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Cave_Entrance\"},\"Jammed Mailbox\":{\"regiao\":\"Folda\",\"tipo\":\"raid\",\"ordem\":40,\"stamina\":15,\"maxRank\":9,\"maxTime\":5,\"inimigos\":[{\"criatura\":\"Frost Troll\",\"nivel\":50,\"equipamentos\":[\"Blue Robe\"]},{\"criatura\":\"Frost Troll\",\"nivel\":50,\"equipamentos\":[\"Blue Robe\"]},{\"criatura\":\"Winter Wolf\",\"nivel\":50,\"equipamentos\":[\"Epee\"]},{\"criatura\":\"Winter Wolf\",\"nivel\":50,\"equipamentos\":[\"Epee\"]},{\"criatura\":\"Yeti\",\"nivel\":130,\"equipamentos\":[\"Wand of Decay\"]}],\"formacoes\":1,\"dicaWiki\":null,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Jammed_Mailbox\"},\"Frozen Aquifer\":{\"regiao\":\"Folda\",\"tipo\":\"normal\",\"ordem\":41,\"stamina\":6,\"maxRank\":3,\"maxTime\":2,\"inimigos\":[{\"criatura\":\"Water Elemental\",\"nivel\":45},{\"criatura\":\"Water Elemental\",\"nivel\":45}],\"formacoes\":1,\"dicaWiki\":\"Orc Spearman, Demon Skeleton\",\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Frozen_Aquifer\"},\"Frosted Bunker\":{\"regiao\":\"Folda\",\"tipo\":\"raid\",\"ordem\":42,\"stamina\":12,\"maxRank\":9,\"maxTime\":5,\"inimigos\":[{\"criatura\":\"Frost Troll\",\"nivel\":40,\"equipamentos\":[\"Bonelord Helmet\"]},{\"criatura\":\"Frost Troll\",\"nivel\":40,\"equipamentos\":[\"Bonelord Helmet\"]},{\"criatura\":\"Frost Troll\",\"nivel\":40,\"equipamentos\":[\"Bonelord Helmet\"]},{\"criatura\":\"Frost Troll\",\"nivel\":40,\"equipamentos\":[\"Bonelord Helmet\"]},{\"criatura\":\"Water Elemental\",\"nivel\":40,\"equipamentos\":[\"Springsprout Rod\"]},{\"criatura\":\"Water Elemental\",\"nivel\":40,\"equipamentos\":[\"Springsprout Rod\"]},{\"criatura\":\"Water Elemental\",\"nivel\":40,\"equipamentos\":[\"Vampire Shield\"]}],\"formacoes\":1,\"dicaWiki\":null,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Frosted_Bunker\"},\"Alawar's Vault\":{\"regiao\":\"Folda\",\"tipo\":\"normal\",\"ordem\":43,\"stamina\":12,\"maxRank\":7,\"maxTime\":4,\"inimigos\":[{\"criatura\":\"Minotaur\",\"nivel\":45},{\"criatura\":\"Minotaur Mage\",\"nivel\":45},{\"criatura\":\"Minotaur Archer\",\"nivel\":45},{\"criatura\":\"Minotaur Guard\",\"nivel\":45}],\"formacoes\":1,\"dicaWiki\":\"Orc Spearman, Bear, Demon Skeleton, Minotaur Mage\",\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Alawar's_Vault\"},\"Vega Mountain\":{\"regiao\":\"Folda\",\"tipo\":\"normal\",\"ordem\":44,\"stamina\":9,\"maxRank\":5,\"maxTime\":3,\"inimigos\":[{\"criatura\":\"Wyvern\",\"nivel\":45},{\"criatura\":\"Wyvern\",\"nivel\":45},{\"criatura\":\"Dragon Lord\",\"nivel\":50}],\"formacoes\":1,\"dicaWiki\":\"Bear, Demon Skeleton, Minotaur Archer\",\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Vega_Mountain\"},\"Santa Claus Home\":{\"regiao\":\"Folda\",\"tipo\":\"normal\",\"ordem\":45,\"stamina\":12,\"maxRank\":7,\"maxTime\":4,\"inimigos\":[{\"criatura\":\"Goblin\",\"nivel\":50},{\"criatura\":\"Winter Wolf\",\"nivel\":50},{\"criatura\":\"Winter Wolf\",\"nivel\":50},{\"criatura\":\"Deer\",\"nivel\":50}],\"formacoes\":1,\"dicaWiki\":\"Orc Spearman, Monk, Demon Skeleton, Fire Devil\",\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Santa_Claus_Home\"},\"Vega Stronghold\":{\"regiao\":\"Folda\",\"tipo\":\"normal\",\"ordem\":46,\"stamina\":9,\"maxRank\":5,\"maxTime\":3,\"inimigos\":[{\"criatura\":\"Deer\",\"nivel\":10,\"equipamentos\":[\"Blue Robe\"]},{\"criatura\":\"Deer\",\"nivel\":10,\"equipamentos\":[\"Blue Robe\"]},{\"criatura\":\"Deer\",\"nivel\":10,\"equipamentos\":[\"Blue Robe\"]},{\"criatura\":\"Goblin\",\"nivel\":50},{\"criatura\":\"Goblin\",\"nivel\":50},{\"criatura\":\"Goblin\",\"nivel\":50}],\"formacoes\":1,\"dicaWiki\":null,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Vega_Stronghold\"},\"Ruprecht's Hut\":{\"regiao\":\"Folda\",\"tipo\":\"event\",\"ordem\":47,\"stamina\":9,\"maxRank\":7,\"maxTime\":4,\"inimigos\":[{\"criatura\":\"Goblin Saboteur\",\"nivel\":35,\"equipamentos\":[\"Ice Rapier\"]},{\"criatura\":\"Goblin Saboteur\",\"nivel\":35,\"equipamentos\":[\"Ice Rapier\"]},{\"criatura\":\"Goblin Saboteur\",\"nivel\":35,\"equipamentos\":[\"Ice Rapier\"]},{\"criatura\":\"Unionized Goblin\",\"nivel\":35,\"equipamentos\":[\"Cranial Basher\"]},{\"criatura\":\"Unionized Goblin\",\"nivel\":35,\"equipamentos\":[\"Cranial Basher\"]},{\"criatura\":\"Yeti\",\"nivel\":50}],\"formacoes\":1,\"dicaWiki\":null,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Ruprecht's_Hut\"},\"Hedge Maze\":{\"regiao\":\"Ab'Dendriel\",\"tipo\":\"normal\",\"ordem\":48,\"stamina\":9,\"maxRank\":5,\"maxTime\":3,\"inimigos\":[{\"criatura\":\"Elf\",\"nivel\":50},{\"criatura\":\"Elf Scout\",\"nivel\":50},{\"criatura\":\"Elf Scout\",\"nivel\":50}],\"formacoes\":1,\"dicaWiki\":\"Orc Spearman, Demon Skeleton, Minotaur Archer\",\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Hedge_Maze\"},\"Hedge Maze Trap\":{\"regiao\":\"Ab'Dendriel\",\"tipo\":\"raid\",\"ordem\":49,\"stamina\":18,\"maxRank\":15,\"maxTime\":8,\"inimigos\":[{\"criatura\":\"Elf Scout\",\"nivel\":50,\"equipamentos\":[\"Chain Bolter\"]},{\"criatura\":\"Elf Scout\",\"nivel\":50,\"equipamentos\":[\"Chain Bolter\"]},{\"criatura\":\"Elf Scout\",\"nivel\":50,\"equipamentos\":[\"Chain Bolter\"]},{\"criatura\":\"Elf Scout\",\"nivel\":50,\"equipamentos\":[\"Chain Bolter\"]},{\"criatura\":\"Elf Scout\",\"nivel\":50,\"equipamentos\":[\"Chain Bolter\"]},{\"criatura\":\"Elf Scout\",\"nivel\":50,\"equipamentos\":[\"Chain Bolter\"]},{\"criatura\":\"Elf Scout\",\"nivel\":50,\"equipamentos\":[\"Chain Bolter\"]},{\"criatura\":\"Elf Scout\",\"nivel\":50,\"equipamentos\":[\"Chain Bolter\"]}],\"formacoes\":1,\"dicaWiki\":null,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Hedge_Maze_Trap\"},\"Ab'Dendriel Hive\":{\"regiao\":\"Ab'Dendriel\",\"tipo\":\"normal\",\"ordem\":50,\"stamina\":3,\"maxRank\":1,\"maxTime\":1,\"inimigos\":[{\"criatura\":\"Wasp\",\"nivel\":50}],\"formacoes\":1,\"dicaWiki\":\"Elf Scout\",\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Ab'Dendriel_Hive\"},\"Elvenbane\":{\"regiao\":\"Ab'Dendriel\",\"tipo\":\"normal\",\"ordem\":51,\"stamina\":12,\"maxRank\":7,\"maxTime\":4,\"inimigos\":[{\"criatura\":\"Elf Arcanist\",\"nivel\":60},{\"criatura\":\"Elf Arcanist\",\"nivel\":60},{\"criatura\":\"Demon Skeleton\",\"nivel\":60},{\"criatura\":\"Demon Skeleton\",\"nivel\":60}],\"formacoes\":1,\"dicaWiki\":\"Monk, Demon Skeleton, Minotaur Archer, Elf Scout\",\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Elvenbane\"},\"Tower of Whitewatch (Shield)\":{\"regiao\":\"Ab'Dendriel\",\"tipo\":\"raid\",\"ordem\":52,\"stamina\":15,\"maxRank\":9,\"maxTime\":5,\"inimigos\":[{\"criatura\":\"Orc Rider\",\"nivel\":80,\"equipamentos\":[\"White Skull\"]},{\"criatura\":\"Orc Rider\",\"nivel\":80,\"equipamentos\":[\"Fire Axe\"]},{\"criatura\":\"Orc Warlord\",\"nivel\":80,\"equipamentos\":[\"Amazon Shield\"]},{\"criatura\":\"Orc Warlord\",\"nivel\":80,\"equipamentos\":[\"White Skull\"]},{\"criatura\":\"Orc Warlord\",\"nivel\":80,\"equipamentos\":[\"Vampire Shield\"]}],\"formacoes\":1,\"dicaWiki\":null,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Tower_of_Whitewatch_(Shield)\"},\"Tower of Whitewatch (Helmet)\":{\"regiao\":\"Ab'Dendriel\",\"tipo\":\"raid\",\"ordem\":53,\"stamina\":15,\"maxRank\":9,\"maxTime\":5,\"inimigos\":[{\"criatura\":\"Orc Rider\",\"nivel\":80,\"equipamentos\":[\"White Skull\"]},{\"criatura\":\"Orc Rider\",\"nivel\":80,\"equipamentos\":[\"Fire Axe\"]},{\"criatura\":\"Orc Warlord\",\"nivel\":80,\"equipamentos\":[\"Amazon Helmet\"]},{\"criatura\":\"Orc Warlord\",\"nivel\":80,\"equipamentos\":[\"White Skull\"]},{\"criatura\":\"Orc Warlord\",\"nivel\":80,\"equipamentos\":[\"Vampire Shield\"]}],\"formacoes\":1,\"dicaWiki\":null,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Tower_of_Whitewatch_(Helmet)\"},\"Tower of Whitewatch (Armor)\":{\"regiao\":\"Ab'Dendriel\",\"tipo\":\"raid\",\"ordem\":54,\"stamina\":12,\"maxRank\":7,\"maxTime\":4,\"inimigos\":[{\"criatura\":\"Orc Leader\",\"nivel\":80,\"equipamentos\":[\"Medusa Shield\"]},{\"criatura\":\"Orc Rider\",\"nivel\":80,\"equipamentos\":[\"Fire Axe\"]},{\"criatura\":\"Orc Warlord\",\"nivel\":80,\"equipamentos\":[\"Amazon Armor\"]},{\"criatura\":\"Orc Warlord\",\"nivel\":80,\"equipamentos\":[\"Epee\"]}],\"formacoes\":1,\"dicaWiki\":null,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Tower_of_Whitewatch_(Armor)\"},\"Femor Hills\":{\"regiao\":\"Ab'Dendriel\",\"tipo\":\"normal\",\"ordem\":55,\"stamina\":9,\"maxRank\":5,\"maxTime\":3,\"inimigos\":[{\"criatura\":\"Wolf\",\"nivel\":60},{\"criatura\":\"Goblin Scavenger\",\"nivel\":60},{\"criatura\":\"Goblin Assassin\",\"nivel\":60}],\"formacoes\":1,\"dicaWiki\":\"Orc Spearman, Demon Skeleton, Minotaur Archer\",\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Femor_Hills\"},\"Orcish Barricade\":{\"regiao\":\"Ab'Dendriel\",\"tipo\":\"raid\",\"ordem\":56,\"stamina\":15,\"maxRank\":11,\"maxTime\":6,\"inimigos\":[{\"criatura\":\"Orc Spearman\",\"nivel\":50,\"equipamentos\":[\"Giant Sword\"]},{\"criatura\":\"Orc Spearman\",\"nivel\":50,\"equipamentos\":[\"Giant Sword\"]},{\"criatura\":\"Orc Spearman\",\"nivel\":50,\"equipamentos\":[\"Giant Sword\"]},{\"criatura\":\"Orc Spearman\",\"nivel\":50,\"equipamentos\":[\"Giant Sword\"]},{\"criatura\":\"Orc Spearman\",\"nivel\":50,\"equipamentos\":[\"Giant Sword\"]},{\"criatura\":\"Orc Spearman\",\"nivel\":50,\"equipamentos\":[\"Giant Sword\"]},{\"criatura\":\"Orc Spearman\",\"nivel\":50,\"equipamentos\":[\"Giant Sword\"]},{\"criatura\":\"Orc Spearman\",\"nivel\":50,\"equipamentos\":[\"Giant Sword\"]},{\"criatura\":\"Orc Berserker\",\"nivel\":60,\"equipamentos\":[\"Amulet of Loss\"]}],\"formacoes\":1,\"dicaWiki\":null,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Orcish_Barricade\"},\"Orcish Barracks\":{\"regiao\":\"Ab'Dendriel\",\"tipo\":\"normal\",\"ordem\":57,\"stamina\":12,\"maxRank\":7,\"maxTime\":4,\"inimigos\":[{\"criatura\":\"Orc Berserker\",\"nivel\":60},{\"criatura\":\"Orc Berserker\",\"nivel\":60},{\"criatura\":\"Orc Leader\",\"nivel\":60},{\"criatura\":\"Orc Shaman\",\"nivel\":60}],\"formacoes\":1,\"dicaWiki\":\"Bear, Demon Skeleton, Fire Devil, Elf Scout\",\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Orcish_Barracks\"},\"The Orc King Hall\":{\"regiao\":\"Ab'Dendriel\",\"tipo\":\"normal\",\"ordem\":58,\"stamina\":15,\"maxRank\":9,\"maxTime\":5,\"inimigos\":[{\"criatura\":\"Orc Spearman\",\"nivel\":60},{\"criatura\":\"Slime\",\"nivel\":60},{\"criatura\":\"Orc Rider\",\"nivel\":60,\"equipamentos\":[\"Bloody Edge\"]},{\"criatura\":\"Orc Rider\",\"nivel\":60,\"equipamentos\":[\"Fire Axe\"]},{\"criatura\":\"Orc Warlord\",\"nivel\":60,\"equipamentos\":[\"Dwarven Helmet\"]}],\"formacoes\":1,\"dicaWiki\":null,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/The_Orc_King_Hall\"},\"A Shamanic Ritual\":{\"regiao\":\"Ab'Dendriel\",\"tipo\":\"normal\",\"ordem\":59,\"stamina\":15,\"maxRank\":7,\"maxTime\":4,\"inimigos\":[{\"criatura\":\"Orc Shaman\",\"nivel\":85,\"equipamentos\":[\"Skullcracker Armor\"]},{\"criatura\":\"Orc Shaman\",\"nivel\":85,\"equipamentos\":[\"Boots of Haste\"]},{\"criatura\":\"Orc Shaman\",\"nivel\":85,\"equipamentos\":[\"Vampire Shield\"]},{\"criatura\":\"Orc Shaman\",\"nivel\":85,\"equipamentos\":[\"Giant Sword\"]},{\"criatura\":\"Orc Leader\",\"nivel\":85,\"equipamentos\":[\"Medusa Shield\"]}],\"formacoes\":1,\"dicaWiki\":null,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/A_Shamanic_Ritual\"},\"Shore Camp\":{\"regiao\":\"Ab'Dendriel\",\"tipo\":\"normal\",\"ordem\":60,\"stamina\":9,\"maxRank\":5,\"maxTime\":3,\"inimigos\":[{\"criatura\":\"Orc Warlord\",\"nivel\":90,\"equipamentos\":[\"Epee\"]},{\"criatura\":\"Orc Warlord\",\"nivel\":90,\"equipamentos\":[\"Epee\"]},{\"criatura\":\"Orc Warlord\",\"nivel\":90,\"equipamentos\":[\"Epee\"]}],\"formacoes\":1,\"dicaWiki\":null,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Shore_Camp\"},\"Orcsmith Orcshop\":{\"regiao\":\"Ab'Dendriel\",\"tipo\":\"normal\",\"ordem\":61,\"stamina\":6,\"maxRank\":9,\"maxTime\":5,\"inimigos\":[{\"criatura\":\"Orc\",\"nivel\":30},{\"criatura\":\"Orc\",\"nivel\":30},{\"criatura\":\"Orc\",\"nivel\":30},{\"criatura\":\"Orc\",\"nivel\":30},{\"criatura\":\"Orc\",\"nivel\":30},{\"criatura\":\"Orc\",\"nivel\":30},{\"criatura\":\"Orc\",\"nivel\":30},{\"criatura\":\"Sweaty Cyclops\",\"nivel\":50},{\"criatura\":\"Orc Leader\",\"nivel\":200,\"equipamentos\":[\"Medusa Shield\"]}],\"formacoes\":1,\"dicaWiki\":null,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Orcsmith_Orcshop\"},\"Orc Fortress Outskirts\":{\"regiao\":\"Kazordoon\",\"tipo\":\"normal\",\"ordem\":62,\"stamina\":9,\"maxRank\":5,\"maxTime\":3,\"inimigos\":[{\"criatura\":\"Rorc\",\"nivel\":70,\"equipamentos\":[\"Boots of Haste\"]},{\"criatura\":\"Rorc\",\"nivel\":70,\"equipamentos\":[\"Bloody Edge\"]},{\"criatura\":\"Wyvern\",\"nivel\":75}],\"formacoes\":1,\"dicaWiki\":null,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Orc_Fortress_Outskirts\"},\"Poacher Cave (Bear)\":{\"regiao\":\"Kazordoon\",\"tipo\":\"raid\",\"ordem\":63,\"stamina\":9,\"maxRank\":9,\"maxTime\":5,\"inimigos\":[{\"criatura\":\"Bear\",\"nivel\":80,\"equipamentos\":[\"Medusa Shield\"]},{\"criatura\":\"Bear\",\"nivel\":80,\"equipamentos\":[\"Bear Skin\"]},{\"criatura\":\"Bear\",\"nivel\":80,\"equipamentos\":[\"Dwarven Legs\"]},{\"criatura\":\"Bear\",\"nivel\":80,\"equipamentos\":[\"Cranial Basher\"]},{\"criatura\":\"Bear\",\"nivel\":80,\"equipamentos\":[\"Giant Sword\"]}],\"formacoes\":1,\"dicaWiki\":null,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Poacher_Cave_(Bear)\"},\"Poacher Cave (Wolf)\":{\"regiao\":\"Kazordoon\",\"tipo\":\"raid\",\"ordem\":64,\"stamina\":9,\"maxRank\":9,\"maxTime\":5,\"inimigos\":[{\"criatura\":\"Wolf\",\"nivel\":50,\"equipamentos\":[\"Epee\"]},{\"criatura\":\"Wolf\",\"nivel\":50,\"equipamentos\":[\"Epee\"]},{\"criatura\":\"Wolf\",\"nivel\":50,\"equipamentos\":[\"Epee\"]},{\"criatura\":\"Wolf\",\"nivel\":50,\"equipamentos\":[\"Vampire Shield\"]},{\"criatura\":\"Wolf\",\"nivel\":50,\"equipamentos\":[\"Vampire Shield\"]}],\"formacoes\":1,\"dicaWiki\":null,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Poacher_Cave_(Wolf)\"},\"The Farms\":{\"regiao\":\"Kazordoon\",\"tipo\":\"normal\",\"ordem\":65,\"stamina\":9,\"maxRank\":5,\"maxTime\":3,\"inimigos\":[{\"criatura\":\"Knight\",\"nivel\":75,\"equipamentos\":[\"Giant Sword\"]},{\"criatura\":\"Knight\",\"nivel\":75,\"equipamentos\":[\"Fire Axe\"]},{\"criatura\":\"Knight\",\"nivel\":75,\"equipamentos\":[\"Cranial Basher\"]}],\"formacoes\":1,\"dicaWiki\":null,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/The_Farms\"},\"Eclipse\":{\"regiao\":\"Kazordoon\",\"tipo\":\"normal\",\"ordem\":66,\"stamina\":12,\"maxRank\":7,\"maxTime\":4,\"inimigos\":[{\"criatura\":\"Witch\",\"nivel\":100},{\"criatura\":\"Witch\",\"nivel\":100},{\"criatura\":\"Witch\",\"nivel\":100},{\"criatura\":\"Witch\",\"nivel\":100},{\"criatura\":\"Witch\",\"nivel\":100}],\"formacoes\":1,\"dicaWiki\":null,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Eclipse\"},\"Dwarven Brewery\":{\"regiao\":\"Kazordoon\",\"tipo\":\"normal\",\"ordem\":67,\"stamina\":9,\"maxRank\":5,\"maxTime\":3,\"inimigos\":[{\"criatura\":\"Rat\",\"nivel\":75,\"equipamentos\":[\"Ratana\"]},{\"criatura\":\"Dwarf\",\"nivel\":80,\"equipamentos\":[\"Bonelord Helmet\"]},{\"criatura\":\"Dwarf\",\"nivel\":80,\"equipamentos\":[\"Boots of Haste\"]}],\"formacoes\":1,\"dicaWiki\":null,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Dwarven_Brewery\"},\"Jolly Axeman Tavern\":{\"regiao\":\"Kazordoon\",\"tipo\":\"event\",\"ordem\":68,\"stamina\":9,\"maxRank\":9,\"maxTime\":5,\"inimigos\":[{\"criatura\":\"Dwarf Merrymancer\",\"nivel\":25,\"equipamentos\":[\"Orclops Santa\"]},{\"criatura\":\"Dwarf Merrymancer\",\"nivel\":25,\"equipamentos\":[\"Orclops Santa\"]},{\"criatura\":\"The Percht Queen\",\"nivel\":200}],\"formacoes\":1,\"dicaWiki\":null,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Jolly_Axeman_Tavern\"},\"Mine Hub\":{\"regiao\":\"Kazordoon\",\"tipo\":\"normal\",\"ordem\":69,\"stamina\":15,\"maxRank\":9,\"maxTime\":5,\"inimigos\":[{\"criatura\":\"Rotworm\",\"nivel\":80,\"equipamentos\":[\"Giant Sword\"]},{\"criatura\":\"Dwarf\",\"nivel\":80,\"equipamentos\":[\"Bonelord Helmet\"]},{\"criatura\":\"Dwarf Soldier\",\"nivel\":80,\"equipamentos\":[\"Fire Axe\"]},{\"criatura\":\"Dwarf Soldier\",\"nivel\":80,\"equipamentos\":[\"Cranial Basher\"]},{\"criatura\":\"Dwarf Guard\",\"nivel\":80,\"equipamentos\":[\"Dwarven Legs\"]}],\"formacoes\":1,\"dicaWiki\":null,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Mine_Hub\"},\"Emperor Kruzak's Treasure Room\":{\"regiao\":\"Kazordoon\",\"tipo\":\"normal\",\"ordem\":70,\"stamina\":9,\"maxRank\":5,\"maxTime\":3,\"inimigos\":[{\"criatura\":\"Dwarf Guard\",\"nivel\":80,\"equipamentos\":[\"Dwarven Legs\"]},{\"criatura\":\"Dwarf Guard\",\"nivel\":80,\"equipamentos\":[\"Dwarven Helmet\"]},{\"criatura\":\"Dwarf Geomancer\",\"nivel\":80,\"equipamentos\":[\"Blue Robe\"]}],\"formacoes\":1,\"dicaWiki\":null,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Emperor_Kruzak's_Treasure_Room\"},\"Mad Technomancer's Lab\":{\"regiao\":\"Kazordoon\",\"tipo\":\"normal\",\"ordem\":71,\"stamina\":18,\"maxRank\":7,\"maxTime\":4,\"inimigos\":[{\"criatura\":\"Energy Crystal\",\"nivel\":50,\"equipamentos\":[\"Ice Rapier\"]},{\"criatura\":\"Energy Crystal\",\"nivel\":50,\"equipamentos\":[\"Cranial Basher\"]},{\"criatura\":\"Energy Crystal\",\"nivel\":50,\"equipamentos\":[\"Fire Axe\"]},{\"criatura\":\"Energy Crystal\",\"nivel\":50,\"equipamentos\":[\"Epee\"]},{\"criatura\":\"Magma Crystal\",\"nivel\":50},{\"criatura\":\"Earth Crystal\",\"nivel\":50}],\"formacoes\":1,\"dicaWiki\":null,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Mad_Technomancer's_Lab\"},\"Awash Steamship\":{\"regiao\":\"Kazordoon\",\"tipo\":\"normal\",\"ordem\":72,\"stamina\":6,\"maxRank\":3,\"maxTime\":2,\"inimigos\":[{\"criatura\":\"Bog Raider\",\"nivel\":90,\"equipamentos\":[\"Boots of Haste\"]},{\"criatura\":\"Bog Raider\",\"nivel\":90,\"equipamentos\":[\"Medusa Shield\"]}],\"formacoes\":1,\"dicaWiki\":null,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Awash_Steamship\"},\"Robson's Isle Ruins\":{\"regiao\":\"Kazordoon\",\"tipo\":\"normal\",\"ordem\":73,\"stamina\":9,\"maxRank\":5,\"maxTime\":3,\"inimigos\":[{\"criatura\":\"Banshee\",\"nivel\":95,\"equipamentos\":[\"Wand of Decay\"]},{\"criatura\":\"Nightstalker\",\"nivel\":95,\"equipamentos\":[\"Epee\"]},{\"criatura\":\"Nightstalker\",\"nivel\":95}],\"formacoes\":1,\"dicaWiki\":null,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Robson's_Isle_Ruins\"},\"Dwarven Bridge\":{\"regiao\":\"Venore\",\"tipo\":\"normal\",\"ordem\":74,\"stamina\":9,\"maxRank\":5,\"maxTime\":3,\"inimigos\":[{\"criatura\":\"Old Giant Spider\",\"nivel\":300},{\"criatura\":\"Poison Spider\",\"nivel\":70,\"equipamentos\":[\"Vampire Shield\"]},{\"criatura\":\"Poison Spider\",\"nivel\":70,\"equipamentos\":[\"Vampire Shield\"]}],\"formacoes\":1,\"dicaWiki\":null,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Dwarven_Bridge\"},\"Wyda's House\":{\"regiao\":\"Venore\",\"tipo\":\"normal\",\"ordem\":75,\"stamina\":12,\"maxRank\":5,\"maxTime\":3,\"inimigos\":[{\"criatura\":\"Witch\",\"nivel\":100},{\"criatura\":\"Slime\",\"nivel\":100,\"equipamentos\":[\"Jester Hat\"]},{\"criatura\":\"Slime\",\"nivel\":100,\"equipamentos\":[\"Glass of Goo\"]},{\"criatura\":\"Knight\",\"nivel\":100,\"equipamentos\":[\"Fire Axe\"]}],\"formacoes\":1,\"dicaWiki\":null,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Wyda's_House\"},\"A Secluded Herb\":{\"regiao\":\"Venore\",\"tipo\":\"normal\",\"ordem\":76,\"stamina\":6,\"maxRank\":7,\"maxTime\":4,\"inimigos\":[{\"criatura\":\"Giant Spider\",\"nivel\":250,\"equipamentos\":[\"Glass of Goo\"]},{\"criatura\":\"Giant Spider\",\"nivel\":250,\"equipamentos\":[\"Bloody Edge\"]}],\"formacoes\":1,\"dicaWiki\":null,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/A_Secluded_Herb\"},\"Amazon Camp\":{\"regiao\":\"Venore\",\"tipo\":\"normal\",\"ordem\":77,\"stamina\":12,\"maxRank\":5,\"maxTime\":3,\"inimigos\":[{\"criatura\":\"Valkyrie\",\"nivel\":90,\"equipamentos\":[\"Bloody Edge\"]},{\"criatura\":\"Amazon\",\"nivel\":85},{\"criatura\":\"Amazon\",\"nivel\":85},{\"criatura\":\"Amazon\",\"nivel\":85}],\"formacoes\":1,\"dicaWiki\":null,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Amazon_Camp\"},\"Black Knight Villa\":{\"regiao\":\"Venore\",\"tipo\":\"normal\",\"ordem\":78,\"stamina\":15,\"maxRank\":11,\"maxTime\":6,\"inimigos\":[{\"criatura\":\"Dead Tree\",\"nivel\":100},{\"criatura\":\"Dead Tree\",\"nivel\":100},{\"criatura\":\"Dead Tree\",\"nivel\":100},{\"criatura\":\"Dead Tree\",\"nivel\":100},{\"criatura\":\"Black Knight\",\"nivel\":300}],\"formacoes\":1,\"dicaWiki\":null,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Black_Knight_Villa\"},\"Dwarven Bank Heist\":{\"regiao\":\"Venore\",\"tipo\":\"raid\",\"ordem\":79,\"stamina\":9,\"maxRank\":7,\"maxTime\":4,\"inimigos\":[{\"criatura\":\"Dwarf Soldier\",\"nivel\":50,\"equipamentos\":[\"White Skull\"]},{\"criatura\":\"Dwarf Soldier\",\"nivel\":50,\"equipamentos\":[\"Cranial Basher\"]},{\"criatura\":\"Dwarf Soldier\",\"nivel\":50,\"equipamentos\":[\"Cranial Basher\"]},{\"criatura\":\"Dwarf Soldier\",\"nivel\":50,\"equipamentos\":[\"Fire Axe\"]},{\"criatura\":\"Dwarf Soldier\",\"nivel\":50,\"equipamentos\":[\"Paladin Armor\"]},{\"criatura\":\"Dwarf Soldier\",\"nivel\":50,\"equipamentos\":[\"Paladin Armor\"]}],\"formacoes\":1,\"dicaWiki\":null,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Dwarven_Bank_Heist\"},\"Dragon Lair\":{\"regiao\":\"Venore\",\"tipo\":\"normal\",\"ordem\":80,\"stamina\":6,\"maxRank\":1,\"maxTime\":1,\"inimigos\":[{\"criatura\":\"Dragon Lord\",\"nivel\":50,\"equipamentos\":[\"Steel Boots\"]},{\"criatura\":\"Lavahole\",\"nivel\":50}],\"formacoes\":1,\"dicaWiki\":null,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Dragon_Lair\"},\"Dog Raceway\":{\"regiao\":\"Venore\",\"tipo\":\"event\",\"ordem\":81,\"stamina\":12,\"maxRank\":11,\"maxTime\":6,\"inimigos\":[{\"criatura\":\"Grynch Clan Commander\",\"nivel\":99},{\"criatura\":\"Reindeer\",\"nivel\":10},{\"criatura\":\"Reindeer\",\"nivel\":10}],\"formacoes\":1,\"dicaWiki\":null,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Dog_Raceway\"},\"Corym Base Lounge\":{\"regiao\":\"Venore\",\"tipo\":\"normal\",\"ordem\":82,\"stamina\":15,\"maxRank\":7,\"maxTime\":4,\"inimigos\":[{\"criatura\":\"Corym Charlatan\",\"nivel\":85},{\"criatura\":\"Corym Charlatan\",\"nivel\":85},{\"criatura\":\"Corym Charlatan\",\"nivel\":85},{\"criatura\":\"Corym Skirmisher\",\"nivel\":85},{\"criatura\":\"Corym Skirmisher\",\"nivel\":85}],\"formacoes\":1,\"dicaWiki\":null,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Corym_Base_Lounge\"},\"Underground Lake\":{\"regiao\":\"Venore\",\"tipo\":\"normal\",\"ordem\":83,\"stamina\":12,\"maxRank\":7,\"maxTime\":4,\"inimigos\":[{\"criatura\":\"Corym Skirmisher\",\"nivel\":120},{\"criatura\":\"Corym Skirmisher\",\"nivel\":120},{\"criatura\":\"Corym Vanguard\",\"nivel\":170},{\"criatura\":\"Corym Vanguard\",\"nivel\":170}],\"formacoes\":1,\"dicaWiki\":null,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Underground_Lake\"},\"Shadowthorn\":{\"regiao\":\"Venore\",\"tipo\":\"normal\",\"ordem\":84,\"stamina\":6,\"maxRank\":5,\"maxTime\":3,\"inimigos\":[{\"criatura\":\"Dragon\",\"nivel\":120},{\"criatura\":\"Dragon\",\"nivel\":120}],\"formacoes\":1,\"dicaWiki\":null,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Shadowthorn\"},\"An Arcanist Ritual\":{\"regiao\":\"Venore\",\"tipo\":\"raid\",\"ordem\":85,\"stamina\":9,\"maxRank\":7,\"maxTime\":4,\"inimigos\":[{\"criatura\":\"Demon Skeleton\",\"nivel\":50,\"equipamentos\":[\"Earthborn Titan Armor\"]},{\"criatura\":\"Demon Skeleton\",\"nivel\":50,\"equipamentos\":[\"Fireborn Giant Armor\"]},{\"criatura\":\"Demon Skeleton\",\"nivel\":50,\"equipamentos\":[\"Windborn Colossus Armor\"]},{\"criatura\":\"Dharalion\",\"nivel\":200,\"equipamentos\":[\"Springsprout Rod\"]}],\"formacoes\":1,\"dicaWiki\":null,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/An_Arcanist_Ritual\"},\"Darama Oasis\":{\"regiao\":\"Ankrahmun\",\"tipo\":\"normal\",\"ordem\":86,\"stamina\":12,\"maxRank\":7,\"maxTime\":4,\"inimigos\":[{\"criatura\":\"Nomad\",\"nivel\":130,\"equipamentos\":[\"Skullcracker Armor\"]},{\"criatura\":\"Nomad\",\"nivel\":130,\"equipamentos\":[\"Soft Boots\"]},{\"criatura\":\"Nomad\",\"nivel\":130,\"equipamentos\":[\"Skullcracker Armor\"]},{\"criatura\":\"Nomad\",\"nivel\":130,\"equipamentos\":[\"Soft Boots\"]}],\"formacoes\":1,\"dicaWiki\":null,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Darama_Oasis\"},\"Pierre's Kitchen\":{\"regiao\":\"Ankrahmun\",\"tipo\":\"normal\",\"ordem\":87,\"stamina\":12,\"maxRank\":7,\"maxTime\":4,\"inimigos\":[{\"criatura\":\"Blue Djinn\",\"nivel\":140,\"equipamentos\":[\"Blue Robe\"]},{\"criatura\":\"Blue Djinn\",\"nivel\":140,\"equipamentos\":[\"Blue Robe\"]},{\"criatura\":\"Blue Djinn\",\"nivel\":140,\"equipamentos\":[\"Blue Robe\"]},{\"criatura\":\"Blue Djinn\",\"nivel\":140,\"equipamentos\":[\"Blue Robe\"]}],\"formacoes\":1,\"dicaWiki\":null,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Pierre's_Kitchen\"},\"Mother of Scarabs Lair\":{\"regiao\":\"Ankrahmun\",\"tipo\":\"normal\",\"ordem\":88,\"stamina\":15,\"maxRank\":5,\"maxTime\":3,\"inimigos\":[{\"criatura\":\"Obelisk\",\"nivel\":99,\"equipamentos\":[\"Ancient Amulet\"]},{\"criatura\":\"Obelisk\",\"nivel\":99,\"equipamentos\":[\"Ancient Amulet\"]},{\"criatura\":\"Ancient Scarab\",\"nivel\":150,\"equipamentos\":[\"Dwarven Legs\"]},{\"criatura\":\"Ancient Scarab\",\"nivel\":150,\"equipamentos\":[\"Dwarven Legs\"]},{\"criatura\":\"Ancient Scarab\",\"nivel\":150,\"equipamentos\":[\"Dwarven Legs\"]}],\"formacoes\":1,\"dicaWiki\":null,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Mother_of_Scarabs_Lair\"},\"Tomb Raver\":{\"regiao\":\"Ankrahmun\",\"tipo\":\"normal\",\"ordem\":89,\"stamina\":21,\"maxRank\":13,\"maxTime\":7,\"inimigos\":[{\"criatura\":\"Fire Devil\",\"nivel\":135,\"equipamentos\":[\"Bonelord Helmet\"]},{\"criatura\":\"Banshee\",\"nivel\":135,\"equipamentos\":[\"Bonelord Helmet\"]},{\"criatura\":\"Stalker\",\"nivel\":135,\"equipamentos\":[\"Bonelord Helmet\"]},{\"criatura\":\"Fire Elemental\",\"nivel\":135,\"equipamentos\":[\"Bonelord Helmet\"]},{\"criatura\":\"Warlock\",\"nivel\":135,\"equipamentos\":[\"Bonelord Helmet\"]},{\"criatura\":\"Dragon\",\"nivel\":135,\"equipamentos\":[\"Bonelord Helmet\"]},{\"criatura\":\"Bonelord\",\"nivel\":135,\"equipamentos\":[\"Stealth Ring\"]}],\"formacoes\":1,\"dicaWiki\":null,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Tomb_Raver\"},\"Serpentine Tower Basement\":{\"regiao\":\"Ankrahmun\",\"tipo\":\"normal\",\"ordem\":90,\"stamina\":12,\"maxRank\":7,\"maxTime\":4,\"inimigos\":[{\"criatura\":\"Fire Elemental\",\"nivel\":120},{\"criatura\":\"Fire Elemental\",\"nivel\":120},{\"criatura\":\"Fire Elemental\",\"nivel\":120},{\"criatura\":\"Green Djinn\",\"nivel\":140,\"equipamentos\":[\"Giant Sword\"]}],\"formacoes\":1,\"dicaWiki\":null,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Serpentine_Tower_Basement\"},\"Bloody Crypt\":{\"regiao\":\"Edron\",\"tipo\":\"normal\",\"ordem\":106,\"stamina\":12,\"maxRank\":null,\"maxTime\":null,\"inimigos\":[{\"criatura\":\"The Pale Count\",\"nivel\":145},{\"criatura\":\"Vampire Bride\",\"nivel\":145},{\"criatura\":\"Vampire Bride\",\"nivel\":145},{\"criatura\":\"The Pale Count\",\"nivel\":145}],\"formacoes\":16,\"dicaWiki\":null,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Bloody_Crypt\"},\"Botham II\":{\"regiao\":\"Ankrahmun\",\"tipo\":\"raid\",\"ordem\":91,\"stamina\":9,\"maxRank\":7,\"maxTime\":4,\"inimigos\":[{\"criatura\":\"Druid\",\"nivel\":100,\"equipamentos\":[\"Springsprout Rod\"]},{\"criatura\":\"Druid\",\"nivel\":100,\"equipamentos\":[\"Hat of the Mad\"]},{\"criatura\":\"Druid\",\"nivel\":100,\"equipamentos\":[\"Soft Boots\"]},{\"criatura\":\"Minotaur\",\"nivel\":120,\"equipamentos\":[\"Spellbook of Ancient Arcana\"]},{\"criatura\":\"Knight\",\"nivel\":120,\"equipamentos\":[\"Cranial Basher\"]}],\"formacoes\":1,\"dicaWiki\":null,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Botham_II\"},\"Esuph IV\":{\"regiao\":\"Ankrahmun\",\"tipo\":\"raid\",\"ordem\":92,\"stamina\":9,\"maxRank\":7,\"maxTime\":4,\"inimigos\":[{\"criatura\":\"Skeleton\",\"nivel\":100,\"equipamentos\":[\"Skullcracker Armor\"]},{\"criatura\":\"Slime\",\"nivel\":100,\"equipamentos\":[\"Cranial Basher\"]},{\"criatura\":\"Ghoul\",\"nivel\":100,\"equipamentos\":[\"Medusa Shield\"]},{\"criatura\":\"Demon Skeleton\",\"nivel\":100,\"equipamentos\":[\"Bloody Edge\"]}],\"formacoes\":1,\"dicaWiki\":null,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Esuph_IV\"},\"Omruc's Hide and Sneak\":{\"regiao\":\"Ankrahmun\",\"tipo\":\"normal\",\"ordem\":93,\"stamina\":15,\"maxRank\":7,\"maxTime\":4,\"inimigos\":[{\"criatura\":\"Ghoul\",\"nivel\":150,\"equipamentos\":[\"Medusa Shield\"]},{\"criatura\":\"Banshee\",\"nivel\":150,\"equipamentos\":[\"Wand of Decay\"]},{\"criatura\":\"Banshee\",\"nivel\":150,\"equipamentos\":[\"Wand of Decay\"]},{\"criatura\":\"Wyvern\",\"nivel\":150,\"equipamentos\":[\"Dwarven Legs\"]},{\"criatura\":\"Omruc\",\"nivel\":200,\"equipamentos\":[\"Boots of Haste\"]}],\"formacoes\":1,\"dicaWiki\":null,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Omruc's_Hide_and_Sneak\"},\"Mirror Arena\":{\"regiao\":\"Ankrahmun\",\"tipo\":\"normal\",\"ordem\":94,\"stamina\":15,\"maxRank\":7,\"maxTime\":4,\"inimigos\":[{\"criatura\":\"Morguthis\",\"nivel\":200}],\"formacoes\":1,\"dicaWiki\":null,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Mirror_Arena\"},\"Two on Two\":{\"regiao\":\"Ankrahmun\",\"tipo\":\"normal\",\"ordem\":95,\"stamina\":9,\"maxRank\":3,\"maxTime\":2,\"inimigos\":[{\"criatura\":\"Wyvern\",\"nivel\":50},{\"criatura\":\"Ancient Scarab\",\"nivel\":50},{\"criatura\":\"Rahemos\",\"nivel\":200}],\"formacoes\":1,\"dicaWiki\":null,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Two_on_Two\"},\"Three on Three\":{\"regiao\":\"Ankrahmun\",\"tipo\":\"event\",\"ordem\":96,\"stamina\":12,\"maxRank\":5,\"maxTime\":3,\"inimigos\":[{\"criatura\":\"Wyvern\",\"nivel\":25},{\"criatura\":\"Ancient Scarab\",\"nivel\":25},{\"criatura\":\"Thalas\",\"nivel\":25},{\"criatura\":\"Rahemos\",\"nivel\":50}],\"formacoes\":1,\"dicaWiki\":null,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Three_on_Three\"},\"Putrid Chamber\":{\"regiao\":\"Ankrahmun\",\"tipo\":\"normal\",\"ordem\":97,\"stamina\":18,\"maxRank\":13,\"maxTime\":7,\"inimigos\":[{\"criatura\":\"Cobra Statue\",\"nivel\":120,\"equipamentos\":[\"Steel Boots\"]},{\"criatura\":\"Cobra Statue\",\"nivel\":120,\"equipamentos\":[\"Steel Boots\"]},{\"criatura\":\"Thalas\",\"nivel\":500,\"equipamentos\":[\"Spellbook of Ancient Arcana\"]}],\"formacoes\":1,\"dicaWiki\":null,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Putrid_Chamber\"},\"Edron Wilderness\":{\"regiao\":\"Edron\",\"tipo\":\"normal\",\"ordem\":98,\"stamina\":18,\"maxRank\":9,\"maxTime\":5,\"inimigos\":[{\"criatura\":\"Bear\",\"nivel\":130},{\"criatura\":\"Bear\",\"nivel\":130},{\"criatura\":\"Hunter\",\"nivel\":140},{\"criatura\":\"Hunter\",\"nivel\":140},{\"criatura\":\"Hunter\",\"nivel\":140},{\"criatura\":\"Bear\",\"nivel\":130}],\"formacoes\":1,\"dicaWiki\":null,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Edron_Wilderness\"},\"Cyclopolis Lodging\":{\"regiao\":\"Edron\",\"tipo\":\"normal\",\"ordem\":99,\"stamina\":18,\"maxRank\":9,\"maxTime\":5,\"inimigos\":[{\"criatura\":\"Cyclops\",\"nivel\":150},{\"criatura\":\"Cyclops Smith\",\"nivel\":150},{\"criatura\":\"Dwarf Soldier\",\"nivel\":150},{\"criatura\":\"Dwarf Soldier\",\"nivel\":150},{\"criatura\":\"Cyclops Smith\",\"nivel\":150},{\"criatura\":\"Dwarf Guard\",\"nivel\":150}],\"formacoes\":1,\"dicaWiki\":null,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Cyclopolis_Lodging\"},\"Titan's Pit\":{\"regiao\":\"Edron\",\"tipo\":\"normal\",\"ordem\":100,\"stamina\":9,\"maxRank\":5,\"maxTime\":3,\"inimigos\":[{\"criatura\":\"Behemoth\",\"nivel\":160},{\"criatura\":\"Cyclops\",\"nivel\":150},{\"criatura\":\"Cyclops Drone\",\"nivel\":150}],\"formacoes\":1,\"dicaWiki\":null,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Titan's_Pit\"},\"The Behemoth Quest\":{\"regiao\":\"Edron\",\"tipo\":\"normal\",\"ordem\":101,\"stamina\":12,\"maxRank\":7,\"maxTime\":4,\"inimigos\":[{\"criatura\":\"Behemoth\",\"nivel\":150},{\"criatura\":\"Dragon\",\"nivel\":150},{\"criatura\":\"Cyclops Smith\",\"nivel\":150},{\"criatura\":\"Behemoth\",\"nivel\":150}],\"formacoes\":16,\"dicaWiki\":null,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/The_Behemoth_Quest\"},\"Cake Drake Party\":{\"regiao\":\"Edron\",\"tipo\":\"normal\",\"ordem\":102,\"stamina\":3,\"maxRank\":1,\"maxTime\":1,\"inimigos\":[{\"criatura\":\"Cake Drake\",\"nivel\":150}],\"formacoes\":1,\"dicaWiki\":null,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Cake_Drake_Party\"},\"Inquisition Entrance\":{\"regiao\":\"Edron\",\"tipo\":\"normal\",\"ordem\":103,\"stamina\":15,\"maxRank\":9,\"maxTime\":5,\"inimigos\":[{\"criatura\":\"Demon Skeleton\",\"nivel\":160},{\"criatura\":\"Hero\",\"nivel\":170},{\"criatura\":\"Hero\",\"nivel\":170},{\"criatura\":\"Warlock\",\"nivel\":160},{\"criatura\":\"Orc Shaman\",\"nivel\":160}],\"formacoes\":1,\"dicaWiki\":null,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/Inquisition_Entrance\"},\"The Annihilator Quest\":{\"regiao\":\"Edron\",\"tipo\":\"normal\",\"ordem\":104,\"stamina\":12,\"maxRank\":7,\"maxTime\":4,\"inimigos\":[{\"criatura\":\"Spider\",\"nivel\":110},{\"criatura\":\"Spider\",\"nivel\":110},{\"criatura\":\"Poison Spider\",\"nivel\":250},{\"criatura\":\"Sheep\",\"nivel\":250},{\"criatura\":\"Spider\",\"nivel\":110},{\"criatura\":\"Spider\",\"nivel\":110}],\"formacoes\":16,\"dicaWiki\":null,\"fonte\":\"https://bestiaryarena.wiki.gg/wiki/The_Annihilator_Quest\"}}};\nfor (const [nome, m] of Object.entries(BASE.mapas)) m.nome = nome;\n// Roda num Web Worker, para não travar o jogo. Só calcula: não acessa a página nem a rede.\nonmessage = ({ data: { deck, mapa, criterio } }) => {\n  try {\n    const { elenco, inventario, avisos } = M.deck.lerDeck(deck, BASE.criaturas);\n    if (!elenco.length) throw new Error('nenhuma criatura do seu deck está na base.');\n    const { base } = M.deck.aplicarMapas(BASE, deck);\n    const otimizador = M.otimizador.criarOtimizador(base);\n    const nomes = mapa ? [mapa] : Object.keys(base.mapas);\n    nomes.forEach((nome, i) => {\n      let resultado;\n      try {\n        const s = otimizador.sugerir(nome, { elenco, inventario, criterio, quantos: mapa ? 3 : 1 });\n        resultado = !s.avaliavel ? { motivo: s.motivo } : {\n          maxRank: s.mapa.maxRank,\n          soPrimeiroAndar: s.mapa.formacoes > 1,\n          ignorados: s.cegos.habilidades.length + s.cegos.itens.length,\n          foraDoCalculo: [...new Set(s.ignoradas)],\n          times: s.sugestoes.map(({ time, r, posicao }) => ({\n            vitoria: r.taxaVitoria, rank: r.rankPior,\n            casas: posicao?.casas ?? null, presas: posicao?.presas ?? 0,\n            criaturas: time.map((c) => ({\n              id: c.origem.id, nome: c.nome, nivel: c.nivel,\n              genes: Object.values(c.origem.genes).reduce((a, b) => a + b, 0),\n              item: c.equipamento ? { id: c.equipamento.id, nome: c.equipamento.nome, tier: c.equipamento.tier, atributo: c.equipamento.atributo } : null\n            }))\n          }))\n        };\n      } catch (erro) { resultado = { motivo: erro.message }; }\n      postMessage({ nome, feito: i + 1, total: nomes.length, ...resultado });\n    });\n    postMessage({ fim: true, avisos });\n  } catch (erro) { postMessage({ fim: true, erro: erro.message }); }\n};\n"; // preenchido por ferramentas/empacotar.mjs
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
  const pendingRooms = () => openRooms().filter((room) => !player().rooms?.[room.id]);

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

  async function ensureStamina(cost, mine) {
    for (;;) {
      const now = readStamina();
      if (now === null) throw new Halt('Não consegui ler a stamina.');
      if (now >= cost + cfg.battleReserve) return;
      if (!auto.potion) throw new Halt('Stamina insuficiente (' + now + '). Com a Poção automática ligada, eu continuo.');
      if (count.potion - autoStart.potion >= cfg.potionLimit) throw new Halt('Stamina insuficiente e o limite de poções acabou.');
      await drinkPotion(mine);
      await sleep(500);
    }
  }

  // Uma batalha de verdade no modo manual. Devolve true se venceu.
  async function fightOnce(mine) {
    if (!(await waitFor(findStart, WAIT_MS, mine))) throw new Halt('O jogo não liberou o botão Iniciar com este time.');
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
        gotoRoom(room.id);
        log('Fase ' + roomName(room.id) + ': procurando um time...');
        const { teams } = await searchTeams(room.id, 'seguranca', (percent) => { doing = 'fase ' + roomName(room.id) + ': time ' + percent + '%'; }, mine);
        const team = teams[0];
        if (percentOf(team) < cfg.clearChance) {
          stuck.set(room.id, percentOf(team));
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
          won = await fightOnce(mine);
        }
        if (won && !(await waitFor(() => player().rooms?.[room.id], 10000, mine))) throw new Halt('Venci, mas o jogo não registrou a fase. Recarregue a página.');
        if (won) { cleared++; log('FASE ZERADA: ' + roomName(room.id) + '!', 'good'); } else stuck.set(room.id, percentOf(team));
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
        !x.locked && !x.shiny && !x.equipId && !(Number(x.exp) >= MAX_SELL_EXP) && !inUse.has(String(x.id)))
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
    const data = await api('inventory.upgradeMonsterTier', { upgradingMonsterId: id, sacrificingMonsterIds: ids }, mine);
    if (!Array.isArray(data.sacrificedIds) || data.nextTier == null) throw new Halt('Resposta inesperada. Recarregue o jogo para conferir.');
    updatePlayer((prev) => ({
      ...prev,
      gold: (prev.gold || 0) + Number(data.goldDiff || 0),
      monsters: prev.monsters.filter((x) => !data.sacrificedIds.includes(x.id)).map((x) => (x.id === id ? { ...x, tier: data.nextTier } : x)),
      questLog: { ...prev.questLog, ...data.questLogDiff }
    }));
    log(speciesName(m) + ' subiu para o tier ' + data.nextTier + '! Novo nível máximo: ' + (engine().caps[data.nextTier] ?? '?') + '.', 'good');
  }

  // Mapas abertos onde vale treinar. Com XP faltando, conta o nível dos inimigos por stamina;
  // se também faltam cópias, os mapas onde a espécie cai vêm antes, para ganhar as duas coisas.
  function trainingRooms(plan) {
    const forExp = plan.expLeft > 0;
    return openRooms().map((room) => {
      const foes = globalThis.state.utils.getBoardMonstersFromRoomId(room.id).filter((v) => v.villain !== false);
      const same = foes.filter((v) => v.gameId === plan.m.gameId).length;
      const levels = foes.reduce((sum, v) => sum + (v.level || 0), 0);
      return { room, same: plan.missing ? same : 0, value: (forExp ? levels : same) / room.staminaCost };
    }).filter((x) => x.value > 0).sort((a, b) => Number(b.same > 0) - Number(a.same > 0) || b.value - a.value).slice(0, 15);
  }

  async function findTraining(plan, status, mine) {
    const { m } = plan;
    const forExp = plan.expLeft > 0;
    const name = speciesName(m);
    if (inDaycareNow(m.id) && forExp) throw new Halt(name + ' está na creche. Tire de lá para treinar em batalha.');
    const rooms = trainingRooms(plan);
    if (!rooms.length) throw new Halt('Nenhum mapa aberto tem ' + name + ' como inimigo. Use Zerar fases para abrir outros.');
    let closest = null;
    for (const [i, { room, same }] of rooms.entries()) {
      doing = 'treino: testando ' + roomName(room.id);
      status('Testando ' + roomName(room.id) + ' (' + (i + 1) + ' de ' + rooms.length + ')...');
      // Mapa onde a espécie cai merece mais tempo de procura: costuma ser o único.
      const seconds = Math.max(5, Math.round(cfg.teamSeconds / (same || !forExp ? 1 : 4)));
      const { teams } = await searchTeams(room.id, 'velocidade', () => {}, mine, { seconds, quick: true, must: forExp ? m : null });
      if (!teams.length) continue;
      if (percentOf(teams[0]) >= cfg.masterChance) return { room, team: teams[0], forExp };
      if (!closest || teams[0].vitoria > closest.vitoria) closest = { ...teams[0], name: roomName(room.id) };
    }
    throw new Halt('Nenhum time vence com segurança para ' + (forExp ? 'treinar ' : 'juntar cópias de ') + name +
      (closest ? '. O mais perto foi ' + closest.name + ', com ' + percentOf(closest) + '%.' : '.'));
  }

  const planOf = (id) => { const m = player()?.monsters.find((x) => x.id === id); return m ? mastery(m) : null; };

  async function beginTraining(id, { room, team, forExp }, status, mine) {
    // Uma batalha que ainda estava rodando pode ter completado a meta durante a procura.
    const latest = planOf(id);
    if (!latest || (forExp ? !latest.expLeft : !latest.missing)) return false;
    const name = speciesName(latest.m);
    gotoRoom(room.id);
    placeTeam(team, 'autoplay');
    log('Treino de ' + name + ' em ' + roomName(room.id) + ' (vence ' + percentOf(team) + '%) para ' + (forExp ? 'ganhar XP' : 'juntar cópias') + '.', 'good');
    status('Treinando em ' + roomName(room.id) + '. STOP pausa.');
    doing = 'treino de ' + name + ' em ' + roomName(room.id);
    if (!(await waitFor(findStart, WAIT_MS, mine))) throw new Halt('O jogo não liberou o botão Iniciar com este time.');
    await startBattle(() => {
      const now = planOf(id);
      return !now || (forExp ? now.expLeft === 0 : now.missing === 0);
    });
    return true;
  }

  async function train(id, status, mine) {
    const plan = planOf(id);
    if (!plan) throw new Halt('Criatura não encontrada.');
    if (plan.ready || plan.done) throw new Halt(speciesName(plan.m) + ' ' + missingText(plan) + '. Não precisa treinar.');
    if (!(await beginTraining(id, await findTraining(plan, status, mine), status, mine))) throw new Halt(speciesName(plan.m) + ' já chegou na meta: ' + missingText(planOf(id)) + '.');
  }

  // Treina, junta as cópias e sobe o tier em sequência, até o tier 4 no nível 50.
  async function masterFully(id, status, mine) {
    let battles = 0;
    let failed = 0;
    let spot = null; // reaproveita o mapa enquanto a meta for a mesma
    for (;;) {
      checkEpoch(mine);
      const plan = planOf(id);
      if (!plan) throw new Halt('Criatura não encontrada.');
      const name = speciesName(plan.m);
      if (plan.done) return log(name + ' MASTERIZADA: nível ' + plan.level + ', tier ' + plan.tier + '!', 'good');
      if (plan.ready) {
        await upgradeTier(id, plan.copies.map((x) => x.id), mine);
        spot = null;
        continue;
      }
      if (battles >= cfg.masterBattles) throw new Halt('Limite de ' + cfg.masterBattles + ' batalhas atingido. Ainda ' + missingText(plan) + '.');
      if (!spot || spot.forExp !== plan.expLeft > 0) spot = await findTraining(plan, status, mine);
      await ensureStamina(spot.room.staminaCost, mine);
      if (!(await beginTraining(id, spot, status, mine))) continue;
      if (run.phase === 'idle') throw new Halt('O treino não começou.');
      for (;;) {
        await sleep(500);
        checkEpoch(mine);
        const s = readState();
        if (run.phase === 'idle' && s && !sessionActive(s) && !s.fighting) break;
        if (run.phase === 'watching' && auto.potion && s?.session === 'refilling') await ensureStamina(spot.room.staminaCost, mine);
      }
      await sleep(1500);
      battles += Math.max(1, run.runs);
      // Uma ativação que não rendeu nenhuma batalha completa é sinal de derrota ou de time recusado.
      failed = run.runs ? 0 : failed + 1;
      if (failed >= 3) throw new Halt('O treino parou 3 vezes sem vencer. Confira o time.');
    }
  }

  // Repetidas que a criatura principal nunca mais vai poder consumir: raridade abaixo da que ela pede agora.
  function leftovers(plan) {
    const sim = engine();
    const ids = new Set(player().monsters.filter((x) => x.gameId === plan.m.gameId && x.id !== plan.m.id && genesOf(x) !== null &&
      (plan.tier >= 4 || sim.rarity(genesOf(x)) < plan.rarity)).map((x) => String(x.id)));
    return sellable(ids, 101);
  }
  const inDaycareNow = (id) => (player()?.daycareSlots || []).some((d) => String(d?.monsterId) === String(id));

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
      const info = make('p');
      const status = make('p', 'off');
      const list = make('div', 'list teams');
      const up = make('button', 'btn', 'Subir tier', () => {
        const x = current();
        const ids = x.copies.map((c) => c.id);
        confirmAction('Subir tier', speciesName(x.m) + ' vai para o tier ' + (x.tier + 1) + '. Estas criaturas serão consumidas e não voltam:',
          x.copies.map((c) => speciesName(c) + ' nv ' + globalThis.state.utils.expToCurrentLevel(c.exp) + ' - ' + genesOf(c) + '% de genes'), 'Consumir ' + ids.length,
          () => runTask('Subir tier', (mine) => upgradeTier(x.m.id, ids, mine)).then(() => openMastery(x.m.id)));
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
        confirmAction('Masterizar até o máximo', 'Vou treinar ' + speciesName(x.m) + ', juntar cópias e subir o tier em sequência, até o nível 50. Gasta stamina e CONSOME cópias de ' + speciesName(x.m) + ' sem perguntar de novo. Não entram: travadas, shiny, equipadas, treinadas, em time salvo ou na creche.',
          ['Agora: ' + missingText(x), 'Limite: ' + cfg.masterBattles + ' batalhas'], 'Começar', () => start('Masterizar', masterFully).then((ok) => { if (ok) openMastery(x.m.id); }));
      });
      const extra = make('button', 'btn', 'Vender sobras', () => {
        const x = current();
        const list = leftovers(x);
        const ids = list.map((c) => String(c.id));
        confirmAction('Vender sobras', 'Estas ' + speciesName(x.m) + ' não servem mais para subir o tier da principal:',
          list.map((c) => speciesName(c) + ' nv ' + globalThis.state.utils.expToCurrentLevel(c.exp) + ' - ' + genesOf(c) + '% de genes'), 'Vender ' + ids.length,
          () => runTask('Venda', (mine) => sellCreatures(ids, ids.length, mine, 101)).then(() => openMastery(x.m.id)));
      });
      const current = () => plans.find((x) => x.m.id === pick.value);
      const show = () => {
        const x = current();
        info.textContent = title(x) + ': ' + missingText(x) + '.' + (x.need ? ' Cópias ' + RARITY_NAMES[x.rarity] + 's: ' + x.copies.length + ' de ' + x.need + '.' : '');
        up.disabled = !x.ready;
        go.disabled = x.ready;
        extra.disabled = !leftovers(x).length;
      };
      pick.addEventListener('change', show);
      list.append(make('div', 'head', 'Mais perto de evoluir'));
      for (const x of plans.slice(0, 12)) list.append(make('button', 'near ' + (x.ready ? 'on' : ''), title(x) + ': ' + missingText(x), () => { pick.value = x.m.id; show(); }));
      const end = make('div', 'end');
      end.append(extra, up, go, all);
      body.append(row, info, list, status, end);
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
      ['Status', showStatus],
      ['Exportar deck...', exportDeck],
      ['Limpar log', () => { logLines.length = 0; renderLog(); }],
      null,
      ['Restaurar padrões', () => { Object.assign(cfg, defaults, { left: cfg.left, top: cfg.top }); saveConfig(); log('Configurações restauradas.'); }],
      null,
      ['Sair', () => cleanup()]
    ],
    Options: () => [
      ['Poção automática', () => setAuto('potion', !auto.potion), auto.potion],
      ['Juntar pergaminhos', () => setAuto('fuse', !auto.fuse), auto.fuse],
      ['Venda automática', () => setAuto('sell', !auto.sell), auto.sell],
      null,
      ['Configurar', [
        ['Poções...', () => openSettings('potion', 'Poções', 'Usa primeiro as menores. Supreme é o tier 5.')],
        ['Juntar pergaminhos...', () => openSettings('fuse', 'Juntar pergaminhos')],
        ['Usar pergaminhos...', () => openSettings('scroll', 'Usar pergaminhos', null, ['scrollWanted', 'Parar se sair'])],
        ['Venda...', () => openSettings('sell', 'Venda',
          'Nunca vende: travada, shiny, selada, despertada, equipada, treinada, em time salvo ou na creche. A venda automática só mexe em criaturas obtidas depois de ligada.',
          ['sellNever', 'Nunca vender'])],
        ['Batalha...', () => openSettings('battle', 'Batalha')],
        ['Zerar fases...', () => openSettings('clear', 'Zerar fases')],
        ['Masterizar...', () => openSettings('master', 'Masterizar')],
        ['Melhor time...', () => openSettings('team', 'Melhor time', 'Mais tempo acha times melhores.')]
      ]]
    ],
    Tools: () => [
      ['Melhor time...', () => openTeams()],
      ['Masterizar criatura...', () => openMastery()],
      null,
      ['Iniciar batalha', () => startBattle()],
      null,
      ['Beber uma poção', () => runTask('Poção', drinkPotion)],
      ['Juntar pergaminhos...', askFuse],
      ['Usar pergaminhos...', askScrolls],
      ['Vender criaturas...', askSell]
    ],
    Map: () => [['Ir para o mapa boosted', goToBoosted], ['Farmar o boosted com o melhor time', farmBoosted], null, ['Zerar fases...', askClear]],
    Help: () => [
      ['Sobre', () => openPanel('about', 'Sobre', (body) => {
        body.append(
          make('p', '', 'BestiaryBot NG ' + VERSION + '. Homenagem ao TibiaBot NG, sem ligação com ele nem com o jogo.'),
          make('p', '', 'Funções adaptadas do Bestiary Arena Mod Loader (TheMegafuji, MathiasBynens) e do SuperMod Loader (Muhamad), licença MIT.'),
          make('p', '', 'STOP desliga tudo. Os automáticos voltam desligados quando a página recarrega.')
        );
      })]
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
      const [label, action, checked] = item;
      const sub = Array.isArray(action);
      const button = make('button');
      button.setAttribute('role', checked === undefined ? 'menuitem' : 'menuitemcheckbox');
      if (checked !== undefined) button.setAttribute('aria-checked', String(checked));
      button.append(make('span', '', checked ? '✓' : ''), make('span', '', label), make('span', '', sub ? '▸' : ''));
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
    const strip = make('div', 'strip');
    strip.append(make('div', 'off'), make('button', 'btn stop', 'STOP', () => stopAll()));
    const box = make('div', 'list log');
    box.style.cssText = 'margin:0;border-width:1px 0 0;height:84px';
    box.setAttribute('role', 'log');
    win.append(menu, strip, box);
    place(win, cfg.left, cfg.top);
  }

  function refresh() {
    const line = windows.main?.querySelector('.strip div');
    if (!line) return;
    const active = [auto.potion && 'poção', auto.fuse && 'juntar', auto.sell && 'venda', run.phase !== 'idle' && 'batalha', testing ? 'teste no sandbox' : busy && doing, worker && 'calculando'].filter(Boolean);
    line.textContent = active.length ? 'Ativo: ' + active.join(', ') : 'Parado';
    line.className = active.length ? 'on' : 'off';
    const list = windows.status?.querySelector('.list');
    if (!list) return;
    const s = readState();
    const show = (v) => v ?? '?';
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
  let timer = null;

  function tick() {
    if ((Object.values(auto).some(Boolean) || busy || run.phase === 'watching') && humanCheckVisible()) stopAll('Verificação humana na tela. Tudo desligado; resolva você mesmo.');
    const s = readState();
    watchBattle(s);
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
    host.remove();
    if (window.__bestiaryBotNG === handle) delete window.__bestiaryBotNG;
  }

  const handle = { cleanup, testes: testResults };
  window.__bestiaryBotNG = handle;
  const style = make('style', '', CSS);
  root.append(style);
  document.body.append(host);
  document.addEventListener('pointerdown', onOutside, true);
  buildMain();
  log('BestiaryBot NG ' + VERSION + ' carregado. Tudo começa desligado.');
  timer = setInterval(tick, TICK_MS);
  refresh();
  // O mod loader chama cleanup() ao desativar; colado no console, "context" não existe.
  if (typeof context !== 'undefined' && context) context.exports = { cleanup };
})();
