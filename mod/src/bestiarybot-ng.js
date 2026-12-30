// BestiaryBot NG - mod para o Bestiary Arena, com visual inspirado no antigo TibiaBot NG.
//
// O uso de poções, a fusão e o uso de pergaminhos e a venda foram adaptados do
// Bestiary Arena Mod Loader (TheMegafuji, MathiasBynens) e do SuperMod Loader (Muhamad),
// licença MIT. Veja THIRD_PARTY_LICENSES.md.
//
// SUPOSIÇÃO = vem do código ou da documentação da comunidade; não confirmado por nós no jogo real.
(function () {
  'use strict';

  const VERSION = '0.4.0';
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
      result: contextOf('gameTimer')?.state ?? null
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
    if (busy) { log('Aguarde: outra tarefa está em andamento.', 'warn'); return false; }
    busy = true;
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

  // onlyIds: limita a venda a essas criaturas (usado pela venda automática).
  function sellable(onlyIds) {
    const p = player();
    if (!p || !Array.isArray(p.monsters)) return [];
    const inUse = new Set();
    for (const b of contextOf('board')?.boardConfig || []) for (const id of [b.databaseId, b.monsterId, b.id]) if (id != null) inUse.add(String(id));
    for (const setup of Object.values(p.boardConfigs || {})) for (const b of setup || []) if (b?.monsterId != null) inUse.add(String(b.monsterId));
    for (const slot of p.daycareSlots || []) if (slot?.monsterId != null) inUse.add(String(slot.monsterId));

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
      return m.id != null && genes !== null && genes < cfg.sellBelow &&
        !m.locked && !m.shiny && !m.metadata?.shiny && !m.awaken && !m.awakened &&
        !(Number(m.tier) >= 5) && !m.equipId && !(Number(m.exp) >= MAX_SELL_EXP) &&
        !inUse.has(id) && !best.has(id) && !never.includes(speciesName(m).toLowerCase()) &&
        (!onlyIds || onlyIds.has(id));
    });
  }

  const daycareKnown = () => Array.isArray(player()?.daycareSlots);

  // ids: exatamente as criaturas mostradas na prévia (ou as novas, na venda automática).
  async function sellCreatures(ids, limit, mine) {
    let sold = 0;
    let gold = 0;
    try {
      for (const id of ids) {
        if (sold >= limit) break;
        // As regras são conferidas de novo antes de cada venda.
        const monster = sellable(new Set([id]))[0];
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

  const run = { phase: 'idle', mode: null, control: false }; // idle | starting | watching | stopping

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
    Object.assign(run, { phase: 'idle', mode: null, control: false });
    log(text, level);
  }

  async function startBattle() {
    if (run.phase !== 'idle') return;
    const s = readState();
    const problem = battleBlocker(s);
    if (problem) return log(problem, 'bad');
    if (s.mode === 'autoplay' && window.AutoplayManager?.requestControl) {
      if (!window.AutoplayManager.requestControl(OWNER)) return log('Outro mod está controlando o autoplay.', 'bad');
      run.control = true;
    }
    Object.assign(run, { phase: 'starting', mode: s.mode });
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
    if (s.mode !== run.mode) return endBattle('Você trocou o modo de jogo. Parei de acompanhar.', 'warn');
    if (s.mode !== 'autoplay') {
      if (!s.fighting || ['victory', 'defeat'].includes(s.result)) {
        endBattle('Batalha encerrada: ' + ({ victory: 'vitória', defeat: 'derrota' }[s.result] || 'sem resultado') + '.', 'good');
      }
      return;
    }
    if (!sessionActive(s)) return endBattle('Autoplay encerrado pelo jogo após ' + s.runs + ' batalha(s).', 'warn');
    // SUPOSIÇÃO: pausar deixa a batalha atual terminar. Por isso a pausa sai durante a última.
    if (s.runs >= cfg.battleMax - 1) return stopBattle('Limite de ' + cfg.battleMax + ' batalha(s).');
    if (cfg.battleReserve > 0 && (s.stamina === null || s.cost === null)) return stopBattle('Leitura de stamina perdida.');
    // Com a poção automática ligada, ela repõe a stamina; a reserva continua valendo.
    if (s.stamina !== null && s.cost !== null && cfg.battleReserve > 0 && s.stamina - s.cost < cfg.battleReserve) return stopBattle('Reserva de stamina.');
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
    updateBoard((prev) => ({ ...prev, gameStarted: false, floor: 0 }));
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
          testResults.push({ mapa: mapName, time: team.criaturas, casas: team.casas, ...result });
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
    globalThis.state.board.send({ type: 'selectRoomById', roomId });
    log('Mapa boosted: ' + (globalThis.state.utils?.ROOM_NAME?.[roomId] ?? roomId) + '.', 'good');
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

  const OPTIMIZER_SOURCE = '__OTIMIZADOR__'; // preenchido por ferramentas/empacotar.mjs
  const GOALS = [['rank', 'Mais pontos de rank'], ['velocidade', 'Vencer mais rápido'], ['seguranca', 'Vencer com mais folga'], ['xpPorMinuto', 'Mais XP por minuto']];
  const STAT_NAMES = { ad: 'ataque', hp: 'vida', ap: 'habilidade' };
  let worker = null;
  let suggested = null; // últimas sugestões do mapa calculado sozinho, com casas

  function stopOptimizer() {
    worker?.terminate();
    worker = null;
    root.querySelectorAll('.calc').forEach((b) => { b.disabled = b.classList.contains('try') && !suggested; });
  }

  const describe = (c) => c.nome + ' nv ' + c.nivel + ' (' + c.genes + '%)' +
    (c.item ? ' + ' + c.item.nome + ' T' + c.item.tier + ' ' + STAT_NAMES[c.item.atributo] : '');

  function showTeams(list, r) {
    list.append(make('div', 'head', r.nome + (r.soPrimeiroAndar ? ' (só o 1º andar)' : '')));
    if (r.motivo) return list.append(make('div', 'off', 'Sem cálculo: ' + r.motivo));
    r.times.forEach((team, i) => {
      const wins = Math.round(team.vitoria * 100);
      list.append(make('div', wins === 100 ? 'on' : 'off',
        (r.times.length > 1 ? (i + 1) + 'º: ' : '') + 'vence em ' + wins + '% das simulações, rank ' + team.rank + ' de ' + r.maxRank));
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
    buttons.forEach((b) => { b.disabled = false; });
    status.textContent = ok ? 'Teste terminado. Seu mapa voltou como estava.' : 'Teste interrompido. Veja o log.';
  }

  function openTeams() {
    if (testing) return log('Aguarde o fim do teste no sandbox.', 'warn');
    suggested = null;
    openPanel('team', 'Melhor time', (body) => {
      const row = make('label', 'row', 'Objetivo');
      const goal = make('select');
      for (const [value, label] of GOALS) { const o = make('option', '', label); o.value = value; goal.append(o); }
      row.append(goal);
      const status = make('p', '', 'Usa suas criaturas e todos os seus itens, até os já equipados.');
      const list = make('div', 'list teams');
      const end = make('div', 'end');
      const tryIt = make('button', 'btn calc try', 'Testar no sandbox', () => trySandbox(list, status));
      tryIt.disabled = true;
      end.append(
        tryIt,
        make('button', 'btn calc', 'Todos os mapas', () => calculate(null, goal.value, list, status)),
        make('button', 'btn calc', 'Mapa atual', () => {
          const map = readState()?.map;
          if (!map) return log('Escolha um mapa no jogo antes.', 'warn');
          calculate(map, goal.value, list, status);
        })
      );
      body.append(row, status, list, make('p', 'off', 'Estimativa: não considera as habilidades nem a posição no mapa. O teste faz ' + TEST_RUNS + ' batalhas por time no sandbox.'), end);
    }, stopOptimizer);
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
        ['Batalha...', () => openSettings('battle', 'Batalha')]
      ]]
    ],
    Tools: () => [
      ['Melhor time...', openTeams],
      null,
      ['Iniciar batalha', startBattle],
      null,
      ['Beber uma poção', () => runTask('Poção', drinkPotion)],
      ['Juntar pergaminhos...', askFuse],
      ['Usar pergaminhos...', askScrolls],
      ['Vender criaturas...', askSell]
    ],
    Map: () => [['Ir para o mapa boosted', goToBoosted]],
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
    const active = [auto.potion && 'poção', auto.fuse && 'juntar', auto.sell && 'venda', run.phase !== 'idle' && 'batalha', testing ? 'teste no sandbox' : busy && 'executando', worker && 'calculando'].filter(Boolean);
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
