// ==UserScript==
// @name         BestiaryBot NG
// @namespace    https://github.com/OtavioProcopio/bestiaryarena
// @version      0.27.0
// @description  Mod para o Bestiary Arena com a cara do antigo TibiaBot NG
// @match        https://bestiaryarena.com/*
// @icon         https://bestiaryarena.com/favicon.ico
// @grant        none
// @inject-into  page
// @run-at       document-idle
// @noframes
// @downloadURL  https://raw.githubusercontent.com/OtavioProcopio/bestiaryarena/HEAD/mod/bestiarybot-ng.user.js
// @updateURL    https://raw.githubusercontent.com/OtavioProcopio/bestiaryarena/HEAD/mod/bestiarybot-ng.user.js
// ==/UserScript==
const esperar = setInterval(() => {
  if (!window.state?.player?.getSnapshot?.()?.context?.loaded) return;
  clearInterval(esperar);
  if (!window.__bestiaryBotNG) ligar();
}, 500);
function ligar() {
// BestiaryBot NG 0.27.0. ARQUIVO GERADO por ferramentas/empacotar.mjs: edite mod/src/ e rode npm run build.
//
// O uso de poções, a fusão e o uso de pergaminhos e a venda foram adaptados do
// Bestiary Arena Mod Loader (TheMegafuji, MathiasBynens) e do SuperMod Loader (Muhamad),
// licença MIT. O acesso ao motor de batalha do jogo foi adaptado do Better Board Analyzer, de Orw,
// pela versão que está no SuperMod Loader. Veja THIRD_PARTY_LICENSES.md.
(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __esm = (fn, res, err) => function __init() {
    if (err) throw err[0];
    try {
      return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
    } catch (e) {
      throw err = [e], e;
    }
  };
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target2) => (target2 = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target2, "default", { value: mod, enumerable: true }) : target2,
    mod
  ));

  // mod/src/nucleo/instancia-anterior.js
  var require_instancia_anterior = __commonJS({
    "mod/src/nucleo/instancia-anterior.js"() {
      if (window.__bestiaryBotNG) window.__bestiaryBotNG.cleanup();
    }
  });

  // mod/src/nucleo/erros.js
  var Halt, Stuck;
  var init_erros = __esm({
    "mod/src/nucleo/erros.js"() {
      Halt = class extends Error {
      };
      Stuck = class extends Halt {
      };
    }
  });

  // mod/src/nucleo/constantes.js
  var VERSION, HOST_ID, OWNER, STORE_KEY, TICK_MS, WAIT_MS, API_GAP_MS, POTION_GAP_MS, FUSE_RATIO, SCROLL_NAMES, DICE_NAMES, TEAM_GOALS, YES_NO, POTION_NAMES, POTION_POINTS, MAX_SELL_EXP, GENES, GENE_NAMES, GENE_ICONS, AUTO_NAMES, STOCK_NAMES, RUNE_NAMES, STAT_NAMES, RARITY_NAMES, RARITY_MANY, RARITY_FROM;
  var init_constantes = __esm({
    "mod/src/nucleo/constantes.js"() {
      VERSION = "0.27.0";
      HOST_ID = "bestiarybot-ng";
      OWNER = "BestiaryBot NG";
      STORE_KEY = "bestiarybot-ng";
      TICK_MS = 1e3;
      WAIT_MS = 5e3;
      API_GAP_MS = 1500;
      POTION_GAP_MS = 3e3;
      FUSE_RATIO = { 1: 4, 2: 3, 3: 2, 4: 2 };
      SCROLL_NAMES = ["", "Crude", "Ordinary", "Refined", "Special", "Exceptional"];
      DICE_NAMES = ["", "Common", "Uncommon", "Rare", "Epic", "Legendary"];
      TEAM_GOALS = [["rank", "Mais pontos de rank"], ["velocidade", "Vencer mais rápido (farm)"], ["seguranca", "Vencer com mais folga"], ["xp", "Mais XP para todas as criaturas"]];
      YES_NO = ["Não", "Sim"];
      POTION_NAMES = ["", "Mini", "Strong", "Great", "Ultimate", "Supreme"];
      POTION_POINTS = [0, 12, 24, 48, 96];
      MAX_SELL_EXP = 52251;
      GENES = ["hp", "ad", "ap", "armor", "magicResist"];
      GENE_NAMES = { hp: "vida", ad: "ataque", ap: "habilidade", armor: "armadura", magicResist: "resist. mágica" };
      GENE_ICONS = { hp: "heal", ad: "attackdamage", ap: "abilitypower", armor: "armor", magicResist: "magicresist" };
      AUTO_NAMES = { potion: "Poção automática", fuse: "Juntar pergaminhos", sell: "Venda automática", care: "Creche automática", evolve: "Evolução automática", open: "Abrir pergaminhos", quest: "Quests automáticas" };
      STOCK_NAMES = { stamina: "poção", summonScroll: "pergaminho", diceManipulator: "dado", insightStone: "pedra do saber", surpriseCube: "cubo surpresa" };
      RUNE_NAMES = { runeAvarice: "runa Avarenta", runeBlank: "runa em branco", runeHp: "runa de vida", runeAd: "runa de ataque", runeAp: "runa de habilidade", runeAr: "runa de armadura", runeMr: "runa de resist. mágica", xmasTokens: "tokens de Natal" };
      STAT_NAMES = { ad: "ataque", hp: "vida", ap: "habilidade" };
      RARITY_NAMES = ["", "cinza", "verde", "azul", "roxa", "amarela"];
      RARITY_MANY = ["", "cinzas", "verdes", "azuis", "roxas", "amarelas"];
      RARITY_FROM = [0, 40, 50, 60, 70, 80];
    }
  });

  // mod/src/batalha/motor.js
  function engine() {
    if (engineCache) return engineCache;
    const utils = globalThis.state.utils;
    const chunks = globalThis.webpackChunk_N_E;
    const fail = () => {
      throw new Halt("Motor de batalha do jogo não encontrado.");
    };
    if (!chunks?.push) fail();
    let load2;
    const probe = [["bestiarybot-" + Math.random()], {}, (x) => {
      load2 = x;
    }];
    chunks.push(probe);
    if (chunks.indexOf(probe) !== -1) chunks.splice(chunks.indexOf(probe), 1);
    if (!load2?.m) fail();
    const text = (fn) => Function.prototype.toString.call(fn);
    const find = (words, valid) => {
      for (const [id, factory] of Object.entries(load2.m)) {
        const code = text(factory);
        if (!words.every((w) => code.includes(w))) continue;
        const found = load2(id);
        if (valid(found)) return found;
      }
      return fail();
    };
    const pick = (words, valid) => Object.values(find(words, (m) => Object.values(m).some(valid))).find(valid);
    const Base = pick(["this.serverPlay=", "this.spawnMonster="], (v) => typeof v === "function" && text(v).includes("this.tickEngine="));
    const World = pick(["super({...", "resolveMonster:", "resolveEquipment:"], (v) => typeof v === "function" && Object.getPrototypeOf(v) === Base);
    const rules = find([text(utils.expToCurrentLevel)], (m) => Object.values(m).includes(utils.expToCurrentLevel));
    const maps = find(["floorFiles:", "maxGameDurationTicks:"], (m) => Object.values(m).includes(utils.ROOMS) && typeof m.aD === "function");
    const ranks = find(["aliveCount:", "maxTeamSize:", '"S+"'], (m) => typeof m.yk === "function" && typeof m.tE === "function");
    const tiers = find(["sacrificeCount:", "Invalid current tier"], (m) => typeof m.DG === "function");
    const caps = [rules.nbd, rules.nb].find((v) => v?.maxByTier)?.maxByTier;
    const isAwaken = [rules.jsQ, rules.js].find((v) => typeof v === "function");
    const rarity = find(['"rarity-5"', '"rarity-1"'], (m) => typeof m._e === "function")._e;
    if (!rules.Fc || !caps || !isAwaken) fail();
    const perFloor = Number.isFinite(rules.B$5) ? rules.B$5 : 4;
    function arena(roomId, floor = 0) {
      const room = maps.aD({ roomId, floor });
      const genes = Object.fromEntries(Object.entries(rules.Fc).map(([g, n]) => [g, n + perFloor * floor]));
      const villains = utils.getBoardMonstersFromRoomId(roomId).filter((v) => v.villain !== false).map((v) => ({
        ...v,
        tier: tiers.DG({ floor, level: v.level }),
        genes: { ...genes },
        equip: v.equip ? { ...v.equip } : null
      })).map((v) => ({ ...v, awaken: isAwaken(v.tier) }));
      const file = room.file ?? room.terrain;
      if (!villains.length) throw new Halt("Este mapa está sem inimigos agora. Abra de novo quando houver um rei.");
      const { hitboxes, blocked: blocked2 } = file.data;
      const taken = /* @__PURE__ */ new Set([...blocked2 || [], ...villains.map((v) => v.tileIndex)]);
      return {
        roomId,
        floor,
        villains,
        file,
        maxTeam: room.maxTeamSize,
        maxTicks: room.maxGameDurationTicks,
        tiles: hitboxes.map((h, i) => h || taken.has(i) ? -1 : i).filter((i) => i >= 0)
      };
    }
    function ally(m) {
      const tier = m.tier ?? 0;
      return {
        gameId: m.gameId,
        villain: false,
        genes: Object.fromEntries(GENES.map((g) => [g, m[g]])),
        tier,
        shiny: m.shiny,
        level: Math.min(utils.expToCurrentLevel(m.exp), caps[tier]),
        direction: "south",
        nickname: null,
        awaken: isAwaken(tier)
      };
    }
    function fight(place2, team, seed) {
      const pieces = [...place2.villains, ...team.map(({ m, e, tile }) => ({
        ...ally(m),
        tileIndex: tile,
        equip: e ? { gameId: e.gameId, tier: e.tier, stat: e.stat, id: e.id } : null
      }))].sort((a, b) => Number(b.villain) - Number(a.villain) || a.tileIndex - b.tileIndex);
      const world2 = new World({ seed, floor: place2.floor, maxDurationTicks: place2.maxTicks, perfMode: true, sandbox: true });
      let winner = null;
      let off;
      try {
        world2.setupGameMap(place2.roomId, place2.file);
        for (const piece of pieces) world2.spawnMonster({ ...piece, genes: { ...piece.genes } }).tags.add("playerMonster");
        const foes = [...world2.grid.actors].filter((a) => a.villany.wasSpawnVillain && !a.ignoreForGameEndCondition);
        off = world2.onGameEnd.once((side) => {
          winner = side;
        });
        world2.onGameStart.publish();
        const hpOf = () => foes.reduce((sum, a) => sum + (a.hp.isAlive ? a.hp.getPercent() * a.hp.max : 0), 0);
        let hp = hpOf();
        let damage = 0;
        const measure = () => {
          const now = hpOf();
          if (now < hp) damage += hp - now;
          hp = now;
        };
        for (let i = 0; !winner; i++) {
          if (i > place2.maxTicks + 1e3) throw new Halt("A simulação não terminou.");
          world2.tickEngine._advanceTick();
          if (i % DAMAGE_EVERY === 0) measure();
        }
        measure();
        let alive = 0;
        for (const a of world2.grid.actors) if (!a.villany.wasSpawnVillain && a.hp.isAlive && a.tags.has("playerMonster")) alive++;
        const won = winner === "nonVillains";
        return {
          won,
          alive,
          ticks: world2.tickEngine.getCurrentTick(),
          foesLeft: hp + damage ? hp / (hp + damage) : 0,
          rank: won ? ranks.yk({ aliveCount: alive, maxTeamSize: place2.maxTeam, playerTeamSize: team.length }) + world2.calculateExtraRankPoints() : 0
        };
      } finally {
        off?.();
        world2.unsubscribeTickEngine?.();
      }
    }
    engineCache = { arena, fight, caps, rarity: (genes) => rarity(genes) ?? 0 };
    return engineCache;
  }
  var DAMAGE_EVERY, engineCache;
  var init_motor = __esm({
    "mod/src/batalha/motor.js"() {
      init_erros();
      init_constantes();
      DAMAGE_EVERY = 8;
      engineCache = null;
    }
  });

  // mod/src/nucleo/estado.js
  var estado, count, run, testResults, auto, autoStart;
  var init_estado = __esm({
    "mod/src/nucleo/estado.js"() {
      estado = {
        pending: null,
        // batalha em curso: só entra nos dados depois de terminar
        epoch: 0,
        // PARAR aumenta este número e invalida tudo o que está em andamento
        nextCallAt: 0,
        busy: false,
        // uma tarefa por vez
        battles: 0,
        // batalhas que o bot viu terminar desde que abriu, mesmo que o jogo não entregue o resultado
        doing: "",
        // o que ela está fazendo agora, para mostrar na janela principal
        quick: false,
        // uma ação curta por vez, junto com a tarefa
        evolveAt: 0,
        testing: false,
        // teste no sandbox em curso
        hunting: null,
        // espécie que você mandou farmar: a venda não leva as que caem
        task: null,
        // a tarefa longa atual ou a última: { name, began, count, say, left, goal, keep, ended }
        farming: null,
        // principal que o bot está masterizando agora: a venda não leva as repetidas que ainda servem
        chosen: /* @__PURE__ */ new Set(),
        // criaturas que você escolheu no Upar: a creche não leva
        diceOver: false,
        // o limite de dados da tarefa acabou: daqui em diante só vale cópia que cai na cor certa
        handRolled: /* @__PURE__ */ new Set(),
        // criaturas em que você rodou dados à mão: a venda automática não toca nelas
        openMenu: null
        // menu aberto na janela principal
      };
      count = { dice: 0, potion: 0, sold: 0, gold: 0, fused: 0, scrolls: 0 };
      run = { phase: "idle", mode: null, control: false, fresh: false, last: null, until: null, runs: 0 };
      testResults = [];
      auto = { potion: false, fuse: false, sell: false, care: false, evolve: false, open: false, quest: false };
      autoStart = { potion: 0, sell: 0, dice: 0, open: 0 };
    }
  });

  // mod/src/nucleo/jogo.js
  function readStamina() {
    const el = document.querySelector('[title="Stamina"]');
    const text = el?.querySelector("span span")?.textContent?.trim();
    if (/^\d+$/.test(text || "")) return Number(text);
    const p = player();
    const max = Number(/\/(\d+)/.exec(el?.textContent || "")?.[1]);
    if (!p || p.staminaWillBeFullAt == null || !max) return null;
    const missing = Math.ceil((p.staminaWillBeFullAt - Date.now()) / 6e4);
    return Math.floor(Math.min(max, Math.max(0, max - missing)) + Math.max(0, Number(p.staminaExcessMs) || 0) / 6e4);
  }
  function readState() {
    const board = contextOf("board");
    const p = player();
    if (!board || !p) return null;
    const room = board.selectedMap?.selectedRoom;
    const cost = Number(room?.floorRules?.[board.floor ?? 0]?.staminaCost ?? room?.staminaCost);
    return {
      name: p.name ?? "?",
      gold: p.gold ?? null,
      stamina: readStamina(),
      cost: cost > 0 ? cost : null,
      map: globalThis.state.utils?.ROOM_NAME?.[room?.id] ?? room?.id ?? null,
      mode: board.mode ?? null,
      fighting: board.gameStarted === true,
      allies: (board.boardConfig || []).filter((b) => b.type === "player" || b.type === "custom" && !b.villain).length,
      session: board.autoplay?.state ?? "initial",
      runs: board.autoplay?.session?.completedRuns ?? 0,
      // Nas batalhas de verdade o cronômetro volta a 'initial' no fim; o resultado fica na tela de recompensas.
      rewards: board.openRewards === true && !!board.serverResults,
      result: board.openRewards === true && board.serverResults ? board.serverResults.rewardScreen?.victory ? "victory" : "defeat" : contextOf("gameTimer")?.state ?? null,
      tick: contextOf("gameTimer")?.currentTick ?? 0
    };
  }
  function speciesName(monster) {
    try {
      return globalThis.state.utils.getMonster(monster.gameId).metadata.name || "#" + monster.gameId;
    } catch (_) {
      return "#" + monster.gameId;
    }
  }
  function creatureText(m) {
    const genes = genesOf(m);
    const color = RARITY_NAMES[rarityOf(genes)];
    const level2 = Number.isFinite(m.exp) ? globalThis.state.utils.expToCurrentLevel?.(m.exp) : null;
    return speciesName(m) + (m.shiny ? " SHINY" : "") + " tier " + (m.tier ?? 0) + (level2 ? " nv " + level2 : "") + ", genes " + (genes ?? "?") + "%" + (color ? " (" + color + ")" : "");
  }
  function stockText(key, amount, type) {
    const [, name, number] = /^(.*?)(\d*)$/.exec(key);
    const n = Number(type ?? number) || 0;
    const kind = { stamina: POTION_NAMES, summonScroll: SCROLL_NAMES, diceManipulator: DICE_NAMES }[name]?.[n] ?? (n && STOCK_NAMES[name] ? "tipo " + n : "");
    return amount + " " + (STOCK_NAMES[name] ?? RUNE_NAMES[name] ?? name) + (kind ? " " + kind : "");
  }
  function bestiary() {
    const p = player();
    const size = 40 + 10 * (p?.monsterContainerTierGold + p?.monsterContainerTierCoin);
    return Array.isArray(p?.monsters) && Number.isFinite(size) ? { have: p.monsters.length, size, full: p.monsters.length >= size } : null;
  }
  function applyInventory(prev, diff, questLogDiff) {
    const inventory = { ...prev.inventory };
    for (const [key, change] of Object.entries(diff || {})) inventory[key] = Math.max(0, (inventory[key] || 0) + Number(change || 0));
    return { ...prev, inventory, ...questLogDiff && { questLog: { ...prev.questLog, ...questLogDiff } } };
  }
  function hasFlag(name) {
    try {
      return new globalThis.state.utils.Flags(player().flags).isSet(name) === true;
    } catch (_) {
      return false;
    }
  }
  function inUseIds(p) {
    const inUse = /* @__PURE__ */ new Set();
    for (const b of contextOf("board")?.boardConfig || []) for (const id of [b.databaseId, b.monsterId, b.id]) if (id != null) inUse.add(String(id));
    for (const setup of Object.values(p.boardConfigs || {})) for (const b of setup || []) if (b?.monsterId != null) inUse.add(String(b.monsterId));
    for (const slot of p.daycareSlots || []) if (slot?.monsterId != null) inUse.add(String(slot.monsterId));
    return inUse;
  }
  function gotoRoom(roomId, floor = 0) {
    const s = readState();
    if (!s || s.fighting || sessionActive(s) || run.phase !== "idle" || estado.testing) throw new Halt("Termine a batalha atual antes.");
    if (roomNow()?.id !== roomId) globalThis.state.board.send({ type: "selectRoomById", roomId });
    if (roomNow()?.id !== roomId) throw new Halt("O jogo não abriu o mapa " + roomName(roomId) + ".");
    const onFloor = () => contextOf("board").floor ?? 0;
    if (onFloor() !== floor) globalThis.state.board.send({ type: "setFloor", floor });
    if (onFloor() !== floor) throw new Halt("O jogo não abriu o andar " + floor + " de " + roomName(roomId) + ".");
  }
  var contextOf, player, visible, sessionActive, stock, humanCheckVisible, findButton, findStart, findPause, isGazer, genesOf, rarityOf, updatePlayer, FLAGS_B, hasFlagB, withFlagB, withFlag, daycareKnown, updateBoard, roomNow, openRooms, roomName, inDaycareNow, itemName;
  var init_jogo = __esm({
    "mod/src/nucleo/jogo.js"() {
      init_erros();
      init_constantes();
      init_estado();
      contextOf = (name) => {
        try {
          return globalThis.state?.[name]?.getSnapshot?.()?.context ?? null;
        } catch (_) {
          return null;
        }
      };
      player = () => contextOf("player");
      visible = (el) => !!el && el.getClientRects().length > 0;
      sessionActive = (s) => s.mode === "autoplay" && ["running", "refilling"].includes(s.session);
      stock = (key) => Number(player()?.inventory?.[key]) || 0;
      humanCheckVisible = () => [...document.querySelectorAll('iframe[src*="challenges.cloudflare.com"], .cf-turnstile')].some(visible);
      findButton = (test) => [...document.querySelectorAll("button")].find((b) => !b.disabled && visible(b) && test(b)) || null;
      findStart = () => findButton((b) => ["Start", "Iniciar"].includes(b.textContent.trim()));
      findPause = () => findButton((b) => b.querySelector("svg.lucide-pause"));
      isGazer = (m) => /gazer/i.test(speciesName(m));
      genesOf = (m) => GENES.every((g) => Number.isFinite(m[g])) ? GENES.reduce((sum, g) => sum + m[g], 0) : null;
      rarityOf = (genes) => genes >= 80 ? 5 : genes >= 70 ? 4 : genes >= 60 ? 3 : genes >= 50 ? 2 : genes >= 40 ? 1 : 0;
      updatePlayer = (fn) => globalThis.state.player.send({ type: "setState", fn });
      FLAGS_B = { raids: 1, floors: 5, doctor: 11, mountainFortressB: 12, ankDlc: 14, goto: 15, staminaRefiller: 16 };
      hasFlagB = (name) => ((Number(player()?.flagsB) || 0) & 1 << FLAGS_B[name]) !== 0;
      withFlagB = (flagsB, name) => (Number(flagsB) || 0) | 1 << FLAGS_B[name];
      withFlag = (flags, name) => globalThis.state.utils.Flags.getNextPlayerFlags(flags, true, name);
      daycareKnown = () => Array.isArray(player()?.daycareSlots);
      updateBoard = (fn) => globalThis.state.board.send({ type: "setState", fn });
      roomNow = () => contextOf("board")?.selectedMap?.selectedRoom;
      openRooms = () => (globalThis.state.utils.ROOMS || []).filter((room) => {
        if (room.type !== "single" || room.raid || !(room.staminaCost > 0)) return false;
        try {
          return !room.hidden?.(player()) && room.isUnlocked(player()) === true;
        } catch (_) {
          return false;
        }
      });
      roomName = (id) => globalThis.state.utils.ROOM_NAME?.[id] ?? id;
      inDaycareNow = (id) => (player()?.daycareSlots || []).some((d) => String(d?.monsterId) === String(id));
      itemName = (e) => {
        let name = "#" + e.gameId;
        try {
          name = globalThis.state.utils.getEquipment(e.gameId).metadata.name;
        } catch (_) {
        }
        return name + " T" + e.tier + (e.stat ? " " + (STAT_NAMES[e.stat] ?? e.stat) : "");
      };
    }
  });

  // mod/src/nucleo/config.js
  function loadConfig() {
    const cfg2 = { ...defaults };
    try {
      const saved = JSON.parse(localStorage.getItem(STORE_KEY)) || {};
      for (const key of Object.keys(defaults)) if (typeof saved[key] === typeof defaults[key]) cfg2[key] = saved[key];
      if (typeof saved.blocked === "string" && saved.rulesV !== 2) cfg2.blocked += ",conta:dice";
      cfg2.rulesV = 2;
      if (typeof saved.blocked !== "string" && saved.goalOff) cfg2.blocked += saved.goalOff.split(",").filter(Boolean).flatMap((key) => ["upar", "masterizar", "farmar", "zerar"].map((goal) => "," + goal + ":" + key)).join("");
      for (const [key, , value, min, max] of Object.values(FIELDS).flat()) {
        if (!Number.isInteger(cfg2[key]) || cfg2[key] < min || cfg2[key] > max) cfg2[key] = value;
      }
    } catch (_) {
    }
    return cfg2;
  }
  var PHONE, FIELDS, CHOICES, defaults, cfg, saveConfig, splitNames;
  var init_config = __esm({
    "mod/src/nucleo/config.js"() {
      init_constantes();
      PHONE = innerWidth <= 640;
      FIELDS = {
        potion: [
          ["potionBelow", "Beber quando a stamina for menor que", 30, 1, 360],
          ["potionMaxTier", "Usar poções até o tipo", 3, 1, 4],
          ["potionKeep", "Guardar de cada tipo", 5, 0, 99999],
          ["supremeLeft", "Supreme que ainda posso usar", 0, 0, 999],
          ["potionLimit", "Máximo de poções por ativação", 10, 1, 1e3]
        ],
        fuse: [
          ["fuseMaxTier", "Juntar até criar o tipo", 5, 2, 5],
          ["fuseKeep", "Guardar de cada tipo", 0, 0, 99999]
        ],
        scroll: [
          ["scrollTier", "Tipo do pergaminho", 1, 1, 5],
          ["scrollCount", "Quantos usar", 5, 1, 500],
          ["openTier", "Abrir sozinho a partir do tipo", 5, 1, 5],
          ["openMax", "Máximo aberto por ativação", 30, 1, 1e3]
        ],
        sell: [
          ["sellAt", "Só vender com o bestiário a partir de (% ocupado)", 90, 0, 100],
          ["sellBelow", "Vender com genes abaixo de (%)", 50, 1, 100],
          ["sellMastered", "Vender as repetidas de espécie já no tier 4", 1, 0, 1],
          ["sellRare", "Vender repetidas que nenhum mapa aberto dá", 0, 0, 1],
          ["sellKeep", "Guardar as melhores de cada espécie", 1, 0, 999],
          ["freeSlots", "Deixar vagas livres no bestiário", 5, 0, 50],
          ["squeezeAuto", "Espremer amarelas sem uso, depois de vender as piores", 1, 0, 1],
          ["sellLimit", "Máximo de vendas por ativação", 50, 1, 1e3],
          ["protectGenes", "Nunca vender nem consumir com genes a partir de (%)", 90, 50, 101]
        ],
        shiny: [
          ["shinyMax", "Máximo de pergaminhos por ativação", 50, 1, 500]
        ],
        battle: [
          ["goalHelps", "Objetivos ligam sozinhos os automáticos de que precisam", 1, 0, 1],
          ["battleMax", "Máximo de batalhas (autoplay)", 20, 1, 1e3],
          ["battleReserve", "Reserva de stamina", 0, 0, 9999],
          ["battleChance", "Melhor time: só lutar se vencer pelo menos (%)", 60, 0, 100]
        ],
        clear: [
          ["climbTo", "Subir a porcentagem até o andar", 15, 1, 15],
          ["clearChance", "Só tentar se vencer pelo menos (%)", 60, 10, 100],
          ["clearTries", "Tentativas por fase", 3, 1, 20],
          ["clearBattles", "Máximo de batalhas por ativação", 15, 1, 200]
        ],
        account: [
          ["accountRarity", "Só investir em criaturas a partir da cor", 5, 2, 5],
          ["accountBattles", "Máximo de batalhas por ativação", 300, 1, 5e3]
        ],
        master: [
          ["masterChance", "Só treinar onde vence pelo menos (%)", 85, 10, 100],
          ["copyChance", "Para juntar cópias, aceitar a partir de (%)", 60, 10, 100],
          ["masterBattles", "Máximo de batalhas por ativação", 60, 1, 1e3]
        ],
        dice: [
          ["diceCopies", "Usar dados nas cópias ao masterizar", 1, 0, 1],
          ["diceCopyTier", "Nas cópias, gastar dados até o tipo", 1, 1, 5],
          ["diceMax", "Máximo de dados por ativação", 100, 1, 5e3]
        ],
        care: [
          ["careSwap", "Trocar por outra quando chegar ao máximo", 1, 0, 1]
        ],
        team: [
          ["teamSeconds", "Segundos procurando o melhor time", PHONE ? 90 : 40, 1, 600]
        ]
      };
      CHOICES = { potionMaxTier: POTION_NAMES, fuseMaxTier: SCROLL_NAMES, scrollTier: SCROLL_NAMES, diceCopies: YES_NO, goalHelps: YES_NO, careSwap: YES_NO, sellMastered: YES_NO, sellRare: YES_NO, squeezeAuto: YES_NO, openTier: SCROLL_NAMES, diceCopyTier: DICE_NAMES, accountRarity: RARITY_MANY };
      defaults = { sellNever: "", scrollWanted: "", left: 80, top: PHONE ? 99999 : 80, rolled: Number(PHONE), startBest: 1, startAuto: 1, startGoal: "velocidade", clearWhat: "zerar", blocked: "livre:dice,upar:dice,farmar:dice,zerar:dice,zerar:evolve,conta:dice", rulesV: 2, upRoom: "", upOnly: "", masterRoom: "", farmWhat: "criatura", farmCreature: 0, farmItem: 0, farmSealed: 0, farmCount: 1, farmRoom: "", farmTeam: "sala" };
      for (const list2 of Object.values(FIELDS)) for (const [key, , value] of list2) defaults[key] = value;
      cfg = loadConfig();
      saveConfig = () => {
        try {
          localStorage.setItem(STORE_KEY, JSON.stringify(cfg));
        } catch (_) {
        }
      };
      splitNames = (text) => text.split(",").map((x) => x.trim().toLowerCase()).filter(Boolean);
    }
  });

  // mod/src/nucleo/avisos.js
  function listen(name, fn) {
    (listeners[name] ??= []).push(fn);
  }
  function notify(name) {
    for (const fn of listeners[name] || []) fn();
  }
  var listeners;
  var init_avisos = __esm({
    "mod/src/nucleo/avisos.js"() {
      listeners = {};
    }
  });

  // mod/src/nucleo/registro.js
  function log(text, level2) {
    logLines.push({ text: (/* @__PURE__ */ new Date()).toTimeString().slice(0, 8) + " " + text, level: level2 || "" });
    if (logLines.length > 500) logLines.shift();
    notify("log");
  }
  var logLines;
  var init_registro = __esm({
    "mod/src/nucleo/registro.js"() {
      init_avisos();
      logLines = [];
    }
  });

  // mod/src/nucleo/tarefas.js
  async function runQuick(name, fn, { auto: auto2 = false } = {}) {
    const mine = estado.epoch;
    while (estado.quick) {
      await sleep(200);
      if (mine !== estado.epoch) return false;
    }
    estado.quick = true;
    try {
      if (!player()) throw new Halt("Estado do jogo indisponível.");
      await fn(auto2 ? mine : { epoch: mine, byHand: true });
      return true;
    } catch (error) {
      if (!(error instanceof Halt)) console.error("[BestiaryBot NG]", error);
      if (mine === estado.epoch) log(name + ": " + (error instanceof Halt ? error.message : "erro inesperado, veja o console."), "bad");
      return false;
    } finally {
      estado.quick = false;
      notify("mudou");
    }
  }
  async function exclusive(mine, fn) {
    while (estado.quick) {
      await sleep(200);
      checkEpoch(mine);
    }
    estado.quick = true;
    try {
      return await fn();
    } finally {
      estado.quick = false;
    }
  }
  async function runTask(name, fn, extra2 = {}) {
    if (estado.busy) {
      log("Aguarde: " + (estado.doing || "outra tarefa") + " em andamento. STOP cancela.", "warn");
      return false;
    }
    estado.busy = true;
    estado.doing = name;
    const mine = estado.epoch;
    const task = estado.task = { name, epoch: mine, began: Date.now(), count: { ...count }, say: "", ...extra2 };
    const end = (ok, why) => {
      task.ended = { ok, why, at: Date.now(), count: { ...count } };
    };
    notify("mudou");
    try {
      if (!player()) throw new Halt("Estado do jogo indisponível.");
      await fn(mine);
      end(true, "");
      return true;
    } catch (error) {
      if (!(error instanceof Halt)) console.error("[BestiaryBot NG]", error);
      const why = error instanceof Halt ? error.message : "erro inesperado, veja o console.";
      end(false, mine === estado.epoch ? why : "Você parou.");
      if (mine === estado.epoch) log(name + ": " + why, "bad");
      return false;
    } finally {
      estado.busy = false;
      notify("mudou");
    }
  }
  async function waitFor(test, ms, mine) {
    for (const end = Date.now() + ms; Date.now() < end; ) {
      checkEpoch(mine);
      if (test()) return true;
      await sleep(100);
    }
    return false;
  }
  var sleep, checkEpoch, herdFree, pause;
  var init_tarefas = __esm({
    "mod/src/nucleo/tarefas.js"() {
      init_erros();
      init_avisos();
      init_estado();
      init_jogo();
      init_registro();
      sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
      checkEpoch = (mine) => {
        if ((mine?.epoch ?? mine) !== estado.epoch) throw new Halt("Parado.");
      };
      herdFree = () => !estado.busy || run.phase !== "idle";
      pause = () => new Promise((resolve) => {
        const channel = new MessageChannel();
        channel.port1.onmessage = () => {
          channel.port1.close();
          resolve();
        };
        channel.port2.postMessage(0);
      });
    }
  });

  // mod/src/batalha/times.js
  function noteMap(roomId, info) {
    const all = loadMaps();
    try {
      localStorage.setItem(MAPS_KEY, JSON.stringify({ ...all, [roomId]: { p: all[roomId]?.p, ...info, em: Date.now() } }));
    } catch (_) {
    }
  }
  function power() {
    const { monsters, equips } = player();
    const top = (list2) => list2.filter(Number.isFinite).sort((a, b) => b - a).slice(0, 15).reduce((a, b) => a + b, 0);
    return top(monsters.map((m) => globalThis.state.utils.expToCurrentLevel(m.exp))) + 3 * top((equips || []).map((e) => e.tier || 0));
  }
  function forgetMaps() {
    try {
      localStorage.setItem(MAPS_KEY, JSON.stringify(Object.fromEntries(Object.entries(loadMaps()).map(([id, x]) => [id, { ...x, p: void 0 }]))));
    } catch (_) {
    }
  }
  function summary(team, all) {
    const won = all.filter((f) => f.won);
    return {
      pecas: team,
      vitoria: won.length / all.length,
      rank: won.length ? Math.min(...won.map((f) => f.rank)) : 0,
      ticks: won.length ? Math.round(won.reduce((sum, f) => sum + f.ticks, 0) / won.length) : null,
      sobra: all.reduce((sum, f) => sum + f.foesLeft, 0) / all.length,
      casas: team.map((x) => x.tile),
      presas: 0,
      criaturas: team.map(({ m, e }) => ({
        id: m.id,
        nome: speciesName(m),
        nivel: globalThis.state.utils.expToCurrentLevel(m.exp),
        genes: genesOf(m),
        item: e ? { id: e.id, nome: globalThis.state.utils.getEquipment(e.gameId).metadata.name, tier: e.tier, atributo: e.stat } : null
      }))
    };
  }
  async function rateTeam(roomId, team, mine, fights = FINAL_SEEDS, floor = 0) {
    const sim = engine();
    const place2 = sim.arena(roomId, floor);
    const all = [];
    for (let i = 0; i < fights; i++) {
      if (i % 2 === 0) {
        await pause();
        checkEpoch(mine);
      }
      all.push(sim.fight(place2, team, randomSeed()));
    }
    return summary(team, all);
  }
  function savedTeams(roomId, p) {
    const inDaycare = new Set((p.daycareSlots || []).map((d) => String(d?.monsterId)));
    const byId = (list2, id) => list2.find((x) => String(x.id) === String(id));
    return (loadTeams()[roomId] || []).map((setup) => setup.map((b) => ({ m: byId(p.monsters, b.monsterId), e: b.equipId ? byId(p.equips, b.equipId) : null, tile: b.tileIndex }))).filter((team) => team.length && team.every((x) => x.m && x.e !== void 0 && !inDaycare.has(String(x.m.id))));
  }
  async function bestSaved(roomId, mine) {
    const teams = [];
    for (const team of savedTeams(roomId, player())) teams.push(await rateTeam(roomId, team, mine));
    teams.sort((a, b) => b.vitoria - a.vitoria || (a.ticks ?? Infinity) - (b.ticks ?? Infinity));
    return teams[0] ?? null;
  }
  async function searchTeams(roomId, goal, onProgress, mine, { seconds = cfg.teamSeconds, must = null, quick = false, learners = null, deck = null, starts = [], floor = 0 } = {}) {
    const sim = engine();
    const p = deck ? { ...player(), ...deck } : player();
    const place2 = sim.arena(roomId, floor);
    const inDaycare = new Set((p.daycareSlots || []).map((d) => String(d?.monsterId)));
    const strongest2 = /* @__PURE__ */ new Map();
    for (const m of p.monsters) {
      if (genesOf(m) === null || !Number.isFinite(m.exp) || inDaycare.has(String(m.id))) continue;
      const power3 = (x) => globalThis.state.utils.expToCurrentLevel(x.exp) * (100 + genesOf(x));
      const name = speciesName(m).replace("Barrel ", "");
      if (!strongest2.has(name) || power3(m) > power3(strongest2.get(name))) strongest2.set(name, m);
    }
    if (learners) {
      for (const m of [...learners.keys()].reverse().map((id) => p.monsters.find((x) => x.id === id))) if (m && !inDaycare.has(String(m.id))) strongest2.set(speciesName(m).replace("Barrel ", ""), m);
    }
    if (must) strongest2.set(speciesName(must).replace("Barrel ", ""), must);
    const creatures = [...strongest2.values()];
    const students = learners ? creatures.filter((m) => learners.has(m.id)) : [];
    const items = [null, ...new Map(p.equips.map((e) => [e.gameId + "|" + e.tier + "|" + e.stat, e])).values()];
    if (!creatures.length || !place2.tiles.length) throw new Halt("Não há criaturas ou casas livres para calcular.");
    const any = (list2) => list2[Math.floor(Math.random() * list2.length)];
    const legal = (t) => t.length > 0 && (!must || t.some((x) => x.m === must)) && t.length <= place2.maxTeam && new Set(t.map((x) => x.m)).size === t.length && new Set(t.map((x) => x.tile)).size === t.length && new Set(t.map((x) => x.e).filter(Boolean)).size === t.filter((x) => x.e).length;
    const anyone = () => any(students.length && Math.random() < 0.7 ? students : creatures);
    const fresh = () => ({ m: anyone(), e: any(items), tile: any(place2.tiles) });
    const near = (tile) => {
      const close = place2.tiles.filter((x) => x !== tile && Math.abs(Math.floor(x / 15) - Math.floor(tile / 15)) <= 2 && Math.abs(x % 15 - tile % 15) <= 2);
      return close.length ? any(close) : any(place2.tiles);
    };
    function mutate(team) {
      const t = team.map((x) => ({ ...x }));
      for (let n = 1 + Math.floor(Math.random() * 2); n > 0; n--) {
        const a = any(t);
        const b = any(t);
        const kind = Math.random();
        if (t.length < place2.maxTeam && kind < 0.3) t.push(fresh());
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
    async function score(team, list2) {
      const all = [];
      for (const seed of list2) {
        if (performance.now() > sliceEnd) {
          await pause();
          checkEpoch(mine);
          sliceEnd = performance.now() + 12;
        }
        all.push(sim.fight(place2, team, seed));
        fights++;
      }
      const share = learners ? team.filter((x) => learners.has(x.m.id)).length / place2.maxTeam : 0;
      const value = (f) => learners ? f.won ? 200 + 800 * share + 5 * (1 - f.ticks / place2.maxTicks) : 150 * (1 - f.foesLeft) : f.won ? 1e3 + SEARCH_GOALS[goal](f, place2) : 400 * (1 - f.foesLeft);
      return { points: all.reduce((sum, f) => sum + value(f), 0) / all.length, all };
    }
    const KEEP = 12;
    let best = [];
    const group = (t) => t.map((x) => x.m.id).sort().join("+");
    const keyOf4 = (t) => t.map((x) => x.m.id + "/" + (x.e?.id ?? "") + "/" + x.tile).sort().join("+");
    const tried = /* @__PURE__ */ new Set();
    async function consider(team) {
      if (!legal(team) || tried.has(keyOf4(team))) return;
      tried.add(keyOf4(team));
      const first = await score(team, seeds.slice(0, 1));
      const bar = best.find((x) => x.group === group(team))?.points ?? (best.length < KEEP ? -1 : best[best.length - 1].points);
      if (first.points < bar - 60) return;
      let { points, all } = await score(team, seeds.slice(0, SCREEN_SEEDS));
      if (points <= bar - 60) return;
      if (all.every((f) => f.won)) ({ points } = await score(team, seeds));
      if (points <= bar) return;
      best = [...best.filter((x) => x.group !== group(team)), { team, points, group: group(team) }].sort((a, b) => b.points - a.points).slice(0, KEEP);
    }
    const byId = (list2, id) => list2.find((x) => String(x.id) === String(id));
    const onBoard = roomNow()?.id === roomId ? (contextOf("board").boardConfig || []).filter((b) => b.type === "player").map((b) => ({ monsterId: b.databaseId, equipId: b.equipId, tileIndex: b.tileIndex })) : [];
    for (const setup of [onBoard, p.boardConfigs?.[roomId + "-0"] || [], ...loadTeams()[roomId] || [], ...starts]) {
      const team = setup.map((b) => ({ m: byId(p.monsters, b.monsterId), e: b.equipId ? byId(p.equips, b.equipId) ?? null : null, tile: b.tileIndex }));
      if (team.length && team.every((x) => x.m && !inDaycare.has(String(x.m.id)) && place2.tiles.includes(x.tile))) await consider(team);
    }
    const begin2 = Date.now();
    const limit2 = seconds * 1e3;
    while (Date.now() - begin2 < limit2 && !(quick && best[0]?.points >= (learners ? 200 + 800 * Math.min(1, students.length / place2.maxTeam) : 1e3))) {
      const wild = !best.length || Math.random() < (Date.now() - begin2 < limit2 / 5 ? 0.6 : 0.08);
      const team = wild ? Array.from({ length: Math.min(place2.maxTeam, creatures.length) }, (_, i) => must && !i ? { ...fresh(), m: must } : fresh()) : mutate(best[Math.floor(Math.random() ** 2 * best.length)].team);
      await consider(team);
      if (performance.now() > sliceEnd) {
        await pause();
        checkEpoch(mine);
        sliceEnd = performance.now() + 12;
      }
      onProgress(Math.min(99, Math.round((Date.now() - begin2) / limit2 * 100)), fights);
    }
    const finalSeeds = Array.from({ length: FINAL_SEEDS }, randomSeed);
    const checked = [];
    for (const { team } of best.slice(0, 6)) checked.push({ team, ...await score(team, finalSeeds) });
    checked.sort((a, b) => b.points - a.points);
    if (!must && !learners && !deck && !floor) try {
      const teams2 = checked.slice(0, 3).map(({ team }) => team.map((x) => ({ monsterId: x.m.id, equipId: x.e?.id ?? null, tileIndex: x.tile })));
      localStorage.setItem(TEAMS_KEY, JSON.stringify({ ...loadTeams(), [roomId]: teams2 }));
    } catch (_) {
    }
    const teams = checked.slice(0, 3).map(({ team, all }) => summary(team, all));
    if (!must && !learners && !deck && !floor && teams.length) {
      const v = percentOf(teams[0]);
      const before = loadMaps()[roomId];
      noteMap(roomId, { v, p: power(), t: teams[0].ticks, ...v < cfg.clearChance && before?.falta && { falta: before.falta } });
    }
    return { fights, maxRank: 2 * place2.maxTeam - 1, teams };
  }
  function engineAgrees(roomId, team, result) {
    try {
      const p = player();
      const same2 = engine().fight(engine().arena(roomId), team.criaturas.map((c, i) => ({
        m: p.monsters.find((m) => m.id === c.id),
        e: c.item ? p.equips.find((e) => e.id === c.item.id) : null,
        tile: team.casas[i]
      })), result.seed);
      return same2.won === result.vitoria && same2.ticks === result.ticks;
    } catch (_) {
      return null;
    }
  }
  var SEARCH_GOALS, SCREEN_SEEDS, RACE_SEEDS, TEAMS_KEY, loadTeams, MAPS_KEY, loadMaps, STRONGER, settled, FINAL_SEEDS, randomSeed, percentOf;
  var init_times = __esm({
    "mod/src/batalha/times.js"() {
      init_erros();
      init_motor();
      init_config();
      init_constantes();
      init_jogo();
      init_tarefas();
      SEARCH_GOALS = {
        rank: (f, a) => 20 * f.rank + 10 * (1 - f.ticks / a.maxTicks),
        velocidade: (f, a) => 300 * (1 - f.ticks / a.maxTicks),
        seguranca: (f, a) => 100 * f.alive / a.maxTeam + 10 * (1 - f.ticks / a.maxTicks)
      };
      SCREEN_SEEDS = 3;
      RACE_SEEDS = 12;
      TEAMS_KEY = STORE_KEY + "-times";
      loadTeams = () => {
        try {
          return JSON.parse(localStorage.getItem(TEAMS_KEY)) || {};
        } catch (_) {
          return {};
        }
      };
      MAPS_KEY = STORE_KEY + "-mapas";
      loadMaps = () => {
        try {
          return JSON.parse(localStorage.getItem(MAPS_KEY)) || {};
        } catch (_) {
          return {};
        }
      };
      STRONGER = 15;
      settled = (roomId) => {
        const p = loadMaps()[roomId]?.p;
        return Number.isFinite(p) && power() - p < STRONGER;
      };
      FINAL_SEEDS = 20;
      randomSeed = () => Math.floor(Math.random() * 2147483647);
      percentOf = (team) => Math.round(team.vitoria * 100);
    }
  });

  // mod/src/batalha/memoria.js
  function remember(key, roomId, team, sign, info = {}) {
    const setup = team.criaturas.map((c, i) => ({ monsterId: c.id, equipId: c.item?.id ?? null, equipGame: team.pecas[i].e?.gameId, tileIndex: team.casas[i] }));
    const all = { ...load(), [key]: { roomId, setup, sign, info, em: Date.now() } };
    const kept = Object.entries(all).sort((a, b) => b[1].em - a[1].em).slice(0, MOST);
    try {
      localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(kept)));
    } catch (_) {
    }
  }
  async function recall(key, min, mine) {
    const x = load()[key];
    const room = x && openRooms().find((r) => r.id === x.roomId);
    if (!room) return null;
    const p = player();
    const team = x.setup.map((b) => ({ m: p.monsters.find((m) => m.id === b.monsterId), e: null, tile: b.tileIndex }));
    x.setup.forEach((b, i) => {
      if (b.equipId) team[i].e = p.equips.find((e) => e.id === b.equipId) ?? null;
    });
    x.setup.forEach((b, i) => {
      if (b.equipId && !team[i].e) team[i].e = p.equips.filter((e) => e.gameId === b.equipGame && !team.some((t) => t.e === e)).sort((a, c) => c.tier - a.tier)[0] ?? null;
    });
    if (!team.every((t) => t.m && !inDaycareNow(t.m.id))) return null;
    const rated = await rateTeam(room.id, team, mine, FINAL_SEEDS, x.info?.floor ?? 0);
    return percentOf(rated) >= min - SLACK ? { room, team: rated, sign: x.sign, info: x.info } : null;
  }
  function forgetAll() {
    try {
      localStorage.removeItem(KEY);
    } catch (_) {
    }
    forgetMaps();
  }
  var KEY, MOST, load, world, SLACK, setupsOf, lastTrained, savedItems, lastRoom;
  var init_memoria = __esm({
    "mod/src/batalha/memoria.js"() {
      init_constantes();
      init_jogo();
      init_times();
      KEY = STORE_KEY + "-treinos";
      MOST = 60;
      load = () => {
        try {
          return JSON.parse(localStorage.getItem(KEY)) || {};
        } catch (_) {
          return {};
        }
      };
      world = () => String(openRooms().length);
      SLACK = 10;
      setupsOf = (prefix) => Object.entries(load()).filter(([key]) => key.startsWith(prefix)).map(([, x]) => x);
      lastTrained = () => new Set(Object.entries(load()).filter(([key]) => !key.startsWith("grupo:")).sort((a, b) => b[1].em - a[1].em).slice(0, 3).flatMap(([, x]) => x.setup.map((b) => String(b.monsterId))));
      savedItems = () => Object.values(load()).flatMap((x) => x.setup.map((b) => String(b.equipId)));
      lastRoom = (key) => load()[key]?.roomId ?? null;
    }
  });

  // mod/src/nucleo/formato.js
  var pct, big, shortExp, when;
  var init_formato = __esm({
    "mod/src/nucleo/formato.js"() {
      pct = (n) => (n * 100).toLocaleString("pt-BR", { maximumSignificantDigits: 2 }) + "%";
      big = (n) => n >= 1e6 ? (n / 1e6).toLocaleString("pt-BR", { maximumFractionDigits: 1 }) + " mi" : n >= 1e4 ? Math.round(n / 1e3).toLocaleString("pt-BR") + " mil" : Math.round(n).toLocaleString("pt-BR");
      shortExp = (n) => n >= 1e6 ? (n / 1e6).toFixed(1).replace(".", ",") + " mi" : Math.ceil(n / 1e3) + " mil";
      when = (t) => new Date(t).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
    }
  });

  // mod/src/historico/batalhas.js
  function saveData() {
    data.batalhas = data.batalhas.slice(-MAX_BATTLES);
    data.eventos = data.eventos.slice(-MAX_EVENTS);
    const write = () => localStorage.setItem(DATA_KEY, JSON.stringify(data));
    try {
      write();
    } catch (_) {
      data.batalhas = data.batalhas.slice(-Math.ceil(data.batalhas.length / 2));
      try {
        write();
      } catch (_2) {
      }
    }
  }
  function act(tipo, text, { m, gold, level: level2 = "good" } = {}) {
    data.eventos.push({ t: Date.now(), tipo, x: text, ...gold && { o: gold }, ...m && { g: m.gameId, q: genesOf(m), s: m.shiny ? 1 : 0 } });
    saveData();
    log(text, level2);
  }
  function recordBattle() {
    const board = contextOf("board");
    if (!board || board.mode === "sandbox") {
      estado.pending = null;
      return;
    }
    const res = board.serverResults;
    const screen = res?.rewardScreen;
    if (screen?.roomId && res.seed !== void 0 && res.seed !== estado.pending?.seed && res.seed !== data.batalhas[data.batalhas.length - 1]?.k) {
      if (estado.pending && board.mode === "autoplay") commitBattle();
      const room = globalThis.state.utils.ROOMS.find((x) => x.id === screen.roomId);
      estado.pending = { seed: res.seed, screen, cost: Number(room?.floorRules?.[screen.floor ?? 0]?.staminaCost ?? room?.staminaCost) || 0, boosted: contextOf("daily")?.boostedMap?.roomId === screen.roomId };
    }
    const ended = board.openRewards === true || ["victory", "defeat"].includes(contextOf("gameTimer")?.state) || !board.gameStarted && board.mode === "autoplay";
    if (estado.pending && ended) commitBattle();
  }
  function commitBattle() {
    const { seed, screen, cost, boosted } = estado.pending;
    estado.pending = null;
    tally.fights++;
    if (screen.victory) tally.wins++;
    const drop = screen.victory && screen.monsterDrop ? screen.monsterDrop : null;
    const genes = drop?.genes ? genesOf(drop.genes) : null;
    data.batalhas.push({
      k: seed,
      t: Date.now(),
      m: screen.roomId,
      f: screen.floor ?? 0,
      b: boosted ? 1 : 0,
      w: screen.victory ? 1 : 0,
      tk: screen.gameTicks ?? null,
      c: cost,
      x: screen.expReward || 0,
      o: screen.loot?.goldAmount || 0,
      ...drop && { d: { g: drop.gameId, q: genes, s: drop.shiny ? 1 : 0 } },
      ...screen.victory && screen.equipDrop && { e: [screen.equipDrop.gameId, screen.equipDrop.tier ?? 0, screen.equipDrop.stat ?? ""] },
      ...screen.loot?.droppedItems?.length && { i: screen.loot.droppedItems.map((x) => [x.tooltipKey ?? "?", x.rarityLevel ?? 0, x.amount ?? 1]) }
    });
    saveData();
    const where = roomName(screen.roomId) + (boosted ? " (boosted)" : "");
    if (drop?.shiny) log("SHINY! Caiu " + speciesName(drop) + " shiny " + (genes ?? "?") + "% em " + where + "!", "good");
    const equip = screen.victory && screen.equipDrop;
    const got = [
      "+" + big(screen.expReward || 0) + " de XP",
      screen.loot?.goldAmount && screen.loot.goldAmount + " gold",
      drop && "criatura " + creatureText({ ...drop, ...drop.genes, tier: drop.tier ?? 0 }),
      equip && "item " + itemName(equip),
      ...(screen.loot?.droppedItems || []).map((x) => stockText(x.tooltipKey ?? "?", x.amount ?? 1, x.rarityLevel))
    ].filter(Boolean);
    if (screen.victory) log("Venceu " + where + ": " + got.join(", ") + ".", genes >= 70 || equip ? "good" : "");
    else log("Perdeu em " + where + ".", "warn");
    if (screen.equipContainerIsFull) log("Arsenal cheio: os itens novos estão se perdendo.", "bad");
    if (screen.monsterContainerIsFull) log("Bestiário cheio: as criaturas novas estão se perdendo. Venda ou use algumas.", "bad");
    notify("batalha");
  }
  function seenIn(roomId, stats = roomStats()) {
    const today = contextOf("daily")?.boostedMap?.roomId === roomId ? stats.get(roomId + "*") : null;
    return today?.wins ? today : stats.get(roomId);
  }
  function roomStats() {
    const map = /* @__PURE__ */ new Map();
    for (const b of data.batalhas) {
      const key = b.m + (b.b ? "*" : "") + (b.f ? "^" + b.f : "");
      const s = map.get(key) || { id: b.m, floor: b.f || 0, boosted: !!b.b, n: 0, wins: 0, xp: 0, xpWon: 0, gold: 0, stamina: 0, drops: 0 };
      s.n++;
      s.wins += b.w;
      s.xp += b.x;
      s.xpWon += b.w ? b.x : 0;
      s.gold += b.o;
      s.stamina += b.c;
      s.drops += b.d ? 1 : 0;
      map.set(key, s);
    }
    return map;
  }
  var DATA_KEY, MAX_BATTLES, MAX_EVENTS, data, tally;
  var init_batalhas = __esm({
    "mod/src/historico/batalhas.js"() {
      init_avisos();
      init_constantes();
      init_estado();
      init_formato();
      init_jogo();
      init_registro();
      DATA_KEY = STORE_KEY + "-dados";
      MAX_BATTLES = 2e3;
      MAX_EVENTS = 1e3;
      data = (() => {
        try {
          const saved = JSON.parse(localStorage.getItem(DATA_KEY));
          if (Array.isArray(saved?.batalhas) && Array.isArray(saved?.eventos)) return { batalhas: saved.batalhas, eventos: saved.eventos };
        } catch (_) {
        }
        return { batalhas: [], eventos: [] };
      })();
      tally = { fights: 0, wins: 0 };
    }
  });

  // mod/src/nucleo/regras.js
  function setBlocked(mode, action, on) {
    if (mode === "masterizar" && action === "dice") cfg.diceCopies = Number(!on);
    else cfg.blocked = [...list().filter((x) => x !== mode + ":" + action), ...on ? [mode + ":" + action] : []].join(",");
  }
  function guard(procedure, json, byHand) {
    if (byHand || FREE.test(procedure)) return;
    if (!SPENDS[procedure]) throw new Halt("Isto só pode ser feito quando você clica. Não gastei nada.");
    const action = SPENDS[procedure](json);
    if (action && !can(action)) throw new Halt(MODES[modeNow()] + " está proibido de " + ACTIONS[action] + ". Não gastei nada. A lista fica em Bot > O que não pode.");
  }
  var MODES, ACTIONS, modeNow, list, blocked, can, blockedText, SPENDS, FREE;
  var init_regras = __esm({
    "mod/src/nucleo/regras.js"() {
      init_config();
      init_erros();
      init_estado();
      MODES = { livre: "Batalha normal", upar: "Upar", masterizar: "Masterizar", farmar: "Farmar", zerar: "Zerar mapas", conta: "Evoluir a conta" };
      ACTIONS = { dice: "usar dados", evolve: "consumir cópias", sell: "vender criaturas", squeeze: "espremer amarelas", potion: "beber poção", open: "abrir pergaminhos", fuse: "juntar pergaminhos", care: "mexer na creche" };
      modeNow = () => estado.busy && estado.task?.epoch === estado.epoch && (estado.task?.mode ?? estado.task?.goal?.kind) || "livre";
      list = () => cfg.blocked.split(",").filter(Boolean);
      blocked = (mode, action) => mode === "masterizar" && action === "dice" ? !cfg.diceCopies : list().includes(mode + ":" + action);
      can = (action) => !blocked(modeNow(), action) && !(action === "dice" && modeNow() === "masterizar" && !estado.farming);
      blockedText = (mode) => Object.keys(ACTIONS).filter((action) => blocked(mode, action)).map((action) => ACTIONS[action]).join(", ");
      SPENDS = {
        "inventory.diceManipulator": () => "dice",
        "inventory.upgradeMonsterTier": (x) => ["masterizar", "conta"].includes(modeNow()) && x.upgradingMonsterId === estado.farming ? null : "evolve",
        "game.sellMonster": () => "sell",
        "inventory.monsterSqueezer": () => "squeeze",
        "inventory.staminaPotion": () => "potion",
        "inventory.summonScroll": () => "open",
        "inventory.useGenie": () => "fuse",
        "inventory.fuseSummonScrolls": () => "fuse",
        "inventory.levelUpAtDaycare": () => "care",
        "inventory.removeFromDaycare": () => "care",
        "inventory.addToDaycare": () => "care"
      };
      FREE = /^(quest\.|account\.redeemPlayerLevelReward$)/;
    }
  });

  // mod/src/nucleo/servidor.js
  async function pedir(procedure, json, mine, vazio) {
    while (Date.now() < estado.nextCallAt) {
      await sleep(Math.min(200, estado.nextCallAt - Date.now()));
      checkEpoch(mine);
    }
    checkEpoch(mine);
    if (humanCheckVisible()) throw new Halt("Verificação humana na tela. Resolva você mesmo.");
    estado.nextCallAt = Date.now() + API_GAP_MS;
    let response;
    let body;
    try {
      response = await fetch("/api/trpc/" + procedure + "?batch=1", {
        method: "POST",
        credentials: "include",
        headers: { "content-type": "application/json", "X-Game-Version": String(globalThis.state?.GAME_VERSION ?? "1") },
        body: JSON.stringify({ 0: json === void 0 ? { json: null, meta: { values: ["undefined"] } } : { json } })
      });
      body = await response.json().catch(() => null);
    } catch (_) {
      throw new Halt("Falha de rede. Recarregue o jogo para conferir o que aconteceu.");
    }
    if (response.status === 429) {
      estado.nextCallAt = Date.now() + 6e4;
      throw new Halt("O jogo pediu para ir mais devagar (429). Espere um minuto.");
    }
    const data2 = body?.[0]?.result?.data?.json;
    if (!response.ok || body?.[0]?.error || data2 == null && !(vazio && body?.[0]?.result)) {
      const why = body?.[0]?.error?.json?.message;
      throw Object.assign(new Halt("O jogo recusou o pedido" + (why ? ": " + String(why).slice(0, 80) : " (" + response.status + ")") + "."), { recusado: true });
    }
    return data2 ?? {};
  }
  function changed({ monsters = [], equips = [], free, equal = whole }) {
    const { p, touched } = account;
    const used = /* @__PURE__ */ new Set();
    if (free) {
      for (const list2 of Object.values(p.boardConfigs || {})) for (const b of list2 || []) used.add(b?.monsterId).add(b?.equipId);
      for (const d of p.daycareSlots || []) used.add(d?.monsterId);
      for (const m of p.monsters) used.add(m.equipId);
    }
    const differs = (list2, there, test) => list2.some((id) => {
      if (touched.has(id)) return false;
      const now = there.find((x) => x.id === id);
      return !now || used.has(id) || !test(now);
    });
    return differs(monsters, p.monsters, (now) => equal(now, player().monsters.find((m) => m.id === now.id) || {})) || differs(equips, p.equips, () => true);
  }
  async function api(procedure, json, mine, { vazio = false } = {}) {
    guard(procedure, json, !!mine?.byHand);
    const target2 = DESTROYS[procedure]?.(json);
    if (target2) {
      const old = !account || Date.now() - account.at > FRESH_MS;
      if (old || changed(target2)) {
        const p = (await pedir("game.loadSession", void 0, mine)).player;
        account = Array.isArray(p?.monsters) && Array.isArray(p.equips) ? { p, at: Date.now(), touched: /* @__PURE__ */ new Set() } : null;
        if (!account) throw new Halt("Não consegui conferir a conta antes de gastar. Recarregue o jogo.");
        if (changed(target2)) throw new Halt("Isto mudou em outro aparelho ou aba. Não gastei nada: recarregue a página do jogo para atualizar.");
      }
    }
    const reply = await pedir(procedure, json, mine, vazio);
    if (target2) for (const x of [...target2.monsters || [], ...target2.equips || [], ...target2.also || []]) account.touched.add(x);
    return reply;
  }
  var FRESH_MS, same, whole, DESTROYS, account;
  var init_servidor = __esm({
    "mod/src/nucleo/servidor.js"() {
      init_erros();
      init_constantes();
      init_estado();
      init_jogo();
      init_regras();
      init_tarefas();
      FRESH_MS = 12e4;
      same = (keys) => (a, b) => keys.every((k) => (a[k] || 0) === (b[k] || 0));
      whole = same([...GENES, "tier", "exp", "locked", "equipId"]);
      DESTROYS = {
        "game.sellMonster": (id) => ({ monsters: [id], free: true }),
        "inventory.monsterSqueezer": (ids) => ({ monsters: ids, free: true }),
        "inventory.upgradeMonsterTier": (x) => ({ monsters: x.sacrificingMonsterIds, free: true, also: [x.upgradingMonsterId] }),
        "inventory.diceManipulator": (x) => ({ monsters: [x.monsterId], equal: same([...GENES, "tier", "locked"]) }),
        "inventory.forgeEquips": (x) => ({ equips: [x.equipA, x.equipB] }),
        "game.equipsToDust": (ids) => ({ equips: ids, free: true })
      };
      account = null;
    }
  });

  // mod/src/inventario/vaga-creche.js
  function putSlot(reply) {
    const slot = reply.updatedSlot || reply.slotAddedTo;
    const m = reply.nextMonster || reply.removedMonster;
    if (!slot) throw new Halt("Resposta inesperada da creche. Recarregue o jogo.");
    updatePlayer((prev) => ({
      ...prev,
      daycareSlots: prev.daycareSlots.map((x) => x.id === slot.id ? slot : x),
      monsters: m ? prev.monsters.map((x) => x.id === m.id ? { ...x, ...m } : x) : prev.monsters
    }));
  }
  async function takeOut(id, mine) {
    const slot = (player().daycareSlots || []).find((x) => x?.monsterId != null && String(x.monsterId) === String(id));
    if (!slot) return;
    const m = player().monsters.find((x) => x.id === id);
    putSlot(await api("inventory.removeFromDaycare", { slotId: slot.id }, mine));
    act("creche", "Creche: " + speciesName(m) + " saiu para lutar, porque você a escolheu.", { m });
  }
  var init_vaga_creche = __esm({
    "mod/src/inventario/vaga-creche.js"() {
      init_batalhas();
      init_erros();
      init_jogo();
      init_servidor();
    }
  });

  // mod/src/batalha/autoplay.js
  function battleBlocker(s) {
    if (humanCheckVisible()) return "Há uma verificação humana na tela. Resolva você mesmo.";
    if (!s) return "Estado do jogo indisponível.";
    if (estado.testing) return "Aguarde o fim do teste no sandbox.";
    if (!["sandbox", "manual", "autoplay"].includes(s.mode)) return "Modo de jogo desconhecido.";
    if (s.fighting || sessionActive(s)) return "Já existe uma batalha em andamento.";
    if (!s.allies) return "Coloque suas criaturas no mapa antes.";
    if (s.mode !== "sandbox") {
      if (cfg.battleReserve > 0 && (s.stamina === null || s.cost === null)) return "Não consegui ler a stamina para garantir a reserva.";
      if (s.stamina !== null && s.cost !== null && s.stamina - s.cost < cfg.battleReserve) return "A stamina ficaria abaixo da reserva.";
    }
    if (s.mode === "autoplay" && window.AutoplayManager?.isControlledByOther?.(OWNER)) return "Outro mod está controlando o autoplay.";
    if (!findStart()) return "Botão Start/Iniciar não encontrado ou desativado.";
    return null;
  }
  function endBattle(text, level2) {
    if (run.control) window.AutoplayManager?.releaseControl?.(OWNER);
    Object.assign(run, { phase: "idle", mode: null, control: false, until: null });
    log(text, level2);
  }
  async function startBattle(until = null, max = Infinity) {
    if (run.phase !== "idle") return;
    const s = readState();
    const problem = battleBlocker(s);
    if (problem) return log(problem, "bad");
    if (s.mode === "autoplay" && window.AutoplayManager?.requestControl) {
      if (!window.AutoplayManager.requestControl(OWNER)) return log("Outro mod está controlando o autoplay.", "bad");
      run.control = true;
    }
    Object.assign(run, { phase: "starting", mode: s.mode, fresh: false, last: null, runs: 0 });
    run.until = until;
    run.max = Math.min(cfg.battleMax, max);
    findStart().click();
    const deadline = Date.now() + WAIT_MS;
    while (Date.now() < deadline) {
      await sleep(100);
      if (run.phase !== "starting") return;
      const now = readState();
      if (now && (now.fighting || sessionActive(now))) {
        run.phase = "watching";
        return log(s.mode === "autoplay" ? "Autoplay iniciado." : "Batalha iniciada (" + s.mode + ").", "good");
      }
    }
    endBattle("Cliquei em Start, mas o jogo não iniciou. Não vou repetir.", "bad");
  }
  async function stopBattle(reason) {
    if (run.phase === "stopping") return;
    run.phase = "stopping";
    const begin2 = Date.now();
    let clicked = false;
    while (Date.now() - begin2 < WAIT_MS) {
      const s = readState();
      if (s && s.mode !== "autoplay") return endBattle(reason + (s.fighting ? " A batalha atual termina sozinha." : ""), "warn");
      if (s) countRuns(s);
      if (s && !sessionActive(s) && (clicked || Date.now() - begin2 > 1500)) return endBattle(reason, "warn");
      if (s && sessionActive(s) && !clicked) {
        const pause2 = findPause();
        if (pause2) {
          pause2.click();
          clicked = true;
        }
      }
      await sleep(100);
      if (run.phase !== "stopping") return;
    }
    endBattle("NÃO CONSEGUI PAUSAR o autoplay. Pause pelo botão do próprio jogo.", "bad");
  }
  function countRuns(s) {
    if (s.mode === "autoplay" && s.runs > run.runs) {
      estado.battles += s.runs - run.runs;
      run.runs = s.runs;
    }
  }
  function watchBattle(s) {
    if (run.phase !== "watching") return;
    if (!s) return stopBattle("Estado do jogo sumiu.");
    countRuns(s);
    if (s.mode !== run.mode) return endBattle("Você trocou o modo de jogo. Parei de acompanhar.", "warn");
    if (s.mode !== "autoplay") {
      if (s.result === "initial") run.fresh = true;
      if (!s.fighting || s.rewards || run.fresh && s.result !== "initial") {
        run.last = s.result;
        estado.battles++;
        endBattle("Batalha encerrada: " + ({ victory: "vitória", defeat: "derrota" }[s.result] || "sem resultado") + ".", "good");
      }
      return;
    }
    if (sessionActive(s) && run.until?.()) return stopBattle("Meta atingida.");
    if (!sessionActive(s)) return endBattle("Autoplay encerrado pelo jogo após " + s.runs + " batalha(s).", "warn");
    if (s.runs >= run.max || s.runs === run.max - 1 && s.fighting && s.result === "initial" && s.tick >= 16) return stopBattle("Limite de " + run.max + " batalha(s).");
    if (cfg.battleReserve > 0 && (s.stamina === null || s.cost === null)) return stopBattle("Leitura de stamina perdida.");
    if (s.stamina !== null && s.cost !== null && cfg.battleReserve > 0 && s.stamina - s.cost < cfg.battleReserve) return stopBattle("Reserva de stamina.");
  }
  var init_autoplay = __esm({
    "mod/src/batalha/autoplay.js"() {
      init_config();
      init_constantes();
      init_estado();
      init_jogo();
      init_registro();
      init_tarefas();
    }
  });

  // mod/src/batalha/sandbox.js
  function checkSandbox(roomId, mine) {
    checkEpoch(mine);
    if (humanCheckVisible()) throw new Halt("Verificação humana na tela. Resolva você mesmo.");
    if (contextOf("board")?.mode !== "sandbox" || roomNow()?.id !== roomId) throw new Halt("O mapa ou o modo de jogo mudou. Parei o teste.");
  }
  function setupTeam(team, floor = 0) {
    updateBoard((prev) => ({ ...prev, floor }));
    globalThis.state.board.send({
      type: "autoSetupBoard",
      setup: team.criaturas.map((c, i) => ({ monsterId: c.id, equipId: c.item?.id ?? null, tileIndex: team.casas[i] }))
    });
    const placed = (contextOf("board")?.boardConfig || []).filter((b) => b.type === "player");
    const ok = placed.length === team.criaturas.length && team.criaturas.every((c, i) => placed.some((b) => String(b.databaseId) === String(c.id) && b.tileIndex === team.casas[i]));
    if (!ok) throw new Halt("O jogo não aceitou o time nas casas sugeridas.");
  }
  async function sandboxBattle(roomId, mine) {
    const seed = Math.floor(Math.random() * 2147483647);
    checkSandbox(roomId, mine);
    updateBoard((prev) => prev.mode === "sandbox" ? { ...prev, customSandboxSeed: seed, gameStarted: true } : prev);
    const deadline = Date.now() + TEST_TIMEOUT_MS;
    let fresh = false;
    try {
      while (Date.now() < deadline) {
        await sleep(100);
        checkSandbox(roomId, mine);
        const t = contextOf("gameTimer");
        if (t?.state === "initial") fresh = true;
        else if (fresh && t) return { seed, vitoria: t.state === "victory", ticks: t.currentTick ?? null, nota: t.readableGrade ?? null, rank: t.rankPoints ?? null };
        if (contextOf("board")?.gameStarted !== true) throw new Halt("A batalha foi interrompida no jogo. Parei o teste.");
      }
      throw new Halt("A batalha não terminou a tempo.");
    } finally {
      updateBoard((prev) => prev.mode === "sandbox" ? { ...prev, gameStarted: false } : prev);
    }
  }
  async function testTeams(mapName, teams, report, mine) {
    const s = readState();
    const room = roomNow();
    if (humanCheckVisible()) throw new Halt("Há uma verificação humana na tela. Resolva você mesmo.");
    if (!s || !room) throw new Halt("Estado do jogo indisponível.");
    if (!hasFlag("sandbox")) throw new Halt("Sua conta ainda não tem o sandbox do jogo.");
    if (s.map !== mapName) throw new Halt("Volte para o mapa " + mapName + " ou calcule de novo.");
    if (s.fighting || sessionActive(s) || run.phase !== "idle") throw new Halt("Termine a batalha atual antes.");
    const { mode, floor, boardConfig, customSandboxSeed } = contextOf("board");
    estado.testing = true;
    notify("mudou");
    try {
      if (mode !== "sandbox") globalThis.state.board.send({ type: "setPlayMode", mode: "sandbox" });
      for (const [i, team] of teams.entries()) {
        const results = [];
        for (let n = 1; n <= TEST_RUNS; n++) {
          report(i, "batalha " + n + " de " + TEST_RUNS + "...");
          checkSandbox(room.id, mine);
          setupTeam(team);
          await sleep(300);
          const result = await sandboxBattle(room.id, mine);
          results.push(result);
          const bate = engineAgrees(room.id, team, result);
          if (bate === false) log("O motor deu um resultado diferente do jogo nesta batalha.", "warn");
          testResults.push({ mapa: mapName, time: team.criaturas, casas: team.casas, ...result, bate });
        }
        const won = results.filter((x) => x.vitoria);
        const ticks = won.map((x) => x.ticks).filter(Number.isFinite);
        const ranks = won.map((x) => x.rank).filter(Number.isFinite);
        const text = "venceu " + won.length + " de " + TEST_RUNS + (ranks.length ? ", rank " + Math.min(...ranks) + (Math.max(...ranks) > Math.min(...ranks) ? " a " + Math.max(...ranks) : "") : "") + (ticks.length ? ", " + Math.round(ticks.reduce((a, b) => a + b, 0) / ticks.length) + " ticks em média" : "");
        report(i, text, won.length === TEST_RUNS);
        log("Sandbox, " + mapName + ", " + (i + 1) + "º time: " + text + ".", won.length ? "good" : "warn");
      }
    } finally {
      estado.testing = false;
      if (roomNow()?.id === room.id && contextOf("board").mode === "sandbox") {
        updateBoard((prev) => ({ ...prev, gameStarted: false, mode, floor, boardConfig, customSandboxSeed }));
      }
    }
  }
  var TEST_RUNS, TEST_TIMEOUT_MS;
  var init_sandbox = __esm({
    "mod/src/batalha/sandbox.js"() {
      init_erros();
      init_times();
      init_avisos();
      init_estado();
      init_jogo();
      init_registro();
      init_tarefas();
      TEST_RUNS = 3;
      TEST_TIMEOUT_MS = 3e5;
    }
  });

  // mod/src/inventario/pocoes.js
  function nextPotion() {
    for (let tier = 1; tier <= cfg.potionMaxTier; tier++) if (stock("stamina" + tier) > cfg.potionKeep) return tier;
    return cfg.supremeLeft > 0 && stock("stamina" + SUPREME) > 0 ? SUPREME : null;
  }
  async function drinkPotion(mine) {
    const tier = nextPotion();
    if (!tier) throw new Halt("Sem poções dentro das suas regras.");
    const data2 = await api("inventory.staminaPotion", { rarity: tier, amount: 1 }, mine);
    estado.nextCallAt = Date.now() + POTION_GAP_MS;
    updatePlayer((prev) => {
      const next = applyInventory(prev, data2.inventoryDiff, data2.questLogDiff);
      if (data2.nextStaminaWillBeFullAt) next.staminaWillBeFullAt = data2.nextStaminaWillBeFullAt;
      if (Number.isFinite(Number(data2.staminaExcessMsDiff))) {
        next.staminaExcessMs = Math.max(0, (prev.staminaExcessMs || 0) + Number(data2.staminaExcessMsDiff));
      }
      return next;
    });
    count.potion++;
    if (tier === SUPREME) {
      cfg.supremeLeft = Math.max(0, cfg.supremeLeft - 1);
      saveConfig();
    }
    act("poção", "Poção " + POTION_NAMES[tier] + " usada" + (data2.pointsRestored ? ": +" + data2.pointsRestored + " de stamina" : "") + ". Restam " + stock("stamina" + tier) + (tier === SUPREME ? ", e posso usar mais " + cfg.supremeLeft : "") + ".");
  }
  var SUPREME;
  var init_pocoes = __esm({
    "mod/src/inventario/pocoes.js"() {
      init_erros();
      init_config();
      init_constantes();
      init_estado();
      init_jogo();
      init_batalhas();
      init_servidor();
      SUPREME = 5;
    }
  });

  // mod/src/treino/maestria.js
  function mastery(m, inUse = inUseIds(player())) {
    const sim = engine();
    const tier = m.tier ?? 0;
    if (tier > 4 || genesOf(m) === null) return null;
    const utils = globalThis.state.utils;
    const goalExp = utils.expAtLevel(sim.caps[tier]);
    const expLeft = Math.max(0, goalExp - m.exp);
    const plan2 = { m, tier, level: utils.expToCurrentLevel(m.exp), cap: sim.caps[tier], expLeft, rarity: 0, need: 0, copies: [] };
    if (tier < 4) {
      plan2.rarity = tier + 2;
      plan2.need = 5 - tier;
      plan2.copies = copiesOf(m, plan2.rarity, inUse).slice(0, plan2.need);
    }
    plan2.missing = plan2.need - plan2.copies.length;
    plan2.done = tier === 4 && !expLeft;
    plan2.ready = tier < 4 && !expLeft && !plan2.missing;
    plan2.effort = (expLeft / 1e5 + plan2.missing * COPY_EFFORT[plan2.rarity]) * (complete(m) ? 0.3 : 1);
    return plan2;
  }
  function masteryList({ shinies = false } = {}) {
    const p = player();
    const inUse = inUseIds(p);
    const main = /* @__PURE__ */ new Map();
    const rank = (m) => (m.tier ?? 0) * 1e10 + (complete(m) ? 1e9 : 0) + m.exp + genesOf(m);
    for (const m of p.monsters) if (genesOf(m) !== null && !((m.tier ?? 0) > 4) && !(main.has(m.gameId) && rank(main.get(m.gameId)) >= rank(m))) main.set(m.gameId, m);
    const plans = (list2) => list2.map((m) => mastery(m, inUse)).filter((x) => x && !x.done).sort((a, b) => a.effort - b.effort || genesOf(b.m) - genesOf(a.m));
    return [...plans([...main.values()]), ...shinies ? plans(p.monsters.filter((m) => m.shiny && main.get(m.gameId) !== m)) : []];
  }
  function copiesToTop(plan2) {
    let sum = -plan2.copies.length;
    for (let t = plan2.tier; t < 4; t++) sum += 5 - t;
    return sum;
  }
  function missingText(x) {
    if (x.done) return "já está no máximo antes de despertar";
    if (x.ready) return "PRONTA para o tier " + (x.tier + 1);
    const parts = [];
    if (x.expLeft) parts.push(shortExp(x.expLeft) + " de XP até o nível " + x.cap);
    if (x.missing) parts.push(x.missing + " cópia(s) " + RARITY_NAMES[x.rarity]);
    return "falta " + parts.join(" e ");
  }
  async function upgradeTier(id, ids, mine) {
    const m = player().monsters.find((x) => x.id === id);
    const plan2 = m && mastery(m);
    if (!plan2?.ready || plan2.copies.map((x) => x.id).join() !== ids.join()) throw new Halt("Suas criaturas mudaram. Abra a janela de novo.");
    const consumed = plan2.copies;
    const data2 = await api("inventory.upgradeMonsterTier", { upgradingMonsterId: id, sacrificingMonsterIds: ids }, mine);
    if (!Array.isArray(data2.sacrificedIds) || data2.nextTier == null) throw new Halt("Resposta inesperada. Recarregue o jogo para conferir.");
    updatePlayer((prev) => ({
      ...prev,
      gold: (prev.gold || 0) + Number(data2.goldDiff || 0),
      monsters: prev.monsters.filter((x) => !data2.sacrificedIds.includes(x.id)).map((x) => x.id === id ? { ...x, tier: data2.nextTier } : x),
      questLog: { ...prev.questLog, ...data2.questLogDiff }
    }));
    for (const x of consumed) if (data2.sacrificedIds.includes(x.id)) act("consumo", "Consumiu " + creatureText(x) + " para subir " + speciesName(m) + " ao tier " + data2.nextTier + ".", { m: x, level: "" });
    act("tier", speciesName(m) + " subiu para o tier " + data2.nextTier + "! Novo nível máximo: " + (engine().caps[data2.nextTier] ?? "?") + "." + (Number(data2.goldDiff) < 0 ? " Custou " + -data2.goldDiff + " gold." : ""), { m });
  }
  var COPY_EFFORT, complete, copiesOf, title, planOf;
  var init_maestria = __esm({
    "mod/src/treino/maestria.js"() {
      init_erros();
      init_motor();
      init_batalhas();
      init_config();
      init_constantes();
      init_formato();
      init_jogo();
      init_servidor();
      COPY_EFFORT = [0, 1, 2, 5, 12, 30];
      complete = (m) => genesOf(m) === 100;
      copiesOf = (m, rarity, inUse = inUseIds(player())) => player().monsters.filter((x) => x.gameId === m.gameId && x.id !== m.id && !((x.tier ?? 0) > 4) && genesOf(x) !== null && engine().rarity(genesOf(x)) === rarity && !(m.shiny && ((x.tier ?? 0) > (m.tier ?? 0) || x.exp > m.exp)) && // a shiny nunca consome a que está mais avançada que ela
      genesOf(x) < cfg.protectGenes && !x.locked && !x.shiny && !isGazer(x) && !x.equipId && !(Number(x.exp) >= MAX_SELL_EXP) && !inUse.has(String(x.id))).sort((a, b) => genesOf(a) - genesOf(b));
      title = (x) => speciesName(x.m) + (x.m.shiny ? " SHINY" : "") + " nv " + x.level + " ★" + x.tier + " (" + genesOf(x.m) + "%)";
      planOf = (id) => {
        const m = player()?.monsters.find((x) => x.id === id);
        return m ? mastery(m) : null;
      };
    }
  });

  // mod/src/inventario/dados-stats.js
  function rollOdds(dice) {
    for (let n = rollCache.length; n <= dice; n++) {
      const next = Array(20 * n + 1).fill(0);
      rollCache[n - 1].forEach((p, sum) => {
        for (let k = 1; k <= 20; k++) next[sum + k] += p / 20;
      });
      rollCache[n] = next;
    }
    return rollCache[dice];
  }
  function bestRoll(m, lo, hi, tiers, chosen) {
    const genes = GENES.map((g) => ({ g, v: m[g] })).sort((a, b) => a.v - b.v);
    const total = genesOf(m);
    let best = null;
    for (const tier of tiers) {
      const have2 = stock("diceManipulator" + tier);
      if (!have2) continue;
      const n = dicePower(tier);
      const picked = chosen ? genes.filter((x) => chosen.includes(x.g)) : total > hi ? genes.slice(-n) : genes.slice(0, n);
      const kept = total - picked.reduce((sum, x) => sum + x.v, 0);
      const chance = range(n, lo - kept, hi - kept);
      const better = range(n, total + 1 - kept, 100);
      if (chance > 0 && !(best && best.chance * best.have >= chance * have2)) best = { tier, stats: picked.map((x) => x.g), chance, better, have: have2 };
    }
    return best;
  }
  async function rollOnce(m, roll, mine, quiet) {
    const reply = await api("inventory.diceManipulator", { rarity: roll.tier, manipStats: roll.stats, monsterId: m.id }, mine);
    const next = reply.manipulatingMonster;
    if (!next || next.id !== m.id || genesOf(next) === null) throw new Halt("Resposta inesperada do dado. Recarregue o jogo.");
    updatePlayer((prev) => ({ ...applyInventory(prev, reply.inventoryDiff, reply.questLogDiff), monsters: prev.monsters.map((x) => x.id === m.id ? { ...x, ...next } : x) }));
    count.dice++;
    const after = { ...m, ...next };
    if (!quiet) act("dado", "Dado " + DICE_NAMES[roll.tier] + " em " + speciesName(m) + ": genes de " + genesOf(m) + "% para " + genesOf(after) + "% (" + roll.stats.map((g) => GENE_NAMES[g] + " " + m[g] + "→" + after[g]).join(", ") + ").", { m: after, level: "" });
    return after;
  }
  async function rollSingle(id, tier, stats, mine) {
    const before = player().monsters.find((x) => String(x.id) === String(id));
    if (!canRoll(before)) throw new Halt("Esta criatura não pode ser rolada agora.");
    if (!stock("diceManipulator" + tier)) throw new Halt("Acabaram os dados deste tipo.");
    return { before, after: await rollOnce(before, { tier, stats }, mine), tier, stats };
  }
  async function rollUntil(id, lo, hi, tiers, max, mine, { allowed = () => true, onRoll, chosen, quiet } = {}) {
    let used = 0;
    for (; ; ) {
      const m = player().monsters.find((x) => x.id === id);
      const genes = m && genesOf(m);
      if (!canRoll(m)) throw new Halt("A criatura mudou no meio. Parei de usar dados.");
      if (genes >= lo && genes <= hi) return { used, done: true, genes };
      if (!allowed(m)) return { used, done: false, kept: true, genes };
      if (used >= max) return { used, done: false, genes, why: "Limite de " + max + " dados atingido." };
      const roll = bestRoll(m, lo, hi, tiers, chosen);
      if (!roll) return { used, done: false, genes, why: "Acabaram os dados que servem." };
      const after = await rollOnce(m, roll, mine, quiet);
      used++;
      onRoll?.({ before: m, after, tier: roll.tier, stats: roll.stats });
    }
  }
  function dicePerCopy(rarity) {
    const typical = { ...Object.fromEntries(GENES.map((g) => [g, 8])), exp: 0 };
    const roll = bestRoll(typical, RARITY_FROM[rarity], rarityTop(rarity), copyTiers());
    return roll ? 1 / roll.chance : null;
  }
  function diceFits(plan2, max) {
    const roll = copyTiers().length && bestRoll(rollable(plan2)[0] ?? { ...Object.fromEntries(GENES.map((g) => [g, 8])) }, RARITY_FROM[plan2.rarity], rarityTop(plan2.rarity), copyTiers());
    return !!roll && plan2.missing / roll.chance <= Math.min(max, roll.have);
  }
  function rollable(plan2) {
    if (plan2.tier >= 4 || !diceOn()) return [];
    const inUse = inUseIds(player());
    const free = player().monsters.filter((x) => x.gameId === plan2.m.gameId && x.id !== plan2.m.id && canRoll(x) && !x.equipId && !((x.tier ?? 0) > 0) && genesOf(x) < cfg.protectGenes && genesOf(x) <= genesOf(plan2.m) && !(Number(x.exp) >= MAX_SELL_EXP) && !inUse.has(String(x.id)));
    const kept = /* @__PURE__ */ new Set();
    for (let tier = plan2.tier; tier < 4; tier++) free.filter((x) => rarityOf(genesOf(x)) === tier + 2).sort((a, b) => genesOf(a) - genesOf(b)).slice(0, 5 - tier).forEach((x) => kept.add(x.id));
    return free.filter((x) => !kept.has(x.id)).sort((a, b) => genesOf(b) - genesOf(a));
  }
  async function rollCopies(id, max, mine, { onRoll, onCopy } = {}) {
    const free = () => mine?.byHand || can("dice");
    let used = 0;
    let made = 0;
    try {
      for (; ; ) {
        const plan2 = planOf(id);
        const target2 = plan2?.missing ? rollable(plan2)[0] : null;
        if (!target2 || !copyTiers().length || used >= max || !free()) return used;
        const from = genesOf(target2);
        if (!estado.busy) estado.doing = "dados: " + speciesName(target2) + " até ficar " + RARITY_NAMES[plan2.rarity];
        const r = await rollUntil(target2.id, RARITY_FROM[plan2.rarity], rarityTop(plan2.rarity), copyTiers(), max - used, mine, { onRoll, quiet: true, allowed: (m) => free() && rollable(planOf(id)).some((x) => x.id === m.id) });
        used += r.used;
        const now = () => player().monsters.find((x) => x.id === target2.id) ?? target2;
        onCopy?.({ m: player().monsters.find((x) => x.id === target2.id) ?? target2, from, to: r.genes, used: r.used, how: r.kept ? "guardada" : r.done ? "pronta" : "faltou" });
        if (!free()) return used;
        if (r.kept) {
          act("dado", speciesName(target2) + " foi de " + from + "% para " + r.genes + "% (" + RARITY_NAMES[rarityOf(r.genes)] + ") com " + r.used + " dado(s). Guardei, porque serve para um tier mais alto.", { m: now() });
          continue;
        }
        if (!r.done) {
          act("dado", speciesName(target2) + " foi de " + from + "% para " + r.genes + "%, ainda sem ficar " + RARITY_NAMES[plan2.rarity] + ". " + r.why, { m: now(), level: "warn" });
          return used;
        }
        made++;
        act("dado", speciesName(target2) + " foi de " + from + "% para " + r.genes + "% (" + RARITY_NAMES[plan2.rarity] + ") com " + r.used + " dado(s).", { m: now() });
      }
    } finally {
      if (used) log("Dados: " + used + " usado(s), " + made + " cópia(s) pronta(s).");
    }
  }
  var rollCache, dicePower, range, canRoll, diceCloses, tiersUpTo, diceOn, copyTiers, rarityTop, bodiesMissing;
  var init_dados_stats = __esm({
    "mod/src/inventario/dados-stats.js"() {
      init_erros();
      init_batalhas();
      init_config();
      init_constantes();
      init_estado();
      init_jogo();
      init_regras();
      init_registro();
      init_servidor();
      init_maestria();
      rollCache = [[1]];
      dicePower = (tier) => 6 - tier;
      range = (dice, lo, hi) => rollOdds(dice).reduce((sum, p, i) => sum + (i >= lo && i <= hi ? p : 0), 0);
      canRoll = (m) => m && !m.shiny && !m.locked && !((m.tier ?? 0) > 4) && !m.awaken && genesOf(m) !== null && genesOf(m) < 100;
      diceCloses = (plan2, max) => rollable(plan2).length >= plan2.missing && diceFits(plan2, max);
      tiersUpTo = (n) => Array.from({ length: n }, (_, i) => i + 1);
      diceOn = () => !!cfg.diceCopies || modeNow() !== "masterizar" && can("dice");
      copyTiers = () => diceOn() && !estado.diceOver ? tiersUpTo(cfg.diceCopyTier).filter((t) => stock("diceManipulator" + t)) : [];
      rarityTop = (rarity) => Math.min(rarity === 5 ? 100 : RARITY_FROM[rarity] + 9, cfg.protectGenes - 1);
      bodiesMissing = (plan2) => Math.max(0, plan2.missing - (copyTiers().length ? rollable(plan2).length : 0));
    }
  });

  // mod/src/inventario/evolucao.js
  function evolveNext() {
    if (!can("evolve")) return null;
    const plans = masteryList({ shinies: true }).filter((x) => x.tier < 4 && !x.expLeft);
    return plans.find((x) => x.ready) || // Masterizando uma, os dados são dela: quem cuida deles é o próprio treino.
    !estado.farming && can("dice") && plans.find((x) => diceCloses(x, diceLeftAuto()) && !(Date.now() < evolveWait.get(x.m.id))) || null;
  }
  async function evolveOne({ m }, mine) {
    if (planOf(m.id)?.missing) {
      log("Evolução automática: usando dados nas repetidas de " + speciesName(m) + ". Para proibir: Bot > O que não pode.");
      await rollCopies(m.id, diceLeftAuto(), mine);
    }
    checkEpoch(mine);
    const plan2 = planOf(m.id);
    if (plan2?.ready) await upgradeTier(m.id, plan2.copies.map((x) => x.id), mine);
    else evolveWait.set(m.id, Date.now() + 6e5);
  }
  var evolveWait, diceLeftAuto;
  var init_evolucao = __esm({
    "mod/src/inventario/evolucao.js"() {
      init_dados_stats();
      init_config();
      init_estado();
      init_jogo();
      init_regras();
      init_registro();
      init_tarefas();
      init_maestria();
      evolveWait = /* @__PURE__ */ new Map();
      diceLeftAuto = () => cfg.diceMax - (count.dice - autoStart.dice);
    }
  });

  // mod/src/batalha/andares.js
  function reached(roomId) {
    const room = player()?.rooms?.[roomId];
    return room ? room.floor ?? 0 : -1;
  }
  var RED, TOP, floorName, hasFloors, ceiling, sealedChance;
  var init_andares = __esm({
    "mod/src/batalha/andares.js"() {
      init_jogo();
      RED = 11;
      TOP = 15;
      floorName = (floor) => "andar " + floor + " (" + (100 + 20 * floor) + "%)";
      hasFloors = () => hasFlagB("floors");
      ceiling = ({ room, boosted }) => boosted ? Math.max(0, reached(room.id)) : TOP;
      sealedChance = (floor, boosted) => floor < RED ? 0 : 0.02 * (floor - RED + 1) + (boosted ? 0.05 : 0);
    }
  });

  // mod/src/historico/chances.js
  function geneOdds(level2, boosted) {
    const best = boosted ? 5 : level2 < 30 ? 0 : Math.min(5, Math.floor((level2 - 30) / 5) + 1);
    if (geneTables[best]) return geneTables[best];
    let sum = [1];
    for (let n = 0; n < 5; n++) {
      const next = Array(sum.length + 20).fill(0);
      sum.forEach((p, total) => {
        for (let k = 1; k <= 20; k++) next[total + k] += p * (n < best ? 1 / 20 : (41 - 2 * k) / 400);
      });
      sum = next;
    }
    const byRarity = [0, 0, 0, 0, 0, 0];
    sum.forEach((p, total) => {
      byRarity[rarityOf(total)] += p;
    });
    return geneTables[best] = byRarity;
  }
  function dropRate() {
    const wins = data.batalhas.filter((b) => b.w && !(b.f >= RED));
    return wins.length >= 20 ? wins.filter((b) => b.d).length / wins.length : 1;
  }
  function dropSpots(gameId, rarity = null) {
    const { ROOMS, getBoardMonstersFromRoomId } = globalThis.state.utils;
    const boostedId = contextOf("daily")?.boostedMap?.roomId;
    const open = new Set(openRooms().map((x) => x.id));
    const rate = dropRate();
    const spots = [];
    for (const room of ROOMS || []) {
      if (room.type !== "single" || room.raid || !(room.staminaCost > 0)) continue;
      let pool;
      try {
        if (room.hidden?.(player())) continue;
        pool = getBoardMonstersFromRoomId(room.id).filter((v) => v.villain !== false);
      } catch (_) {
        continue;
      }
      const boosted = room.id === boostedId;
      const all = [...pool, ...room.extraMonsterDrops || []];
      const same2 = all.filter((v) => v.gameId === gameId);
      if (!same2.length) continue;
      const chance = rate * same2.reduce((sum, v) => sum + (rarity === null ? 1 : geneOdds(v.level || 0, boosted)[rarity]), 0) / all.length;
      if (chance > 0) spots.push({ room, open: open.has(room.id), boosted, chance, share: same2.length / all.length, perStamina: chance / room.staminaCost });
    }
    return spots.sort((a, b) => Number(b.open) - Number(a.open) || b.perStamina - a.perStamina);
  }
  function speciesIn(roomId) {
    const room = (globalThis.state.utils.ROOMS || []).find((r) => r.id === roomId);
    return new Set([...globalThis.state.utils.getBoardMonstersFromRoomId(roomId).filter((v) => v.villain !== false), ...room?.extraMonsterDrops || []].map((v) => v.gameId));
  }
  function openSpecies() {
    const all = /* @__PURE__ */ new Set();
    for (const room of openRooms()) try {
      for (const id of speciesIn(room.id)) all.add(id);
    } catch (_) {
    }
    return all;
  }
  var geneTables, SHINY;
  var init_chances = __esm({
    "mod/src/historico/chances.js"() {
      init_batalhas();
      init_andares();
      init_jogo();
      geneTables = [];
      SHINY = { battle: 1e-5, raid: 1e-4, scroll: 0.01 };
    }
  });

  // mod/src/inventario/venda.js
  function sellable(onlyIds, below = cfg.sellBelow) {
    const p = player();
    if (!p || !Array.isArray(p.monsters)) return [];
    const inUse = inUseIds(p);
    const best = /* @__PURE__ */ new Set();
    const bySpecies = /* @__PURE__ */ new Map();
    for (const m of p.monsters) if (genesOf(m) !== null) bySpecies.set(m.gameId, [...bySpecies.get(m.gameId) || [], m]);
    for (const list2 of bySpecies.values()) {
      list2.sort((a, b) => genesOf(b) - genesOf(a) || (b.exp || 0) - (a.exp || 0));
      list2.slice(0, cfg.sellKeep).forEach((m) => best.add(String(m.id)));
    }
    const reachable = cfg.sellRare ? null : openSpecies();
    const topped2 = new Set(p.monsters.filter((m) => (m.tier ?? 0) >= 4).map((m) => m.gameId));
    const rare = (m) => !!reachable?.size && genesOf(m) >= RARITY_FROM[2] && !reachable.has(m.gameId) && !topped2.has(m.gameId);
    const never = splitNames(cfg.sellNever);
    return p.monsters.filter((m) => {
      const id = String(m.id);
      const genes = genesOf(m);
      return m.id != null && genes !== null && genes < Math.min(below, cfg.protectGenes) && !m.locked && !m.shiny && !m.metadata?.shiny && !m.awaken && !m.awakened && !(Number(m.tier) >= 5) && !isGazer(m) && !m.equipId && !(Number(m.exp) >= MAX_SELL_EXP) && !inUse.has(id) && !best.has(id) && !rare(m) && !never.includes(speciesName(m).toLowerCase()) && (!onlyIds || onlyIds.has(id));
    });
  }
  async function sellCreatures(ids, limit2, mine, below, why) {
    let sold = 0;
    let gold = 0;
    try {
      for (const id of ids) {
        if (sold >= limit2) break;
        const monster = sellable(/* @__PURE__ */ new Set([id]), below)[0];
        if (!monster) continue;
        const data2 = await api("game.sellMonster", monster.id, mine);
        if (data2.goldValue == null) throw new Halt("Resposta inesperada na venda. Recarregue o jogo.");
        updatePlayer((prev) => ({
          ...prev,
          gold: (prev.gold || 0) + Number(data2.goldValue),
          monsters: prev.monsters.filter((m) => m.id !== monster.id),
          // Mantém a lista de vendidas do jogo, de onde dá para recomprar.
          ...Array.isArray(prev.soldMonsters) && { soldMonsters: [{ ...monster, soldAt: Date.now() }, ...prev.soldMonsters].slice(0, 100) }
        }));
        act("venda", "Vendeu " + creatureText(monster) + " por " + data2.goldValue + " gold" + (why ? ": " + why : "") + ".", { m: monster, gold: Number(data2.goldValue) });
        sold++;
        gold += Number(data2.goldValue);
      }
    } finally {
      count.sold += sold;
      count.gold += gold;
      if (sold > 1) log("Vendeu " + sold + " criaturas por " + gold + " gold no total.", "good");
    }
    return sold;
  }
  function herdNeeds() {
    const keep2 = /* @__PURE__ */ new Set();
    const mastered = /* @__PURE__ */ new Set();
    for (const m of player().monsters) if ((m.tier ?? 0) >= 4) mastered.add(m.gameId);
    const room = bestiary();
    const roomy = !room || room.size - room.have > 5;
    let plans;
    try {
      plans = masteryList({ shinies: true });
    } catch (_) {
      for (const m of player().monsters) if (!mastered.has(m.gameId) && genesOf(m) >= 50) keep2.add(String(m.id));
      return { keep: keep2, mastered };
    }
    for (const plan2 of plans) {
      if (plan2.tier >= 4) continue;
      mastered.delete(plan2.m.gameId);
      for (const c of plan2.copies) keep2.add(String(c.id));
      const wanted = plan2.m.id === estado.farming || complete(plan2.m);
      if ((plan2.tier || wanted || roomy && !plan2.expLeft) && plan2.missing && copyTiers().length) rollable(plan2).slice(0, plan2.missing).forEach((c) => keep2.add(String(c.id)));
    }
    return { keep: keep2, mastered };
  }
  function leftovers(plan2) {
    const sim = engine();
    const ids = new Set(player().monsters.filter((x) => x.gameId === plan2.m.gameId && x.id !== plan2.m.id && genesOf(x) !== null && genesOf(x) <= genesOf(plan2.m) && (plan2.tier >= 4 || sim.rarity(genesOf(x)) < plan2.rarity)).map((x) => String(x.id)));
    return sellable(ids, 101);
  }
  var init_venda = __esm({
    "mod/src/inventario/venda.js"() {
      init_erros();
      init_motor();
      init_batalhas();
      init_chances();
      init_dados_stats();
      init_config();
      init_constantes();
      init_estado();
      init_jogo();
      init_registro();
      init_servidor();
      init_maestria();
    }
  });

  // mod/src/treino/copias.js
  function copyCost(plan2) {
    const dice = copyTiers().length > 0;
    const spare = dice ? Math.min(plan2.missing, rollable(plan2).length) : 0;
    const [best] = dropSpots(plan2.m.gameId, dice ? null : plan2.rarity);
    if (!best?.open) return { dice, spare, best: null };
    const wins = Math.ceil((plan2.missing - spare) / best.chance);
    return { dice, spare, best, wins, stamina: wins * best.room.staminaCost };
  }
  function pathOf(plan2) {
    const { caps } = engine();
    const { expAtLevel } = globalThis.state.utils;
    return Array.from({ length: 5 - plan2.tier }, (_, i) => {
      const tier = plan2.tier + i;
      const xp = Math.max(0, expAtLevel(caps[tier]) - Math.max(plan2.m.exp, i ? expAtLevel(caps[tier - 1]) : 0));
      const need = tier < 4 ? 5 - tier : 0;
      return { tier, cap: caps[tier], xp, need, rarity: tier + 2, have: need ? Math.min(need, copiesOf(plan2.m, tier + 2).length) : 0 };
    });
  }
  function pathCost(plan2, withDice) {
    const saved = cfg.diceCopies;
    cfg.diceCopies = Number(withDice);
    try {
      const lack = pathOf(plan2).filter((x) => x.need > x.have).map((x) => ({ rarity: x.rarity, n: x.need - x.have }));
      const missing = lack.reduce((sum, x) => sum + x.n, 0);
      if (!missing) return { missing, room: null, wins: 0, stamina: 0, dice: 0 };
      let dice = 0;
      if (withDice) for (const x of lack) {
        const each = dicePerCopy(x.rarity);
        dice = each === null || dice === null ? null : dice + x.n * each;
      }
      const boosted = contextOf("daily")?.boostedMap?.roomId;
      const bodies = withDice ? Math.max(0, missing - rollable(plan2).length) : 0;
      const spots = dropSpots(plan2.m.gameId).filter((x) => x.open).map((x) => {
        const foes = globalThis.state.utils.getBoardMonstersFromRoomId(x.room.id).filter((v) => v.villain !== false && v.gameId === plan2.m.gameId);
        const color = (rarity) => foes.reduce((sum, v) => sum + geneOdds(v.level || 0, x.room.id === boosted)[rarity], 0) / (foes.length || 1);
        const wins = withDice ? bodies / x.chance : Math.max(...lack.map((l) => l.n / (x.chance * color(l.rarity))));
        return { room: x.room, wins: Math.ceil(wins), stamina: Math.ceil(wins) * x.room.staminaCost };
      }).filter((x) => Number.isFinite(x.wins)).sort((a, b) => a.stamina - b.stamina);
      return { missing, room: null, wins: null, stamina: bodies || !withDice ? null : 0, ...spots[0], dice: dice === null ? null : Math.ceil(dice) };
    } finally {
      cfg.diceCopies = saved;
    }
  }
  function closedText(gameId, rarity = null) {
    const closed = dropSpots(gameId, rarity).filter((x) => !x.open).slice(0, 3).map((x) => roomName(x.room.id));
    return closed.length ? " Cai também em: " + closed.join(", ") + " (ainda fechado). Use Zerar fases para abrir." : "";
  }
  var lockedText;
  var init_copias = __esm({
    "mod/src/treino/copias.js"() {
      init_motor();
      init_chances();
      init_dados_stats();
      init_config();
      init_jogo();
      init_maestria();
      lockedText = (plan2) => closedText(plan2.m.gameId, plan2.rarity || null);
    }
  });

  // mod/src/treino/ranking-dados.js
  var RANKING;
  var init_ranking_dados = __esm({
    "mod/src/treino/ranking-dados.js"() {
      RANKING = [
        [3, 100, 100],
        // Minotaur Mage
        [40, 86, 77],
        // Elf Scout
        [132, 72, 88],
        // Demon
        [26, 82, 75],
        // Dragon Lord
        [65, 72, 83],
        // Dragon
        [66, 70, 80],
        // Witch
        [104, 71, 78],
        // Blue Djinn
        [30, 69, 76],
        // Fire Elemental
        [98, 67, 75],
        // Green Djinn
        [35, 66, 75],
        // Minotaur Guard
        [61, 57, 82],
        // Nightstalker
        [38, 70, 65],
        // Polar Bear
        [109, 61, 69],
        // Football Elemental
        [114, 59, 71],
        // Cyclops Smith
        [133, 53, 77],
        // Goblin Hood
        [54, 61, 68],
        // Dwarf Soldier
        [103, 68, 60],
        // Nomad
        [44, 58, 70],
        // Orc Shaman
        [13, 55, 72],
        // Wolf
        [12, 51, 76],
        // Goblin
        [111, 56, 70],
        // Hunter
        [33, 57, 67],
        // Water Elemental
        [80, 61, 62],
        // Yeti
        [14, 55, 68],
        // Troll
        [47, 52, 71],
        // Goblin Scavenger
        [4, 55, 68],
        // Orc Spearman
        [121, 54, 68],
        // The Pale Count
        [85, 48, 74],
        // Goblin Gumslinger
        [20, 57, 65],
        // Fire Devil
        [21, 62, 59],
        // Demon Skeleton
        [25, 58, 63],
        // Banshee
        [87, 48, 73],
        // Unionized Goblin
        [1, 55, 65],
        // Rat
        [27, 56, 64],
        // Stalker
        [45, 51, 68],
        // Orc Rider
        [15, 55, 63],
        // Poison Spider
        [19, 54, 63],
        // Ghoul
        [55, 67, 49],
        // Dwarf Guard
        [127, 52, 63],
        // Clot
        [16, 54, 59],
        // Snake
        [32, 51, 61],
        // Winter Wolf
        [2, 53, 58],
        // Minotaur
        [18, 48, 63],
        // Slime
        [46, 48, 62],
        // Orc Warlord
        [31, 55, 55],
        // Frost Troll
        [36, 45, 63],
        // Wyvern
        [8, 55, 51],
        // Tortoise
        [50, 49, 56],
        // Cyclops
        [86, 40, 65],
        // Goblin Saboteur
        [39, 57, 47],
        // Elf
        [123, 42, 61],
        // Paladin
        [76, 48, 54],
        // Giant Spider
        [48, 42, 60],
        // Goblin Assassin
        [17, 47, 53],
        // Bug
        [49, 45, 54],
        // Firestarter
        [116, 47, 52],
        // Hero
        [68, 47, 51],
        // Amazon
        [113, 48, 49],
        // Behemoth
        [11, 44, 53],
        // Spider
        [43, 44, 53],
        // Orc Leader
        [10, 42, 54],
        // Rotworm
        [24, 54, 42],
        // Monk
        [6, 49, 46],
        // Wasp
        [110, 44, 51],
        // Werefox
        [72, 49, 45],
        // Corym Skirmisher
        [51, 46, 48],
        // Warlock
        [28, 45, 49],
        // Mummy
        [112, 46, 47],
        // Cyclops Drone
        [23, 42, 51],
        // Scorpion
        [9, 51, 41],
        // Bear
        [60, 48, 43],
        // Rorc
        [71, 40, 50],
        // Corym Charlatan
        [124, 38, 51],
        // Dark Apprentice
        [52, 40, 48],
        // Knight
        [7, 30, 54],
        // Skeleton
        [69, 41, 43],
        // Valkyrie
        [82, 33, 50],
        // Gummy Raider
        [125, 34, 48],
        // Dark Magician
        [101, 35, 45],
        // Thalas
        [62, 34, 46],
        // Bog Raider
        [34, 32, 46],
        // Minotaur Archer
        [89, 45, 33],
        // Dwarf Merrymancer
        [73, 35, 41],
        // Corym Vanguard
        [99, 33, 36],
        // Ancient Scarab
        [56, 38, 29],
        // Dwarf Geomancer
        [77, 32, 34],
        // Swamp Troll
        [53, 25, 31],
        // Dwarf
        [42, 20, 36],
        // Orc Berserker
        [29, 29, 25],
        // Druid
        [122, 23, 17],
        // Vampire Bride
        [22, 18, 12],
        // Ghost
        [5, 5, 9],
        // Sheep
        [105, 9, 5],
        // Bonelord
        [41, 8, 5],
        // Elf Arcanist
        [88, 5, 6],
        // Reindeer
        [37, 5, 5]
        // Deer
      ];
    }
  });

  // mod/src/treino/ranking.js
  function accountStage() {
    const { expToCurrentLevel } = globalThis.state.utils;
    const top = player().monsters.filter((m) => Number.isFinite(m.exp)).map((m) => expToCurrentLevel(m.exp)).sort((a, b) => b - a).slice(0, TEAM);
    const mean = top.length ? top.reduce((s, x) => s + x, 0) / TEAM : 0;
    return Math.min(1, Math.max(0, (mean - 30) / 20));
  }
  function ranking(stage = accountStage()) {
    return RANKING.map(([gameId, early, late]) => ({ gameId, name: speciesName({ gameId }), power: Math.round(early * (1 - stage) + late * stage) })).filter((x) => !x.name.startsWith("#")).sort((a, b) => b.power - a.power || a.gameId - b.gameId).map((x, i) => ({ ...x, place: i + 1 }));
  }
  function sequence() {
    const plans = new Map(masteryList().map((x) => [x.m.gameId, x]));
    const top = new Set(player().monsters.filter((m) => (m.tier ?? 0) >= 4 && !plans.has(m.gameId)).map((m) => m.gameId));
    const { expAtLevel } = globalThis.state.utils;
    const dice = copyTiers().length > 0;
    return ranking().filter((x) => !top.has(x.gameId)).map((x) => {
      const plan2 = plans.get(x.gameId) ?? null;
      const bodies = plan2 ? Math.max(0, copiesToTop(plan2) - (dice ? rollable(plan2).length : 0)) : 15;
      const [best] = bodies ? dropSpots(x.gameId, dice ? null : 2) : [];
      const spot = best?.open ? best : null;
      const blocked2 = !!bodies && !spot && !(plan2 && (plan2.ready || plan2.expLeft || copyCost(plan2).spare >= plan2.missing));
      const xp = Math.max(0, expAtLevel(50) - (plan2?.m.exp ?? 0));
      const cost = (spot ? bodies / spot.perStamina : bodies * 60) + xp / XP_PER_STAMINA;
      return { ...x, plan: plan2, bodies, cost: Math.round(cost), spot, blocked: blocked2, value: x.power ** 2 / (BASE_COST + cost) * (plan2 && complete(plan2.m) ? 1.2 : 1) };
    }).sort((a, b) => Number(a.blocked) - Number(b.blocked) || b.value - a.value);
  }
  var XP_PER_STAMINA, BASE_COST, TEAM, STRONGEST, strongest, whereText;
  var init_ranking = __esm({
    "mod/src/treino/ranking.js"() {
      init_copias();
      init_maestria();
      init_ranking_dados();
      init_chances();
      init_dados_stats();
      init_jogo();
      XP_PER_STAMINA = 9e3;
      BASE_COST = 400;
      TEAM = 6;
      STRONGEST = 20;
      strongest = () => new Set(ranking().slice(0, STRONGEST).map((x) => x.gameId));
      whereText = (x) => closedText(x.gameId) || " Só vem de pergaminho, invasão ou evento.";
    }
  });

  // mod/src/inventario/espaco.js
  function worth(m, plan2, mastered) {
    if (mastered.has(m.gameId)) return { done: true, score: genesOf(m) / 100, why: "a espécie já está no tier 4" };
    if (!plan2) return { score: 99, why: "" };
    if (plan2.copies.some((c) => c.id === m.id)) return { score: plan2.tier || !plan2.expLeft || plan2.m.id === estado.farming ? 90 : 45, why: "cópia para o tier " + (plan2.tier + 1) };
    const rarity = rarityOf(genesOf(m));
    const rolls = copyTiers().length ? rollable(plan2).slice(0, plan2.missing) : [];
    if (rolls.some((c) => c.id === m.id)) return { score: !plan2.expLeft || plan2.m.id === estado.farming ? 70 : 12 + genesOf(m) / 100, why: "só vira cópia gastando dados" };
    if (rarity >= plan2.tier + 2) {
      const better = player().monsters.filter((x) => x.gameId === m.gameId && x.id !== plan2.m.id && rarityOf(genesOf(x)) === rarity && (genesOf(x) < genesOf(m) || genesOf(x) === genesOf(m) && String(x.id) < String(m.id))).length;
      if (better < 7 - rarity) return { score: 15 + rarity * 4 + plan2.tier * 8, why: "cópia para um tier mais à frente" };
    }
    return { score: 5 + genesOf(m) / 100, why: "não serve de cópia para nenhum tier" };
  }
  function roomPlan(byHand = false) {
    const mastered = new Set(player().monsters.filter((m) => (m.tier ?? 0) >= 4).map((m) => m.gameId));
    const plans = /* @__PURE__ */ new Map();
    const main = /* @__PURE__ */ new Set();
    const strong = strongest();
    for (const x of masteryList({ shinies: true })) {
      main.add(x.m.id);
      if (!plans.has(x.m.gameId) || x.m.id === estado.farming) plans.set(x.m.gameId, x);
      if (x.tier < 4) mastered.delete(x.m.gameId);
    }
    return sellable(null, 101).filter((m) => !estado.handRolled.has(String(m.id)) && m.gameId !== estado.hunting && !main.has(m.id)).map((m) => ({ m, action: canSqueeze(m) ? "espremer" : "vender", ...prize(m, worth(m, plans.get(m.gameId), mastered), strong) })).filter((x) => x.score < KEEP_FROM && (cfg.squeezeAuto || x.action !== "espremer") && (byHand || can(x.action === "espremer" ? "squeeze" : "sell"))).sort((a, b) => turn(a) - turn(b) || a.score - b.score);
  }
  async function squeeze(id, mine) {
    const found = roomPlan(!!mine?.byHand).find((x) => x.m.id === id && x.action === "espremer");
    if (!found) return false;
    const { m, why } = found;
    const reply = await api("inventory.monsterSqueezer", [id], mine);
    if (!(Number(reply.dustDiff) > 0)) throw new Halt("Resposta inesperada do Espremedor. Recarregue o jogo para conferir.");
    updatePlayer((prev) => ({ ...prev, dust: (prev.dust || 0) + Number(reply.dustDiff), monsters: prev.monsters.filter((x) => x.id !== id), questLog: { ...prev.questLog, ...reply.questLogDiff } }));
    act("espremida", "Espremeu " + creatureText(m) + " por " + reply.dustDiff + " de poeira: abrir vaga, " + why + ".", { m });
    return true;
  }
  async function makeRoom(target2, mine, limit2 = 1e3) {
    let out = 0;
    while (slotsFree() !== null && slotsFree() < target2 && out < limit2) {
      const [next] = roomPlan(!!mine?.byHand);
      if (!next) break;
      const done = next.action === "espremer" ? await squeeze(next.m.id, mine) : await sellCreatures([next.m.id], 1, mine, 101, "abrir vaga, " + next.why);
      if (!done) break;
      if (next.action === "espremer") count.sold++;
      out++;
    }
    return out;
  }
  async function weakTurn(mine) {
    for (const { m, why } of weak().slice(0, Math.min(crowd(), roomLimit()))) if (can("sell")) await sellCreatures([m.id], 1, mine, 101, "bestiário com mais de " + cfg.sellAt + "% ocupado, " + why);
  }
  async function ensureRoom(mine) {
    if (auto.evolve) await consumeReady(mine);
    if (roomNeeded()) await exclusive(mine, () => roomTurn(mine));
    const free = slotsFree();
    if (free === null || free > 0) {
      warned = false;
      return;
    }
    if (!warned) log("Bestiário cheio: o que cair agora se perde. " + (!can("sell") || !can("evolve") ? "Vender ou consumir está proibido nesta função (Bot > O que não pode)." : auto.sell && auto.evolve ? "Não sobrou nada que eu possa consumir ou vender sem perder cópia útil. Veja o roteiro." : "Ligue a Evolução e a Venda automáticas."), "warn");
    warned = true;
  }
  var SQUEEZE, KEEP_FROM, canSqueeze, slotsFree, STRONG, prize, USELESS, turn, roomLimit, roomNeeded, roomTurn, crowd, weak, weakNeeded, consumeReady, warned;
  var init_espaco = __esm({
    "mod/src/inventario/espaco.js"() {
      init_dados_stats();
      init_evolucao();
      init_venda();
      init_batalhas();
      init_config();
      init_constantes();
      init_erros();
      init_estado();
      init_jogo();
      init_regras();
      init_registro();
      init_servidor();
      init_tarefas();
      init_ranking();
      init_maestria();
      SQUEEZE = { genes: 80, level: 10, dust: 10 };
      KEEP_FROM = 60;
      canSqueeze = (m) => hasFlag("monsterSqueezer") && !(m.tier >= 5) && genesOf(m) >= SQUEEZE.genes && globalThis.state.utils.expToCurrentLevel(m.exp) <= SQUEEZE.level;
      slotsFree = () => {
        const b = bestiary();
        return b ? b.size - b.have : null;
      };
      STRONG = 50;
      prize = (m, x, strong) => !x.done && strong.has(m.gameId) && genesOf(m) >= RARITY_FROM[2] && x.score < STRONG ? { ...x, score: STRONG + genesOf(m) / 100, why: "última opção: é das mais fortes do ranking" } : x;
      USELESS = 15;
      turn = (x) => (x.score < USELESS ? 0 : 2) + (x.action === "espremer" ? 1 : 0);
      roomLimit = () => cfg.sellLimit - (count.sold - autoStart.sell);
      roomNeeded = () => auto.sell && slotsFree() !== null && slotsFree() < cfg.freeSlots && roomLimit() > 0 && roomPlan().length > 0;
      roomTurn = (mine) => makeRoom(cfg.freeSlots, mine, roomLimit());
      crowd = () => {
        const b = bestiary();
        return b ? Math.max(0, b.have - Math.floor(b.size * cfg.sellAt / 100)) : 0;
      };
      weak = () => roomPlan().filter((x) => x.action === "vender" && x.score < USELESS && (genesOf(x.m) < cfg.sellBelow || x.done && cfg.sellMastered));
      weakNeeded = () => auto.sell && crowd() > 0 && roomLimit() > 0 && weak().length > 0;
      consumeReady = (mine) => exclusive(mine, async () => {
        for (let next; next = evolveNext(); ) await evolveOne(next, mine);
      });
      warned = false;
    }
  });

  // mod/src/batalha/preparo.js
  function placeTeam(team, mode, floor = 0) {
    if (contextOf("board").mode !== mode) globalThis.state.board.send({ type: "setPlayMode", mode });
    setupTeam(team, floor);
  }
  async function ensureStamina(cost, mine, wait = false) {
    await ensureRoom(mine);
    for (let told = false; ; ) {
      const now = readStamina();
      if (now === null) throw new Halt("Não consegui ler a stamina.");
      if (now >= cost + cfg.battleReserve) return;
      if (wait && !(drinks() && count.potion - autoStart.potion < cfg.potionLimit && nextPotion())) {
        if (!told) log("Stamina " + now + " de " + (cost + cfg.battleReserve) + ". Espero voltar e continuo sozinho.", "warn");
        told = true;
        estado.doing = "esperando stamina (" + now + " de " + (cost + cfg.battleReserve) + ")";
        await sleep(1e3);
        checkEpoch(mine);
        continue;
      }
      if (!drinks()) throw new Halt("Stamina insuficiente (" + now + "). " + (auto.potion ? "Beber poção está proibido nesta função (Bot > O que não pode)." : "Com a Poção automática ligada, eu continuo."));
      if (count.potion - autoStart.potion >= cfg.potionLimit) throw new Halt("Stamina insuficiente e o limite de poções acabou.");
      await drinkPotion(mine);
      await sleep(500);
    }
  }
  async function readyToFight(roomId, team, mine, floor = 0) {
    if (!await waitFor(findStart, WAIT_MS, mine)) throw new Halt("O jogo não liberou o botão Iniciar com este time.");
    const onBoard = (contextOf("board").boardConfig || []).filter((b) => b.type === "player").map((b) => String(b.databaseId)).sort().join();
    if (roomNow()?.id !== roomId || (contextOf("board").floor ?? 0) !== floor || onBoard !== team.criaturas.map((c) => String(c.id)).sort().join()) throw new Halt("O mapa ou o time mudou antes da batalha. Parei sem gastar stamina.");
  }
  async function sessionEnd(cost, mine) {
    for (; ; ) {
      await sleep(500);
      checkEpoch(mine);
      const s = readState();
      if (run.phase === "idle" && s && !sessionActive(s) && !s.fighting) break;
      if (run.phase === "watching" && drinks() && s?.session === "refilling") await ensureStamina(cost, mine);
    }
    await sleep(1500);
  }
  var drinks;
  var init_preparo = __esm({
    "mod/src/batalha/preparo.js"() {
      init_erros();
      init_sandbox();
      init_pocoes();
      init_espaco();
      init_config();
      init_constantes();
      init_estado();
      init_jogo();
      init_regras();
      init_registro();
      init_tarefas();
      drinks = () => auto.potion && can("potion");
    }
  });

  // mod/src/treino/xp.js
  var xpLevels, XP_PER_LEVEL, xpOf;
  var init_xp = __esm({
    "mod/src/treino/xp.js"() {
      init_batalhas();
      xpLevels = (roomId) => globalThis.state.utils.getBoardMonstersFromRoomId(roomId).filter((v) => v.villain !== false).reduce((sum, v) => sum + Math.min(50, v.level || 0), 0);
      XP_PER_LEVEL = 562.5;
      xpOf = (roomId) => {
        const seen2 = seenIn(roomId);
        return seen2?.wins ? seen2.xpWon / seen2.wins : xpLevels(roomId) * XP_PER_LEVEL;
      };
    }
  });

  // mod/src/treino/grupo.js
  function groupOrder(only = null) {
    const place2 = new Map(sequence().filter((x) => x.plan).map((x, i) => [x.plan.m.id, i + 1]));
    return learnersNow().filter((x) => !only || only.has(x.m.id)).map((x) => {
      const ready = !!x.need && !x.missing;
      const xp = "falta " + shortExp(x.expLeft) + " de XP até o nível " + x.cap;
      const at = place2.get(x.m.id);
      return { x, ready, at: at ?? Infinity, why: ready ? "já tem as cópias do tier " + (x.tier + 1) + ", " + xp : (at ? "nº " + at + " da sua sequência, " : "fora do ranking, ") + xp };
    }).sort((a, b) => Number(b.ready) - Number(a.ready) || a.at - b.at || a.x.expLeft - b.x.expLeft);
  }
  async function fillGaps(room, team, needy, mine, first = null) {
    let best = team;
    for (const [i, { m }] of team.pecas.entries()) {
      if (needy.has(m.id)) continue;
      const others = new Set(best.pecas.filter((_, j) => j !== i).map((x) => x.m.gameId));
      const line = groupOrder().map((g) => g.x.m).filter((x) => !others.has(x.gameId)).sort((a, b) => first ? Number(first.has(b.id)) - Number(first.has(a.id)) : 0).slice(0, TRY_FIRST);
      for (const next of line) {
        const rated = await rateTeam(room.id, best.pecas.map((x, j) => j === i ? { ...x, m: next } : x), mine);
        if (percentOf(rated) >= cfg.masterChance) {
          best = rated;
          break;
        }
      }
    }
    return best;
  }
  async function lastGroup(mine, pick) {
    const old = await recall(keyOf(pick), cfg.masterChance, mine);
    if (!old) return null;
    const needy = new Set(learnersNow().map((x) => x.m.id));
    const team = await fillGaps(old.room, old.team, needy, mine, pick.only);
    const { since = 0, count: count2 = 1, boosted } = old.info;
    if (team !== old.team) remember(keyOf(pick), old.room.id, team, old.sign, old.info);
    const ids = team.criaturas.map((c) => c.id).filter((id) => needy.has(id));
    const wanted = ids.filter((id) => !pick.only || pick.only.has(id)).length;
    if (!wanted) return null;
    const seen2 = seenIn(old.room.id);
    return { room: old.room, team, ids, count: ids.length, known: true, seen: !!seen2?.wins, xp: xpOf(old.room.id), fresh: old.sign === world() && wanted >= Math.min(count2, pick.only ? groupOrder(pick.only).length : needy.size) && Date.now() - since < DAY && boosted === boostedNow() };
  }
  async function findGroup(status, mine, before, pick) {
    const best = await pickGroup(status, mine, before, pick);
    if (pick.only) {
      const needy = new Set(learnersNow().map((x) => x.m.id));
      best.team = await fillGaps(best.room, best.team, needy, mine, pick.only);
      best.ids = best.team.criaturas.map((c) => c.id).filter((id) => needy.has(id));
    }
    remember(keyOf(pick), best.room.id, best.team, world(), { since: Date.now(), count: best.count, boosted: boostedNow() });
    return { ...best, count: best.ids.length, fresh: true };
  }
  async function pickGroup(status, mine, before, pick) {
    const order = groupOrder(pick.only).map((g) => g.x);
    if (order.length > FIRST) {
      const best = await searchGroup(order.slice(0, FIRST), status, mine, before, pick.room);
      if (best) return best;
    }
    return searchGroup(order, status, mine, before, pick.room, true);
  }
  async function searchGroup(list2, status, mine, before, only, last3) {
    if (!list2.length) throw new Halt("Nenhuma criatura precisa de XP: todas estão no nível máximo do tier delas.");
    const ids = new Set(list2.map((x) => x.m.id));
    const ready = new Set(list2.filter((x) => x.need && !x.missing).map((x) => x.m.id));
    const stats = roomStats();
    const rooms = openRooms().filter((r) => !only || r.id === only.id).map((room) => {
      const seen2 = seenIn(room.id, stats);
      const xp = xpOf(room.id);
      return { room, xp, seen: !!seen2?.wins, top: xp * Math.min(room.maxTeamSize || 4, list2.length) / room.staminaCost };
    }).filter((x) => x.top > 0).sort((a, b) => b.top - a.top).slice(0, 8);
    let best = null;
    for (const [i, x] of rooms.entries()) {
      if (best && x.top * 2 <= best.gain) break;
      estado.doing = "treino em grupo: testando " + roomName(x.room.id);
      status("Testando " + roomName(x.room.id) + " (" + (i + 1) + " de até " + rooms.length + ")..." + (best ? " Melhor até agora: " + roomName(best.room.id) + ", com " + best.count + " aprendendo." : ""));
      const { teams } = await searchTeams(x.room.id, "velocidade", () => {
      }, mine, { seconds: Math.max(1, Math.round(cfg.teamSeconds / 5)), quick: true, learners: ids, starts: setupsOf("grupo:" + x.room.id).map((s) => s.setup) });
      if (teams[0] && percentOf(teams[0]) >= cfg.masterChance) remember("grupo:" + x.room.id, x.room.id, teams[0], "");
      for (const team of teams) {
        const count2 = team.criaturas.filter((c) => ids.has(c.id)).length;
        const value = team.criaturas.reduce((sum, c) => sum + (ids.has(c.id) ? (ready.has(c.id) ? 1.5 : 1) * (before.has(c.id) ? 1.3 : 1) : 0), 0);
        const gain = team.vitoria * value * x.xp / x.room.staminaCost;
        if (count2 && percentOf(team) >= cfg.masterChance && !(best && best.gain >= gain)) best = { ...x, team, count: count2, gain, ids: team.criaturas.map((c) => c.id).filter((id) => ids.has(id)) };
      }
    }
    if (!best && last3) throw new Halt("Nenhum time vence " + cfg.masterChance + "% ou mais " + (only ? "em " + roomName(only.id) + " " : "") + "levando " + (list2.length > 4 ? "criaturas que precisam de XP" : list2.map((x) => speciesName(x.m)).join(", ")) + ". O mínimo muda em Mais opções.");
    return best;
  }
  function tellChanges(before, ids) {
    const why = new Map(groupOrder().map((g) => [g.x.m.id, g.why]));
    const named = (id) => {
      const m = player().monsters.find((x) => x.id === id);
      return m && speciesName(m) + " nv " + globalThis.state.utils.expToCurrentLevel(m.exp);
    };
    for (const id of before) {
      if (ids.includes(id) || planOf(id)?.expLeft === 0) continue;
      log("Saiu " + (named(id) ?? "uma criatura que não está mais no bestiário") + (!named(id) ? "" : inDaycareNow(id) ? ": foi para a creche" : ": outro time rende mais agora") + ".");
    }
    for (const id of ids) if (!before.has(id)) log("Entrou " + named(id) + ": " + why.get(id) + ".");
  }
  function refine(spot, mine, before, pick) {
    const later = { next: null, busy: true };
    const same2 = (t) => t.criaturas.map((c) => c.id).sort().join();
    const doing = estado.doing;
    findGroup(() => {
      estado.doing = doing + " (procurando um melhor)";
    }, mine, before, pick).then((best) => {
      estado.doing = doing;
      if (best.room.id !== spot.room.id || same2(best.team) !== same2(spot.team)) later.next = best;
    }).catch(() => {
      estado.doing = doing;
    }).finally(() => {
      later.busy = false;
    });
    return later;
  }
  async function trainGroup(status, mine, enough = () => false, pick = {}) {
    let later = null;
    let again = false;
    const better = () => {
      const n = later?.next;
      if (n) later = null;
      return n && n.ids.every((id) => planOf(id)?.expLeft && !inDaycareNow(id)) ? n : null;
    };
    let training = /* @__PURE__ */ new Set();
    let battles = 0;
    let failed = 0;
    let total = 0;
    const levels = () => new Map(player().monsters.map((m) => [m.id, m.exp]));
    try {
      for (const id of pick.only ?? []) {
        estado.chosen.add(id);
        if (planOf(id)?.expLeft) await takeOut(id, mine);
      }
      while (!enough()) {
        const left = cfg.masterBattles - battles;
        if (left <= 0) throw new Halt("Limite de " + cfg.masterBattles + " batalhas atingido.");
        await ensureRoom(mine);
        if (pick.only && !groupOrder(pick.only).length) return log("Pronto: as escolhidas chegaram ao nível máximo do tier. Para continuar, suba o tier em Masterizar.", "good");
        const spot = better() ?? (again ? null : await lastGroup(mine, pick)) ?? await findGroup(status, mine, training, pick);
        again = false;
        tellChanges(training, spot.ids);
        training = new Set(spot.ids);
        const missing = () => spot.ids.filter((id) => planOf(id)?.expLeft > 0).length;
        while (missing() === spot.ids.length && battles < cfg.masterBattles && !enough()) {
          await ensureStamina(spot.room.staminaCost, mine, true);
          const gone = spot.team.criaturas.some((c) => !player().monsters.some((m) => m.id === c.id) || inDaycareNow(c.id));
          if (gone) {
            log("Uma criatura do time saiu do deck. Vou procurar outro time.", "warn");
            break;
          }
          gotoRoom(spot.room.id);
          placeTeam(spot.team, "autoplay");
          const names = spot.team.criaturas.filter((c) => spot.ids.includes(c.id)).map((c) => c.nome + " " + c.nivel).join(", ");
          log((spot.known ? "Time guardado, sem recalcular. " : "") + "Treino em grupo em " + roomName(spot.room.id) + " (vence " + percentOf(spot.team) + "%): " + spot.count + " ganhando ~" + big(spot.xp) + " de XP cada: " + names + ".", "good");
          status("Treinando " + spot.count + " em " + roomName(spot.room.id) + ". STOP pausa.");
          estado.doing = "treino em grupo em " + roomName(spot.room.id);
          await readyToFight(spot.room.id, spot.team, mine);
          const before = { ...tally };
          const exp = levels();
          const worse = () => {
            const s = seenIn(spot.room.id);
            return !spot.seen && s?.wins && s.xpWon / s.wins < spot.xp * 0.8;
          };
          if (!spot.fresh && !later?.busy) {
            later = refine(spot, mine, training, pick);
            spot.fresh = true;
          }
          await startBattle(() => missing() < spot.ids.length || worse() || enough() || !!later?.next, cfg.masterBattles - battles);
          if (run.phase === "idle") throw new Halt("O treino não começou.");
          await sessionEnd(spot.room.staminaCost, mine);
          const fought = tally.fights - before.fights || run.runs;
          battles += Math.max(1, fought);
          failed = tally.wins > before.wins || run.runs && tally.fights === before.fights ? 0 : failed + Math.max(1, fought);
          for (const m of player().monsters) if (exp.has(m.id)) total += Math.max(0, m.exp - exp.get(m.id));
          if (failed >= 5) throw new Halt("Foram 5 batalhas sem vencer. Parei para não gastar mais stamina.");
          if (worse()) {
            log(roomName(spot.room.id) + " rende menos XP do que o previsto. Vou recalcular.", "warn");
            again = true;
            break;
          }
          if (later?.next) break;
        }
        for (const id of spot.ids) {
          const x = planOf(id);
          if (x && !x.expLeft) log(speciesName(x.m) + " chegou ao nível " + x.cap + ". " + (x.done ? "MASTERIZADA!" : x.ready ? "PRONTA para o tier " + (x.tier + 1) + ", em Masterizar criatura." : "Agora " + missingText(x) + "."), "good");
        }
      }
    } finally {
      estado.chosen.clear();
      if (battles) log("Treino em grupo: " + battles + " batalha(s), " + big(total) + " de XP somada.", "good");
    }
  }
  var learnersNow, FIRST, keyOf, DAY, boostedNow, TRY_FIRST;
  var init_grupo = __esm({
    "mod/src/treino/grupo.js"() {
      init_erros();
      init_autoplay();
      init_preparo();
      init_memoria();
      init_times();
      init_batalhas();
      init_espaco();
      init_vaga_creche();
      init_config();
      init_estado();
      init_formato();
      init_jogo();
      init_registro();
      init_maestria();
      init_ranking();
      init_xp();
      learnersNow = () => masteryList({ shinies: true }).filter((x) => x.expLeft && !inDaycareNow(x.m.id)).sort((a, b) => a.expLeft - b.expLeft);
      FIRST = 10;
      keyOf = ({ only, room }) => only ? "escolhidas:" + [...only].sort().join("+") + ":" + (room?.id ?? "") : "grupo";
      DAY = 864e5;
      boostedNow = () => contextOf("daily")?.boostedMap?.roomId ?? null;
      TRY_FIRST = 8;
    }
  });

  // mod/src/inventario/creche.js
  function careState(slot) {
    const m = player().monsters.find((x) => String(x.id) === String(slot.monsterId));
    if (!m) return null;
    const { expToCurrentLevel, expAtLevel } = globalThis.state.utils;
    const level2 = expToCurrentLevel(m.exp);
    const cap = engine().caps[m.tier ?? 0];
    const earned = Math.floor((Date.now() - slot.leftAt) / 6e4) * CARE_XP * (hasFlag("premium") ? 2 : 1);
    return { m, level: level2, cap, full: level2 >= cap, ready: level2 < cap && earned >= expAtLevel(level2 + 1) - m.exp };
  }
  function careNext() {
    if (!herdFree()) return null;
    const p = player();
    const inUse = inUseIds(p);
    for (const list2 of Object.values(loadTeams())) for (const team of list2) for (const x of team) inUse.add(String(x.monsterId));
    for (const id of [...lastTrained(), ...estado.chosen, estado.farming]) inUse.add(String(id));
    return learnersNow().find((x) => !inUse.has(String(x.m.id)))?.m ?? null;
  }
  async function tendDaycare(mine) {
    for (const { id } of player().daycareSlots) {
      const slotNow = () => player().daycareSlots.find((x) => x.id === id);
      if (slotNow()?.monsterId != null) {
        const c = careState(slotNow());
        if (!c) continue;
        if (c.ready) {
          putSlot(await api("inventory.levelUpAtDaycare", { slotId: id }, mine));
          const now = player().monsters.find((x) => x.id === c.m.id);
          const level2 = globalThis.state.utils.expToCurrentLevel(now.exp);
          act("creche", "Creche: " + speciesName(c.m) + " subiu para o nível " + level2 + (level2 >= c.cap ? ", o máximo do tier." : "."), { m: now });
        } else if (c.full && cfg.careSwap && careNext()) {
          putSlot(await api("inventory.removeFromDaycare", { slotId: id }, mine));
          const x = planOf(c.m.id);
          act("creche", "Creche: " + speciesName(c.m) + " saiu no nível máximo (" + c.cap + ")." + (x ? " " + (x.ready ? "PRONTA para o tier " + (x.tier + 1) + "." : "Agora " + missingText(x) + ".") : ""), { m: c.m });
        }
      }
      if (slotNow() && slotNow().monsterId == null && cfg.careSwap) {
        const next = careNext();
        if (!next) continue;
        putSlot(await api("inventory.addToDaycare", { slotId: id, monsterId: next.id }, mine));
        act("creche", "Creche: " + speciesName(next) + " tier " + (next.tier ?? 0) + " entrou para treinar.", { m: next });
      }
    }
  }
  function careWork() {
    return (player()?.daycareSlots || []).some((slot) => {
      if (slot.monsterId == null) return cfg.careSwap && !!careNext();
      const c = careState(slot);
      return c && (c.ready || c.full && cfg.careSwap && !!careNext());
    });
  }
  var CARE_XP;
  var init_creche = __esm({
    "mod/src/inventario/creche.js"() {
      init_motor();
      init_memoria();
      init_times();
      init_batalhas();
      init_config();
      init_jogo();
      init_servidor();
      init_vaga_creche();
      init_estado();
      init_tarefas();
      init_grupo();
      init_maestria();
      CARE_XP = 3e3;
    }
  });

  // mod/src/inventario/pergaminhos.js
  function planFusions() {
    const plan2 = [];
    let made = 0;
    for (let tier = 1; tier < cfg.fuseMaxTier; tier++) {
      const amount = Math.floor(Math.max(0, stock("summonScroll" + tier) + made - cfg.fuseKeep) / FUSE_RATIO[tier]);
      if (amount > 0) plan2.push({ tier, amount, uses: amount * FUSE_RATIO[tier] });
      made = amount;
    }
    return plan2;
  }
  async function fuseScrolls(mine) {
    const genie = hasGenie();
    for (let tier = 1; tier < cfg.fuseMaxTier; tier++) {
      const amount = Math.floor(Math.max(0, stock("summonScroll" + tier) - cfg.fuseKeep) / FUSE_RATIO[tier]);
      if (!amount) continue;
      let done = 0;
      try {
        while (done < amount) {
          if (stock("summonScroll" + tier) - cfg.fuseKeep < FUSE_RATIO[tier]) break;
          const data2 = genie ? await api("inventory.useGenie", { type: "summonScroll", rarityLevel: tier, fusedAmount: amount }, mine) : await api("inventory.fuseSummonScrolls", { rarity: tier }, mine);
          if (!data2.inventoryDiff) throw new Halt("Resposta inesperada na fusão. Recarregue o jogo.");
          updatePlayer((prev) => applyInventory(prev, data2.inventoryDiff));
          done += genie ? amount : 1;
        }
      } finally {
        count.fused += done;
        if (done) act("juntou", "Juntou " + done * FUSE_RATIO[tier] + " pergaminhos " + SCROLL_NAMES[tier] + " em " + done + " " + SCROLL_NAMES[tier + 1] + ". Agora tem " + stock("summonScroll" + (tier + 1)) + ".");
      }
    }
  }
  async function summon(tier, label2, mine) {
    if (bestiary()?.full) throw new Halt("Bestiário cheio. Libere espaço antes de usar pergaminhos.");
    const reply = await api("inventory.summonScroll", { rarity: tier }, mine);
    const monster = reply.summonedMonster;
    updatePlayer((prev) => {
      const next = applyInventory(prev, reply.inventoryDiff, reply.questLogDiff);
      if (monster) next.monsters = [...prev.monsters, monster];
      return next;
    });
    count.scrolls++;
    if (!monster) throw new Halt("Resposta inesperada do pergaminho. Recarregue o jogo.");
    act("pergaminho", label2 + " virou " + creatureText(monster) + ".", { m: monster, level: monster.shiny ? "good" : "" });
    return monster;
  }
  async function useScrolls(mine) {
    const tier = cfg.scrollTier;
    const wanted = splitNames(cfg.scrollWanted);
    for (let i = 0; i < cfg.scrollCount; i++) {
      if (!stock("summonScroll" + tier)) {
        log("Acabaram os pergaminhos " + SCROLL_NAMES[tier] + ".", "warn");
        return;
      }
      const monster = await summon(tier, "Pergaminho " + SCROLL_NAMES[tier] + " " + (i + 1) + "/" + cfg.scrollCount, mine);
      if (monster.shiny) {
        log("Shiny encontrado. Parei de usar pergaminhos.", "good");
        return;
      }
      if (wanted.includes(speciesName(monster).toLowerCase())) {
        log("Saiu " + speciesName(monster) + ", que você procurava. Parei.", "good");
        return;
      }
    }
  }
  function shinyAfterFusing() {
    let made = 0;
    for (let tier = 1; tier < SHINY_TIER; tier++) made = Math.floor((stock("summonScroll" + tier) + made) / FUSE_RATIO[tier]);
    return shinyScrolls() + made;
  }
  async function huntShiny(mine) {
    let used = 0;
    while (shinyScrolls()) {
      if (used >= cfg.shinyMax) return log("Limite de " + cfg.shinyMax + " pergaminhos atingido, sem shiny.", "warn");
      used++;
      const monster = await summon(SHINY_TIER, "Pergaminho " + SCROLL_NAMES[SHINY_TIER] + " (" + used + "º)", mine);
      if (monster.shiny) return log("SHINY ENCONTRADO: " + speciesName(monster) + ", no " + used + "º pergaminho!", "good");
    }
    log("Acabaram os Exceptional: " + used + " usado(s), sem shiny desta vez.", "warn");
  }
  var hasGenie, SHINY_TIER, shinyScrolls;
  var init_pergaminhos = __esm({
    "mod/src/inventario/pergaminhos.js"() {
      init_erros();
      init_batalhas();
      init_config();
      init_constantes();
      init_estado();
      init_jogo();
      init_registro();
      init_servidor();
      hasGenie = () => hasFlag("genie");
      SHINY_TIER = 5;
      shinyScrolls = () => stock("summonScroll" + SHINY_TIER);
    }
  });

  // mod/src/roteiro/conta.js
  function receive(reply, extra2) {
    updatePlayer((prev) => {
      const inventory = { ...prev.inventory };
      for (const [key, change] of Object.entries(reply.inventoryDiff || {})) inventory[key] = Math.max(0, plus(inventory[key], change));
      const next = {
        ...prev,
        inventory,
        gold: plus(prev.gold, reply.goldDiff),
        dust: plus(prev.dust, reply.dustDiff),
        shards: plus(prev.shards, reply.shardsDiff),
        exp: plus(prev.exp, reply.expDiff),
        questLog: { ...prev.questLog, ...reply.questLogDiff }
      };
      const born = [...reply.addedMonsters || [], ...reply.gazers || []];
      if (born.length) next.monsters = [...prev.monsters, ...born];
      if (reply.nextEquip?.id) next.equips = [...prev.equips, reply.nextEquip];
      return extra2 ? extra2(next) : next;
    });
  }
  function gains(reply) {
    return [
      ...[["goldDiff", "gold"], ["dustDiff", "de poeira"], ["shardsDiff", "fragmentos"], ["expDiff", "de experiência"], ["xmasTokensDiff", "tokens de Natal"], ["monsterContainerTierGoldDiff", "melhoria(s) de vagas"]].filter(([k]) => Number(reply[k]) > 0).map(([k, name]) => "+" + reply[k] + " " + name),
      ...Object.entries(reply.inventoryDiff || {}).filter(([, n]) => Number(n) > 0).map(([key, n]) => stockText(key, n)),
      ...[...reply.addedMonsters || [], ...reply.gazers || []].map(creatureText),
      ...reply.nextEquip?.id ? [itemName(reply.nextEquip)] : []
    ].join(", ");
  }
  var plus, quests, setQuest;
  var init_conta = __esm({
    "mod/src/roteiro/conta.js"() {
      init_jogo();
      plus = (a, b) => (Number(a) || 0) + (Number(b) || 0);
      quests = () => player()?.questLog || {};
      setQuest = (name, value) => (next) => ({ ...next, questLog: { ...next.questLog, [name]: value } });
    }
  });

  // mod/src/batalha/farmar.js
  async function knownTeam(roomId, mine) {
    const saved = await bestSaved(roomId, mine);
    if (saved && (settled(roomId) || percentOf(saved) >= Math.max(KNOWN_GOOD, cfg.copyChance))) return saved;
    return (await searchTeams(roomId, "velocidade", () => {
    }, mine, { quick: true })).teams[0];
  }
  async function farmBest({ spots, done, what, status, mine, max, picker = null }) {
    await ensureRoom(mine);
    let closest = null;
    for (const { room } of spots.slice(0, TRIES)) {
      status("Procurando um time para " + roomName(room.id) + "...");
      estado.doing = what + ": testando " + roomName(room.id);
      const team = await picker?.next(room) ?? await knownTeam(room.id, mine);
      const chance = team ? percentOf(team) : 0;
      if (chance >= cfg.copyChance) {
        log(what[0].toUpperCase() + what.slice(1) + " em " + roomName(room.id) + " (vence " + chance + "%): " + team.criaturas.map((c) => c.nome).join(", ") + ".", "good");
        return fightUntil({ room, team, done, what, status, mine, max, picker });
      }
      if (!closest || chance > closest.chance) closest = { chance, name: roomName(room.id) };
    }
    throw new Halt(closest ? "O melhor time vence só " + closest.chance + "% em " + closest.name + " e o mínimo é " + cfg.copyChance + "%. Não vou gastar stamina." : "Nenhum mapa aberto dá isto hoje.");
  }
  async function fightUntil({ room, team, done, what, status, mine, max = Infinity, min = cfg.copyChance, floor = 0, picker = null }) {
    if (!team) {
      await ensureRoom(mine);
      status("Procurando um time para " + roomName(room.id) + "...");
      team = await knownTeam(room.id, mine);
    }
    if (!team || percentOf(team) < min) throw new Halt("O melhor time vence só " + (team ? percentOf(team) : 0) + "% em " + roomName(room.id) + ". Não vou gastar stamina.");
    let battles = 0;
    let failed = 0;
    while (!done()) {
      if (battles >= max) return battles;
      const gone = () => team.criaturas.some((c) => !player().monsters.some((m) => m.id === c.id) || inDaycareNow(c.id));
      if (picker?.stale(room) || gone()) {
        status("Refazendo o time para " + roomName(room.id) + "...");
        const next = floor ? null : await picker?.next(room) ?? await knownTeam(room.id, mine);
        if (!next || percentOf(next) < min) throw new Halt("O time mudou e o melhor de agora não vence o bastante em " + roomName(room.id) + ". Não vou gastar stamina.");
        team = next;
        log("Time novo em " + roomName(room.id) + " (vence " + percentOf(team) + "%): " + team.criaturas.map((c) => c.nome).join(", ") + ".", "good");
      }
      if (battles >= cfg.masterBattles) throw new Halt("Limite de " + cfg.masterBattles + " batalhas atingido (" + what + ").");
      await ensureStamina(room.staminaCost, mine, true);
      gotoRoom(room.id, floor);
      placeTeam(team, "autoplay", floor);
      status("Lutando em " + roomName(room.id) + " (" + what + "). STOP pausa.");
      estado.doing = what + " em " + roomName(room.id);
      await readyToFight(room.id, team, mine, floor);
      const before = { ...tally };
      await startBattle(() => done() || !!picker?.stale(room), Math.min(max, cfg.masterBattles) - battles);
      if (run.phase === "idle") throw new Halt("A batalha não começou.");
      await sessionEnd(room.staminaCost, mine);
      const fought = tally.fights - before.fights || run.runs;
      battles += Math.max(1, fought);
      failed = tally.wins > before.wins || run.runs && tally.fights === before.fights ? 0 : failed + Math.max(1, fought);
      if (failed >= 5) throw new Halt("Foram 5 batalhas sem vencer. Parei para não gastar mais stamina.");
    }
    return battles;
  }
  var TRIES, KNOWN_GOOD;
  var init_farmar = __esm({
    "mod/src/batalha/farmar.js"() {
      init_erros();
      init_autoplay();
      init_preparo();
      init_times();
      init_espaco();
      init_batalhas();
      init_config();
      init_estado();
      init_jogo();
      init_registro();
      TRIES = 6;
      KNOWN_GOOD = 90;
    }
  });

  // mod/src/roteiro/caca.js
  function taskState() {
    const t = quests().task;
    if (!t) return null;
    if (!t.gameId) return { points: t.points, rank: t.rank, potion: potionFor(t.rank), canStart: t.resetAt <= Date.now(), resetAt: t.resetAt };
    const need = killsFor(t.rank);
    return { gameId: t.gameId, name: speciesName(t), kills: t.killCount || 0, need, done: t.killCount >= need, potion: potionFor(t.rank), points: t.points, rank: t.rank, resetAt: t.resetAt };
  }
  function huntSpots(gameId) {
    return openRooms().map((room) => ({
      room,
      each: globalThis.state.utils.getBoardMonstersFromRoomId(room.id).filter((v) => v.villain !== false && v.gameId === gameId).length
    })).filter((x) => x.each).sort((a, b) => b.each / b.room.staminaCost - a.each / a.room.staminaCost);
  }
  async function newTask(mine) {
    const task = await api("quest.setNewHuntingTask", void 0, mine);
    if (!task.gameId) throw new Halt("Resposta inesperada. Recarregue o jogo.");
    receive({}, setQuest("task", task));
    log("Nova task: " + killsFor(task.rank) + " " + speciesName(task) + ".", "good");
  }
  async function finishTask(mine) {
    const reply = await api("quest.finishHuntingTask", void 0, mine);
    if (!reply.task) throw new Halt("Resposta inesperada. Recarregue o jogo.");
    receive(reply, (next) => {
      const { xmas } = next.questLog;
      return { ...next, questLog: { ...next.questLog, task: reply.task, ...xmas && reply.xmasTokensDiff && { xmas: { ...xmas, tokens: xmas.tokens + reply.xmasTokensDiff } } } };
    });
    return reply;
  }
  async function huntTask(status, mine, picker = null) {
    const task = taskState();
    if (!task?.gameId) throw new Halt("Você não tem task de caça agora.");
    const spot = huntSpot(task.gameId);
    if (!spot) throw new Halt("Nenhum mapa aberto tem " + task.name + ".");
    const done = () => taskState()?.done !== false;
    if (!done()) await farmBest({ spots: huntSpots(task.gameId), done, what: "task de " + task.name, status, mine, picker });
    const got = gains(await finishTask(mine));
    act("recompensa", "Task de " + task.name + " entregue!" + (got ? " Ganhou " + got + "." : ""));
    if (taskState()?.canStart) await newTask(mine);
  }
  var killsFor, SUPREME_RANK, potionFor, huntSpot;
  var init_caca = __esm({
    "mod/src/roteiro/caca.js"() {
      init_farmar();
      init_erros();
      init_batalhas();
      init_jogo();
      init_registro();
      init_servidor();
      init_conta();
      killsFor = (rank) => rank < 3 ? 20 : rank < 8 ? 30 : rank < 16 ? 40 : rank < 29 ? 50 : 60;
      SUPREME_RANK = 29;
      potionFor = (rank) => rank < 3 ? 1 : rank < 8 ? 2 : rank < 16 ? 3 : rank < SUPREME_RANK ? 4 : 5;
      huntSpot = (gameId) => huntSpots(gameId)[0] ?? null;
    }
  });

  // mod/src/roteiro/recompensas.js
  async function level(mine) {
    const reply = await api("account.redeemPlayerLevelReward", void 0, mine);
    if (reply.nextLastLevelReward == null) throw new Halt("Resposta inesperada. Recarregue o jogo.");
    receive(reply, (next) => ({ ...next, lastLevelReward: reply.nextLastLevelReward, nextLevelReward: reply.nextLevelReward }));
    return reply;
  }
  async function seashell(mine) {
    const reply = await api("quest.seashell", void 0, mine);
    if (!reply.nextState) throw new Halt("Resposta inesperada. Recarregue o jogo.");
    receive(reply, (next) => {
      const task = reply.taskState ?? (reply.marksDiff && next.questLog.task ? { ...next.questLog.task, points: next.questLog.task.points + reply.marksDiff } : next.questLog.task);
      return { ...next, questLog: { ...next.questLog, seashell: reply.nextState, task } };
    });
    return reply;
  }
  async function story(name, mine) {
    const reply = await api("quest." + name, void 0, mine);
    if (!reply.nextState) throw new Halt("Resposta inesperada. Recarregue o jogo.");
    receive(reply, setQuest(name, reply.nextState));
    return reply;
  }
  async function bank(mine) {
    const amount = quests().xmas.tokensBank;
    await api("quest.xmasCashoutBank", amount, mine, { vazio: true });
    receive({}, (next) => setQuest("xmas", { ...next.questLog.xmas, tokens: next.questLog.xmas.tokens + amount, tokensBank: Math.max(0, next.questLog.xmas.tokensBank - amount) })(next));
  }
  async function xmasQuest(call, flag2, mine) {
    const reply = await api("quest." + call, void 0, mine);
    receive(reply, (next) => ({
      ...setQuest("xmas", { ...next.questLog.xmas, [flag2]: true, tokens: next.questLog.xmas.tokens + (Number(reply.xmasTokensDiff) || 0) })(next),
      monsterContainerTierGold: (next.monsterContainerTierGold || 0) + (Number(reply.monsterContainerTierGoldDiff) || 0)
    }));
    return reply;
  }
  function readyRewards() {
    const p = player();
    const q = quests();
    const list2 = [];
    const levels = playerLevel() - p.lastLevelReward;
    if (levels > 0) list2.push({ name: "Recompensa de nível" + (levels > 1 ? " (" + levels + ")" : ""), icon: "yes", run: level });
    if (q.seashell && q.seashell.readyAt <= Date.now()) list2.push({ name: "Concha diária (sequência de " + q.seashell.streak + ")", icon: "yes", run: seashell });
    if (q.tutorial?.ready && q.tutorial.step > 7) list2.push({ name: "Quest principal concluída", icon: "quest", run: (mine) => story("tutorial", mine) });
    if (q.cards?.ready) list2.push({ name: "Quest de cartas concluída", icon: "quest", run: (mine) => story("cards", mine) });
    if (q.xmas?.pass && q.xmas.tokensBank > 0) list2.push({ name: q.xmas.tokensBank + " tokens de Natal das invasões", icon: "xmas-token", run: bank });
    if (q.xmas) {
      for (const [call, flag2, name, ready] of XMAS) if (!q.xmas[flag2] && ready(q.xmas)) list2.push({ name: "Natal: " + name, icon: "quest", run: (mine) => xmasQuest(call, flag2, mine) });
    }
    const task = taskState();
    if (task?.done) list2.push({ name: "Task de caça: " + task.name, icon: "quest", run: finishTask });
    if (task?.canStart) list2.push({ name: "Pegar nova task de caça", icon: "quest", run: newTask });
    return list2.filter((r) => !(Date.now() < refused.get(r.name)));
  }
  async function claimAll(mine) {
    for (let i = 0; i < 30; i++) {
      const [next] = readyRewards();
      if (!next) return;
      try {
        const got = gains(await next.run(mine) || {});
        act("recompensa", "Pegou: " + next.name + (got ? " (" + got + ")" : "") + ".");
      } catch (error) {
        if (!error.recusado) throw error;
        refused.set(next.name, Date.now() + 36e5);
        log(next.name + ": o jogo não liberou. " + error.message, "warn");
      }
    }
  }
  var playerLevel, XMAS, refused;
  var init_recompensas = __esm({
    "mod/src/roteiro/recompensas.js"() {
      init_erros();
      init_batalhas();
      init_jogo();
      init_registro();
      init_servidor();
      init_conta();
      init_caca();
      playerLevel = () => Math.floor((player()?.exp || 0) / 400) + 1;
      XMAS = [
        ["xmasQuestB", "gotB", "O Grynch Clan (+10 vagas no bestiário)", (x) => x.kills >= 2500],
        ["xmasQuestD", "gotD", "Cashback do Ruprecht", (x) => x.tokensSpent >= 25e3],
        ["xmasQuestI", "gotI", "Regicida", (x) => x.defeatedReigns?.count >= 10]
      ];
      refused = /* @__PURE__ */ new Map();
    }
  });

  // mod/src/automaticos.js
  function setAuto(key, on, reason) {
    if (auto[key] === on) return;
    if (on) {
      try {
        if (!player()) throw new Halt("Estado do jogo indisponível.");
        if (key === "sell" && !daycareKnown()) throw new Halt("Não consegui conferir a creche, então a venda automática fica bloqueada.");
      } catch (error) {
        return log(AUTO_NAMES[key] + ": " + error.message, "bad");
      }
      if (key === "potion") autoStart.potion = count.potion;
      if (key === "sell") autoStart.sell = count.sold;
      if (key === "open") autoStart.open = count.scrolls;
      if (key === "evolve") {
        autoStart.dice = count.dice;
        evolveWait.clear();
      }
    }
    auto[key] = on;
    if (on && ACTIONS[key] && !can(key)) reason = (reason ? reason + " " : "") + "Mas " + MODES[modeNow()] + " não pode " + ACTIONS[key] + ": espera a função mudar. A lista fica em Bot > O que não pode.";
    log(AUTO_NAMES[key] + (on ? " LIGADA." : " desligada.") + (reason ? " " + reason : ""), on ? "good" : "warn");
    notify("mudou");
  }
  async function autoTask(key, fn) {
    const mine = estado.epoch;
    if (!await runQuick(AUTO_NAMES[key], fn, { auto: true }) && mine === estado.epoch) setAuto(key, false);
  }
  function runAutos(s) {
    if (estado.quick || !s || !player() || Date.now() < estado.nextCallAt) return;
    if (auto.potion && can("potion") && !estado.busy && s.mode !== "sandbox" && s.session !== "refilling" && s.stamina !== null && s.stamina < Math.max(cfg.potionBelow, s.cost || 0)) {
      if (count.potion - autoStart.potion >= cfg.potionLimit) return setAuto("potion", false, "Limite de poções atingido.");
      return autoTask("potion", drinkPotion);
    }
    if (auto.fuse && can("fuse") && planFusions().length) return autoTask("fuse", fuseScrolls);
    if (auto.quest && Date.now() >= questCheckAt) {
      questCheckAt = Date.now() + 5e3;
      if (readyRewards().length) return autoTask("quest", claimAll);
    }
    if (!herdFree()) return;
    if (auto.evolve && Date.now() >= estado.evolveAt) {
      estado.evolveAt = Date.now() + 5e3;
      let next = null;
      try {
        next = evolveNext();
      } catch (error) {
        return setAuto("evolve", false, error instanceof Halt ? error.message : "Não consegui ler as criaturas.");
      }
      if (next) return autoTask("evolve", (mine) => evolveOne(next, mine));
    }
    if (auto.open && can("open")) {
      const tier = [5, 4, 3, 2, 1].find((t) => t >= cfg.openTier && stock("summonScroll" + t));
      if (tier && count.scrolls - autoStart.open >= cfg.openMax) return setAuto("open", false, "Limite de pergaminhos atingido.");
      const room = bestiary();
      if (tier && !(room && room.size - room.have < 3)) return autoTask("open", (mine) => summon(tier, "Pergaminho " + SCROLL_NAMES[tier], mine));
    }
    if (auto.sell && Date.now() >= roomCheckAt) {
      roomCheckAt = Date.now() + 3e3;
      if (count.sold - autoStart.sell >= cfg.sellLimit) return setAuto("sell", false, "Limite de vendas atingido.");
      try {
        const work = roomNeeded() ? roomTurn : weakNeeded() ? weakTurn : null;
        if (work && !(auto.evolve && evolveNext())) return autoTask("sell", work);
      } catch (error) {
        return setAuto("sell", false, error instanceof Halt ? error.message : "Não consegui ler as criaturas.");
      }
    }
  }
  function stopAll(reason, keep2 = []) {
    estado.epoch++;
    estado.farming = null;
    for (const key of Object.keys(auto)) auto[key] = auto[key] && keep2.includes(key);
    notify("parou");
    log(reason || (keep2.some((key) => auto[key]) ? "PARADO. Continuam ligadas as que já estavam: " + keep2.filter((key) => auto[key]).map((key) => AUTO_NAMES[key]).join(", ") + ". STOP de novo desliga tudo." : "PARADO. Tudo desligado."), "warn");
    const s = readState();
    if (run.phase !== "idle" || s && sessionActive(s)) stopBattle("Autoplay pausado.");
    notify("mudou");
  }
  async function runCare() {
    if (!auto.care || !can("care") || tending || Date.now() < careCheckAt || !player()) return;
    careCheckAt = Date.now() + 5e3;
    const mine = estado.epoch;
    tending = true;
    try {
      if (!daycareKnown()) throw new Halt("Não consegui ler a creche.");
      if (careWork()) await tendDaycare(mine);
    } catch (error) {
      if (!(error instanceof Halt)) console.error("[BestiaryBot NG]", error);
      if (mine === estado.epoch) {
        log("Creche: " + (error instanceof Halt ? error.message : "erro inesperado, veja o console."), "bad");
        setAuto("care", false);
      }
    } finally {
      tending = false;
    }
  }
  var questCheckAt, roomCheckAt, careCheckAt, tending;
  var init_automaticos = __esm({
    "mod/src/automaticos.js"() {
      init_creche();
      init_erros();
      init_autoplay();
      init_espaco();
      init_evolucao();
      init_pergaminhos();
      init_pocoes();
      init_avisos();
      init_config();
      init_constantes();
      init_estado();
      init_jogo();
      init_regras();
      init_registro();
      init_tarefas();
      init_recompensas();
      questCheckAt = 0;
      roomCheckAt = 0;
      careCheckAt = 0;
      tending = false;
    }
  });

  // mod/src/janelas/base.js
  function make(tag, className, text, onClick) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    if (onClick) node.addEventListener("click", onClick);
    return node;
  }
  function image(src, className, title2) {
    const img = make("img", className);
    img.alt = "";
    if (title2) img.title = title2;
    img.addEventListener("error", () => img.remove());
    img.src = src;
    return img;
  }
  function button(className, icon, text, onClick) {
    const node = make("button", className, null, onClick);
    if (icon) node.append(ico(icon));
    node.append(text);
    return node;
  }
  function creatureLine(m, text) {
    const line = make("div", "line");
    line.append(face(m.gameId, genesOf(m), m.shiny), text);
    return line;
  }
  function tabs(options, onPick) {
    const bar = make("div", "tabs");
    const pick = (key) => {
      for (const b of bar.children) b.setAttribute("aria-selected", String(b.dataset.key === key));
      onPick(key);
    };
    for (const [key, icon, label2] of options) {
      const b = button("", icon, label2, () => pick(key));
      b.dataset.key = key;
      bar.append(b);
    }
    return { bar, pick };
  }
  function place(node, left, top) {
    node.style.left = Math.max(0, Math.min(left, innerWidth - node.offsetWidth)) + "px";
    node.style.top = Math.max(0, Math.min(top, innerHeight - node.offsetHeight)) + "px";
  }
  function closeMenu() {
    root.querySelectorAll(".drop").forEach((d) => d.remove());
    root.querySelectorAll(".menu .open").forEach((b) => b.classList.remove("open"));
    estado.openMenu = null;
  }
  function closeWindow(key) {
    windows[key]?.remove();
    delete windows[key];
  }
  function raise(win) {
    win.style.order = ++front;
    for (const [i, w] of Object.values(windows).sort((a, b) => a.style.order - b.style.order).entries()) {
      w.style.zIndex = 99900 + i;
      w.classList.toggle("front", w === win);
    }
  }
  function openWindow(key, title2, onClose = () => closeWindow(key)) {
    closeWindow(key);
    const win = make("div", "win");
    win.setAttribute("role", "dialog");
    win.setAttribute("aria-label", title2);
    const bar = make("div", "bar");
    const close = make("button", "", "×", onClose);
    close.setAttribute("aria-label", "Fechar");
    bar.append(make("i"), make("b", "", title2));
    const roll = make("button", "", "", () => setRolled(!win.classList.contains("rolled")));
    const setRolled = (on) => {
      const bottom = win.offsetTop + win.offsetHeight;
      win.classList.toggle("rolled", on);
      roll.textContent = on ? "+" : "–";
      roll.setAttribute("aria-label", on ? "Abrir" : "Recolher");
      if (key === "main") {
        cfg.rolled = Number(on);
        saveConfig();
      }
      if (win.isConnected) place(win, win.offsetLeft, small() && key === "main" ? bottom - win.offsetHeight : win.offsetTop);
    };
    bar.append(roll, close);
    bar.addEventListener("dblclick", (e) => {
      if (e.target.tagName !== "BUTTON") setRolled(!win.classList.contains("rolled"));
    });
    win.addEventListener("pointerdown", () => raise(win), true);
    bar.addEventListener("pointerdown", (e) => {
      if (e.target.tagName === "BUTTON") return;
      const dx = e.clientX - win.offsetLeft;
      const dy = e.clientY - win.offsetTop;
      const move = (ev) => place(win, ev.clientX - dx, ev.clientY - dy);
      const up = () => {
        bar.removeEventListener("pointermove", move);
        if (key === "main") {
          cfg.left = win.offsetLeft;
          cfg.top = win.offsetTop;
          saveConfig();
        }
      };
      bar.setPointerCapture(e.pointerId);
      bar.addEventListener("pointermove", move);
      bar.addEventListener("lostpointercapture", up, { once: true });
      closeMenu();
    });
    win.appendChild(bar);
    root.appendChild(win);
    windows[key] = win;
    raise(win);
    setRolled(key === "main" && !!cfg.rolled);
    return win;
  }
  function openPanel(key, title2, build2, onClosed) {
    const win = openWindow(key, title2, () => {
      onClosed?.();
      closeWindow(key);
    });
    const body = make("div", "body");
    build2(body);
    win.appendChild(body);
    beside(win);
    new ResizeObserver(() => {
      if (win.isConnected && win.offsetTop + win.offsetHeight > innerHeight) place(win, win.offsetLeft, win.offsetTop);
    }).observe(win);
    return win;
  }
  function beside(win) {
    const main = windows.main;
    const right = main.offsetLeft + main.offsetWidth + 10;
    if (right + win.offsetWidth <= innerWidth) place(win, right, main.offsetTop);
    else if (main.offsetLeft - win.offsetWidth - 10 >= 0) place(win, main.offsetLeft - win.offsetWidth - 10, main.offsetTop);
    else place(win, main.offsetLeft + 16, main.offsetTop + main.offsetHeight + 10);
  }
  function confirmAction(title2, text, lines, action, onYes) {
    openPanel("confirm", title2, (body) => {
      body.append(make("p", "", text));
      if (lines.length) {
        const list2 = make("div", "list");
        list2.append(...lines.map((line) => line instanceof Node ? line : make("div", "", line)));
        body.append(list2);
      }
      const end = make("div", "end");
      end.append(
        make("button", "btn", "Cancelar", () => closeWindow("confirm")),
        make("button", "btn", action, () => {
          closeWindow("confirm");
          onYes();
        })
      );
      body.append(end);
    });
  }
  var host, root, ico, face, small, windows, front;
  var init_base = __esm({
    "mod/src/janelas/base.js"() {
      init_estado();
      init_config();
      init_constantes();
      init_jogo();
      host = document.createElement("div");
      host.id = HOST_ID;
      root = host.attachShadow({ mode: "open" });
      for (const type of ["keydown", "keyup", "keypress"]) host.addEventListener(type, (e) => e.stopPropagation());
      ico = (name) => image("/assets/icons/" + name + ".png", "ico");
      face = (gameId, genes, shiny) => image("/assets/portraits/" + gameId + (shiny ? "-shiny" : "") + ".png", "face r" + rarityOf(genes || 0));
      small = () => matchMedia("(max-width: 640px)").matches;
      windows = {};
      front = 0;
    }
  });

  // mod/src/janelas/estilo.js
  var CSS;
  var init_estilo = __esm({
    "mod/src/janelas/estilo.js"() {
      CSS = `
  :host { all: initial; }
  * { box-sizing: border-box; font: 11px Tahoma, Verdana, 'DejaVu Sans', sans-serif; }
  .win { position: fixed; z-index: 99990; min-width: 240px; background: #ece9e4; color: #000; border: 1px solid #1d2536;
    border-radius: 5px 5px 0 0; box-shadow: 0 0 0 2px #5d6b8a, 2px 3px 8px 2px #0008; }
  .bar { display: flex; align-items: center; height: 24px; padding: 0 5px; cursor: move; user-select: none; touch-action: none;
    border-radius: 4px 4px 0 0; color: #fff; background: linear-gradient(#a9b5cd, #64749a 45%, #3c4a6c 50%, #56678f); }
  .bar b { flex: 1; font-size: 13px; font-weight: bold; text-shadow: 1px 1px 1px #000; padding-left: 5px; }
  .bar i { width: 9px; height: 9px; border-radius: 50%; background: radial-gradient(circle at 35% 30%, #fff, #8292b6 45%, #26304a); }
  .win:not(.front) .bar { background: linear-gradient(#c3c9d6, #8f99ad 45%, #717c94 50%, #8791a8); }
  .rolled > :not(.bar):not(.keep) { display: none; } [hidden] { display: none !important; }
  .bar button + button { margin-left: 3px; } .bar button:hover { background: linear-gradient(#b3bfdb, #5d6da0); }
  .bar button { width: 17px; height: 16px; padding: 0; line-height: 12px; border: 1px solid #28324c; border-radius: 3px; color: #fff; background: linear-gradient(#8e9cbb, #44527a); }
  .menu { display: flex; background: linear-gradient(#fdfdfd, #d9d8d8); border-bottom: 1px solid #9a9a9a; }
  img { image-rendering: pixelated; vertical-align: middle; flex: none; } .ico { width: 14px; height: 14px; object-fit: contain; }
  .face { width: 24px; height: 24px; object-fit: contain; border: 1px solid #7f8bab; border-radius: 2px; background: #3b4256; }
  .face.r1 { border-color: #888; } .face.r2 { border-color: #2f9e3a; } .face.r3 { border-color: #2d6fe0; } .face.r4 { border-color: #9a3fd6; } .face.r5 { border-color: #d9a400; }
  .main { padding: 8px 8px 4px; } .label { margin: 0 0 6px; color: #44527a; font-weight: bold; }
  .tiles { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; } .big.first { grid-column: 1 / -1; } .side { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; margin-top: 6px; } .side .btn { justify-content: center; }
  .big { display: flex; align-items: center; gap: 10px; height: 46px; padding: 0 12px; color: #000; background: linear-gradient(#fff, #d4d2cd); border: 1px solid #6c7690; border-radius: 4px; text-align: left; }
  .big .ico { width: 24px; height: 24px; } .big b { display: block; font-size: 13px; font-weight: bold; } .big small { color: #555; } .big:hover, .btn:hover:not(:disabled):not(.stop):not(.go) { border-color: #44527a; background: linear-gradient(#fff, #c6d0e8); }
  .btn.go { color: #fff; font-weight: bold; background: linear-gradient(#7cc069, #2f7d20); border-color: #1d5212; text-shadow: 0 1px 1px #0008; } .btn.go:disabled { color: #dfeeda; opacity: .6; } .btn.go:hover:not(:disabled) { background: linear-gradient(#8fd37b, #37902a); }
  .btn.wide { flex: 1; justify-content: center; height: 32px; font-size: 13px; } .big:active, .btn:active:not(:disabled) { box-shadow: inset 0 1px 3px #0007; }
  .run { min-height: 112px; } .run .hero b { display: block; font-size: 14px; font-weight: bold; } .run .hero .ico { width: 28px; height: 28px; } .run p { margin: 0 0 4px; line-height: 1.4; } .run .hero p { margin: 0; } .run .left { font-weight: bold; } .run .sum { margin: 6px 0; }
  .stick { position: sticky; bottom: -8px; margin: 0 -8px -8px; padding: 8px; background: #ece9e4; border-top: 1px solid #c5c1b8; }
  .chips { display: flex; flex-wrap: wrap; gap: 5px; margin-bottom: 9px; } .chip { display: inline-flex; align-items: center; gap: 4px; padding: 4px 8px; background: #f7f6f3; border: 1px solid #98a0b5; border-radius: 12px; cursor: pointer; } .chip:has(input:checked) { background: linear-gradient(#e4f5de, #c3e6b8); border-color: #2c7a1c; } .chip input { margin: 0; } .chips.no .chip:has(input:checked), .switch.ban:has(input:checked) { background: linear-gradient(#fdeceb, #f3c9c5); border-color: #a5342a; } .switches + .end, .switches + .btn { margin-top: 8px; } .pickteam { display: flex; gap: 6px; padding: 4px 6px; } .switch.ban { cursor: pointer; } .switch.ban input { width: 16px; height: 16px; margin: 0; } .switch em.ban { display: block; color: #a5342a; }
  .more { margin-bottom: 4px; border-top: 1px solid #c5c1b8; } .more summary { padding: 6px 0; color: #44527a; cursor: pointer; font-weight: bold; } .more .row span { flex: 1; } .more .btn { margin: 2px 4px 6px 0; }
  .nears { display: grid; grid-template-columns: repeat(4, 1fr); gap: 5px; margin-bottom: 8px; } .nears .near { flex-direction: column; gap: 3px; padding: 5px 2px; background: #f7f6f3; border: 1px solid #98a0b5; border-radius: 4px; text-align: center; } .nears .near.on { background: linear-gradient(#e4f5de, #c3e6b8); border-color: #2c7a1c; } .nears .face { width: 32px; height: 32px; }
  .pickable { cursor: pointer; } .pickable:hover { background: #dfe5f2; } .pickable:has(input:checked) { background: #dff2d8; } .pickable input { flex: none; margin: 0; } .step .acts { flex: none; display: flex; flex-direction: column; gap: 4px; } .step .acts .btn { justify-content: center; }
  .tabs.wrap { display: grid; grid-template-columns: repeat(3, 1fr); } .tabs.wrap button { justify-content: center; }
  .switches { width: 380px; background: #fff; border: 1px solid #7f8bab; } .switch { display: flex; align-items: center; gap: 8px; padding: 7px 8px; border-bottom: 1px solid #e4e1da; } .switch:last-child { border: 0; } .switch > div { flex: 1; } .switch b { display: block; font-weight: bold; } .switch span { color: #555; line-height: 1.35; } .switch > .ico { width: 18px; height: 18px; } .switch > i { width: 26px; }
  .icon { display: inline-flex; align-items: center; justify-content: center; width: 26px; height: 22px; padding: 0; border: 1px solid #98a0b5; border-radius: 3px; background: linear-gradient(#fff, #d4d2cd); }
  .toggle { position: relative; width: 36px; height: 20px; flex: none; padding: 0; border: 1px solid #7f8bab; border-radius: 10px; background: #c9c6be; } .toggle::after { content: ''; position: absolute; top: 1px; left: 1px; width: 16px; height: 16px; border-radius: 50%; background: linear-gradient(#fff, #d4d2cd); border: 1px solid #6c7690; } .toggle[aria-checked=true] { background: linear-gradient(#7cc069, #2f7d20); border-color: #1d5212; } .toggle[aria-checked=true]::after { left: 17px; }
  .gauges { display: flex; gap: 12px; padding: 4px 7px; border-top: 1px solid #fff; background: #e2dfd9; } .gauges span:last-child { min-width: 0; overflow: hidden; text-overflow: ellipsis; } .gauges > span:last-child { margin-left: auto; } .gauges span { display: inline-flex; align-items: center; gap: 3px; white-space: nowrap; } .gauges .bad { color: #b01005; font-weight: bold; }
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
  .list.steps { width: 430px; height: 330px; } .step { display: flex; align-items: center; gap: 8px; padding: 6px 4px; border-bottom: 1px solid #ddd; } .step > div { flex: 1; } .step b { font-weight: bold; } .step p { margin: 2px 0 0; color: #444; line-height: 1.35; } .step > .ico { width: 18px; height: 18px; } .step .btn { flex: none; }
  .line { display: flex; align-items: center; gap: 6px; } .bars div { display: grid; grid-template-columns: 62px 1fr 150px; align-items: center; gap: 6px; }
  .menu > button { border: 0; background: none; padding: 4px 7px; color: #000; }
  .menu > button::first-letter { text-decoration: underline; }
  .menu > button.open, .menu > button:hover, .drop button:hover:not(:disabled), .drop button:focus-visible { background: linear-gradient(#8d9bbb, #54648c); color: #fff; outline: 0; }
  .drop { position: fixed; z-index: 99995; min-width: 170px; padding: 2px; background: #fff; border: 1px solid #555; box-shadow: 2px 2px 4px #0006; }
  .drop button { display: flex; width: 100%; border: 0; background: none; padding: 4px 8px 4px 4px; text-align: left; color: #000; white-space: nowrap; }
  .drop button span:first-child { width: 20px; text-align: center; } .drop button[aria-checked=true] span:first-child { background: #bfe8b4; border-radius: 3px; } .drop button span:nth-child(2) { flex: 1; padding-right: 14px; }
  .drop button:disabled { color: #999; } .drop hr { border: 0; border-top: 1px solid #ccc; margin: 3px 2px 3px 22px; }
  .strip { display: flex; align-items: center; gap: 6px; padding: 4px 6px; }
  .strip div { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .led { width: 9px; height: 9px; flex: none; border: 1px solid #555; border-radius: 50%; background: radial-gradient(circle at 35% 30%, #ddd, #888); } .led.lit { border-color: #1d5212; background: radial-gradient(circle at 35% 30%, #d6ffc9, #35a51f); } .on { color: #060; font-weight: bold; } .off { color: #666; }
  .btn { display: inline-flex; align-items: center; gap: 5px; padding: 4px 10px; color: #000; background: linear-gradient(#fff, #d4d2cd); border: 1px solid #6c7690; border-radius: 3px; }
  .btn:disabled { color: #999; } .stop { color: #fff; font-weight: bold; background: linear-gradient(#e06a5c, #9d1c10); border-color: #570c05; }
  .btn:disabled img { opacity: .4; } .body { max-height: calc(100vh - 34px); overflow: auto; padding: 8px; max-width: 470px; } .body p { margin: 0 0 7px; line-height: 1.4; max-width: 400px; }
  .row { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 5px; }
  input { width: 64px; padding: 2px 4px; background: #fff; color: #000; border: 1px solid #7f8bab; } input.text { width: 150px; }
  input[aria-invalid=true] { background: #fcc; }
  .list { width: 300px; height: 130px; overflow: auto; padding: 4px; margin-bottom: 7px; background: #fff; border: 1px solid #7f8bab; line-height: 1.45; }
  .log { width: 100%; height: 96px; margin: 0; border-width: 1px 0; user-select: text; } .log time { color: #6f7788; } .log { background: #000; color: #c0c0c0; } .log .good { color: #5cf25c; } .log .bad { color: #ff6b5c; } .log .warn { color: #f7d74a; }
  .teams { width: 100%; min-width: 340px; height: 210px; user-select: text; } .teams .head { font-weight: bold; margin-top: 5px; } .teams .unit { padding-left: 14px; }
  .near { display: flex; align-items: center; gap: 6px; width: 100%; padding: 2px 4px; border: 0; background: none; color: #000; text-align: left; } .near.on { color: #060; font-weight: bold; } .near:hover { background: #dfe5f2; }
  select.pick { max-width: 250px; }
  select { padding: 2px; background: #fff; color: #000; border: 1px solid #7f8bab; }
  .dot { width: 10px; height: 10px; flex: none; border: 1px solid #666; border-radius: 50%; background: #c9c6be; } .dot.good { background: #4caf3a; } .dot.bad { background: #d23a2a; } .step .need { color: #8a1c10; } .grow { flex: 1; align-self: center; }
  .here { padding: 5px 7px; background: #f7f6f3; border: 1px solid #c5c1b8; border-radius: 3px; font-weight: bold; } .body p.here { max-width: none; } .btn + .tested { margin-top: 7px; } .path { width: auto; height: auto; max-height: 170px; }
  .path { margin-bottom: 7px; line-height: 1.5; } .path div { font-weight: normal; } .near-list { height: 110px; }
  .cards { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; margin-bottom: 7px; }
  .card { display: grid; grid-template-columns: 20px 1fr; align-items: center; gap: 2px 6px; padding: 7px 8px; background: #f7f6f3; border: 1px solid #98a0b5; border-radius: 4px; cursor: pointer; }
  .card input { position: absolute; opacity: 0; width: 1px; } .card b { font-size: 12px; font-weight: bold; } .card span { grid-column: 2; color: #555; } .card .ico { width: 18px; height: 18px; }
  .card:hover { border-color: #44527a; } .card:has(input:checked) { background: linear-gradient(#e4f5de, #c3e6b8); border-color: #2c7a1c; box-shadow: inset 0 0 0 1px #2c7a1c; } .card:has(input:focus-visible) { outline: 1px dotted #000; }
  .genes { width: 400px; margin-bottom: 7px; background: #fff; border: 1px solid #7f8bab; }
  .gene { display: grid; grid-template-columns: 18px 84px 1fr 22px 28px 60px; align-items: center; gap: 5px; width: 100%; padding: 5px 7px; border: 0; border-bottom: 1px solid #e4e1da; background: none; color: #000; text-align: left; }
  .gene:last-child { border: 0; } .gene:hover:not(:disabled) { background: #dfe5f2; } .gene b { font-size: 13px; font-weight: bold; text-align: right; } .gene .meter { margin: 0; }
  .gene[aria-pressed=true] { background: #fff3c4; } .gene[aria-pressed=true]:hover:not(:disabled) { background: #ffe99a; } .gene em { white-space: nowrap; color: #7a5a00; font-style: normal; font-weight: bold; }
  .up { color: #1d7a10; font-weight: bold; } .down { color: #b01005; font-weight: bold; }
  .dice { display: grid; grid-template-columns: repeat(5, 1fr); gap: 4px; margin-bottom: 7px; width: 400px; } .dice button { padding: 4px 2px; color: #000; background: linear-gradient(#fff, #d4d2cd); border: 1px solid #98a0b5; border-radius: 3px; line-height: 1.35; } .dice b { display: block; font-weight: bold; } .dice button:disabled { opacity: .5; }
  .dice [aria-pressed=true] { background: linear-gradient(#e4f5de, #c3e6b8); border-color: #2c7a1c; box-shadow: inset 0 0 0 1px #2c7a1c; }
  .result { width: 400px; margin-bottom: 7px; padding: 6px 8px; background: #f7f6f3; border: 1px solid #c5c1b8; border-radius: 3px; font-size: 12px; } .result.good { background: #e4f5de; border-color: #2c7a1c; } .result.bad { background: #fbe3df; border-color: #b01005; }
  .list.rolls { width: 400px; height: 74px; }
  .end { display: flex; justify-content: flex-end; gap: 6px; }
  button:focus-visible, input:focus-visible { outline: 1px dotted #000; outline-offset: -3px; }
  .list .row { position: sticky; top: -4px; margin: -4px -4px 4px; padding: 5px; background: #e2dfd9; } .list .row .head { font-weight: bold; }
  @media (max-width: 640px) {
    * { font-size: 13px; }
    .win { left: 0 !important; width: 100% !important; min-width: 0; border-width: 1px 0; border-radius: 0; box-shadow: 0 0 8px 2px #0008; }
    .win:not(:has(.strip)) { top: 0 !important; }
    .bar { height: 40px; border-radius: 0; } .bar b { font-size: 15px; } .bar button { width: 40px; height: 32px; font-size: 18px; } .bar button + button { margin-left: 6px; }
    .menu > button { flex: 1; padding: 10px 4px; } .drop { min-width: 230px; max-height: 80vh; overflow: auto; } .drop button { padding: 10px 8px 10px 4px; }
    .big { height: 58px; padding: 0 8px; } .big b { font-size: 15px; } .big small { font-size: 12px; } .side { grid-template-columns: 1fr 1fr; } .switches { width: 100%; } .toggle { width: 50px; height: 28px; border-radius: 14px; } .toggle::after { width: 24px; height: 24px; } .toggle[aria-checked=true]::after { left: 23px; } .icon { width: 40px; height: 34px; } .chip { padding: 8px 10px; border-radius: 18px; } .btn.wide { height: 46px; font-size: 16px; } .more summary { padding: 11px 0; }
    .btn { min-height: 38px; padding: 6px 12px; } .stop { min-width: 84px; justify-content: center; } .strip div { white-space: normal; max-height: 34px; }
    .gauges { flex-wrap: wrap; gap: 4px 12px; } .log { height: 130px; font-size: 12px; } .log div, .log time { font-size: 12px; }
    .body { max-width: none; max-height: calc(100vh - 42px); max-height: calc(100dvh - 42px); } .body p { max-width: none; }
    .list, .list.wide, .list.steps, .list.rolls, .genes, .dice, .result, .opts section { width: 100%; } .teams { min-width: 0; }
    .list:not(.log):not(.rolls) { height: auto; max-height: 52vh; min-height: 90px; } .line { padding: 3px 0; }
    input, select, input.text { min-height: 36px; font-size: 16px; } input { width: 84px; } input[type=checkbox] { width: 22px; min-height: 22px; height: 22px; } select, select.pick { max-width: 100%; }
    .tabs { flex-wrap: wrap; } .tabs button { flex: 1; justify-content: center; padding: 9px 6px; }
    .opts { flex-direction: column; min-height: 0; max-height: calc(100vh - 100px); max-height: calc(100dvh - 100px); overflow: auto; } .opts nav { flex: none; flex-flow: row wrap; border: 0; border-bottom: 1px solid #b5b1a9; } .opts nav button { padding: 9px 8px; }
    .end, .foot { flex-wrap: wrap; } .cards { grid-template-columns: 1fr; } .gene { grid-template-columns: 18px 74px 1fr 20px 20px 64px; gap: 4px; padding: 9px 5px; }
    .step { flex-wrap: wrap; } .step > div { flex: 1 0 70%; } .step .btn { margin-left: auto; } .sum { grid-template-columns: 1fr 1fr; }
    .bars div { grid-template-columns: 62px 1fr; } .bars div > span:last-child { grid-column: 1 / -1; } .row { flex-wrap: wrap; } .opts .row { flex-wrap: nowrap; } .near { padding: 8px 4px; }
  }`;
    }
  });

  // embutido:otimizador
  var otimizador_default;
  var init_otimizador = __esm({
    "embutido:otimizador"() {
      otimizador_default = '(() => {\n  var __getOwnPropNames = Object.getOwnPropertyNames;\n  var __esm = (fn, res, err) => function __init() {\n    if (err) throw err[0];\n    try {\n      return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;\n    } catch (e) {\n      throw err = [e], e;\n    }\n  };\n  var __commonJS = (cb, mod) => function __require() {\n    try {\n      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;\n    } catch (e) {\n      throw mod = 0, e;\n    }\n  };\n\n  // otimizador/dados/base.json\n  var base_default;\n  var init_base = __esm({\n    "otimizador/dados/base.json"() {\n      base_default = {\n        criaturas: {\n          Amazon: { base: { hp: 415, ad: 42, ap: 40, armor: 22, mr: 24 }, ataquesPorSegundo: 0.33, escalaAD: "auto", escalaAP: "spell", distancia: true, venenosa: false, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Amazon" },\n          "Ancient Scarab": { base: { hp: 460, ad: 42, ap: 60, armor: 28, mr: 22 }, ataquesPorSegundo: 0.33, escalaAD: "auto", escalaAP: "spell", distancia: false, venenosa: true, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Ancient_Scarab" },\n          Banshee: { base: { hp: 530, ad: 46, ap: 60, armor: 24, mr: 24 }, ataquesPorSegundo: 0.33, escalaAD: "auto", escalaAP: "spell", distancia: false, venenosa: false, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Banshee" },\n          Bear: { base: { hp: 620, ad: 56, ap: 60, armor: 32, mr: 28 }, ataquesPorSegundo: 0.5, escalaAD: "spell", escalaAP: "spell", distancia: false, venenosa: false, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Bear" },\n          Behemoth: { base: { hp: 620, ad: 61, ap: 0, armor: 34, mr: 30 }, ataquesPorSegundo: 0.25, escalaAD: "auto", escalaAP: "spell", distancia: false, venenosa: false, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Behemoth" },\n          "Blue Djinn": { base: { hp: 480, ad: 44, ap: 60, armor: 24, mr: 22 }, ataquesPorSegundo: 0.5, escalaAD: "auto", escalaAP: "spell", distancia: false, venenosa: false, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Blue_Djinn" },\n          "Bog Raider": { base: { hp: 430, ad: 26, ap: 0, armor: 36, mr: 32 }, ataquesPorSegundo: 0.5, escalaAD: "auto", escalaAP: "spell", distancia: false, venenosa: true, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Bog_Raider" },\n          Bonelord: { base: { hp: 510, ad: 0, ap: 60, armor: 22, mr: 20 }, ataquesPorSegundo: 0.5, escalaAD: "auto", escalaAP: "spell", distancia: false, venenosa: false, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Bonelord" },\n          Bug: { base: { hp: 520, ad: 48, ap: 60, armor: 34, mr: 28 }, ataquesPorSegundo: 0.33, escalaAD: "auto", escalaAP: "", distancia: false, venenosa: true, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Bug" },\n          Clot: { base: { hp: 620, ad: 55, ap: 60, armor: 18, mr: 26 }, ataquesPorSegundo: 0.25, escalaAD: "auto", escalaAP: "spell", distancia: false, venenosa: true, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Clot" },\n          "Corym Charlatan": { base: { hp: 470, ad: 46, ap: 60, armor: 26, mr: 22 }, ataquesPorSegundo: 0.5, escalaAD: "auto", escalaAP: "spell", distancia: false, venenosa: false, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Corym_Charlatan" },\n          "Corym Skirmisher": { base: { hp: 465, ad: 46, ap: 0, armor: 26, mr: 24 }, ataquesPorSegundo: 0.5, escalaAD: "auto", escalaAP: "", distancia: false, venenosa: false, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Corym_Skirmisher" },\n          "Corym Vanguard": { base: { hp: 560, ad: 49, ap: 60, armor: 30, mr: 28 }, ataquesPorSegundo: 0.25, escalaAD: "both", escalaAP: "spell", distancia: false, venenosa: false, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Corym_Vanguard" },\n          Cyclops: { base: { hp: 560, ad: 76, ap: 60, armor: 36, mr: 30 }, ataquesPorSegundo: 0.2, escalaAD: "auto", escalaAP: "spell", distancia: false, venenosa: false, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Cyclops" },\n          "Cyclops Drone": { base: { hp: 560, ad: 64, ap: 60, armor: 29, mr: 30 }, ataquesPorSegundo: 0.2, escalaAD: "auto", escalaAP: "spell", distancia: false, venenosa: false, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Cyclops_Drone" },\n          "Cyclops Smith": { base: { hp: 560, ad: 41, ap: 20, armor: 29, mr: 30 }, ataquesPorSegundo: 0.25, escalaAD: "auto", escalaAP: "spell", distancia: false, venenosa: false, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Cyclops_Smith" },\n          Deer: { base: { hp: 160, ad: 0, ap: 60, armor: 24, mr: 24 }, ataquesPorSegundo: 0.5, escalaAD: "", escalaAP: "spell", distancia: false, venenosa: false, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Deer" },\n          Demon: { base: { hp: 540, ad: 32, ap: 60, armor: 32, mr: 30 }, ataquesPorSegundo: 0.5, escalaAD: "auto", escalaAP: "spell", distancia: false, venenosa: false, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Demon" },\n          "Demon Skeleton": { base: { hp: 540, ad: 50, ap: 60, armor: 26, mr: 26 }, ataquesPorSegundo: 0.5, escalaAD: "auto", escalaAP: "", distancia: false, venenosa: false, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Demon_Skeleton" },\n          Dragon: { base: { hp: 560, ad: 36, ap: 60, armor: 28, mr: 24 }, ataquesPorSegundo: 0.5, escalaAD: "auto", escalaAP: "spell", distancia: false, venenosa: false, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Dragon" },\n          "Dragon Lord": { base: { hp: 580, ad: 43, ap: 60, armor: 28, mr: 30 }, ataquesPorSegundo: 0.33, escalaAD: "auto", escalaAP: "spell", distancia: false, venenosa: false, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Dragon_Lord" },\n          Druid: { base: { hp: 515, ad: 0, ap: 60, armor: 28, mr: 26 }, ataquesPorSegundo: 0.5, escalaAD: "", escalaAP: "spell", distancia: false, venenosa: false, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Druid" },\n          Dwarf: { base: { hp: 475, ad: 0, ap: 60, armor: 25, mr: 25 }, ataquesPorSegundo: 0.5, escalaAD: "", escalaAP: "spell", distancia: false, venenosa: false, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Dwarf" },\n          "Dwarf Geomancer": { base: { hp: 380, ad: 20, ap: 60, armor: 22, mr: 18 }, ataquesPorSegundo: 0.5, escalaAD: "both", escalaAP: "spell", distancia: false, venenosa: false, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Dwarf_Geomancer" },\n          "Dwarf Guard": { base: { hp: 505, ad: 44, ap: 0, armor: 30, mr: 24 }, ataquesPorSegundo: 0.33, escalaAD: "auto", escalaAP: "", distancia: false, venenosa: false, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Dwarf_Guard" },\n          "Dwarf Soldier": { base: { hp: 570, ad: 52, ap: 0, armor: 24, mr: 22 }, ataquesPorSegundo: 0.5, escalaAD: "auto", escalaAP: "", distancia: true, venenosa: false, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Dwarf_Soldier" },\n          Elf: { base: { hp: 470, ad: 48, ap: 60, armor: 24, mr: 26 }, ataquesPorSegundo: 0.5, escalaAD: "auto", escalaAP: "spell", distancia: false, venenosa: false, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Elf" },\n          "Elf Arcanist": { base: { hp: 495, ad: 15, ap: 60, armor: 27, mr: 30 }, ataquesPorSegundo: 0.33, escalaAD: "auto", escalaAP: "auto", distancia: false, venenosa: false, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Elf_Arcanist" },\n          "Elf Scout": { base: { hp: 540, ad: 40, ap: 40, armor: 23, mr: 28 }, ataquesPorSegundo: 0.5, escalaAD: "auto", escalaAP: "spell", distancia: true, venenosa: false, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Elf_Scout" },\n          "Fire Devil": { base: { hp: 590, ad: 0, ap: 60, armor: 22, mr: 30 }, ataquesPorSegundo: 0.5, escalaAD: "", escalaAP: "spell", distancia: false, venenosa: false, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Fire_Devil" },\n          "Fire Elemental": { base: { hp: 530, ad: 0, ap: 60, armor: 24, mr: 30 }, ataquesPorSegundo: 0.5, escalaAD: "", escalaAP: "spell", distancia: false, venenosa: false, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Fire_Elemental" },\n          Firestarter: { base: { hp: 500, ad: 26, ap: 60, armor: 24, mr: 26 }, ataquesPorSegundo: 0.5, escalaAD: "auto", escalaAP: "spell", distancia: true, venenosa: false, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Firestarter" },\n          "Frost Troll": { base: { hp: 550, ad: 38, ap: 60, armor: 26, mr: 28 }, ataquesPorSegundo: 0.25, escalaAD: "auto", escalaAP: "spell", distancia: false, venenosa: false, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Frost_Troll" },\n          Ghost: { base: { hp: 530, ad: 0, ap: 60, armor: 24, mr: 24 }, ataquesPorSegundo: 0.5, escalaAD: "", escalaAP: "spell", distancia: false, venenosa: false, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Ghost" },\n          Ghoul: { base: { hp: 580, ad: 46, ap: 40, armor: 38, mr: 28 }, ataquesPorSegundo: 0.33, escalaAD: "auto", escalaAP: "spell", distancia: false, venenosa: false, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Ghoul" },\n          "Giant Spider": { base: { hp: 310, ad: 68, ap: 0, armor: 32, mr: 30 }, ataquesPorSegundo: 0.25, escalaAD: "auto", escalaAP: "", distancia: false, venenosa: true, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Giant_Spider" },\n          Goblin: { base: { hp: 470, ad: 20, ap: 0, armor: 24, mr: 26 }, ataquesPorSegundo: 1, escalaAD: "auto", escalaAP: "", distancia: false, venenosa: false, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Goblin" },\n          "Goblin Assassin": { base: { hp: 470, ad: 25, ap: 0, armor: 24, mr: 26 }, ataquesPorSegundo: 1, escalaAD: "auto", escalaAP: "", distancia: false, venenosa: false, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Goblin_Assassin" },\n          "Goblin Scavenger": { base: { hp: 470, ad: 18, ap: 40, armor: 24, mr: 26 }, ataquesPorSegundo: 1, escalaAD: "auto", escalaAP: "spell", distancia: false, venenosa: false, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Goblin_Scavenger" },\n          "Green Djinn": { base: { hp: 480, ad: 20, ap: 60, armor: 24, mr: 22 }, ataquesPorSegundo: 0.33, escalaAD: "auto", escalaAP: "spell", distancia: false, venenosa: false, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Green_Djinn" },\n          Healer: { base: { hp: null, ad: null, ap: null, armor: null, mr: null }, ataquesPorSegundo: 0.5, escalaAD: "", escalaAP: "", distancia: false, venenosa: false, obtenivel: false, fonte: "https://bestiaryarena.wiki.gg/wiki/Healer" },\n          Hero: { base: { hp: 520, ad: 42, ap: 0, armor: 28, mr: 28 }, ataquesPorSegundo: 0.5, escalaAD: "auto", escalaAP: "spell", distancia: false, venenosa: false, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Hero" },\n          Hunter: { base: { hp: 505, ad: 46, ap: 40, armor: 24, mr: 22 }, ataquesPorSegundo: 0.5, escalaAD: "auto", escalaAP: "spell", distancia: true, venenosa: false, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Hunter" },\n          Knight: { base: { hp: 530, ad: 58, ap: 40, armor: 28, mr: 30 }, ataquesPorSegundo: 0.25, escalaAD: "auto", escalaAP: "spell", distancia: false, venenosa: false, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Knight" },\n          Minotaur: { base: { hp: 600, ad: 54, ap: 60, armor: 36, mr: 32 }, ataquesPorSegundo: 0.33, escalaAD: "auto", escalaAP: "spell", distancia: false, venenosa: false, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Minotaur" },\n          "Minotaur Archer": { base: { hp: 520, ad: 58, ap: 0, armor: 22, mr: 26 }, ataquesPorSegundo: 0.2, escalaAD: "auto", escalaAP: "", distancia: true, venenosa: false, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Minotaur_Archer" },\n          "Minotaur Guard": { base: { hp: 560, ad: 46, ap: 60, armor: 36, mr: 32 }, ataquesPorSegundo: 0.33, escalaAD: "auto", escalaAP: "spell", distancia: false, venenosa: false, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Minotaur_Guard" },\n          "Minotaur Mage": { base: { hp: 620, ad: 0, ap: 60, armor: 21, mr: 30 }, ataquesPorSegundo: 0.5, escalaAD: "", escalaAP: "spell", distancia: false, venenosa: false, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Minotaur_Mage" },\n          Monk: { base: { hp: 570, ad: 32, ap: 60, armor: 28, mr: 26 }, ataquesPorSegundo: 0.5, escalaAD: "auto", escalaAP: "spell", distancia: false, venenosa: false, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Monk" },\n          Mummy: { base: { hp: 580, ad: 33, ap: 60, armor: 34, mr: 32 }, ataquesPorSegundo: 0.33, escalaAD: "auto", escalaAP: "spell", distancia: false, venenosa: false, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Mummy" },\n          Nightstalker: { base: { hp: 415, ad: 36, ap: 60, armor: 28, mr: 30 }, ataquesPorSegundo: 0.5, escalaAD: "auto", escalaAP: "spell", distancia: false, venenosa: false, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Nightstalker" },\n          Nomad: { base: { hp: 475, ad: 37, ap: 0, armor: 26, mr: 24 }, ataquesPorSegundo: 0.33, escalaAD: "auto", escalaAP: "spell", distancia: false, venenosa: false, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Nomad" },\n          "Orc Berserker": { base: { hp: 420, ad: 46, ap: 0, armor: 14, mr: 22 }, ataquesPorSegundo: 0.33, escalaAD: "auto", escalaAP: "", distancia: false, venenosa: false, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Orc_Berserker" },\n          "Orc Leader": { base: { hp: 570, ad: 44, ap: 60, armor: 34, mr: 36 }, ataquesPorSegundo: 0.5, escalaAD: "auto", escalaAP: "spell", distancia: false, venenosa: false, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Orc_Leader" },\n          "Orc Rider": { base: { hp: 540, ad: 18, ap: 60, armor: 28, mr: 22 }, ataquesPorSegundo: 0.5, escalaAD: "auto", escalaAP: "spell", distancia: false, venenosa: false, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Orc_Rider" },\n          "Orc Shaman": { base: { hp: 405, ad: 0, ap: 60, armor: 20, mr: 24 }, ataquesPorSegundo: 0.5, escalaAD: "both", escalaAP: "spell", distancia: false, venenosa: false, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Orc_Shaman" },\n          "Orc Spearman": { base: { hp: 615, ad: 52, ap: 0, armor: 24, mr: 22 }, ataquesPorSegundo: 0.5, escalaAD: "both", escalaAP: "", distancia: true, venenosa: false, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Orc_Spearman" },\n          "Orc Warlord": { base: { hp: 530, ad: 47, ap: 60, armor: 30, mr: 28 }, ataquesPorSegundo: 0.5, escalaAD: "auto", escalaAP: "both", distancia: false, venenosa: false, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Orc_Warlord" },\n          Orshabaal: { base: { hp: null, ad: null, ap: null, armor: null, mr: null }, ataquesPorSegundo: 0.33, escalaAD: "", escalaAP: "", distancia: false, venenosa: false, obtenivel: false, fonte: "https://bestiaryarena.wiki.gg/wiki/Orshabaal" },\n          Paladin: { base: { hp: 495, ad: 51, ap: 60, armor: 24, mr: 22 }, ataquesPorSegundo: 0.5, escalaAD: "auto", escalaAP: "spell", distancia: true, venenosa: false, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Paladin" },\n          "Poison Spider": { base: { hp: 550, ad: 60, ap: 60, armor: 27, mr: 30 }, ataquesPorSegundo: 0.5, escalaAD: "auto", escalaAP: "spell", distancia: false, venenosa: true, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Poison_Spider" },\n          "Polar Bear": { base: { hp: 580, ad: 0, ap: 60, armor: 26, mr: 30 }, ataquesPorSegundo: 0.5, escalaAD: "", escalaAP: "spell", distancia: false, venenosa: false, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Polar_Bear" },\n          Rat: { base: { hp: 540, ad: 57, ap: 40, armor: 32, mr: 30 }, ataquesPorSegundo: 0.5, escalaAD: "auto", escalaAP: "", distancia: false, venenosa: false, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Rat" },\n          Rorc: { base: { hp: 490, ad: 70, ap: 60, armor: 26, mr: 24 }, ataquesPorSegundo: 0.25, escalaAD: "auto", escalaAP: "spell", distancia: false, venenosa: false, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Rorc" },\n          Rostein: { base: { hp: null, ad: null, ap: null, armor: null, mr: null }, ataquesPorSegundo: 0.5, escalaAD: "", escalaAP: "", distancia: false, venenosa: false, obtenivel: false, fonte: "https://bestiaryarena.wiki.gg/wiki/Rostein" },\n          Rotworm: { base: { hp: 600, ad: 56, ap: 60, armor: 33, mr: 30 }, ataquesPorSegundo: 0.33, escalaAD: "auto", escalaAP: "spell", distancia: false, venenosa: false, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Rotworm" },\n          Scorpion: { base: { hp: 550, ad: 48, ap: 60, armor: 32, mr: 32 }, ataquesPorSegundo: 0.33, escalaAD: "auto", escalaAP: "spell", distancia: false, venenosa: true, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Scorpion" },\n          Sheep: { base: { hp: 60, ad: 0, ap: 60, armor: 18, mr: 22 }, ataquesPorSegundo: 0.5, escalaAD: "", escalaAP: "spell", distancia: false, venenosa: false, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Sheep" },\n          Shooter: { base: { hp: null, ad: null, ap: null, armor: null, mr: null }, ataquesPorSegundo: 0.5, escalaAD: "", escalaAP: "", distancia: true, venenosa: false, obtenivel: false, fonte: "https://bestiaryarena.wiki.gg/wiki/Shooter" },\n          Skeleton: { base: { hp: 285, ad: 36, ap: 60, armor: 36, mr: 36 }, ataquesPorSegundo: 0.5, escalaAD: "auto", escalaAP: "spell", distancia: false, venenosa: false, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Skeleton" },\n          Slime: { base: { hp: 620, ad: 55, ap: 60, armor: 18, mr: 26 }, ataquesPorSegundo: 0.25, escalaAD: "auto", escalaAP: "spell", distancia: false, venenosa: true, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Slime" },\n          Snake: { base: { hp: 540, ad: 42, ap: 60, armor: 26, mr: 32 }, ataquesPorSegundo: 0.5, escalaAD: "auto", escalaAP: "spell", distancia: false, venenosa: true, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Snake" },\n          Spider: { base: { hp: 650, ad: 46, ap: 60, armor: 28, mr: 32 }, ataquesPorSegundo: 0.33, escalaAD: "auto", escalaAP: "spell", distancia: false, venenosa: true, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Spider" },\n          Stalker: { base: { hp: 580, ad: 46, ap: 60, armor: 22, mr: 26 }, ataquesPorSegundo: 0.5, escalaAD: "both", escalaAP: "spell", distancia: false, venenosa: false, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Stalker" },\n          "Swamp Troll": { base: { hp: 525, ad: 44, ap: 60, armor: 26, mr: 24 }, ataquesPorSegundo: 0.33, escalaAD: "auto", escalaAP: "spell", distancia: false, venenosa: true, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Swamp_Troll" },\n          Thalas: { base: { hp: 455, ad: 32, ap: 60, armor: 26, mr: 22 }, ataquesPorSegundo: 0.5, escalaAD: "auto", escalaAP: "spell", distancia: false, venenosa: false, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Thalas" },\n          Tortoise: { base: { hp: 415, ad: 52, ap: 0, armor: 8, mr: 30 }, ataquesPorSegundo: 0.5, escalaAD: "auto", escalaAP: "", distancia: false, venenosa: false, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Tortoise" },\n          Troll: { base: { hp: 515, ad: 44, ap: 60, armor: 26, mr: 24 }, ataquesPorSegundo: 0.33, escalaAD: "both", escalaAP: "both", distancia: false, venenosa: false, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Troll" },\n          Valkyrie: { base: { hp: 570, ad: 32, ap: 30, armor: 30, mr: 26 }, ataquesPorSegundo: 0.29, escalaAD: "auto", escalaAP: "spell", distancia: false, venenosa: false, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Valkyrie" },\n          Warlock: { base: { hp: 360, ad: 0, ap: 60, armor: 22, mr: 18 }, ataquesPorSegundo: 0.5, escalaAD: "", escalaAP: "spell", distancia: false, venenosa: false, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Warlock" },\n          Wasp: { base: { hp: 630, ad: 53, ap: 60, armor: 18, mr: 32 }, ataquesPorSegundo: 0.5, escalaAD: "auto", escalaAP: "spell", distancia: false, venenosa: true, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Wasp" },\n          "Water Elemental": { base: { hp: 520, ad: 30, ap: 60, armor: 26, mr: 28 }, ataquesPorSegundo: 0.33, escalaAD: "auto", escalaAP: "spell", distancia: false, venenosa: false, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Water_Elemental" },\n          Werefox: { base: { hp: 475, ad: 31, ap: 40, armor: 23, mr: 26 }, ataquesPorSegundo: 0.33, escalaAD: "auto", escalaAP: "spell", distancia: true, venenosa: false, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Werefox" },\n          "Winter Wolf": { base: { hp: 580, ad: 56, ap: 60, armor: 28, mr: 26 }, ataquesPorSegundo: 0.5, escalaAD: "auto", escalaAP: "spell", distancia: false, venenosa: false, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Winter_Wolf" },\n          Witch: { base: { hp: 550, ad: 0, ap: 60, armor: 21, mr: 30 }, ataquesPorSegundo: 0.5, escalaAD: "", escalaAP: "spell", distancia: false, venenosa: false, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Witch" },\n          Wolf: { base: { hp: 580, ad: 56, ap: 60, armor: 28, mr: 26 }, ataquesPorSegundo: 0.5, escalaAD: "auto", escalaAP: "spell", distancia: false, venenosa: false, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Wolf" },\n          Wyvern: { base: { hp: 500, ad: 36, ap: 60, armor: 24, mr: 24 }, ataquesPorSegundo: 0.5, escalaAD: "auto", escalaAP: "spell", distancia: false, venenosa: false, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Wyvern" },\n          Yeti: { base: { hp: 590, ad: 70, ap: 60, armor: 30, mr: 26 }, ataquesPorSegundo: 0.2, escalaAD: "auto", escalaAP: "spell", distancia: false, venenosa: false, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Yeti" },\n          "Dwarf Merrymancer": { base: { hp: 380, ad: 20, ap: 60, armor: 22, mr: 18 }, ataquesPorSegundo: 0.5, escalaAD: "both", escalaAP: "spell", distancia: false, venenosa: false, obtenivel: false, fonte: "https://bestiaryarena.wiki.gg/wiki/Dwarf_Merrymancer" },\n          "Football Elemental": { base: { hp: 520, ad: 30, ap: 60, armor: 26, mr: 28 }, ataquesPorSegundo: 0.33, escalaAD: "auto", escalaAP: "spell", distancia: false, venenosa: false, obtenivel: false, fonte: "https://bestiaryarena.wiki.gg/wiki/Football_Elemental" },\n          "Goblin Gumslinger": { base: { hp: 470, ad: 20, ap: 0, armor: 24, mr: 26 }, ataquesPorSegundo: 1, escalaAD: "auto", escalaAP: "", distancia: false, venenosa: false, obtenivel: false, fonte: "https://bestiaryarena.wiki.gg/wiki/Goblin_Gumslinger" },\n          "Goblin Hood": { base: { hp: 470, ad: 20, ap: 0, armor: 24, mr: 26 }, ataquesPorSegundo: 1, escalaAD: "auto", escalaAP: "", distancia: false, venenosa: false, obtenivel: false, fonte: "https://bestiaryarena.wiki.gg/wiki/Goblin_Hood" },\n          "Goblin Saboteur": { base: { hp: 470, ad: 25, ap: 0, armor: 24, mr: 26 }, ataquesPorSegundo: 1, escalaAD: "auto", escalaAP: "", distancia: false, venenosa: false, obtenivel: false, fonte: "https://bestiaryarena.wiki.gg/wiki/Goblin_Saboteur" },\n          "Gummy Raider": { base: { hp: 430, ad: 26, ap: 0, armor: 36, mr: 32 }, ataquesPorSegundo: 0.5, escalaAD: "auto", escalaAP: "spell", distancia: false, venenosa: true, obtenivel: false, fonte: "https://bestiaryarena.wiki.gg/wiki/Gummy_Raider" },\n          Reindeer: { base: { hp: 160, ad: 0, ap: 60, armor: 24, mr: 24 }, ataquesPorSegundo: 0.5, escalaAD: "", escalaAP: "spell", distancia: false, venenosa: false, obtenivel: false, fonte: "https://bestiaryarena.wiki.gg/wiki/Reindeer" },\n          "Unionized Goblin": { base: { hp: 470, ad: 18, ap: 40, armor: 24, mr: 26 }, ataquesPorSegundo: 1, escalaAD: "auto", escalaAP: "spell", distancia: false, venenosa: false, obtenivel: false, fonte: "https://bestiaryarena.wiki.gg/wiki/Unionized_Goblin" },\n          Astronis: { base: { hp: null, ad: null, ap: null, armor: null, mr: null }, ataquesPorSegundo: 0.33, escalaAD: "", escalaAP: "", distancia: false, venenosa: false, obtenivel: false, fonte: "https://bestiaryarena.wiki.gg/wiki/Astronis" },\n          Barrel: { base: { hp: null, ad: null, ap: null, armor: null, mr: null }, ataquesPorSegundo: 0.5, escalaAD: "", escalaAP: "", distancia: false, venenosa: false, obtenivel: false, fonte: "https://bestiaryarena.wiki.gg/wiki/Barrel" },\n          "Barrel Goblin": { base: { hp: null, ad: null, ap: null, armor: null, mr: null }, ataquesPorSegundo: 0.5, escalaAD: "", escalaAP: "", distancia: false, venenosa: false, obtenivel: false, fonte: "https://bestiaryarena.wiki.gg/wiki/Barrel_Goblin" },\n          "Beer Barrel": { base: { hp: null, ad: null, ap: null, armor: null, mr: null }, ataquesPorSegundo: 0.5, escalaAD: "", escalaAP: "", distancia: false, venenosa: false, obtenivel: false, fonte: "https://bestiaryarena.wiki.gg/wiki/Beer_Barrel" },\n          "Black Knight": { base: { hp: null, ad: null, ap: null, armor: null, mr: null }, ataquesPorSegundo: 2, escalaAD: "", escalaAP: "", distancia: false, venenosa: false, obtenivel: false, fonte: "https://bestiaryarena.wiki.gg/wiki/Black_Knight" },\n          "Cake Drake": { base: { hp: null, ad: null, ap: null, armor: null, mr: null }, ataquesPorSegundo: 0.5, escalaAD: "", escalaAP: "", distancia: false, venenosa: false, obtenivel: false, fonte: "https://bestiaryarena.wiki.gg/wiki/Cake_Drake" },\n          "Cobra Statue": { base: { hp: null, ad: null, ap: null, armor: null, mr: null }, ataquesPorSegundo: 0.5, escalaAD: "", escalaAP: "", distancia: false, venenosa: false, obtenivel: false, fonte: "https://bestiaryarena.wiki.gg/wiki/Cobra_Statue" },\n          "Dark Apprentice": { base: { hp: 475, ad: 0, ap: 60, armor: 22, mr: 24 }, ataquesPorSegundo: 0.5, escalaAD: "", escalaAP: "spell", distancia: false, venenosa: false, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Dark_Apprentice" },\n          "Dark Magician": { base: { hp: 475, ad: 0, ap: 60, armor: 22, mr: 24 }, ataquesPorSegundo: 0.5, escalaAD: "", escalaAP: "spell", distancia: false, venenosa: false, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Dark_Magician" },\n          "Dead Tree": { base: { hp: null, ad: null, ap: null, armor: null, mr: null }, ataquesPorSegundo: 0.5, escalaAD: "", escalaAP: "", distancia: false, venenosa: false, obtenivel: false, fonte: "https://bestiaryarena.wiki.gg/wiki/Dead_Tree" },\n          Dharalion: { base: { hp: null, ad: null, ap: null, armor: null, mr: null }, ataquesPorSegundo: 0.33, escalaAD: "", escalaAP: "", distancia: false, venenosa: false, obtenivel: false, fonte: "https://bestiaryarena.wiki.gg/wiki/Dharalion" },\n          "Dwarf Henchman": { base: { hp: null, ad: null, ap: null, armor: null, mr: null }, ataquesPorSegundo: 0.5, escalaAD: "", escalaAP: "", distancia: false, venenosa: false, obtenivel: false, fonte: "https://bestiaryarena.wiki.gg/wiki/Dwarf_Henchman" },\n          "Earth Crystal": { base: { hp: null, ad: null, ap: null, armor: null, mr: null }, ataquesPorSegundo: 0.5, escalaAD: "", escalaAP: "", distancia: false, venenosa: false, obtenivel: false, fonte: "https://bestiaryarena.wiki.gg/wiki/Earth_Crystal" },\n          "Energy Crystal": { base: { hp: null, ad: null, ap: null, armor: null, mr: null }, ataquesPorSegundo: 0.5, escalaAD: "", escalaAP: "", distancia: false, venenosa: false, obtenivel: false, fonte: "https://bestiaryarena.wiki.gg/wiki/Energy_Crystal" },\n          "Grynch Clan Commander": { base: { hp: null, ad: null, ap: null, armor: null, mr: null }, ataquesPorSegundo: 0.5, escalaAD: "", escalaAP: "", distancia: false, venenosa: false, obtenivel: false, fonte: "https://bestiaryarena.wiki.gg/wiki/Grynch_Clan_Commander" },\n          "Grynch Clan Mastermind": { base: { hp: null, ad: null, ap: null, armor: null, mr: null }, ataquesPorSegundo: 0.5, escalaAD: "", escalaAP: "", distancia: false, venenosa: false, obtenivel: false, fonte: "https://bestiaryarena.wiki.gg/wiki/Grynch_Clan_Mastermind" },\n          Larva: { base: { hp: null, ad: null, ap: null, armor: null, mr: null }, ataquesPorSegundo: 0.5, escalaAD: "", escalaAP: "", distancia: false, venenosa: false, obtenivel: false, fonte: "https://bestiaryarena.wiki.gg/wiki/Larva" },\n          Lavahole: { base: { hp: null, ad: null, ap: null, armor: null, mr: null }, ataquesPorSegundo: 0.5, escalaAD: "", escalaAP: "", distancia: false, venenosa: false, obtenivel: false, fonte: "https://bestiaryarena.wiki.gg/wiki/Lavahole" },\n          "Magma Crystal": { base: { hp: null, ad: null, ap: null, armor: null, mr: null }, ataquesPorSegundo: 0.5, escalaAD: "", escalaAP: "", distancia: false, venenosa: false, obtenivel: false, fonte: "https://bestiaryarena.wiki.gg/wiki/Magma_Crystal" },\n          "Mateusz Dragon Wielki": { base: { hp: null, ad: null, ap: null, armor: null, mr: null }, ataquesPorSegundo: 0.5, escalaAD: "", escalaAP: "", distancia: false, venenosa: false, obtenivel: false, fonte: "https://bestiaryarena.wiki.gg/wiki/Mateusz_Dragon_Wielki" },\n          "Monster Cauldron": { base: { hp: null, ad: null, ap: null, armor: null, mr: null }, ataquesPorSegundo: 0.5, escalaAD: "", escalaAP: "", distancia: false, venenosa: false, obtenivel: false, fonte: "https://bestiaryarena.wiki.gg/wiki/Module:CreatureData/Data" },\n          "Monster Cauldron (creature)": { base: { hp: null, ad: null, ap: null, armor: null, mr: null }, ataquesPorSegundo: 0.5, escalaAD: "", escalaAP: "", distancia: false, venenosa: false, obtenivel: false, fonte: "https://bestiaryarena.wiki.gg/wiki/Monster_Cauldron_(creature)" },\n          Morguthis: { base: { hp: null, ad: null, ap: null, armor: null, mr: null }, ataquesPorSegundo: 0.5, escalaAD: "", escalaAP: "", distancia: false, venenosa: false, obtenivel: false, fonte: "https://bestiaryarena.wiki.gg/wiki/Morguthis" },\n          Obelisk: { base: { hp: null, ad: null, ap: null, armor: null, mr: null }, ataquesPorSegundo: 0.5, escalaAD: "", escalaAP: "", distancia: false, venenosa: false, obtenivel: false, fonte: "https://bestiaryarena.wiki.gg/wiki/Obelisk" },\n          "Old Giant Spider": { base: { hp: null, ad: null, ap: null, armor: null, mr: null }, ataquesPorSegundo: 0.25, escalaAD: "", escalaAP: "", distancia: false, venenosa: false, obtenivel: false, fonte: "https://bestiaryarena.wiki.gg/wiki/Old_Giant_Spider" },\n          Omruc: { base: { hp: null, ad: null, ap: null, armor: null, mr: null }, ataquesPorSegundo: 1, escalaAD: "", escalaAP: "", distancia: false, venenosa: false, obtenivel: false, fonte: "https://bestiaryarena.wiki.gg/wiki/Omruc" },\n          Orc: { base: { hp: null, ad: null, ap: null, armor: null, mr: null }, ataquesPorSegundo: 0.5, escalaAD: "", escalaAP: "", distancia: false, venenosa: false, obtenivel: false, fonte: "https://bestiaryarena.wiki.gg/wiki/Orc" },\n          "Orc Warrior": { base: { hp: null, ad: null, ap: null, armor: null, mr: null }, ataquesPorSegundo: 0.5, escalaAD: "", escalaAP: "", distancia: false, venenosa: false, obtenivel: false, fonte: "https://bestiaryarena.wiki.gg/wiki/Orc_Warrior" },\n          Rahemos: { base: { hp: null, ad: null, ap: null, armor: null, mr: null }, ataquesPorSegundo: 0.5, escalaAD: "", escalaAP: "", distancia: false, venenosa: false, obtenivel: false, fonte: "https://bestiaryarena.wiki.gg/wiki/Rahemos" },\n          "Regeneration Tank": { base: { hp: null, ad: null, ap: null, armor: null, mr: null }, ataquesPorSegundo: 0.5, escalaAD: "", escalaAP: "", distancia: false, venenosa: false, obtenivel: false, fonte: "https://bestiaryarena.wiki.gg/wiki/Regeneration_Tank" },\n          Scarab: { base: { hp: null, ad: null, ap: null, armor: null, mr: null }, ataquesPorSegundo: 0.5, escalaAD: "", escalaAP: "", distancia: false, venenosa: false, obtenivel: false, fonte: "https://bestiaryarena.wiki.gg/wiki/Scarab" },\n          "Setzer Gambler": { base: { hp: null, ad: null, ap: null, armor: null, mr: null }, ataquesPorSegundo: 0.5, escalaAD: "", escalaAP: "", distancia: false, venenosa: false, obtenivel: false, fonte: "https://bestiaryarena.wiki.gg/wiki/Setzer_Gambler" },\n          Snowman: { base: { hp: null, ad: null, ap: null, armor: null, mr: null }, ataquesPorSegundo: 0.5, escalaAD: "", escalaAP: "", distancia: false, venenosa: false, obtenivel: false, fonte: "https://bestiaryarena.wiki.gg/wiki/Snowman" },\n          "Squidgy Slime": { base: { hp: null, ad: null, ap: null, armor: null, mr: null }, ataquesPorSegundo: 0.25, escalaAD: "", escalaAP: "", distancia: false, venenosa: false, obtenivel: false, fonte: "https://bestiaryarena.wiki.gg/wiki/Squidgy_Slime" },\n          "Stone Golem": { base: { hp: null, ad: null, ap: null, armor: null, mr: null }, ataquesPorSegundo: 0.33, escalaAD: "", escalaAP: "", distancia: false, venenosa: false, obtenivel: false, fonte: "https://bestiaryarena.wiki.gg/wiki/Stone_Golem" },\n          "Sweaty Cyclops": { base: { hp: null, ad: null, ap: null, armor: null, mr: null }, ataquesPorSegundo: 0.25, escalaAD: "", escalaAP: "", distancia: false, venenosa: false, obtenivel: false, fonte: "https://bestiaryarena.wiki.gg/wiki/Sweaty_Cyclops" },\n          Tentugly: { base: { hp: null, ad: null, ap: null, armor: null, mr: null }, ataquesPorSegundo: 0.5, escalaAD: "", escalaAP: "", distancia: false, venenosa: false, obtenivel: false, fonte: "https://bestiaryarena.wiki.gg/wiki/Tentugly" },\n          "The Pale Count": { base: { hp: 505, ad: 46, ap: 60, armor: 25, mr: 28 }, ataquesPorSegundo: 0.5, escalaAD: "auto", escalaAP: "spell", distancia: false, venenosa: false, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/The_Pale_Count" },\n          "The Percht Queen": { base: { hp: null, ad: null, ap: null, armor: null, mr: null }, ataquesPorSegundo: 0.5, escalaAD: "", escalaAP: "", distancia: false, venenosa: false, obtenivel: false, fonte: "https://bestiaryarena.wiki.gg/wiki/The_Percht_Queen" },\n          Ti: { base: { hp: null, ad: null, ap: null, armor: null, mr: null }, ataquesPorSegundo: 0.5, escalaAD: "", escalaAP: "", distancia: false, venenosa: false, obtenivel: false, fonte: "https://bestiaryarena.wiki.gg/wiki/Ti" },\n          "Troll-Trained Salamander": { base: { hp: null, ad: null, ap: null, armor: null, mr: null }, ataquesPorSegundo: 0.5, escalaAD: "", escalaAP: "", distancia: false, venenosa: false, obtenivel: false, fonte: "https://bestiaryarena.wiki.gg/wiki/Troll-Trained_Salamander" },\n          "Vampire Bride": { base: { hp: 875, ad: 28, ap: 60, armor: 18, mr: 16 }, ataquesPorSegundo: 0.5, escalaAD: "auto", escalaAP: "spell", distancia: false, venenosa: false, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Vampire_Bride" },\n          Vladrukh: { base: { hp: null, ad: null, ap: null, armor: null, mr: null }, ataquesPorSegundo: 0.5, escalaAD: "", escalaAP: "", distancia: false, venenosa: false, obtenivel: false, fonte: "https://bestiaryarena.wiki.gg/wiki/Vladrukh" },\n          "War Wolf": { base: { hp: null, ad: null, ap: null, armor: null, mr: null }, ataquesPorSegundo: 0.5, escalaAD: "", escalaAP: "", distancia: false, venenosa: false, obtenivel: false, fonte: "https://bestiaryarena.wiki.gg/wiki/War_Wolf" },\n          "Willi Wasp": { base: { hp: null, ad: null, ap: null, armor: null, mr: null }, ataquesPorSegundo: 0.5, escalaAD: "", escalaAP: "", distancia: false, venenosa: false, obtenivel: false, fonte: "https://bestiaryarena.wiki.gg/wiki/Willi_Wasp" },\n          "Albino Gazer": { base: { hp: 84, ad: 0, ap: 0, armor: 0, mr: 17 }, ataquesPorSegundo: 0.5, escalaAD: "auto", escalaAP: "", distancia: false, venenosa: false, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Albino_Gazer" },\n          "Chubby Gazer": { base: { hp: 150, ad: 0, ap: 0, armor: 0, mr: 0 }, ataquesPorSegundo: 0.5, escalaAD: "auto", escalaAP: "", distancia: false, venenosa: false, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Chubby_Gazer" },\n          "Mystic Gazer": { base: { hp: 100, ad: 0, ap: 0, armor: 0, mr: 20 }, ataquesPorSegundo: 0.5, escalaAD: "auto", escalaAP: "", distancia: false, venenosa: false, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Mystic_Gazer" },\n          "Psychic Gazer": { base: { hp: 100, ad: 0, ap: 40, armor: 0, mr: 0 }, ataquesPorSegundo: 0.5, escalaAD: "auto", escalaAP: "", distancia: false, venenosa: false, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Psychic_Gazer" },\n          "Spiky Gazer": { base: { hp: 100, ad: 20, ap: 0, armor: 0, mr: 0 }, ataquesPorSegundo: 0.5, escalaAD: "auto", escalaAP: "", distancia: false, venenosa: false, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Spiky_Gazer" },\n          "Sturdy Gazer": { base: { hp: 100, ad: 0, ap: 0, armor: 20, mr: 0 }, ataquesPorSegundo: 0.5, escalaAD: "auto", escalaAP: "", distancia: false, venenosa: false, obtenivel: true, fonte: "https://bestiaryarena.wiki.gg/wiki/Sturdy_Gazer" }\n        },\n        mapas: {\n          Sewers: { regiao: "Rookgaard", tipo: "normal", ordem: 0, stamina: 3, maxRank: 1, maxTime: 1, inimigos: [{ criatura: "Rat", nivel: 10 }], formacoes: 1, dicaWiki: "Orc Spearman", fonte: "https://bestiaryarena.wiki.gg/wiki/Sewers" },\n          "Rat Plague": { regiao: "Rookgaard", tipo: "raid", ordem: 1, stamina: 15, maxRank: 13, maxTime: 7, inimigos: [{ criatura: "Rat", nivel: 30, equipamentos: ["Ratana"] }, { criatura: "Rat", nivel: 30, equipamentos: ["Ratana"] }, { criatura: "Rat", nivel: 30, equipamentos: ["Ratana"] }, { criatura: "Rat", nivel: 30, equipamentos: ["Ratana"] }, { criatura: "Rat", nivel: 30, equipamentos: ["Ratana"] }, { criatura: "Rat", nivel: 30, equipamentos: ["Ratana"] }, { criatura: "Rat", nivel: 30, equipamentos: ["Bloody Edge"] }, { criatura: "Rat", nivel: 30, equipamentos: ["Bloody Edge"] }, { criatura: "Rat", nivel: 30, equipamentos: ["Bloody Edge"] }, { criatura: "Rat", nivel: 30, equipamentos: ["Bloody Edge"] }, { criatura: "Rat", nivel: 30, equipamentos: ["Bloody Edge"] }], formacoes: 1, dicaWiki: null, fonte: "https://bestiaryarena.wiki.gg/wiki/Rat_Plague" },\n          "Wheat Field": { regiao: "Rookgaard", tipo: "normal", ordem: 2, stamina: 3, maxRank: 1, maxTime: 1, inimigos: [{ criatura: "Snake", nivel: 15 }], formacoes: 1, dicaWiki: "Orc Spearman", fonte: "https://bestiaryarena.wiki.gg/wiki/Wheat_Field" },\n          "Evergreen Fields": { regiao: "Rookgaard", tipo: "normal", ordem: 3, stamina: 6, maxRank: 3, maxTime: 2, inimigos: [{ criatura: "Rat", nivel: 15 }, { criatura: "Sheep", nivel: 20 }], formacoes: 1, dicaWiki: null, fonte: "https://bestiaryarena.wiki.gg/wiki/Evergreen_Fields" },\n          "Wolf\'s Den": { regiao: "Rookgaard", tipo: "normal", ordem: 4, stamina: 6, maxRank: 3, maxTime: 2, inimigos: [{ criatura: "Wolf", nivel: 15 }, { criatura: "Wolf", nivel: 15 }], formacoes: 1, dicaWiki: "Orc Spearman, Bear", fonte: "https://bestiaryarena.wiki.gg/wiki/Wolf\'s_Den" },\n          "Honeyflower Tower": { regiao: "Rookgaard", tipo: "normal", ordem: 5, stamina: 9, maxRank: 5, maxTime: 3, inimigos: [{ criatura: "Wasp", nivel: 15 }, { criatura: "Wasp", nivel: 15 }, { criatura: "Bear", nivel: 15 }], formacoes: 1, dicaWiki: "Orc Spearman, Bear, Rat", fonte: "https://bestiaryarena.wiki.gg/wiki/Honeyflower_Tower" },\n          "Spider Lair": { regiao: "Rookgaard", tipo: "normal", ordem: 6, stamina: 9, maxRank: 5, maxTime: 3, inimigos: [{ criatura: "Poison Spider", nivel: 10 }, { criatura: "Poison Spider", nivel: 10 }, { criatura: "Spider", nivel: 15 }], formacoes: 1, dicaWiki: "Orc Spearman, Bear, Rat", fonte: "https://bestiaryarena.wiki.gg/wiki/Spider_Lair" },\n          "Goblin Bridge": { regiao: "Rookgaard", tipo: "normal", ordem: 7, stamina: 9, maxRank: 5, maxTime: 3, inimigos: [{ criatura: "Minotaur", nivel: 10 }, { criatura: "Goblin", nivel: 15 }, { criatura: "Goblin", nivel: 15 }], formacoes: 1, dicaWiki: "Orc Spearman, Bear, Snake", fonte: "https://bestiaryarena.wiki.gg/wiki/Goblin_Bridge" },\n          "Goblin Temple": { regiao: "Rookgaard", tipo: "normal", ordem: 8, stamina: 9, maxRank: 5, maxTime: 3, inimigos: [{ criatura: "Orc Spearman", nivel: 15 }, { criatura: "Wasp", nivel: 15 }, { criatura: "Goblin", nivel: 15 }], formacoes: 1, dicaWiki: "Orc Spearman, Bear, Rat", fonte: "https://bestiaryarena.wiki.gg/wiki/Goblin_Temple" },\n          "Minotaur Mage Room": { regiao: "Rookgaard", tipo: "normal", ordem: 9, stamina: 9, maxRank: 5, maxTime: 3, inimigos: [{ criatura: "Minotaur", nivel: 20 }, { criatura: "Minotaur", nivel: 20 }, { criatura: "Minotaur Mage", nivel: 25 }], formacoes: 1, dicaWiki: "Orc Spearman, Bear, Rat", fonte: "https://bestiaryarena.wiki.gg/wiki/Minotaur_Mage_Room" },\n          "Rotten Graveyard": { regiao: "Rookgaard", tipo: "normal", ordem: 10, stamina: 12, maxRank: 7, maxTime: 4, inimigos: [{ criatura: "Skeleton", nivel: 20 }, { criatura: "Skeleton", nivel: 20 }, { criatura: "Rotworm", nivel: 20 }, { criatura: "Rotworm", nivel: 20 }], formacoes: 1, dicaWiki: "Orc Spearman, Bear, Rat, Goblin", fonte: "https://bestiaryarena.wiki.gg/wiki/Rotten_Graveyard" },\n          "Katana Quest": { regiao: "Rookgaard", tipo: "normal", ordem: 11, stamina: 15, maxRank: 9, maxTime: 5, inimigos: [{ criatura: "Skeleton", nivel: 25 }, { criatura: "Skeleton", nivel: 25 }, { criatura: "Rotworm", nivel: 25 }, { criatura: "Rotworm", nivel: 25 }, { criatura: "Troll", nivel: 25 }], formacoes: 1, dicaWiki: "Orc Spearman, Bear, Rat, Goblin, Wolf", fonte: "https://bestiaryarena.wiki.gg/wiki/Katana_Quest" },\n          "Bear Room": { regiao: "Rookgaard", tipo: "normal", ordem: 12, stamina: 6, maxRank: 3, maxTime: 2, inimigos: [{ criatura: "Minotaur Mage", nivel: 70 }, { criatura: "Bear", nivel: 70 }], formacoes: 1, dicaWiki: "Demon Skeleton, Minotaur Archer", fonte: "https://bestiaryarena.wiki.gg/wiki/Bear_Room" },\n          "Minotaur Hell": { regiao: "Rookgaard", tipo: "normal", ordem: 13, stamina: 9, maxRank: 5, maxTime: 3, inimigos: [{ criatura: "Minotaur", nivel: 75 }, { criatura: "Minotaur", nivel: 75 }, { criatura: "Wolf", nivel: 75 }], formacoes: 1, dicaWiki: null, fonte: "https://bestiaryarena.wiki.gg/wiki/Minotaur_Hell" },\n          "Amazon.com Warehouse": { regiao: "Venore", tipo: "raid", ordem: 105, stamina: 12, maxRank: null, maxTime: null, inimigos: [{ criatura: "Amazon", nivel: 99, equipamentos: ["Dreaded Cleaver"] }, { criatura: "Amazon", nivel: 99, equipamentos: ["Sanguine Bow"] }, { criatura: "Witch", nivel: 99, equipamentos: ["Blue Robe"] }], formacoes: 16, dicaWiki: null, fonte: "https://bestiaryarena.wiki.gg/wiki/Amazon.com_Warehouse" },\n          "Amber\'s Raft": { regiao: "Rookgaard", tipo: "normal", ordem: 14, stamina: 9, maxRank: 5, maxTime: 3, inimigos: [{ criatura: "Poison Spider", nivel: 80 }, { criatura: "Snake", nivel: 80 }, { criatura: "Bug", nivel: 80 }], formacoes: 1, dicaWiki: null, fonte: "https://bestiaryarena.wiki.gg/wiki/Amber\'s_Raft" },\n          "Stonehome Cave": { regiao: "Edron", tipo: "normal", ordem: 110, stamina: 2, maxRank: null, maxTime: null, inimigos: [{ criatura: "Bog Raider", nivel: 140 }, { criatura: "Bog Raider", nivel: 140 }, { criatura: "Bog Raider", nivel: 140 }], formacoes: 16, dicaWiki: null, fonte: "https://bestiaryarena.wiki.gg/wiki/Stonehome_Cave" },\n          "Swampy Path": { regiao: "Rookgaard", tipo: "normal", ordem: 15, stamina: 9, maxRank: 5, maxTime: 3, inimigos: [{ criatura: "Skeleton", nivel: 80 }, { criatura: "Rotworm", nivel: 80 }, { criatura: "Slime", nivel: 80 }], formacoes: 1, dicaWiki: null, fonte: "https://bestiaryarena.wiki.gg/wiki/Swampy_Path" },\n          "Lonesome Dragon": { regiao: "Rookgaard", tipo: "normal", ordem: 16, stamina: 12, maxRank: 7, maxTime: 4, inimigos: [{ criatura: "Dragon", nivel: 500 }], formacoes: 1, dicaWiki: null, fonte: "https://bestiaryarena.wiki.gg/wiki/Lonesome_Dragon" },\n          "Grim Theater": { regiao: "Edron", tipo: "raid", ordem: 107, stamina: 15, maxRank: null, maxTime: null, inimigos: [{ criatura: "Vladrukh", nivel: 666 }], formacoes: 1, dicaWiki: null, fonte: "https://bestiaryarena.wiki.gg/wiki/Grim_Theater" },\n          "Halloween Mansion": { regiao: "Carlin", tipo: "event", ordem: 17, stamina: 6, maxRank: 15, maxTime: 8, inimigos: [{ criatura: "Regeneration Tank", nivel: 99 }, { criatura: "Gummy Raider", nivel: 50 }, { criatura: "Monster Cauldron", nivel: 99 }], formacoes: 16, dicaWiki: null, fonte: "https://bestiaryarena.wiki.gg/wiki/Halloween_Mansion" },\n          "City Boardgames": { regiao: "Carlin", tipo: "normal", ordem: 18, stamina: 12, maxRank: 7, maxTime: 4, inimigos: [{ criatura: "Bug", nivel: 25 }, { criatura: "Bug", nivel: 25 }, { criatura: "Wasp", nivel: 30 }, { criatura: "Wasp", nivel: 30 }], formacoes: 1, dicaWiki: "Orc Spearman, Bear, Goblin, Wolf", fonte: "https://bestiaryarena.wiki.gg/wiki/City_Boardgames" },\n          "Buzzing Madness": { regiao: "Carlin", tipo: "raid", ordem: 19, stamina: 6, maxRank: 5, maxTime: 3, inimigos: [{ criatura: "Wasp", nivel: 10, equipamentos: ["Skull Helmet"] }, { criatura: "Wasp", nivel: 10, equipamentos: ["Skull Helmet"] }, { criatura: "Wasp", nivel: 10, equipamentos: ["Skull Helmet"] }, { criatura: "Wasp", nivel: 10, equipamentos: ["Skull Helmet"] }, { criatura: "Wasp", nivel: 10, equipamentos: ["Skull Helmet"] }, { criatura: "Wasp", nivel: 10, equipamentos: ["Skull Helmet"] }, { criatura: "Wasp", nivel: 10, equipamentos: ["Skull Helmet"] }, { criatura: "Wasp", nivel: 10, equipamentos: ["Skull Helmet"] }, { criatura: "Willi Wasp", nivel: 100, equipamentos: ["Boots of Haste"] }], formacoes: 1, dicaWiki: null, fonte: "https://bestiaryarena.wiki.gg/wiki/Buzzing_Madness" },\n          "Carlin Sewers": { regiao: "Carlin", tipo: "normal", ordem: 20, stamina: 6, maxRank: 3, maxTime: 2, inimigos: [{ criatura: "Bug", nivel: 30 }, { criatura: "Slime", nivel: 30 }], formacoes: 1, dicaWiki: "Orc Spearman, Rat", fonte: "https://bestiaryarena.wiki.gg/wiki/Carlin_Sewers" },\n          "White Wave Cellar": { regiao: "Carlin", tipo: "event", ordem: 21, stamina: 9, maxRank: 7, maxTime: 4, inimigos: [{ criatura: "Beer Barrel", nivel: 1 }, { criatura: "Beer Barrel", nivel: 1 }, { criatura: "Beer Barrel", nivel: 1 }, { criatura: "Beer Barrel", nivel: 1 }, { criatura: "Beer Barrel", nivel: 1 }, { criatura: "Goblin Gumslinger", nivel: 5 }, { criatura: "Goblin Gumslinger", nivel: 5 }, { criatura: "Goblin Gumslinger", nivel: 5 }, { criatura: "Goblin Gumslinger", nivel: 5 }, { criatura: "Grynch Clan Mastermind", nivel: 200 }], formacoes: 1, dicaWiki: null, fonte: "https://bestiaryarena.wiki.gg/wiki/White_Wave_Cellar" },\n          "Isle of Kings": { regiao: "Carlin", tipo: "normal", ordem: 22, stamina: 6, maxRank: 3, maxTime: 2, inimigos: [{ criatura: "Monk", nivel: 30 }, { criatura: "Monk", nivel: 30 }], formacoes: 1, dicaWiki: null, fonte: "https://bestiaryarena.wiki.gg/wiki/Isle_of_Kings" },\n          "Monastery Catacombs": { regiao: "Carlin", tipo: "raid", ordem: 23, stamina: 12, maxRank: 9, maxTime: 5, inimigos: [{ criatura: "Ghost", nivel: 50, equipamentos: ["Blue Robe"] }, { criatura: "Ghost", nivel: 50, equipamentos: ["Blue Robe"] }, { criatura: "Ghost", nivel: 50, equipamentos: ["Blue Robe"] }, { criatura: "Ghost", nivel: 50, equipamentos: ["Blue Robe"] }, { criatura: "Ghost", nivel: 50, equipamentos: ["Blue Robe"] }, { criatura: "Stalker", nivel: 50, equipamentos: ["Ectoplasmic Shield"] }, { criatura: "Stalker", nivel: 50, equipamentos: ["Ectoplasmic Shield"] }], formacoes: 1, dicaWiki: null, fonte: "https://bestiaryarena.wiki.gg/wiki/Monastery_Catacombs" },\n          "Ghostlands Surface": { regiao: "Carlin", tipo: "normal", ordem: 24, stamina: 9, maxRank: 5, maxTime: 3, inimigos: [{ criatura: "Rat", nivel: 30 }, { criatura: "Rat", nivel: 30 }, { criatura: "Ghost", nivel: 30 }], formacoes: 1, dicaWiki: "Orc Spearman, Bear, Rat", fonte: "https://bestiaryarena.wiki.gg/wiki/Ghostlands_Surface" },\n          "Ghostlands Library": { regiao: "Carlin", tipo: "normal", ordem: 25, stamina: 9, maxRank: 5, maxTime: 3, inimigos: [{ criatura: "Poison Spider", nivel: 30 }, { criatura: "Poison Spider", nivel: 30 }, { criatura: "Ghoul", nivel: 35 }], formacoes: 1, dicaWiki: "Orc Spearman, Bear, Rat", fonte: "https://bestiaryarena.wiki.gg/wiki/Ghostlands_Library" },\n          "Ghostlands Ritual Site": { regiao: "Carlin", tipo: "normal", ordem: 26, stamina: 9, maxRank: 5, maxTime: 3, inimigos: [{ criatura: "Fire Devil", nivel: 30 }, { criatura: "Fire Devil", nivel: 30 }, { criatura: "Ghoul", nivel: 35 }], formacoes: 1, dicaWiki: "Orc Spearman, Bear, Rat", fonte: "https://bestiaryarena.wiki.gg/wiki/Ghostlands_Ritual_Site" },\n          "Ghostlands Boneyard": { regiao: "Carlin", tipo: "raid", ordem: 27, stamina: 12, maxRank: 11, maxTime: 6, inimigos: [{ criatura: "Skeleton", nivel: 30, equipamentos: ["Jester Hat"] }, { criatura: "Skeleton", nivel: 30, equipamentos: ["Jester Hat"] }, { criatura: "Skeleton", nivel: 30, equipamentos: ["Jester Hat"] }, { criatura: "Skeleton", nivel: 30, equipamentos: ["Jester Hat"] }, { criatura: "Skeleton", nivel: 30, equipamentos: ["Jester Hat"] }, { criatura: "Skeleton", nivel: 30, equipamentos: ["Jester Hat"] }, { criatura: "Rotworm", nivel: 50, equipamentos: ["White Skull"] }], formacoes: 1, dicaWiki: null, fonte: "https://bestiaryarena.wiki.gg/wiki/Ghostlands_Boneyard" },\n          "Demon Skeleton Hell": { regiao: "Carlin", tipo: "normal", ordem: 28, stamina: 9, maxRank: 5, maxTime: 3, inimigos: [{ criatura: "Demon Skeleton", nivel: 30 }, { criatura: "Demon Skeleton", nivel: 30 }, { criatura: "Demon Skeleton", nivel: 30 }], formacoes: 1, dicaWiki: null, fonte: "https://bestiaryarena.wiki.gg/wiki/Demon_Skeleton_Hell" },\n          "Zathroth\'s Throne": { regiao: "Carlin", tipo: "normal", ordem: 29, stamina: 9, maxRank: 5, maxTime: 3, inimigos: [{ criatura: "Scorpion", nivel: 35 }, { criatura: "Stalker", nivel: 35 }, { criatura: "Mummy", nivel: 35 }], formacoes: 1, dicaWiki: "Orc Spearman, Bear, Rat", fonte: "https://bestiaryarena.wiki.gg/wiki/Zathroth\'s_Throne" },\n          "Demonrage Seal": { regiao: "Carlin", tipo: "normal", ordem: 30, stamina: 12, maxRank: 7, maxTime: 4, inimigos: [{ criatura: "Demon Skeleton", nivel: 35 }, { criatura: "Demon Skeleton", nivel: 35 }, { criatura: "Ghost", nivel: 35 }, { criatura: "Ghost", nivel: 35 }], formacoes: 1, dicaWiki: "Orc Spearman, Bear, Rat, Goblin", fonte: "https://bestiaryarena.wiki.gg/wiki/Demonrage_Seal" },\n          "Banshee\'s Last Room": { regiao: "Carlin", tipo: "normal", ordem: 31, stamina: 12, maxRank: 7, maxTime: 4, inimigos: [{ criatura: "Banshee", nivel: 40 }, { criatura: "Banshee", nivel: 40 }, { criatura: "Banshee", nivel: 40 }, { criatura: "Dragon Lord", nivel: 40 }], formacoes: 1, dicaWiki: "Orc Spearman, Bear, Goblin, Wolf", fonte: "https://bestiaryarena.wiki.gg/wiki/Banshee\'s_Last_Room" },\n          "Mamma Longlegs Nest": { regiao: "Venore", tipo: "raid", ordem: 108, stamina: 12, maxRank: null, maxTime: null, inimigos: [{ criatura: "Giant Spider", nivel: 150, equipamentos: ["Dreaded Cleaver"] }], formacoes: 16, dicaWiki: null, fonte: "https://bestiaryarena.wiki.gg/wiki/Mamma_Longlegs_Nest" },\n          "Maze Gates": { regiao: "Carlin", tipo: "normal", ordem: 32, stamina: 9, maxRank: 5, maxTime: 3, inimigos: [{ criatura: "Ghoul", nivel: 85 }, { criatura: "Dragon Lord", nivel: 85 }, { criatura: "Minotaur Guard", nivel: 85 }], formacoes: 1, dicaWiki: null, fonte: "https://bestiaryarena.wiki.gg/wiki/Maze_Gates" },\n          "Labyrinth Depths": { regiao: "Carlin", tipo: "normal", ordem: 33, stamina: 9, maxRank: 5, maxTime: 3, inimigos: [{ criatura: "Monk", nivel: 90 }, { criatura: "Minotaur Archer", nivel: 90 }, { criatura: "Cyclops", nivel: 90 }], formacoes: 1, dicaWiki: null, fonte: "https://bestiaryarena.wiki.gg/wiki/Labyrinth_Depths" },\n          "Hidden City of Demona": { regiao: "Carlin", tipo: "normal", ordem: 34, stamina: 9, maxRank: 5, maxTime: 3, inimigos: [{ criatura: "Elf Arcanist", nivel: 95 }, { criatura: "Warlock", nivel: 95 }, { criatura: "Warlock", nivel: 95 }], formacoes: 1, dicaWiki: null, fonte: "https://bestiaryarena.wiki.gg/wiki/Hidden_City_of_Demona" },\n          "Teleporter Trap": { regiao: "Carlin", tipo: "normal", ordem: 35, stamina: 18, maxRank: 7, maxTime: 4, inimigos: [{ criatura: "Druid", nivel: 30 }, { criatura: "Druid", nivel: 30 }, { criatura: "Fire Devil", nivel: 35 }, { criatura: "Fire Devil", nivel: 35 }, { criatura: "Fire Devil", nivel: 35 }, { criatura: "Monk", nivel: 50 }], formacoes: 1, dicaWiki: null, fonte: "https://bestiaryarena.wiki.gg/wiki/Teleporter_Trap" },\n          "Tibia Ball League": { regiao: "Carlin", tipo: "event", ordem: 36, stamina: 12, maxRank: 5, maxTime: 3, inimigos: [{ criatura: "Football Elemental", nivel: 30, equipamentos: ["Grey Tome"] }], formacoes: 1, dicaWiki: null, fonte: "https://bestiaryarena.wiki.gg/wiki/Tibia_Ball_League" },\n          "Folda Boat": { regiao: "Folda", tipo: "normal", ordem: 37, stamina: 9, maxRank: 5, maxTime: 3, inimigos: [{ criatura: "Druid", nivel: 40 }, { criatura: "Fire Elemental", nivel: 40 }, { criatura: "Fire Elemental", nivel: 40 }], formacoes: 1, dicaWiki: "Orc Spearman, Demon Skeleton, Fire Devil/Goblin", fonte: "https://bestiaryarena.wiki.gg/wiki/Folda_Boat" },\n          "Orshabaal Raid": { regiao: "Edron", tipo: "raid", ordem: 109, stamina: 6, maxRank: null, maxTime: null, inimigos: [{ criatura: "Orshabaal", nivel: 300 }, { criatura: "Rostein", nivel: 120 }, { criatura: "Shooter", nivel: 89 }, { criatura: "Healer", nivel: 55 }], formacoes: 1, dicaWiki: null, fonte: "https://bestiaryarena.wiki.gg/wiki/Orshabaal_Raid" },\n          "Permafrosted Hole": { regiao: "Folda", tipo: "raid", ordem: 38, stamina: 12, maxRank: 7, maxTime: 4, inimigos: [{ criatura: "Polar Bear", nivel: 90, equipamentos: ["Hailstorm Rod"] }, { criatura: "Polar Bear", nivel: 90, equipamentos: ["Hailstorm Rod"] }, { criatura: "Polar Bear", nivel: 90, equipamentos: ["Hailstorm Rod"] }, { criatura: "Polar Bear", nivel: 90, equipamentos: ["Hailstorm Rod"] }, { criatura: "Polar Bear", nivel: 90, equipamentos: ["Hailstorm Rod"] }, { criatura: "Polar Bear", nivel: 90, equipamentos: ["Hailstorm Rod"] }, { criatura: "Polar Bear", nivel: 90, equipamentos: ["Hailstorm Rod"] }], formacoes: 1, dicaWiki: null, fonte: "https://bestiaryarena.wiki.gg/wiki/Permafrosted_Hole" },\n          "Cave Entrance": { regiao: "Folda", tipo: "normal", ordem: 39, stamina: 6, maxRank: 3, maxTime: 2, inimigos: [{ criatura: "Frost Troll", nivel: 40 }, { criatura: "Winter Wolf", nivel: 45 }], formacoes: 1, dicaWiki: "Bear, Demon Skeleton", fonte: "https://bestiaryarena.wiki.gg/wiki/Cave_Entrance" },\n          "Jammed Mailbox": { regiao: "Folda", tipo: "raid", ordem: 40, stamina: 15, maxRank: 9, maxTime: 5, inimigos: [{ criatura: "Frost Troll", nivel: 50, equipamentos: ["Blue Robe"] }, { criatura: "Frost Troll", nivel: 50, equipamentos: ["Blue Robe"] }, { criatura: "Winter Wolf", nivel: 50, equipamentos: ["Epee"] }, { criatura: "Winter Wolf", nivel: 50, equipamentos: ["Epee"] }, { criatura: "Yeti", nivel: 130, equipamentos: ["Wand of Decay"] }], formacoes: 1, dicaWiki: null, fonte: "https://bestiaryarena.wiki.gg/wiki/Jammed_Mailbox" },\n          "Frozen Aquifer": { regiao: "Folda", tipo: "normal", ordem: 41, stamina: 6, maxRank: 3, maxTime: 2, inimigos: [{ criatura: "Water Elemental", nivel: 45 }, { criatura: "Water Elemental", nivel: 45 }], formacoes: 1, dicaWiki: "Orc Spearman, Demon Skeleton", fonte: "https://bestiaryarena.wiki.gg/wiki/Frozen_Aquifer" },\n          "Frosted Bunker": { regiao: "Folda", tipo: "raid", ordem: 42, stamina: 12, maxRank: 9, maxTime: 5, inimigos: [{ criatura: "Frost Troll", nivel: 40, equipamentos: ["Bonelord Helmet"] }, { criatura: "Frost Troll", nivel: 40, equipamentos: ["Bonelord Helmet"] }, { criatura: "Frost Troll", nivel: 40, equipamentos: ["Bonelord Helmet"] }, { criatura: "Frost Troll", nivel: 40, equipamentos: ["Bonelord Helmet"] }, { criatura: "Water Elemental", nivel: 40, equipamentos: ["Springsprout Rod"] }, { criatura: "Water Elemental", nivel: 40, equipamentos: ["Springsprout Rod"] }, { criatura: "Water Elemental", nivel: 40, equipamentos: ["Vampire Shield"] }], formacoes: 1, dicaWiki: null, fonte: "https://bestiaryarena.wiki.gg/wiki/Frosted_Bunker" },\n          "Alawar\'s Vault": { regiao: "Folda", tipo: "normal", ordem: 43, stamina: 12, maxRank: 7, maxTime: 4, inimigos: [{ criatura: "Minotaur", nivel: 45 }, { criatura: "Minotaur Mage", nivel: 45 }, { criatura: "Minotaur Archer", nivel: 45 }, { criatura: "Minotaur Guard", nivel: 45 }], formacoes: 1, dicaWiki: "Orc Spearman, Bear, Demon Skeleton, Minotaur Mage", fonte: "https://bestiaryarena.wiki.gg/wiki/Alawar\'s_Vault" },\n          "Vega Mountain": { regiao: "Folda", tipo: "normal", ordem: 44, stamina: 9, maxRank: 5, maxTime: 3, inimigos: [{ criatura: "Wyvern", nivel: 45 }, { criatura: "Wyvern", nivel: 45 }, { criatura: "Dragon Lord", nivel: 50 }], formacoes: 1, dicaWiki: "Bear, Demon Skeleton, Minotaur Archer", fonte: "https://bestiaryarena.wiki.gg/wiki/Vega_Mountain" },\n          "Santa Claus Home": { regiao: "Folda", tipo: "normal", ordem: 45, stamina: 12, maxRank: 7, maxTime: 4, inimigos: [{ criatura: "Goblin", nivel: 50 }, { criatura: "Winter Wolf", nivel: 50 }, { criatura: "Winter Wolf", nivel: 50 }, { criatura: "Deer", nivel: 50 }], formacoes: 1, dicaWiki: "Orc Spearman, Monk, Demon Skeleton, Fire Devil", fonte: "https://bestiaryarena.wiki.gg/wiki/Santa_Claus_Home" },\n          "Vega Stronghold": { regiao: "Folda", tipo: "normal", ordem: 46, stamina: 9, maxRank: 5, maxTime: 3, inimigos: [{ criatura: "Deer", nivel: 10, equipamentos: ["Blue Robe"] }, { criatura: "Deer", nivel: 10, equipamentos: ["Blue Robe"] }, { criatura: "Deer", nivel: 10, equipamentos: ["Blue Robe"] }, { criatura: "Goblin", nivel: 50 }, { criatura: "Goblin", nivel: 50 }, { criatura: "Goblin", nivel: 50 }], formacoes: 1, dicaWiki: null, fonte: "https://bestiaryarena.wiki.gg/wiki/Vega_Stronghold" },\n          "Ruprecht\'s Hut": { regiao: "Folda", tipo: "event", ordem: 47, stamina: 9, maxRank: 7, maxTime: 4, inimigos: [{ criatura: "Goblin Saboteur", nivel: 35, equipamentos: ["Ice Rapier"] }, { criatura: "Goblin Saboteur", nivel: 35, equipamentos: ["Ice Rapier"] }, { criatura: "Goblin Saboteur", nivel: 35, equipamentos: ["Ice Rapier"] }, { criatura: "Unionized Goblin", nivel: 35, equipamentos: ["Cranial Basher"] }, { criatura: "Unionized Goblin", nivel: 35, equipamentos: ["Cranial Basher"] }, { criatura: "Yeti", nivel: 50 }], formacoes: 1, dicaWiki: null, fonte: "https://bestiaryarena.wiki.gg/wiki/Ruprecht\'s_Hut" },\n          "Hedge Maze": { regiao: "Ab\'Dendriel", tipo: "normal", ordem: 48, stamina: 9, maxRank: 5, maxTime: 3, inimigos: [{ criatura: "Elf", nivel: 50 }, { criatura: "Elf Scout", nivel: 50 }, { criatura: "Elf Scout", nivel: 50 }], formacoes: 1, dicaWiki: "Orc Spearman, Demon Skeleton, Minotaur Archer", fonte: "https://bestiaryarena.wiki.gg/wiki/Hedge_Maze" },\n          "Hedge Maze Trap": { regiao: "Ab\'Dendriel", tipo: "raid", ordem: 49, stamina: 18, maxRank: 15, maxTime: 8, inimigos: [{ criatura: "Elf Scout", nivel: 50, equipamentos: ["Chain Bolter"] }, { criatura: "Elf Scout", nivel: 50, equipamentos: ["Chain Bolter"] }, { criatura: "Elf Scout", nivel: 50, equipamentos: ["Chain Bolter"] }, { criatura: "Elf Scout", nivel: 50, equipamentos: ["Chain Bolter"] }, { criatura: "Elf Scout", nivel: 50, equipamentos: ["Chain Bolter"] }, { criatura: "Elf Scout", nivel: 50, equipamentos: ["Chain Bolter"] }, { criatura: "Elf Scout", nivel: 50, equipamentos: ["Chain Bolter"] }, { criatura: "Elf Scout", nivel: 50, equipamentos: ["Chain Bolter"] }], formacoes: 1, dicaWiki: null, fonte: "https://bestiaryarena.wiki.gg/wiki/Hedge_Maze_Trap" },\n          "Ab\'Dendriel Hive": { regiao: "Ab\'Dendriel", tipo: "normal", ordem: 50, stamina: 3, maxRank: 1, maxTime: 1, inimigos: [{ criatura: "Wasp", nivel: 50 }], formacoes: 1, dicaWiki: "Elf Scout", fonte: "https://bestiaryarena.wiki.gg/wiki/Ab\'Dendriel_Hive" },\n          Elvenbane: { regiao: "Ab\'Dendriel", tipo: "normal", ordem: 51, stamina: 12, maxRank: 7, maxTime: 4, inimigos: [{ criatura: "Elf Arcanist", nivel: 60 }, { criatura: "Elf Arcanist", nivel: 60 }, { criatura: "Demon Skeleton", nivel: 60 }, { criatura: "Demon Skeleton", nivel: 60 }], formacoes: 1, dicaWiki: "Monk, Demon Skeleton, Minotaur Archer, Elf Scout", fonte: "https://bestiaryarena.wiki.gg/wiki/Elvenbane" },\n          "Tower of Whitewatch (Shield)": { regiao: "Ab\'Dendriel", tipo: "raid", ordem: 52, stamina: 15, maxRank: 9, maxTime: 5, inimigos: [{ criatura: "Orc Rider", nivel: 80, equipamentos: ["White Skull"] }, { criatura: "Orc Rider", nivel: 80, equipamentos: ["Fire Axe"] }, { criatura: "Orc Warlord", nivel: 80, equipamentos: ["Amazon Shield"] }, { criatura: "Orc Warlord", nivel: 80, equipamentos: ["White Skull"] }, { criatura: "Orc Warlord", nivel: 80, equipamentos: ["Vampire Shield"] }], formacoes: 1, dicaWiki: null, fonte: "https://bestiaryarena.wiki.gg/wiki/Tower_of_Whitewatch_(Shield)" },\n          "Tower of Whitewatch (Helmet)": { regiao: "Ab\'Dendriel", tipo: "raid", ordem: 53, stamina: 15, maxRank: 9, maxTime: 5, inimigos: [{ criatura: "Orc Rider", nivel: 80, equipamentos: ["White Skull"] }, { criatura: "Orc Rider", nivel: 80, equipamentos: ["Fire Axe"] }, { criatura: "Orc Warlord", nivel: 80, equipamentos: ["Amazon Helmet"] }, { criatura: "Orc Warlord", nivel: 80, equipamentos: ["White Skull"] }, { criatura: "Orc Warlord", nivel: 80, equipamentos: ["Vampire Shield"] }], formacoes: 1, dicaWiki: null, fonte: "https://bestiaryarena.wiki.gg/wiki/Tower_of_Whitewatch_(Helmet)" },\n          "Tower of Whitewatch (Armor)": { regiao: "Ab\'Dendriel", tipo: "raid", ordem: 54, stamina: 12, maxRank: 7, maxTime: 4, inimigos: [{ criatura: "Orc Leader", nivel: 80, equipamentos: ["Medusa Shield"] }, { criatura: "Orc Rider", nivel: 80, equipamentos: ["Fire Axe"] }, { criatura: "Orc Warlord", nivel: 80, equipamentos: ["Amazon Armor"] }, { criatura: "Orc Warlord", nivel: 80, equipamentos: ["Epee"] }], formacoes: 1, dicaWiki: null, fonte: "https://bestiaryarena.wiki.gg/wiki/Tower_of_Whitewatch_(Armor)" },\n          "Femor Hills": { regiao: "Ab\'Dendriel", tipo: "normal", ordem: 55, stamina: 9, maxRank: 5, maxTime: 3, inimigos: [{ criatura: "Wolf", nivel: 60 }, { criatura: "Goblin Scavenger", nivel: 60 }, { criatura: "Goblin Assassin", nivel: 60 }], formacoes: 1, dicaWiki: "Orc Spearman, Demon Skeleton, Minotaur Archer", fonte: "https://bestiaryarena.wiki.gg/wiki/Femor_Hills" },\n          "Orcish Barricade": { regiao: "Ab\'Dendriel", tipo: "raid", ordem: 56, stamina: 15, maxRank: 11, maxTime: 6, inimigos: [{ criatura: "Orc Spearman", nivel: 50, equipamentos: ["Giant Sword"] }, { criatura: "Orc Spearman", nivel: 50, equipamentos: ["Giant Sword"] }, { criatura: "Orc Spearman", nivel: 50, equipamentos: ["Giant Sword"] }, { criatura: "Orc Spearman", nivel: 50, equipamentos: ["Giant Sword"] }, { criatura: "Orc Spearman", nivel: 50, equipamentos: ["Giant Sword"] }, { criatura: "Orc Spearman", nivel: 50, equipamentos: ["Giant Sword"] }, { criatura: "Orc Spearman", nivel: 50, equipamentos: ["Giant Sword"] }, { criatura: "Orc Spearman", nivel: 50, equipamentos: ["Giant Sword"] }, { criatura: "Orc Berserker", nivel: 60, equipamentos: ["Amulet of Loss"] }], formacoes: 1, dicaWiki: null, fonte: "https://bestiaryarena.wiki.gg/wiki/Orcish_Barricade" },\n          "Orcish Barracks": { regiao: "Ab\'Dendriel", tipo: "normal", ordem: 57, stamina: 12, maxRank: 7, maxTime: 4, inimigos: [{ criatura: "Orc Berserker", nivel: 60 }, { criatura: "Orc Berserker", nivel: 60 }, { criatura: "Orc Leader", nivel: 60 }, { criatura: "Orc Shaman", nivel: 60 }], formacoes: 1, dicaWiki: "Bear, Demon Skeleton, Fire Devil, Elf Scout", fonte: "https://bestiaryarena.wiki.gg/wiki/Orcish_Barracks" },\n          "The Orc King Hall": { regiao: "Ab\'Dendriel", tipo: "normal", ordem: 58, stamina: 15, maxRank: 9, maxTime: 5, inimigos: [{ criatura: "Orc Spearman", nivel: 60 }, { criatura: "Slime", nivel: 60 }, { criatura: "Orc Rider", nivel: 60, equipamentos: ["Bloody Edge"] }, { criatura: "Orc Rider", nivel: 60, equipamentos: ["Fire Axe"] }, { criatura: "Orc Warlord", nivel: 60, equipamentos: ["Dwarven Helmet"] }], formacoes: 1, dicaWiki: null, fonte: "https://bestiaryarena.wiki.gg/wiki/The_Orc_King_Hall" },\n          "A Shamanic Ritual": { regiao: "Ab\'Dendriel", tipo: "normal", ordem: 59, stamina: 15, maxRank: 7, maxTime: 4, inimigos: [{ criatura: "Orc Shaman", nivel: 85, equipamentos: ["Skullcracker Armor"] }, { criatura: "Orc Shaman", nivel: 85, equipamentos: ["Boots of Haste"] }, { criatura: "Orc Shaman", nivel: 85, equipamentos: ["Vampire Shield"] }, { criatura: "Orc Shaman", nivel: 85, equipamentos: ["Giant Sword"] }, { criatura: "Orc Leader", nivel: 85, equipamentos: ["Medusa Shield"] }], formacoes: 1, dicaWiki: null, fonte: "https://bestiaryarena.wiki.gg/wiki/A_Shamanic_Ritual" },\n          "Shore Camp": { regiao: "Ab\'Dendriel", tipo: "normal", ordem: 60, stamina: 9, maxRank: 5, maxTime: 3, inimigos: [{ criatura: "Orc Warlord", nivel: 90, equipamentos: ["Epee"] }, { criatura: "Orc Warlord", nivel: 90, equipamentos: ["Epee"] }, { criatura: "Orc Warlord", nivel: 90, equipamentos: ["Epee"] }], formacoes: 1, dicaWiki: null, fonte: "https://bestiaryarena.wiki.gg/wiki/Shore_Camp" },\n          "Orcsmith Orcshop": { regiao: "Ab\'Dendriel", tipo: "normal", ordem: 61, stamina: 6, maxRank: 9, maxTime: 5, inimigos: [{ criatura: "Orc", nivel: 30 }, { criatura: "Orc", nivel: 30 }, { criatura: "Orc", nivel: 30 }, { criatura: "Orc", nivel: 30 }, { criatura: "Orc", nivel: 30 }, { criatura: "Orc", nivel: 30 }, { criatura: "Orc", nivel: 30 }, { criatura: "Sweaty Cyclops", nivel: 50 }, { criatura: "Orc Leader", nivel: 200, equipamentos: ["Medusa Shield"] }], formacoes: 1, dicaWiki: null, fonte: "https://bestiaryarena.wiki.gg/wiki/Orcsmith_Orcshop" },\n          "Orc Fortress Outskirts": { regiao: "Kazordoon", tipo: "normal", ordem: 62, stamina: 9, maxRank: 5, maxTime: 3, inimigos: [{ criatura: "Rorc", nivel: 70, equipamentos: ["Boots of Haste"] }, { criatura: "Rorc", nivel: 70, equipamentos: ["Bloody Edge"] }, { criatura: "Wyvern", nivel: 75 }], formacoes: 1, dicaWiki: null, fonte: "https://bestiaryarena.wiki.gg/wiki/Orc_Fortress_Outskirts" },\n          "Poacher Cave (Bear)": { regiao: "Kazordoon", tipo: "raid", ordem: 63, stamina: 9, maxRank: 9, maxTime: 5, inimigos: [{ criatura: "Bear", nivel: 80, equipamentos: ["Medusa Shield"] }, { criatura: "Bear", nivel: 80, equipamentos: ["Bear Skin"] }, { criatura: "Bear", nivel: 80, equipamentos: ["Dwarven Legs"] }, { criatura: "Bear", nivel: 80, equipamentos: ["Cranial Basher"] }, { criatura: "Bear", nivel: 80, equipamentos: ["Giant Sword"] }], formacoes: 1, dicaWiki: null, fonte: "https://bestiaryarena.wiki.gg/wiki/Poacher_Cave_(Bear)" },\n          "Poacher Cave (Wolf)": { regiao: "Kazordoon", tipo: "raid", ordem: 64, stamina: 9, maxRank: 9, maxTime: 5, inimigos: [{ criatura: "Wolf", nivel: 50, equipamentos: ["Epee"] }, { criatura: "Wolf", nivel: 50, equipamentos: ["Epee"] }, { criatura: "Wolf", nivel: 50, equipamentos: ["Epee"] }, { criatura: "Wolf", nivel: 50, equipamentos: ["Vampire Shield"] }, { criatura: "Wolf", nivel: 50, equipamentos: ["Vampire Shield"] }], formacoes: 1, dicaWiki: null, fonte: "https://bestiaryarena.wiki.gg/wiki/Poacher_Cave_(Wolf)" },\n          "The Farms": { regiao: "Kazordoon", tipo: "normal", ordem: 65, stamina: 9, maxRank: 5, maxTime: 3, inimigos: [{ criatura: "Knight", nivel: 75, equipamentos: ["Giant Sword"] }, { criatura: "Knight", nivel: 75, equipamentos: ["Fire Axe"] }, { criatura: "Knight", nivel: 75, equipamentos: ["Cranial Basher"] }], formacoes: 1, dicaWiki: null, fonte: "https://bestiaryarena.wiki.gg/wiki/The_Farms" },\n          Eclipse: { regiao: "Kazordoon", tipo: "normal", ordem: 66, stamina: 12, maxRank: 7, maxTime: 4, inimigos: [{ criatura: "Witch", nivel: 100 }, { criatura: "Witch", nivel: 100 }, { criatura: "Witch", nivel: 100 }, { criatura: "Witch", nivel: 100 }, { criatura: "Witch", nivel: 100 }], formacoes: 1, dicaWiki: null, fonte: "https://bestiaryarena.wiki.gg/wiki/Eclipse" },\n          "Dwarven Brewery": { regiao: "Kazordoon", tipo: "normal", ordem: 67, stamina: 9, maxRank: 5, maxTime: 3, inimigos: [{ criatura: "Rat", nivel: 75, equipamentos: ["Ratana"] }, { criatura: "Dwarf", nivel: 80, equipamentos: ["Bonelord Helmet"] }, { criatura: "Dwarf", nivel: 80, equipamentos: ["Boots of Haste"] }], formacoes: 1, dicaWiki: null, fonte: "https://bestiaryarena.wiki.gg/wiki/Dwarven_Brewery" },\n          "Jolly Axeman Tavern": { regiao: "Kazordoon", tipo: "event", ordem: 68, stamina: 9, maxRank: 9, maxTime: 5, inimigos: [{ criatura: "Dwarf Merrymancer", nivel: 25, equipamentos: ["Orclops Santa"] }, { criatura: "Dwarf Merrymancer", nivel: 25, equipamentos: ["Orclops Santa"] }, { criatura: "The Percht Queen", nivel: 200 }], formacoes: 1, dicaWiki: null, fonte: "https://bestiaryarena.wiki.gg/wiki/Jolly_Axeman_Tavern" },\n          "Mine Hub": { regiao: "Kazordoon", tipo: "normal", ordem: 69, stamina: 15, maxRank: 9, maxTime: 5, inimigos: [{ criatura: "Rotworm", nivel: 80, equipamentos: ["Giant Sword"] }, { criatura: "Dwarf", nivel: 80, equipamentos: ["Bonelord Helmet"] }, { criatura: "Dwarf Soldier", nivel: 80, equipamentos: ["Fire Axe"] }, { criatura: "Dwarf Soldier", nivel: 80, equipamentos: ["Cranial Basher"] }, { criatura: "Dwarf Guard", nivel: 80, equipamentos: ["Dwarven Legs"] }], formacoes: 1, dicaWiki: null, fonte: "https://bestiaryarena.wiki.gg/wiki/Mine_Hub" },\n          "Emperor Kruzak\'s Treasure Room": { regiao: "Kazordoon", tipo: "normal", ordem: 70, stamina: 9, maxRank: 5, maxTime: 3, inimigos: [{ criatura: "Dwarf Guard", nivel: 80, equipamentos: ["Dwarven Legs"] }, { criatura: "Dwarf Guard", nivel: 80, equipamentos: ["Dwarven Helmet"] }, { criatura: "Dwarf Geomancer", nivel: 80, equipamentos: ["Blue Robe"] }], formacoes: 1, dicaWiki: null, fonte: "https://bestiaryarena.wiki.gg/wiki/Emperor_Kruzak\'s_Treasure_Room" },\n          "Mad Technomancer\'s Lab": { regiao: "Kazordoon", tipo: "normal", ordem: 71, stamina: 18, maxRank: 7, maxTime: 4, inimigos: [{ criatura: "Energy Crystal", nivel: 50, equipamentos: ["Ice Rapier"] }, { criatura: "Energy Crystal", nivel: 50, equipamentos: ["Cranial Basher"] }, { criatura: "Energy Crystal", nivel: 50, equipamentos: ["Fire Axe"] }, { criatura: "Energy Crystal", nivel: 50, equipamentos: ["Epee"] }, { criatura: "Magma Crystal", nivel: 50 }, { criatura: "Earth Crystal", nivel: 50 }], formacoes: 1, dicaWiki: null, fonte: "https://bestiaryarena.wiki.gg/wiki/Mad_Technomancer\'s_Lab" },\n          "Awash Steamship": { regiao: "Kazordoon", tipo: "normal", ordem: 72, stamina: 6, maxRank: 3, maxTime: 2, inimigos: [{ criatura: "Bog Raider", nivel: 90, equipamentos: ["Boots of Haste"] }, { criatura: "Bog Raider", nivel: 90, equipamentos: ["Medusa Shield"] }], formacoes: 1, dicaWiki: null, fonte: "https://bestiaryarena.wiki.gg/wiki/Awash_Steamship" },\n          "Robson\'s Isle Ruins": { regiao: "Kazordoon", tipo: "normal", ordem: 73, stamina: 9, maxRank: 5, maxTime: 3, inimigos: [{ criatura: "Banshee", nivel: 95, equipamentos: ["Wand of Decay"] }, { criatura: "Nightstalker", nivel: 95, equipamentos: ["Epee"] }, { criatura: "Nightstalker", nivel: 95 }], formacoes: 1, dicaWiki: null, fonte: "https://bestiaryarena.wiki.gg/wiki/Robson\'s_Isle_Ruins" },\n          "Dwarven Bridge": { regiao: "Venore", tipo: "normal", ordem: 74, stamina: 9, maxRank: 5, maxTime: 3, inimigos: [{ criatura: "Old Giant Spider", nivel: 300 }, { criatura: "Poison Spider", nivel: 70, equipamentos: ["Vampire Shield"] }, { criatura: "Poison Spider", nivel: 70, equipamentos: ["Vampire Shield"] }], formacoes: 1, dicaWiki: null, fonte: "https://bestiaryarena.wiki.gg/wiki/Dwarven_Bridge" },\n          "Wyda\'s House": { regiao: "Venore", tipo: "normal", ordem: 75, stamina: 12, maxRank: 5, maxTime: 3, inimigos: [{ criatura: "Witch", nivel: 100 }, { criatura: "Slime", nivel: 100, equipamentos: ["Jester Hat"] }, { criatura: "Slime", nivel: 100, equipamentos: ["Glass of Goo"] }, { criatura: "Knight", nivel: 100, equipamentos: ["Fire Axe"] }], formacoes: 1, dicaWiki: null, fonte: "https://bestiaryarena.wiki.gg/wiki/Wyda\'s_House" },\n          "A Secluded Herb": { regiao: "Venore", tipo: "normal", ordem: 76, stamina: 6, maxRank: 7, maxTime: 4, inimigos: [{ criatura: "Giant Spider", nivel: 250, equipamentos: ["Glass of Goo"] }, { criatura: "Giant Spider", nivel: 250, equipamentos: ["Bloody Edge"] }], formacoes: 1, dicaWiki: null, fonte: "https://bestiaryarena.wiki.gg/wiki/A_Secluded_Herb" },\n          "Amazon Camp": { regiao: "Venore", tipo: "normal", ordem: 77, stamina: 12, maxRank: 5, maxTime: 3, inimigos: [{ criatura: "Valkyrie", nivel: 90, equipamentos: ["Bloody Edge"] }, { criatura: "Amazon", nivel: 85 }, { criatura: "Amazon", nivel: 85 }, { criatura: "Amazon", nivel: 85 }], formacoes: 1, dicaWiki: null, fonte: "https://bestiaryarena.wiki.gg/wiki/Amazon_Camp" },\n          "Black Knight Villa": { regiao: "Venore", tipo: "normal", ordem: 78, stamina: 15, maxRank: 11, maxTime: 6, inimigos: [{ criatura: "Dead Tree", nivel: 100 }, { criatura: "Dead Tree", nivel: 100 }, { criatura: "Dead Tree", nivel: 100 }, { criatura: "Dead Tree", nivel: 100 }, { criatura: "Black Knight", nivel: 300 }], formacoes: 1, dicaWiki: null, fonte: "https://bestiaryarena.wiki.gg/wiki/Black_Knight_Villa" },\n          "Dwarven Bank Heist": { regiao: "Venore", tipo: "raid", ordem: 79, stamina: 9, maxRank: 7, maxTime: 4, inimigos: [{ criatura: "Dwarf Soldier", nivel: 50, equipamentos: ["White Skull"] }, { criatura: "Dwarf Soldier", nivel: 50, equipamentos: ["Cranial Basher"] }, { criatura: "Dwarf Soldier", nivel: 50, equipamentos: ["Cranial Basher"] }, { criatura: "Dwarf Soldier", nivel: 50, equipamentos: ["Fire Axe"] }, { criatura: "Dwarf Soldier", nivel: 50, equipamentos: ["Paladin Armor"] }, { criatura: "Dwarf Soldier", nivel: 50, equipamentos: ["Paladin Armor"] }], formacoes: 1, dicaWiki: null, fonte: "https://bestiaryarena.wiki.gg/wiki/Dwarven_Bank_Heist" },\n          "Dragon Lair": { regiao: "Venore", tipo: "normal", ordem: 80, stamina: 6, maxRank: 1, maxTime: 1, inimigos: [{ criatura: "Dragon Lord", nivel: 50, equipamentos: ["Steel Boots"] }, { criatura: "Lavahole", nivel: 50 }], formacoes: 1, dicaWiki: null, fonte: "https://bestiaryarena.wiki.gg/wiki/Dragon_Lair" },\n          "Dog Raceway": { regiao: "Venore", tipo: "event", ordem: 81, stamina: 12, maxRank: 11, maxTime: 6, inimigos: [{ criatura: "Grynch Clan Commander", nivel: 99 }, { criatura: "Reindeer", nivel: 10 }, { criatura: "Reindeer", nivel: 10 }], formacoes: 1, dicaWiki: null, fonte: "https://bestiaryarena.wiki.gg/wiki/Dog_Raceway" },\n          "Corym Base Lounge": { regiao: "Venore", tipo: "normal", ordem: 82, stamina: 15, maxRank: 7, maxTime: 4, inimigos: [{ criatura: "Corym Charlatan", nivel: 85 }, { criatura: "Corym Charlatan", nivel: 85 }, { criatura: "Corym Charlatan", nivel: 85 }, { criatura: "Corym Skirmisher", nivel: 85 }, { criatura: "Corym Skirmisher", nivel: 85 }], formacoes: 1, dicaWiki: null, fonte: "https://bestiaryarena.wiki.gg/wiki/Corym_Base_Lounge" },\n          "Underground Lake": { regiao: "Venore", tipo: "normal", ordem: 83, stamina: 12, maxRank: 7, maxTime: 4, inimigos: [{ criatura: "Corym Skirmisher", nivel: 120 }, { criatura: "Corym Skirmisher", nivel: 120 }, { criatura: "Corym Vanguard", nivel: 170 }, { criatura: "Corym Vanguard", nivel: 170 }], formacoes: 1, dicaWiki: null, fonte: "https://bestiaryarena.wiki.gg/wiki/Underground_Lake" },\n          Shadowthorn: { regiao: "Venore", tipo: "normal", ordem: 84, stamina: 6, maxRank: 5, maxTime: 3, inimigos: [{ criatura: "Dragon", nivel: 120 }, { criatura: "Dragon", nivel: 120 }], formacoes: 1, dicaWiki: null, fonte: "https://bestiaryarena.wiki.gg/wiki/Shadowthorn" },\n          "An Arcanist Ritual": { regiao: "Venore", tipo: "raid", ordem: 85, stamina: 9, maxRank: 7, maxTime: 4, inimigos: [{ criatura: "Demon Skeleton", nivel: 50, equipamentos: ["Earthborn Titan Armor"] }, { criatura: "Demon Skeleton", nivel: 50, equipamentos: ["Fireborn Giant Armor"] }, { criatura: "Demon Skeleton", nivel: 50, equipamentos: ["Windborn Colossus Armor"] }, { criatura: "Dharalion", nivel: 200, equipamentos: ["Springsprout Rod"] }], formacoes: 1, dicaWiki: null, fonte: "https://bestiaryarena.wiki.gg/wiki/An_Arcanist_Ritual" },\n          "Darama Oasis": { regiao: "Ankrahmun", tipo: "normal", ordem: 86, stamina: 12, maxRank: 7, maxTime: 4, inimigos: [{ criatura: "Nomad", nivel: 130, equipamentos: ["Skullcracker Armor"] }, { criatura: "Nomad", nivel: 130, equipamentos: ["Soft Boots"] }, { criatura: "Nomad", nivel: 130, equipamentos: ["Skullcracker Armor"] }, { criatura: "Nomad", nivel: 130, equipamentos: ["Soft Boots"] }], formacoes: 1, dicaWiki: null, fonte: "https://bestiaryarena.wiki.gg/wiki/Darama_Oasis" },\n          "Pierre\'s Kitchen": { regiao: "Ankrahmun", tipo: "normal", ordem: 87, stamina: 12, maxRank: 7, maxTime: 4, inimigos: [{ criatura: "Blue Djinn", nivel: 140, equipamentos: ["Blue Robe"] }, { criatura: "Blue Djinn", nivel: 140, equipamentos: ["Blue Robe"] }, { criatura: "Blue Djinn", nivel: 140, equipamentos: ["Blue Robe"] }, { criatura: "Blue Djinn", nivel: 140, equipamentos: ["Blue Robe"] }], formacoes: 1, dicaWiki: null, fonte: "https://bestiaryarena.wiki.gg/wiki/Pierre\'s_Kitchen" },\n          "Mother of Scarabs Lair": { regiao: "Ankrahmun", tipo: "normal", ordem: 88, stamina: 15, maxRank: 5, maxTime: 3, inimigos: [{ criatura: "Obelisk", nivel: 99, equipamentos: ["Ancient Amulet"] }, { criatura: "Obelisk", nivel: 99, equipamentos: ["Ancient Amulet"] }, { criatura: "Ancient Scarab", nivel: 150, equipamentos: ["Dwarven Legs"] }, { criatura: "Ancient Scarab", nivel: 150, equipamentos: ["Dwarven Legs"] }, { criatura: "Ancient Scarab", nivel: 150, equipamentos: ["Dwarven Legs"] }], formacoes: 1, dicaWiki: null, fonte: "https://bestiaryarena.wiki.gg/wiki/Mother_of_Scarabs_Lair" },\n          "Tomb Raver": { regiao: "Ankrahmun", tipo: "normal", ordem: 89, stamina: 21, maxRank: 13, maxTime: 7, inimigos: [{ criatura: "Fire Devil", nivel: 135, equipamentos: ["Bonelord Helmet"] }, { criatura: "Banshee", nivel: 135, equipamentos: ["Bonelord Helmet"] }, { criatura: "Stalker", nivel: 135, equipamentos: ["Bonelord Helmet"] }, { criatura: "Fire Elemental", nivel: 135, equipamentos: ["Bonelord Helmet"] }, { criatura: "Warlock", nivel: 135, equipamentos: ["Bonelord Helmet"] }, { criatura: "Dragon", nivel: 135, equipamentos: ["Bonelord Helmet"] }, { criatura: "Bonelord", nivel: 135, equipamentos: ["Stealth Ring"] }], formacoes: 1, dicaWiki: null, fonte: "https://bestiaryarena.wiki.gg/wiki/Tomb_Raver" },\n          "Serpentine Tower Basement": { regiao: "Ankrahmun", tipo: "normal", ordem: 90, stamina: 12, maxRank: 7, maxTime: 4, inimigos: [{ criatura: "Fire Elemental", nivel: 120 }, { criatura: "Fire Elemental", nivel: 120 }, { criatura: "Fire Elemental", nivel: 120 }, { criatura: "Green Djinn", nivel: 140, equipamentos: ["Giant Sword"] }], formacoes: 1, dicaWiki: null, fonte: "https://bestiaryarena.wiki.gg/wiki/Serpentine_Tower_Basement" },\n          "Bloody Crypt": { regiao: "Edron", tipo: "normal", ordem: 106, stamina: 12, maxRank: null, maxTime: null, inimigos: [{ criatura: "The Pale Count", nivel: 145 }, { criatura: "Vampire Bride", nivel: 145 }, { criatura: "Vampire Bride", nivel: 145 }, { criatura: "The Pale Count", nivel: 145 }], formacoes: 16, dicaWiki: null, fonte: "https://bestiaryarena.wiki.gg/wiki/Bloody_Crypt" },\n          "Botham II": { regiao: "Ankrahmun", tipo: "raid", ordem: 91, stamina: 9, maxRank: 7, maxTime: 4, inimigos: [{ criatura: "Druid", nivel: 100, equipamentos: ["Springsprout Rod"] }, { criatura: "Druid", nivel: 100, equipamentos: ["Hat of the Mad"] }, { criatura: "Druid", nivel: 100, equipamentos: ["Soft Boots"] }, { criatura: "Minotaur", nivel: 120, equipamentos: ["Spellbook of Ancient Arcana"] }, { criatura: "Knight", nivel: 120, equipamentos: ["Cranial Basher"] }], formacoes: 1, dicaWiki: null, fonte: "https://bestiaryarena.wiki.gg/wiki/Botham_II" },\n          "Esuph IV": { regiao: "Ankrahmun", tipo: "raid", ordem: 92, stamina: 9, maxRank: 7, maxTime: 4, inimigos: [{ criatura: "Skeleton", nivel: 100, equipamentos: ["Skullcracker Armor"] }, { criatura: "Slime", nivel: 100, equipamentos: ["Cranial Basher"] }, { criatura: "Ghoul", nivel: 100, equipamentos: ["Medusa Shield"] }, { criatura: "Demon Skeleton", nivel: 100, equipamentos: ["Bloody Edge"] }], formacoes: 1, dicaWiki: null, fonte: "https://bestiaryarena.wiki.gg/wiki/Esuph_IV" },\n          "Omruc\'s Hide and Sneak": { regiao: "Ankrahmun", tipo: "normal", ordem: 93, stamina: 15, maxRank: 7, maxTime: 4, inimigos: [{ criatura: "Ghoul", nivel: 150, equipamentos: ["Medusa Shield"] }, { criatura: "Banshee", nivel: 150, equipamentos: ["Wand of Decay"] }, { criatura: "Banshee", nivel: 150, equipamentos: ["Wand of Decay"] }, { criatura: "Wyvern", nivel: 150, equipamentos: ["Dwarven Legs"] }, { criatura: "Omruc", nivel: 200, equipamentos: ["Boots of Haste"] }], formacoes: 1, dicaWiki: null, fonte: "https://bestiaryarena.wiki.gg/wiki/Omruc\'s_Hide_and_Sneak" },\n          "Mirror Arena": { regiao: "Ankrahmun", tipo: "normal", ordem: 94, stamina: 15, maxRank: 7, maxTime: 4, inimigos: [{ criatura: "Morguthis", nivel: 200 }], formacoes: 1, dicaWiki: null, fonte: "https://bestiaryarena.wiki.gg/wiki/Mirror_Arena" },\n          "Two on Two": { regiao: "Ankrahmun", tipo: "normal", ordem: 95, stamina: 9, maxRank: 3, maxTime: 2, inimigos: [{ criatura: "Wyvern", nivel: 50 }, { criatura: "Ancient Scarab", nivel: 50 }, { criatura: "Rahemos", nivel: 200 }], formacoes: 1, dicaWiki: null, fonte: "https://bestiaryarena.wiki.gg/wiki/Two_on_Two" },\n          "Three on Three": { regiao: "Ankrahmun", tipo: "event", ordem: 96, stamina: 12, maxRank: 5, maxTime: 3, inimigos: [{ criatura: "Wyvern", nivel: 25 }, { criatura: "Ancient Scarab", nivel: 25 }, { criatura: "Thalas", nivel: 25 }, { criatura: "Rahemos", nivel: 50 }], formacoes: 1, dicaWiki: null, fonte: "https://bestiaryarena.wiki.gg/wiki/Three_on_Three" },\n          "Putrid Chamber": { regiao: "Ankrahmun", tipo: "normal", ordem: 97, stamina: 18, maxRank: 13, maxTime: 7, inimigos: [{ criatura: "Cobra Statue", nivel: 120, equipamentos: ["Steel Boots"] }, { criatura: "Cobra Statue", nivel: 120, equipamentos: ["Steel Boots"] }, { criatura: "Thalas", nivel: 500, equipamentos: ["Spellbook of Ancient Arcana"] }], formacoes: 1, dicaWiki: null, fonte: "https://bestiaryarena.wiki.gg/wiki/Putrid_Chamber" },\n          "Edron Wilderness": { regiao: "Edron", tipo: "normal", ordem: 98, stamina: 18, maxRank: 9, maxTime: 5, inimigos: [{ criatura: "Bear", nivel: 130 }, { criatura: "Bear", nivel: 130 }, { criatura: "Hunter", nivel: 140 }, { criatura: "Hunter", nivel: 140 }, { criatura: "Hunter", nivel: 140 }, { criatura: "Bear", nivel: 130 }], formacoes: 1, dicaWiki: null, fonte: "https://bestiaryarena.wiki.gg/wiki/Edron_Wilderness" },\n          "Cyclopolis Lodging": { regiao: "Edron", tipo: "normal", ordem: 99, stamina: 18, maxRank: 9, maxTime: 5, inimigos: [{ criatura: "Cyclops", nivel: 150 }, { criatura: "Cyclops Smith", nivel: 150 }, { criatura: "Dwarf Soldier", nivel: 150 }, { criatura: "Dwarf Soldier", nivel: 150 }, { criatura: "Cyclops Smith", nivel: 150 }, { criatura: "Dwarf Guard", nivel: 150 }], formacoes: 1, dicaWiki: null, fonte: "https://bestiaryarena.wiki.gg/wiki/Cyclopolis_Lodging" },\n          "Titan\'s Pit": { regiao: "Edron", tipo: "normal", ordem: 100, stamina: 9, maxRank: 5, maxTime: 3, inimigos: [{ criatura: "Behemoth", nivel: 160 }, { criatura: "Cyclops", nivel: 150 }, { criatura: "Cyclops Drone", nivel: 150 }], formacoes: 1, dicaWiki: null, fonte: "https://bestiaryarena.wiki.gg/wiki/Titan\'s_Pit" },\n          "The Behemoth Quest": { regiao: "Edron", tipo: "normal", ordem: 101, stamina: 12, maxRank: 7, maxTime: 4, inimigos: [{ criatura: "Behemoth", nivel: 150 }, { criatura: "Dragon", nivel: 150 }, { criatura: "Cyclops Smith", nivel: 150 }, { criatura: "Behemoth", nivel: 150 }], formacoes: 16, dicaWiki: null, fonte: "https://bestiaryarena.wiki.gg/wiki/The_Behemoth_Quest" },\n          "Cake Drake Party": { regiao: "Edron", tipo: "normal", ordem: 102, stamina: 3, maxRank: 1, maxTime: 1, inimigos: [{ criatura: "Cake Drake", nivel: 150 }], formacoes: 1, dicaWiki: null, fonte: "https://bestiaryarena.wiki.gg/wiki/Cake_Drake_Party" },\n          "Inquisition Entrance": { regiao: "Edron", tipo: "normal", ordem: 103, stamina: 15, maxRank: 9, maxTime: 5, inimigos: [{ criatura: "Demon Skeleton", nivel: 160 }, { criatura: "Hero", nivel: 170 }, { criatura: "Hero", nivel: 170 }, { criatura: "Warlock", nivel: 160 }, { criatura: "Orc Shaman", nivel: 160 }], formacoes: 1, dicaWiki: null, fonte: "https://bestiaryarena.wiki.gg/wiki/Inquisition_Entrance" },\n          "The Annihilator Quest": { regiao: "Edron", tipo: "normal", ordem: 104, stamina: 12, maxRank: 7, maxTime: 4, inimigos: [{ criatura: "Spider", nivel: 110 }, { criatura: "Spider", nivel: 110 }, { criatura: "Poison Spider", nivel: 250 }, { criatura: "Sheep", nivel: 250 }, { criatura: "Spider", nivel: 110 }, { criatura: "Spider", nivel: 110 }], formacoes: 16, dicaWiki: null, fonte: "https://bestiaryarena.wiki.gg/wiki/The_Annihilator_Quest" }\n        }\n      };\n    }\n  });\n\n  // otimizador/src/formulas.js\n  function escalarAtributo(base, nivel, gene) {\n    const elastico = base * 0.8;\n    const fator = (nivel / 50 + gene / 20) / 2;\n    return Math.ceil(Number((base - elastico + elastico * fator).toFixed(9)));\n  }\n  function expNoNivel(nivel) {\n    const inclinacao = nivel * (nivel > 50 ? 8 + (nivel - 50) : 970941e-8 * Math.pow(1.14111, nivel) + 1);\n    const r = Math.round(inclinacao * (nivel - 1) * 562.5);\n    return r - r % 250;\n  }\n  function nivelPorExp(exp) {\n    let n = 1;\n    while (n < 100 && expNoNivel(n + 1) <= exp) n++;\n    return n;\n  }\n  var TICKS_POR_SEGUNDO, danoRecebido, pontosDeRank, xpMedio, BONUS_TIER;\n  var init_formulas = __esm({\n    "otimizador/src/formulas.js"() {\n      TICKS_POR_SEGUNDO = 16;\n      danoRecebido = (dano, defesa) => Math.floor(dano * 100 / (100 + defesa));\n      pontosDeRank = (maxTime, jogados, vivos) => vivos > 0 ? 2 * maxTime - (jogados - vivos) - jogados : 0;\n      xpMedio = (inimigos) => inimigos.reduce((s, i) => s + i.nivel, 0) * 562.5;\n      BONUS_TIER = {\n        1: { hp: 20, ad: 1, ap: 2 },\n        2: { hp: 40, ad: 2, ap: 5 },\n        3: { hp: 60, ad: 4, ap: 10 },\n        4: { hp: 90, ad: 6, ap: 15 },\n        5: { hp: 120, ad: 8, ap: 20 }\n      };\n    }\n  });\n\n  // otimizador/src/deck.js\n  function lerDeck(deck, criaturas) {\n    if (deck?.formato !== "bestiary-deck/1") throw new Error("Arquivo não está no formato bestiary-deck/1.");\n    const avisos = [], elenco = [];\n    for (const m of deck.criaturas ?? []) {\n      if (!criaturas[m.nome]) {\n        avisos.push(`${m.nome ?? `criatura ${m.gameId}`}: não está na base da wiki.`);\n        continue;\n      }\n      const g = m.genes ?? {};\n      const genes = { hp: g.hp, ad: g.ad, ap: g.ap, armor: g.armor, mr: g.magicResist };\n      if (Object.values(genes).some((v) => !Number.isFinite(v)) || !Number.isFinite(m.exp)) {\n        avisos.push(`${m.nome}: genes ou experiência ausentes.`);\n        continue;\n      }\n      if (m.awaken) avisos.push(`${m.nome}: está despertada, e o bônus do despertar não entra na conta.`);\n      elenco.push({ id: m.id, criatura: m.nome, nivel: nivelPorExp(m.exp), genes });\n    }\n    const inventario = [];\n    for (const e of deck.equipamentos ?? []) {\n      if (!e.nome || !["hp", "ad", "ap"].includes(e.stat) || !(e.tier >= 1 && e.tier <= 5)) {\n        avisos.push(`Item ${e.nome ?? e.gameId}: dados incompletos.`);\n        continue;\n      }\n      inventario.push({ id: e.id, nome: e.nome, tier: e.tier, atributo: e.stat });\n    }\n    return { elenco, inventario, avisos };\n  }\n  function aplicarMapas(base, deck) {\n    const mapas = { ...base.mapas }, avisos = [], semPar = [];\n    let trocados = 0;\n    for (const m of deck.mapas ?? []) {\n      if (m.tipo === "multi" || !m.nome || !m.inimigos?.length || !(m.maxTeamSize >= 1)) continue;\n      if (m.inimigos.some((i) => !i.nome || !Number.isFinite(i.level))) continue;\n      if (!mapas[m.nome]) semPar.push(m.nome);\n      const inimigos = m.inimigos.map((i) => {\n        const g = i.genes, r = { criatura: i.nome, nivel: i.level, casa: i.tileIndex };\n        if (g && ["hp", "ad", "ap", "armor", "magicResist"].every((k) => Number.isFinite(g[k])))\n          r.genes = { hp: g.hp, ad: g.ad, ap: g.ap, armor: g.armor, mr: g.magicResist };\n        const e = i.equip;\n        if (e?.nome) {\n          if (e.tier >= 1 && e.tier <= 5 && ["hp", "ad", "ap"].includes(e.stat)) r.equipamento = { nome: e.nome, tier: e.tier, atributo: e.stat };\n          else r.equipamentos = [e.nome];\n        }\n        return r;\n      });\n      mapas[m.nome] = {\n        ...mapas[m.nome] ?? { regiao: "região não informada", formacoes: 1, dicaWiki: null },\n        nome: m.nome,\n        inimigos,\n        hitboxes: m.hitboxes ?? null,\n        bloqueadas: m.bloqueadas ?? null,\n        doJogo: true,\n        maxTime: m.maxTeamSize,\n        maxRank: 2 * m.maxTeamSize - 1,\n        stamina: m.staminaCost ?? mapas[m.nome]?.stamina ?? null\n      };\n      trocados++;\n    }\n    if (semPar.length) avisos.push(`Mapas que só existem no arquivo do jogo: ${semPar.join(", ")}.`);\n    return { base: { ...base, mapas }, avisos, trocados };\n  }\n  var init_deck = __esm({\n    "otimizador/src/deck.js"() {\n      init_formulas();\n    }\n  });\n\n  // otimizador/src/itens.js\n  function efeitoDe(equipamento, criatura) {\n    const e = EFEITOS[equipamento?.nome]?.(equipamento.tier) ?? null;\n    return e?.soCorpoACorpo && criatura.distancia ? null : e;\n  }\n  var porTier, EFEITOS;\n  var init_itens = __esm({\n    "otimizador/src/itens.js"() {\n      porTier = (v) => (tier) => v[tier - 1];\n      EFEITOS = {\n        "Fire Axe": () => ({ danoVerdadeiro: 5 }),\n        "Ice Rapier": () => ({ primeiroGolpe: 20 }),\n        "Giant Sword": () => ({ multAD: 1.16, intervaloMin: 80 }),\n        // teto de 0,2 ataque por segundo\n        Ratana: () => ({ adPorGolpe: 1, danoProprio: 1 }),\n        "Amulet of Loss": () => ({ imortalTicks: 80 }),\n        "White Skull": () => ({ fragsIniciais: 1, fragsAlvo: 3, multVelocidade: 1.35 }),\n        "Twin Axe": (tier) => ({ duploAbaixoDe: porTier([0.06, 0.08, 0.1, 0.12, 0.15])(tier), soCorpoACorpo: true }),\n        "Amazon Helmet": (tier) => ({ reducao: porTier([5, 6, 7, 8, 10])(tier) }),\n        "Glass of Goo": () => ({ dobraBonusSeVenenosa: true })\n      };\n    }\n  });\n\n  // otimizador/src/simulador.js\n  function criarCombatente(criaturas, { criatura, nivel, genes = 20, equipamento }) {\n    const c = criaturas[criatura];\n    if (!c) throw new Error(`Criatura desconhecida: ${criatura}`);\n    const at = {};\n    for (const k of ATRIBUTOS) {\n      if (c.base[k] == null) throw new Error(`${criatura}: a wiki não informa ${k}`);\n      at[k] = escalarAtributo(c.base[k], nivel, typeof genes === "number" ? genes : genes[k]);\n    }\n    const efeito = efeitoDe(equipamento, c);\n    if (equipamento) at[equipamento.atributo] += BONUS_TIER[equipamento.tier][equipamento.atributo] * (efeito?.dobraBonusSeVenenosa && c.venenosa ? 2 : 1);\n    if (efeito?.multAD) at.ad = Math.floor(at.ad * efeito.multAD);\n    return {\n      nome: criatura,\n      nivel,\n      ...at,\n      efeito,\n      distancia: c.distancia,\n      adAuto: usaAuto(c.escalaAD) ? at.ad : 0,\n      apAuto: usaAuto(c.escalaAP) ? at.ap : 0,\n      // S2: só soma ao golpe nos cenários com apNoGolpe\n      intervalo: Math.max(efeito?.intervaloMin ?? 3, Math.round(TICKS_POR_SEGUNDO / c.ataquesPorSegundo))\n      // S3 (3 = teto de 5,33/s)\n    };\n  }\n  function escolher(vivos, regra, indice) {\n    if (regra === "espalhado") return vivos[indice % vivos.length];\n    if (regra === "mais-fraco") return vivos.reduce((a, b) => b.vida < a.vida ? b : a);\n    return vivos[0];\n  }\n  function ferir(u, dano, t) {\n    if (u.morreEm) return;\n    u.vida -= Math.max(0, dano - (u.c.efeito?.reducao ?? 0));\n    if (u.vida <= 0 && u.c.efeito?.imortalTicks) {\n      u.vida = 1;\n      u.morreEm = t + u.c.efeito.imortalTicks;\n    }\n  }\n  function golpear(u, alvo, apNoGolpe, t) {\n    const e = u.c.efeito;\n    let ad = u.c.adAuto;\n    if (e && ad) ad += (e.primeiroGolpe && !u.golpes ? e.primeiroGolpe : 0) + (e.adPorGolpe ?? 0) * u.golpes;\n    let dano = danoRecebido(ad, alvo.c.armor) + (e?.danoVerdadeiro ?? 0);\n    if (apNoGolpe || !u.c.adAuto) dano += danoRecebido(u.c.apAuto, alvo.c.mr);\n    if (e?.duploAbaixoDe && Math.min(u.vida / u.c.hp, alvo.vida / alvo.c.hp) <= e.duploAbaixoDe) dano *= 2;\n    ferir(alvo, dano, t);\n    u.golpes++;\n    if (alvo.vida <= 0 && e?.fragsAlvo && ++u.frags === e.fragsAlvo) u.intervalo = Math.max(3, Math.round(u.intervalo / e.multVelocidade));\n    if (e?.danoProprio) ferir(u, e.danoProprio, t);\n  }\n  function simular(aliados, inimigos, cenario, limite = TICKS_POR_SEGUNDO * 60 * 4) {\n    const montar = (lado, atraso) => lado.map((c, i) => ({ c, i, vida: c.hp, proximo: atraso, intervalo: c.intervalo, golpes: 0, frags: c.efeito?.fragsIniciais ?? 0, morreEm: 0 }));\n    const A = montar(aliados, cenario.atraso), I = montar(inimigos, 0);\n    const vivo = (u) => u.vida > 0;\n    let vivosA = A, vivosI = I, t = 0;\n    const temAmuleto = [...aliados, ...inimigos].some((c) => c.efeito?.imortalTicks);\n    while (t <= limite) {\n      if (temAmuleto) {\n        for (const u of [...vivosA, ...vivosI]) if (u.morreEm && u.morreEm <= t) u.vida = 0;\n        vivosA = vivosA.filter(vivo);\n        vivosI = vivosI.filter(vivo);\n      }\n      for (const aliado of [true, false]) {\n        const regra = aliado ? "frente" : cenario.alvo;\n        for (const u of aliado ? vivosA : vivosI) {\n          if (u.proximo !== t || u.vida <= 0) continue;\n          const vivos = aliado ? vivosI : vivosA;\n          if (!vivos.length) break;\n          const alvo = escolher(vivos, regra, u.i);\n          golpear(u, alvo, cenario.apNoGolpe, t);\n          u.proximo += u.intervalo;\n          if (alvo.vida <= 0) {\n            if (aliado) vivosI = vivosI.filter(vivo);\n            else vivosA = vivosA.filter(vivo);\n          }\n          if (u.vida <= 0) {\n            if (aliado) vivosA = vivosA.filter(vivo);\n            else vivosI = vivosI.filter(vivo);\n          }\n        }\n      }\n      if (!vivosI.length || !vivosA.length)\n        return { venceu: !vivosI.length, ticks: t, vivos: vivosA.length, vidaRestante: vivosA.reduce((s, u) => s + u.vida, 0), vidaInimiga: vivosI.reduce((s, u) => s + u.vida, 0) };\n      t = Infinity;\n      for (const u of vivosA) if (u.proximo < t) t = u.proximo;\n      for (const u of vivosI) if (u.proximo < t) t = u.proximo;\n      if (temAmuleto) {\n        for (const u of [...vivosA, ...vivosI]) if (u.morreEm && u.morreEm < t) t = u.morreEm;\n      }\n    }\n    return { venceu: false, ticks: limite, vivos: 0, vidaRestante: 0, vidaInimiga: I.reduce((s, u) => s + Math.max(0, u.vida), 0) };\n  }\n  var ATRIBUTOS, usaAuto, temAutoAtaque, CENARIOS;\n  var init_simulador = __esm({\n    "otimizador/src/simulador.js"() {\n      init_formulas();\n      init_itens();\n      ATRIBUTOS = ["hp", "ad", "ap", "armor", "mr"];\n      usaAuto = (escala) => escala === "auto" || escala === "both";\n      temAutoAtaque = (c) => c.ataquesPorSegundo > 0 && (usaAuto(c.escalaAD) && c.base.ad > 0 || usaAuto(c.escalaAP) && c.base.ap > 0);\n      CENARIOS = [];\n      for (const alvo of ["frente", "espalhado", "mais-fraco"])\n        for (const atraso of [0, 16])\n          for (const apNoGolpe of [false, true])\n            CENARIOS.push({ nome: `inimigo mira ${alvo}, aliado bate ${atraso} ticks depois, poder de habilidade ${apNoGolpe ? "soma" : "não soma"} ao golpe`, alvo, atraso, apNoGolpe });\n    }\n  });\n\n  // otimizador/src/criterios.js\n  function comparar(a, b) {\n    for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return b[i] - a[i];\n    return 0;\n  }\n  var vitoria, CRITERIOS;\n  var init_criterios = __esm({\n    "otimizador/src/criterios.js"() {\n      vitoria = (r) => [r.taxaVitoria, -r.vidaInimigaPior];\n      CRITERIOS = {\n        rank: {\n          descricao: "Vencer em todos os cenários, depois mais pontos de rank, depois mais folga e menos ticks.",\n          pontuar: (r) => [...vitoria(r), r.rankPior, r.folga, -r.ticksPior]\n        },\n        velocidade: {\n          descricao: "Vencer em todos os cenários, depois menos ticks (speedrun).",\n          pontuar: (r) => [...vitoria(r), -r.ticksPior, r.folga]\n        },\n        seguranca: {\n          descricao: "Vencer com a maior folga de nível do inimigo; o rank só desempata.",\n          pontuar: (r) => [...vitoria(r), r.folga, r.vidaPior, r.rankPior]\n        },\n        xpPorMinuto: {\n          descricao: "Mais XP média por minuto de batalha. O XP depende do mapa, então o time só muda o tempo.",\n          pontuar: (r) => [...vitoria(r), r.xpPorMinuto ?? -r.ticksPior, r.folga]\n        }\n      };\n    }\n  });\n\n  // otimizador/src/posicoes.js\n  function vizinhas(casa) {\n    const l = Math.floor(casa / LARGURA), c = casa % LARGURA, r = [];\n    for (let dl = -1; dl <= 1; dl++) for (let dc = -1; dc <= 1; dc++) {\n      const nl = l + dl, nc = c + dc;\n      if ((dl || dc) && nl >= 0 && nl < CASAS / LARGURA && nc >= 0 && nc < LARGURA) r.push(nl * LARGURA + nc);\n    }\n    return r;\n  }\n  function passosAte(origem, livre) {\n    const d = /* @__PURE__ */ new Map([[origem, 0]]);\n    for (const x of d.keys()) for (const v of vizinhas(x)) if (livre(v) && !d.has(v)) d.set(v, d.get(x) + 1);\n    return d;\n  }\n  function posicionar(mapa, time) {\n    const h = mapa.hitboxes, casasInimigas = mapa.inimigos.map((i) => i.casa);\n    if (h?.length !== CASAS || casasInimigas.some((x) => !Number.isInteger(x))) return null;\n    const livre = (x) => !h[x];\n    const b = mapa.bloqueadas ?? [];\n    const proibida = typeof b[0] === "boolean" ? (x) => b[x] : (x) => b.includes(x);\n    const vagas = [...Array(CASAS).keys()].filter((x) => livre(x) && !proibida(x) && !casasInimigas.includes(x));\n    const isolamento = (x) => casasInimigas.reduce((s, y) => s + Math.min(6, distancia(x, y)), 0);\n    const alvos = [...new Set(casasInimigas)].sort((a, b2) => isolamento(b2) - isolamento(a) || a - b2);\n    for (const alvo of alvos) {\n      const passos = passosAte(alvo, livre);\n      const outros = casasInimigas.filter((x) => x !== alvo);\n      const perigo = (x) => outros.reduce((s, y) => s + Math.max(0, 4 - distancia(x, y)), 0);\n      const usadas = /* @__PURE__ */ new Set(), casas = [];\n      let minimo = 1;\n      for (const c of time) {\n        const ideal = Math.max(minimo, c.distancia ? 3 : 1);\n        const opcoes = vagas.filter((x) => passos.has(x) && passos.get(x) >= minimo && !usadas.has(x));\n        if (!opcoes.length) break;\n        const nota = (x) => Math.abs(passos.get(x) - ideal) * 100 + perigo(x) * 10;\n        const casa = opcoes.reduce((a, b2) => nota(b2) < nota(a) ? b2 : a);\n        usadas.add(casa);\n        casas.push(casa);\n        if (!c.distancia) minimo = Math.max(minimo, passos.get(casa));\n      }\n      if (casas.length === time.length) {\n        const contato = vagas.filter((x) => passos.get(x) === 1).length;\n        const presas = time.filter((c, i) => !c.distancia && passos.get(casas[i]) > 1).length;\n        return { casas, alvo, contato, presas };\n      }\n    }\n    return null;\n  }\n  var LARGURA, CASAS, distancia;\n  var init_posicoes = __esm({\n    "otimizador/src/posicoes.js"() {\n      LARGURA = 15;\n      CASAS = 165;\n      distancia = (a, b) => Math.max(Math.abs(Math.floor(a / LARGURA) - Math.floor(b / LARGURA)), Math.abs(a % LARGURA - b % LARGURA));\n    }\n  });\n\n  // otimizador/src/otimizador.js\n  function* combinacoes(lista, k, inicio = 0, atual = []) {\n    if (atual.length === k) {\n      yield atual;\n      return;\n    }\n    for (let i = inicio; i < lista.length; i++)\n      if (!lista[i].grupo || !atual.some((x) => x.grupo === lista[i].grupo)) yield* combinacoes(lista, k, i + 1, [...atual, lista[i]]);\n  }\n  function permutacoes(l) {\n    return l.length < 2 ? [l] : l.flatMap((x, i) => permutacoes([...l.slice(0, i), ...l.slice(i + 1)]).map((r) => [x, ...r]));\n  }\n  function motivoDeRecusa(mapa, criaturas) {\n    if (!mapa.maxTime) return "a wiki não informa a pontuação máxima, de onde sai o tamanho do time.";\n    if (!mapa.inimigos.length) return "a wiki não lista os inimigos.";\n    const nomes = [...new Set(mapa.inimigos.map((e) => e.criatura))];\n    const semDados = nomes.filter((n) => !criaturas[n] || Object.values(criaturas[n].base).includes(null));\n    if (semDados.length) return `${semDados.join(", ")}: não há atributos por nível na base.`;\n    const cegos = nomes.filter((n) => !temAutoAtaque(criaturas[n]));\n    if (cegos.length) return `${cegos.join(", ")}: o dano vem só da habilidade, que o modelo não simula. O resultado seria uma vitória falsa.`;\n    return null;\n  }\n  function pontosCegos(mapa, criaturas) {\n    const magia = /* @__PURE__ */ new Set(), item = /* @__PURE__ */ new Set();\n    for (const e of mapa.inimigos) {\n      if (["spell", "both"].some((x) => criaturas[e.criatura].escalaAP === x || criaturas[e.criatura].escalaAD === x)) magia.add(e.criatura);\n      for (const q of e.equipamentos ?? []) item.add(q);\n      if (e.equipamento && !EFEITOS[e.equipamento.nome]) item.add(e.equipamento.nome);\n    }\n    return { habilidades: [...magia], itens: [...item] };\n  }\n  function criarOtimizador({ criaturas, mapas }) {\n    const cache = /* @__PURE__ */ new Map();\n    const inimigosDe = (mapa, extra) => {\n      const chave = `${mapa.nome}|${extra}`;\n      if (!cache.has(chave))\n        cache.set(chave, mapa.inimigos.map((e) => criarCombatente(criaturas, { criatura: e.criatura, nivel: e.nivel + extra, genes: e.genes, equipamento: e.equipamento })));\n      return cache.get(chave);\n    };\n    const venceTudo = (time, inimigos) => CENARIOS.every((c) => simular(time, inimigos, c).venceu);\n    function avaliar(mapa, time) {\n      let lo = -1, hi = FOLGA_MAX;\n      if (!venceTudo(time, inimigosDe(mapa, 0))) hi = -1;\n      while (lo < hi) {\n        const m = Math.ceil((lo + hi) / 2);\n        if (venceTudo(time, inimigosDe(mapa, m))) lo = m;\n        else hi = m - 1;\n      }\n      const rs = CENARIOS.map((c) => simular(time, inimigosDe(mapa, 0), c));\n      const ticksPior = Math.max(...rs.map((r) => r.ticks));\n      return {\n        taxaVitoria: rs.filter((r) => r.venceu).length / rs.length,\n        rankPior: Math.min(...rs.map((r) => r.venceu ? pontosDeRank(mapa.maxTime, time.length, r.vivos) : 0)),\n        ticksPior,\n        ticksMelhor: Math.min(...rs.map((r) => r.ticks)),\n        vidaInimigaPior: Math.max(...rs.map((r) => r.vidaInimiga)),\n        vidaPior: Math.min(...rs.map((r) => r.vidaRestante)),\n        folga: lo,\n        xpPorMinuto: xpMedio(mapa.inimigos) * TICKS_POR_SEGUNDO * 60 / ticksPior\n      };\n    }\n    return {\n      avaliar,\n      sugerir(nomeMapa, { elenco, inventario = [], criterio = "rank", quantos = 3, filtro = 12, feixe = 8 } = {}) {\n        const mapa = mapas[nomeMapa];\n        if (!mapa) throw new Error(`Mapa desconhecido: ${nomeMapa}`);\n        const crit = CRITERIOS[criterio];\n        if (!crit) throw new Error(`Critério desconhecido: ${criterio}`);\n        const motivo = motivoDeRecusa(mapa, criaturas);\n        if (motivo) return { mapa, avaliavel: false, motivo };\n        const ignoradas = [];\n        const prontos = elenco.flatMap((e) => {\n          if (!criaturas[e.criatura]) throw new Error(`Criatura desconhecida no elenco: ${e.criatura}`);\n          if (!temAutoAtaque(criaturas[e.criatura])) {\n            ignoradas.push(e.criatura);\n            return [];\n          }\n          return [Object.assign(criarCombatente(criaturas, e), { equipamento: e.equipamento, grupo: e.grupo, origem: e })];\n        });\n        const ordenar = (l) => l.sort((a, b) => comparar(a.nota, b.nota));\n        const testar = (time) => {\n          const r = avaliar(mapa, time);\n          return { time, r, nota: crit.pontuar(r) };\n        };\n        let camada = ordenar(prontos.map((c) => testar([c])));\n        const avaliados = [...camada];\n        const melhores = camada.slice(0, filtro).map((x) => x.time[0]);\n        for (let k = 2; k <= mapa.maxTime; k++) {\n          const times = [];\n          if (k <= 3) for (const combo of combinacoes(melhores, k)) times.push(...permutacoes(combo));\n          else for (const { time } of camada.slice(0, feixe)) for (const c of melhores) {\n            if (time.includes(c) || c.grupo && time.some((x) => x.grupo === c.grupo)) continue;\n            for (let i = 0; i <= time.length; i++) times.push([...time.slice(0, i), c, ...time.slice(i)]);\n          }\n          camada = ordenar(times.map(testar));\n          avaliados.push(...camada);\n        }\n        ordenar(avaliados);\n        if (inventario.length) {\n          const equipar = (c, item) => Object.assign(criarCombatente(criaturas, { ...c.origem, equipamento: item }), { equipamento: item, grupo: c.grupo, origem: c.origem });\n          const base = [], jaVisto = /* @__PURE__ */ new Set();\n          for (const a of avaliados) {\n            const chave = a.time.map((c) => c.origem.id ?? c.nome).sort().join("+");\n            if (jaVisto.has(chave)) continue;\n            jaVisto.add(chave);\n            base.push(a);\n            if (base.length === Math.max(feixe, quantos * 2)) break;\n          }\n          for (let atual of base) {\n            for (let melhorou = true; melhorou; ) {\n              melhorou = false;\n              const usados = new Set(atual.time.map((c) => c.equipamento));\n              const tentativas = [];\n              atual.time.forEach((c, i) => {\n                const tipos = /* @__PURE__ */ new Set();\n                for (const item of inventario) {\n                  const tipo = `${item.nome}|${item.tier}|${item.atributo}`;\n                  if (usados.has(item) || tipos.has(tipo)) continue;\n                  tipos.add(tipo);\n                  tentativas.push(testar(atual.time.map((x, j) => j === i ? equipar(c, item) : x)));\n                }\n              });\n              avaliados.push(...tentativas);\n              const melhor = ordenar(tentativas)[0];\n              if (melhor && comparar(melhor.nota, atual.nota) < 0) {\n                atual = melhor;\n                melhorou = true;\n              }\n            }\n          }\n          ordenar(avaliados);\n        }\n        const vistos = /* @__PURE__ */ new Set(), sugestoes = [];\n        for (const a of avaliados) {\n          const chave = a.time.map((c) => c.nome).sort().join("+");\n          if (vistos.has(chave)) continue;\n          vistos.add(chave);\n          sugestoes.push({ ...a, posicao: posicionar(mapa, a.time) });\n          if (sugestoes.length === quantos) break;\n        }\n        return { mapa, avaliavel: true, sugestoes, testados: avaliados.length, ignoradas, cegos: pontosCegos(mapa, criaturas) };\n      }\n    };\n  }\n  var FOLGA_MAX;\n  var init_otimizador = __esm({\n    "otimizador/src/otimizador.js"() {\n      init_simulador();\n      init_formulas();\n      init_criterios();\n      init_itens();\n      init_posicoes();\n      FOLGA_MAX = 100;\n    }\n  });\n\n  // mod/src/otimizador-worker.js\n  var require_otimizador_worker = __commonJS({\n    "mod/src/otimizador-worker.js"() {\n      init_base();\n      init_deck();\n      init_otimizador();\n      for (const [nome, m] of Object.entries(base_default.mapas)) m.nome = nome;\n      onmessage = ({ data: { deck, mapa, criterio } }) => {\n        try {\n          const { elenco, inventario, avisos } = lerDeck(deck, base_default.criaturas);\n          if (!elenco.length) throw new Error("nenhuma criatura do seu deck está na base.");\n          const { base } = aplicarMapas(base_default, deck);\n          const otimizador = criarOtimizador(base);\n          const nomes = mapa ? [mapa] : Object.keys(base.mapas);\n          nomes.forEach((nome, i) => {\n            let resultado;\n            try {\n              const s = otimizador.sugerir(nome, { elenco, inventario, criterio, quantos: mapa ? 3 : 1 });\n              resultado = !s.avaliavel ? { motivo: s.motivo } : {\n                maxRank: s.mapa.maxRank,\n                soPrimeiroAndar: s.mapa.formacoes > 1,\n                ignorados: s.cegos.habilidades.length + s.cegos.itens.length,\n                foraDoCalculo: [...new Set(s.ignoradas)],\n                times: s.sugestoes.map(({ time, r, posicao }) => ({\n                  vitoria: r.taxaVitoria,\n                  rank: r.rankPior,\n                  casas: posicao?.casas ?? null,\n                  presas: posicao?.presas ?? 0,\n                  criaturas: time.map((c) => ({\n                    id: c.origem.id,\n                    nome: c.nome,\n                    nivel: c.nivel,\n                    genes: Object.values(c.origem.genes).reduce((a, b) => a + b, 0),\n                    item: c.equipamento ? { id: c.equipamento.id, nome: c.equipamento.nome, tier: c.equipamento.tier, atributo: c.equipamento.atributo } : null\n                  }))\n                }))\n              };\n            } catch (erro) {\n              resultado = { motivo: erro.message };\n            }\n            postMessage({ nome, feito: i + 1, total: nomes.length, ...resultado });\n          });\n          postMessage({ fim: true, avisos });\n        } catch (erro) {\n          postMessage({ fim: true, erro: erro.message });\n        }\n      };\n    }\n  });\n  require_otimizador_worker();\n})();\n';
    }
  });

  // mod/src/historico/exportar.js
  function buildDeck() {
    const p = player();
    if (!p || !Array.isArray(p.monsters) || !Array.isArray(p.equips)) return null;
    const utils = globalThis.state.utils || {};
    const attempt = (fn) => {
      try {
        return fn() ?? null;
      } catch (_) {
        return null;
      }
    };
    const itemName2 = (gameId) => attempt(() => utils.getEquipment(gameId).metadata.name);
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
      tipo: room.type ?? null,
      // "multi": time e custo variam por andar; inimigos podem faltar
      maxTeamSize: room.maxTeamSize ?? null,
      staminaCost: room.staminaCost ?? null,
      hitboxes: attempt(() => room.file.data.hitboxes),
      bloqueadas: attempt(() => [...room.file.data.blocked]),
      // só não aceitam aliados fora do sandbox
      inimigos: (attempt(() => utils.getBoardMonstersFromRoomId(room.id)) || []).filter((e) => e.villain !== false).map((e) => ({
        tileIndex: e.tileIndex ?? null,
        nome: addBase(e.gameId),
        level: e.level ?? null,
        tier: e.tier ?? null,
        genes: e.genes ? genes(e.genes) : null,
        equip: e.equip ? { nome: itemName2(e.equip.gameId), tier: e.equip.tier ?? null, stat: e.equip.stat ?? null } : null
      }))
    }));
    return {
      formato: "bestiary-deck/1",
      criaturas: p.monsters.map((m) => ({
        id: m.id,
        nome: addBase(m.gameId),
        gameId: m.gameId,
        exp: m.exp ?? null,
        tier: m.tier ?? null,
        genes: genes(m),
        equipId: m.equipId ?? null,
        shiny: m.shiny ?? null,
        awaken: m.awaken ?? m.awakened ?? null
      })),
      equipamentos: p.equips.map((e) => ({ id: e.id, nome: itemName2(e.gameId), gameId: e.gameId, tier: e.tier ?? null, stat: e.stat ?? null })),
      mapas,
      bases
    };
  }
  function exportDeck() {
    const deck = buildDeck();
    if (!deck) return log("Não consegui ler suas criaturas e equipamentos.", "bad");
    saveFile("bestiary-deck.json", "application/json", JSON.stringify(deck));
    log("Deck exportado: " + deck.criaturas.length + " criaturas, " + deck.equipamentos.length + " equipamentos, " + deck.mapas.length + " mapas.", "good");
  }
  function saveFile(name, type, text) {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([text], { type }));
    link.download = name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1e4);
  }
  function exportData() {
    if (!data.batalhas.length) return log("Ainda não há batalhas guardadas.", "warn");
    const quote = (v) => '"' + String(v ?? "").replace(/"/g, '""') + '"';
    const rows = data.batalhas.map((b) => [
      new Date(b.t).toISOString(),
      roomName(b.m),
      b.b ? "sim" : "não",
      b.w ? "vitória" : "derrota",
      b.tk,
      b.c,
      b.x,
      b.o,
      b.d ? speciesName({ gameId: b.d.g }) : "",
      b.d?.q ?? "",
      b.d?.s ? "sim" : "",
      (b.i || []).map(([k, n, a]) => a + "x " + k + " " + n).join("; ")
    ]);
    saveFile("bestiary-dados.csv", "text/csv", "\uFEFF" + [["data", "mapa", "boosted", "resultado", "ticks", "stamina", "xp", "gold", "criatura", "genes", "shiny", "itens"], ...rows].map((x) => x.map(quote).join(",")).join("\n"));
    log("Dados exportados: " + rows.length + " batalhas.", "good");
  }
  var init_exportar = __esm({
    "mod/src/historico/exportar.js"() {
      init_batalhas();
      init_constantes();
      init_jogo();
      init_registro();
    }
  });

  // mod/src/treino/escolhido.js
  function roomFor(where) {
    if (!where) return null;
    const room = where === BOOSTED ? boostedRoom() : openRooms().find((r) => r.id === where);
    if (!room) log(where === BOOSTED ? "O mapa boosted de hoje não está aberto para você. Escolho o mapa eu mesmo." : roomName(where) + " não está aberto para você. Escolho o mapa eu mesmo.", "warn");
    return room ?? null;
  }
  async function pickedTeam({ room, id = null, min = cfg.masterChance }, status, mine) {
    if (id) await takeOut(id, mine);
    const m = id ? player().monsters.find((x) => x.id === id) : null;
    if (id && !m) throw new Stuck("A criatura escolhida não está mais no bestiário.");
    if (m && inDaycareNow(id)) throw new Stuck(speciesName(m) + " está na creche. Tire de lá para treinar em batalha.");
    const key = "escolhido:" + room.id + ":" + (id ?? "");
    const learners = learnerWorth();
    const worth2 = (t) => t.criaturas.reduce((sum, c) => sum + (learners.get(c.id) || 0), 0);
    status("Conferindo o time guardado...", 0);
    const old = await recall(key, min, mine);
    if (old) {
      const team = await fillGaps(room, old.team, /* @__PURE__ */ new Set([...learners.keys(), id]), mine);
      if (id || worth2(team)) return { room, team, known: true, good: true };
    }
    const seconds = Math.max(2, Math.round(cfg.teamSeconds / 2));
    let closest = null;
    for (const opts of [{ learners }, {}]) {
      if (opts.learners ? !learners.size : !id) continue;
      const { teams } = await searchTeams(room.id, "velocidade", (percent) => status("Procurando um time em " + roomName(room.id) + ": " + percent + "%", percent), mine, { seconds, quick: true, must: m, ...opts });
      const [best] = teams.filter((t) => percentOf(t) >= min && (id || worth2(t))).sort((a, b) => worth2(b) - worth2(a) || b.vitoria - a.vitoria);
      if (best) {
        remember(key, room.id, best, world());
        return { room, team: best, good: true };
      }
      for (const team of teams) if (!closest || team.vitoria > closest.vitoria) closest = team;
    }
    if (!closest) throw new Stuck("Nenhuma criatura precisa de XP: todas estão no nível máximo do tier delas.");
    return { room, team: closest, good: false };
  }
  async function tryPicked({ where, id }, status, mine) {
    if (id && inDaycareNow(id)) throw new Halt("Ela está na creche. Ao Começar, eu tiro de lá.");
    const room = roomFor(where);
    if (!room) throw new Halt("Escolha um mapa aberto para testar.");
    const { team, good } = await pickedTeam({ room, id }, status, mine);
    const xp = xpOf(room.id);
    const plan2 = id && planOf(id);
    const learners = learnerWorth();
    const gain = team.criaturas.filter((c) => learners.has(c.id)).length;
    return roomName(room.id) + ": vence " + percentOf(team) + "% com " + team.criaturas.map((c) => c.nome).join(", ") + ". " + gain + " de " + team.criaturas.length + " ganham XP, ~" + big(xp) + " cada por vitória." + (!plan2 ? "" : plan2.expLeft > 0 ? xp ? " " + speciesName(plan2.m) + " chega ao nível " + plan2.cap + " em ~" + big(Math.ceil(plan2.expLeft / xp)) + " vitórias." : "" : " " + speciesName(plan2.m) + " já está no nível máximo do tier e não ganha XP agora.") + (good ? "" : " Está abaixo do mínimo de " + cfg.masterChance + "%, que você muda em Mais opções.");
  }
  async function trainPicked(room, status, mine) {
    const growing = (id) => planOf(id)?.expLeft > 0;
    let battles = 0;
    try {
      for (; ; ) {
        checkEpoch(mine);
        await ensureRoom(mine);
        if (!learnersNow().length) return log("Todas as criaturas estão no nível máximo do tier delas.", "good");
        const left = cfg.masterBattles - battles;
        if (left <= 0) throw new Halt("Limite de " + cfg.masterBattles + " batalhas atingido.");
        const spot = await pickedTeam({ room }, status, mine);
        if (!spot.good) throw new Halt(tooWeak(spot));
        const ids = spot.team.criaturas.map((c) => c.id).filter(growing);
        log((spot.known ? "Time guardado, sem recalcular. " : "") + "Upando " + ids.length + " em " + roomName(room.id) + " (vence " + percentOf(spot.team) + "%): " + spot.team.criaturas.map((c) => c.nome + " " + c.nivel).join(", ") + ".", "good");
        battles += await fightUntil({ room, team: spot.team, done: () => ids.some((x) => !growing(x)), what: "treino", status, mine, max: left, min: 0 });
      }
    } finally {
      if (battles) log("Treino em " + roomName(room.id) + ": " + battles + " batalha(s).", "good");
    }
  }
  var BOOSTED, boostedRoom, learnerWorth, tooWeak;
  var init_escolhido = __esm({
    "mod/src/treino/escolhido.js"() {
      init_farmar();
      init_memoria();
      init_times();
      init_vaga_creche();
      init_espaco();
      init_config();
      init_erros();
      init_formato();
      init_jogo();
      init_registro();
      init_tarefas();
      init_grupo();
      init_maestria();
      init_xp();
      BOOSTED = "boosted";
      boostedRoom = () => {
        const id = contextOf("daily")?.boostedMap?.roomId;
        return openRooms().find((r) => r.id === id) ?? null;
      };
      learnerWorth = () => new Map(learnersNow().map((x) => [x.m.id, x.need && !x.missing ? 1.5 : 1]));
      tooWeak = ({ room, team }, min = cfg.masterChance) => "O melhor time vence só " + percentOf(team) + "% em " + roomName(room.id) + " e o mínimo é " + min + "%. Não gastei stamina. O mínimo muda em Mais opções.";
    }
  });

  // mod/src/batalha/iniciar.js
  function checkFree(roomId) {
    const s = readState();
    if (humanCheckVisible()) throw new Halt("Há uma verificação humana na tela. Resolva você mesmo.");
    if (!s || !roomNow()) throw new Halt("Escolha um mapa no jogo antes.");
    if (s.fighting || sessionActive(s) || run.phase !== "idle") throw new Halt("Já existe uma batalha em andamento.");
    if (roomId && roomNow().id !== roomId) throw new Halt("Você trocou de mapa. Parei sem gastar stamina.");
    return s;
  }
  async function startHere({ best, goal, mode }, status, mine) {
    const { cost, allies } = checkFree();
    const room = { ...roomNow() };
    let team = null;
    if (best && goal === "xp" && !learnerWorth().size) {
      log("Nenhuma criatura precisa de XP agora. Uso o time que vence mais rápido.", "warn");
      goal = "velocidade";
    }
    if (best) {
      if (contextOf("board").floor > 0) throw new Halt("O melhor time só é calculado para o primeiro andar. Use o time do mapa.");
      status("Conferindo o time guardado...", 0);
      team = goal === "xp" ? (await pickedTeam({ room, min: cfg.battleChance }, status, mine)).team : await bestSaved(room.id, mine);
      if (goal !== "xp" && (!team || percentOf(team) < Math.max(cfg.battleChance, SAVED_GOOD) && !settled(room.id))) {
        const { teams } = await searchTeams(room.id, goal, (percent) => status("Procurando o melhor time: " + percent + "%", percent), mine);
        if (!team || (teams[0]?.vitoria ?? 0) >= team.vitoria) team = teams[0];
      }
      const chance = team ? percentOf(team) : 0;
      if (chance < cfg.battleChance) throw new Halt("O melhor time vence só " + chance + "% em " + roomName(room.id) + " e o mínimo é " + cfg.battleChance + "%. Não gastei stamina.");
      log("Melhor time em " + roomName(room.id) + " (vence " + chance + "%): " + team.criaturas.map((c) => c.nome).join(", ") + ".", "good");
    } else if (!allies) throw new Halt("Coloque suas criaturas no mapa antes, ou escolha o melhor time.");
    if (blockedText("livre")) log("Nesta batalha não vou " + blockedText("livre") + ".");
    status("Preparando a batalha...", 100);
    await ensureStamina(cost ?? room.staminaCost ?? 0, mine);
    checkFree(room.id);
    if (team) {
      placeTeam(team, mode);
      await readyToFight(room.id, team, mine);
    } else {
      if (contextOf("board").mode !== mode) globalThis.state.board.send({ type: "setPlayMode", mode });
      if (!await waitFor(findStart, WAIT_MS, mine)) throw new Halt("O jogo não liberou o botão Iniciar.");
    }
    await startBattle();
    if (run.phase === "idle") throw new Halt("A batalha não começou.");
  }
  var SAVED_GOOD;
  var init_iniciar = __esm({
    "mod/src/batalha/iniciar.js"() {
      init_autoplay();
      init_preparo();
      init_times();
      init_config();
      init_constantes();
      init_erros();
      init_estado();
      init_jogo();
      init_regras();
      init_registro();
      init_tarefas();
      init_escolhido();
      SAVED_GOOD = 90;
    }
  });

  // mod/src/janelas/configuracoes.js
  function openSettings(first = "potion") {
    closeWindow("settings");
    const win = openWindow("settings", "Configurações");
    const area = make("div", "opts");
    const nav = make("nav");
    const inputs = [];
    const texts = [];
    const toggles = [];
    const pages = {};
    const show = (key) => {
      for (const [k, page] of Object.entries(pages)) page.section.hidden = k !== key;
      for (const [k, page] of Object.entries(pages)) page.tab.setAttribute("aria-selected", String(k === key));
    };
    area.append(nav);
    for (const [key, icon, name, note, textField, autoKey] of SECTIONS) {
      const section = make("section");
      const head = make("b");
      head.append(ico(icon), name);
      section.append(head);
      if (note) section.append(make("p", "off", note));
      if (autoKey) {
        const row2 = make("label", "row");
        const box = make("input");
        Object.assign(box, { type: "checkbox", checked: auto[autoKey], name: "auto-" + autoKey });
        row2.append(make("span", "", AUTO_NAMES[autoKey] + " ligada"), box);
        section.append(row2);
        toggles.push({ key: autoKey, box, was: auto[autoKey] });
      }
      for (const [field2, label2, fallback, min, max] of FIELDS[key]) {
        const row2 = make("label", "row");
        const choices = CHOICES[field2];
        const input = make(choices ? "select" : "input");
        if (choices) for (let n = min; n <= max; n++) {
          const o = make("option", "", choices === YES_NO ? choices[n] : n + " - " + choices[n]);
          o.value = n;
          input.append(o);
        }
        else Object.assign(input, { type: "number", min, max });
        input.name = field2;
        input.value = cfg[field2];
        input.title = "De " + min + " a " + max + ". Padrão: " + fallback + ".";
        row2.append(make("span", "", label2), input);
        section.append(row2);
        inputs.push({ name: field2, input, min, max, fallback, key });
      }
      if (textField) {
        const row2 = make("label", "row");
        const text = make("input", "text");
        Object.assign(text, { value: cfg[textField[0]], placeholder: "ex.: Dragon, Rat", name: textField[0] });
        row2.append(make("span", "", textField[1]), text);
        section.append(row2);
        texts.push({ name: textField[0], text });
      }
      const tab = button("", icon, name, () => show(key));
      nav.append(tab);
      area.append(section);
      pages[key] = { section, tab };
    }
    const foot = make("div", "foot");
    foot.append(
      make("button", "btn", "Padrão desta aba", () => {
        for (const x of inputs) if (!pages[x.key].section.hidden) {
          x.input.value = x.fallback;
          x.input.removeAttribute("aria-invalid");
        }
      }),
      make("button", "btn", "Cancelar", () => closeWindow("settings")),
      button("btn", "yes", "Salvar", () => {
        let wrong = null;
        for (const x of inputs) {
          const n = Number(x.input.value);
          const ok = x.input.value !== "" && Number.isInteger(n) && n >= x.min && n <= x.max;
          x.input.setAttribute("aria-invalid", String(!ok));
          if (!ok && !wrong) wrong = x;
        }
        if (wrong) {
          show(wrong.key);
          return log("Valor fora do permitido (de " + wrong.min + " a " + wrong.max + "), marcado em vermelho.", "bad");
        }
        for (const { name, input } of inputs) cfg[name] = Number(input.value);
        for (const { name, text } of texts) cfg[name] = text.value;
        saveConfig();
        closeWindow("settings");
        log("Configuração salva.");
        for (const { key, box, was } of toggles) if (box.checked !== was) setAuto(key, box.checked);
      })
    );
    win.append(area, foot);
    show(first);
    beside(win);
  }
  var SECTIONS;
  var init_configuracoes = __esm({
    "mod/src/janelas/configuracoes.js"() {
      init_automaticos();
      init_base();
      init_config();
      init_constantes();
      init_estado();
      init_registro();
      SECTIONS = [
        ["potion", "stamina3", "Poções", "Usa primeiro as menores.", null, "potion"],
        ["fuse", "summonscroll3", "Juntar pergaminhos", "Vale a pena para tudo: o Exceptional dá criatura amarela e é o único com chance de shiny (1%).", null, "fuse"],
        ["scroll", "summonscroll1", "Usar pergaminhos", "Abrir sozinho começa pelos melhores e espera se o bestiário encher. Não abre abaixo do tipo escolhido.", ["scrollWanted", "Parar se sair"], "open"],
        ["sell", "goldpile", "Venda", "Nunca vende: travada, shiny, selada, despertada, equipada, treinada, em time salvo ou na creche. A automática não vende com espaço sobrando: começa pelas piores quando o bestiário passa da ocupação escolhida, e guarda as cópias úteis.", ["sellNever", "Nunca vender"], "sell"],
        ["battle", "autoplay", "Batalha", null],
        ["clear", "map", "Zerar fases", null],
        ["account", "up", "Evoluir a conta", "As recompensas e a task vêm primeiro; depois XP, mapas por zerar, cópias e, por fim, a porcentagem dos mapas."],
        ["master", "star-tier-4", "Masterizar", "A evolução automática sobe o tier de quem já está no nível máximo, mesmo com batalha rodando. Só usa dados nas funções em que você liberar, em Bot > O que não pode. Consome as cópias sem perguntar. Nunca usa travada, shiny, equipada, treinada, em time salvo ou com genes protegidos.", null, "evolve"],
        ["dice", "mini-dicemanipulator", "Dados", "Rolam os genes. O jogo sempre fica com o resultado novo, mesmo pior; por isso o bot só rola repetidas sozinho, nunca a principal."],
        ["care", "daycare", "Creche", "Confirma cada nível para a creche não travar. Funciona junto com as outras tarefas.", null, "care"],
        ["shiny", "shiny-star", "Caça a shiny", "Usa só pergaminho Exceptional, o único que pode dar shiny, e para no primeiro."],
        ["team", "autosetup", "Melhor time", "Mais tempo acha times melhores."]
      ];
    }
  });

  // mod/src/janelas/regras.js
  function checkbox(mode, action) {
    const box = make("input");
    Object.assign(box, { type: "checkbox", checked: blocked(mode, action), name: "nao-" + action });
    box.addEventListener("change", () => {
      setBlocked(mode, action, box.checked);
      saveConfig();
      log(MODES[mode] + (box.checked ? " agora não pode " : " agora pode ") + ACTIONS[action] + ".");
    });
    return box;
  }
  function ruleChips(mode, skip = []) {
    const box = make("div");
    const chips = make("div", "chips no");
    for (const action of Object.keys(ACTIONS)) {
      if (skip.includes(action)) continue;
      const chip = make("label", "chip");
      chip.title = label(mode, action);
      chip.append(checkbox(mode, action), SHORT[action]);
      chips.append(chip);
    }
    box.append(make("p", "label", "Proibir em " + MODES[mode]), chips);
    return box;
  }
  function openRules(first = modeNow()) {
    openPanel("rules", "O que não pode", (body) => {
      const area = make("div", "switches");
      const note = make("p", "off");
      let mode = first;
      const { bar, pick } = tabs(Object.entries(MODES).map(([key, name]) => [key, ICONS[key], name]), (key) => {
        mode = key;
        note.textContent = key === "livre" ? "Vale quando nenhum objetivo está rodando: batalha que você começou ou só os automáticos." : key === "masterizar" ? "Os dados aqui são o mesmo que Com dados e Sem dados na tela de Masterizar." : "Vale enquanto " + MODES[key] + " está rodando.";
        area.replaceChildren(...Object.keys(ACTIONS).map((action) => {
          const row2 = make("label", "switch ban");
          const text = make("div");
          text.append(make("b", "", label(key, action)), make("span", "", LOOK[action][1]));
          row2.append(ico(LOOK[action][0]), text, checkbox(key, action));
          return row2;
        }));
      });
      bar.classList.add("wrap");
      const end = make("div", "end");
      end.append(button("btn", "refresh", "Voltar ao padrão", () => {
        cfg.blocked = defaults.blocked;
        cfg.diceCopies = defaults.diceCopies;
        saveConfig();
        log("Listas do que não pode: de volta ao padrão.");
        pick(mode);
      }));
      body.append(make("p", "", "O que estiver marcado o bot não faz enquanto aquela função roda, nem com o automático ligado. O que você mesmo manda, clicando, continua funcionando."), bar, note, area, end);
      pick(first);
    });
    return windows.rules;
  }
  var ICONS, LOOK, SHORT, label;
  var init_regras2 = __esm({
    "mod/src/janelas/regras.js"() {
      init_base();
      init_config();
      init_regras();
      init_registro();
      ICONS = { livre: "fight", upar: "creature", masterizar: "star-tier-4", farmar: "goldpile", zerar: "map", conta: "up" };
      LOOK = {
        dice: ["mini-dicemanipulator", "Os dados que rolam as repetidas até a cor que falta."],
        evolve: ["up", "Subir de tier come as repetidas."],
        sell: ["goldpile", "As fracas, para abrir vaga."],
        squeeze: ["dust", "As amarelas sem uso viram poeira."],
        potion: ["stamina3", "Sem poção, espera a stamina voltar ou para."],
        open: ["summonscroll5", "Pergaminhos viram criaturas."],
        fuse: ["summonscroll3", "Os iguais viram um melhor."],
        care: ["daycare", "Confirmar níveis, pôr e tirar criaturas."]
      };
      SHORT = { dice: "Dados", evolve: "Consumir cópias", sell: "Vender", squeeze: "Espremer", potion: "Poção", open: "Abrir pergaminhos", fuse: "Juntar pergaminhos", care: "Creche" };
      label = (mode, action) => "Não " + (["masterizar", "conta"].includes(mode) && action === "evolve" ? "consumir cópias para subir outras" : ACTIONS[action]);
    }
  });

  // mod/src/janelas/iniciar.js
  function cards(name, options, value, onPick) {
    const box = make("div", "cards");
    for (const [key, icon, title2, why] of options) {
      const card2 = make("label", "card");
      const radio = make("input");
      Object.assign(radio, { type: "radio", name, value: key, checked: key === value });
      radio.addEventListener("change", () => onPick(key));
      card2.append(radio, ico(icon), make("b", "", title2), make("span", "", why));
      box.append(card2);
    }
    return box;
  }
  function openStart({ board = false } = {}) {
    let best = board ? 0 : cfg.startBest;
    if (!readState()) return log("Estado do jogo indisponível.", "bad");
    const win = openPanel("start", "Iniciar batalha", (body) => {
      const here = make("p", "here");
      const status = make("p", "off", "As escolhas ficam guardadas para a próxima vez.");
      const meter = make("div", "meter");
      const fill = make("i");
      meter.append(fill);
      meter.hidden = true;
      const goal = make("select");
      goal.name = "startGoal";
      for (const [value, label2] of TEAM_GOALS) {
        const o = make("option", "", label2);
        o.value = value;
        goal.append(o);
      }
      goal.value = TEAM_GOALS.some(([value]) => value === cfg.startGoal) ? cfg.startGoal : "velocidade";
      const max = make("input");
      Object.assign(max, { type: "number", name: "startMax", min: 1, max: 1e3, value: cfg.battleMax });
      const goalRow = make("label", "row");
      goalRow.append(make("span", "", "Procurar o time que consegue"), goal);
      const maxRow = make("label", "row");
      maxRow.append(make("span", "", "Parar depois de quantas batalhas"), max);
      const adapt = () => {
        goalRow.hidden = !best;
        maxRow.hidden = !cfg.startAuto;
      };
      const go = button("btn go", "fight", "Começar", async () => {
        const limit2 = Number(max.value);
        max.setAttribute("aria-invalid", String(!(Number.isInteger(limit2) && limit2 >= 1 && limit2 <= 1e3)));
        if (max.getAttribute("aria-invalid") === "true") return log("O número de batalhas vai de 1 a 1000.", "bad");
        Object.assign(cfg, { battleMax: limit2, startGoal: goal.value });
        saveConfig();
        go.disabled = true;
        const ok = await runTask("Iniciar batalha", (mine) => startHere({ best: !!best, goal: goal.value, mode: cfg.startAuto ? "autoplay" : "manual" }, (text, percent) => {
          status.textContent = text;
          meter.hidden = false;
          fill.style.width = percent + "%";
        }, mine));
        go.disabled = false;
        meter.hidden = true;
        status.textContent = ok ? "Batalha em andamento. STOP para." : "Não começou. Veja o motivo no log.";
      });
      const end = make("div", "end");
      end.append(button("btn", "upgrades", "Configurar", () => openSettings("battle")), go);
      body.append(
        here,
        cards("startTeam", [["1", "autosetup", "Melhor time", "Procuro e coloco no mapa."], ["0", "creature", "Time do mapa", "Uso quem já está lá."]], String(best), (v) => {
          best = cfg.startBest = Number(v);
          saveConfig();
          adapt();
        }),
        cards("startMode", [["1", "autoplay", "Autoplay", "Repete até o limite."], ["0", "fight", "Uma batalha", "Luta uma vez e para."]], String(cfg.startAuto), (v) => {
          cfg.startAuto = Number(v);
          saveConfig();
          adapt();
        }),
        goalRow,
        maxRow,
        ruleChips("livre"),
        status,
        meter,
        end
      );
      adapt();
      body.redraw = () => {
        const s = readState();
        const fits = s?.cost && s.stamina !== null ? Math.max(0, Math.floor((s.stamina - cfg.battleReserve) / s.cost)) : null;
        here.textContent = !s?.map ? "Escolha um mapa no jogo." : s.map + (s.cost ? ": " + s.cost + " de stamina por batalha" : "") + (fits === null ? "." : fits ? ", dá para " + fits + " agora." : ", falta stamina agora.");
      };
      body.redraw();
    });
    win.redraw = win.querySelector(".body").redraw;
    return windows.start;
  }
  var init_iniciar2 = __esm({
    "mod/src/janelas/iniciar.js"() {
      init_iniciar();
      init_base();
      init_configuracoes();
      init_regras2();
      init_config();
      init_constantes();
      init_jogo();
      init_registro();
      init_tarefas();
    }
  });

  // mod/src/janelas/melhor-time.js
  function stopOptimizer() {
    worker?.terminate();
    worker = null;
    unlock();
  }
  function showTeams(list2, r) {
    list2.append(make("div", "head", r.nome + (r.soPrimeiroAndar ? " (só o 1º andar)" : "")));
    if (r.motivo) return list2.append(make("div", "off", "Sem cálculo: " + r.motivo));
    r.times.forEach((team, i) => {
      const wins = Math.round(team.vitoria * 100);
      list2.append(make(
        "div",
        wins === 100 ? "on" : "off",
        (r.times.length > 1 ? i + 1 + "º: " : "") + "vence em " + wins + "% das simulações, rank " + team.rank + " de " + r.maxRank + (team.ticks ? ", " + team.ticks + " ticks" : "") + (team.ganham === void 0 ? "" : ", " + team.ganham + " ganham XP")
      ));
      team.criaturas.forEach((c, j) => list2.append(make("div", "unit", j + 1 + ". " + describe(c) + (team.casas ? ", casa " + team.casas[j] : ""))));
      if (team.presas) list2.append(make("div", "off", "Corredor: " + team.presas + " criatura(s) não alcançam o inimigo. O cálculo está otimista."));
      if (team.casas && suggested?.teams === r.times) {
        const acts = make("div", "pickteam");
        acts.append(make("button", "btn", "Usar este time", () => useTeam(team, "manual")), make("button", "btn", "Lutar com este", () => {
          if (useTeam(team, "autoplay")) openStart({ board: true });
        }));
        list2.append(acts);
      }
      list2.append(make("div", "test"));
    });
    if (r.ignorados) list2.append(make("div", "off", "Confiança baixa: inimigos com habilidade ou item fora do cálculo."));
    if (r.times.length > 1 && r.foraDoCalculo.length) list2.append(make("div", "off", "Suas criaturas fora do cálculo: " + r.foraDoCalculo.join(", ") + "."));
  }
  function calculate(mapName, goal, list2, status) {
    if (goal === "xp") {
      log("A estimativa não conta XP. Uso o time que vence mais rápido.", "warn");
      goal = "velocidade";
    }
    const deck = buildDeck();
    if (!deck) return log("Não consegui ler suas criaturas e equipamentos.", "bad");
    suggested = null;
    stopOptimizer();
    list2.replaceChildren();
    status.textContent = "Calculando...";
    root.querySelectorAll(".calc").forEach((b) => {
      b.disabled = true;
    });
    const fail = (why) => {
      stopOptimizer();
      status.textContent = "Não consegui calcular.";
      log("Melhor time: " + why, "bad");
      notify("mudou");
    };
    try {
      const url = URL.createObjectURL(new Blob([otimizador_default], { type: "text/javascript" }));
      worker = new Worker(url);
      URL.revokeObjectURL(url);
    } catch (error) {
      return fail("o navegador bloqueou o cálculo.");
    }
    worker.onerror = () => fail("erro inesperado no cálculo.");
    let won = 0;
    let total = 0;
    worker.onmessage = ({ data: data2 }) => {
      if (data2.erro) return fail(data2.erro);
      if (data2.fim) {
        stopOptimizer();
        status.textContent = mapName ? "Pronto. Ordem: da frente para trás." : "Pronto: vitória em todas as simulações em " + won + " de " + total + " mapas calculados.";
        for (const notice of data2.avisos) log("Deck: " + notice, "warn");
        return notify("mudou");
      }
      if (data2.times) {
        total++;
        if (data2.times[0].vitoria === 1) won++;
      }
      if (mapName && data2.times?.every((t) => t.casas)) suggested = { map: mapName, teams: data2.times };
      if (mapName || data2.times) showTeams(list2, data2);
      status.textContent = "Calculando... " + data2.feito + " de " + data2.total;
    };
    worker.postMessage({ deck, mapa: mapName, criterio: goal });
    notify("mudou");
  }
  async function searchCurrent(goal, list2, status) {
    const s = readState();
    const room = roomNow();
    if (!s?.map || !room) {
      log("Escolha um mapa no jogo antes.", "warn");
      return false;
    }
    if (estado.busy) {
      log("Aguarde: " + (estado.doing || "outra tarefa") + " em andamento. STOP cancela.", "warn");
      return false;
    }
    try {
      engine();
    } catch (error) {
      log("Motor de batalha do jogo indisponível. Usando a estimativa.", "warn");
      calculate(s.map, goal, list2, status);
      return false;
    }
    stopOptimizer();
    suggested = null;
    list2.replaceChildren();
    root.querySelectorAll(".calc").forEach((b) => {
      b.disabled = true;
    });
    let shown3 = -1;
    const ok = await runTask("Melhor time", async (mine) => {
      const learners = goal === "xp" ? learnerWorth() : null;
      if (learners && !learners.size) throw new Halt("Nenhuma criatura precisa de XP: todas estão no nível máximo do tier delas.");
      const r = await searchTeams(room.id, goal, (percent, fights) => {
        if (percent === shown3) return;
        shown3 = percent;
        status.textContent = "Lutando em memória... " + percent + "% (" + fights + " batalhas)";
      }, mine, { learners });
      if (learners) for (const t of r.teams) t.ganham = t.criaturas.filter((c) => learners.has(c.id)).length;
      suggested = { map: s.map, teams: r.teams };
      showTeams(list2, { nome: s.map, maxRank: r.maxRank, times: r.teams, foraDoCalculo: [], soPrimeiroAndar: room.type === "multi" });
      status.textContent = "Pronto: " + r.fights + " batalhas no motor do jogo.";
      log("Melhor time, " + s.map + ": vence " + Math.round(r.teams[0].vitoria * 100) + "%.", r.teams[0].vitoria > 0 ? "good" : "warn");
    });
    if (!ok) status.textContent = "Cálculo interrompido.";
    unlock();
    return ok;
  }
  function useTeam(team, mode) {
    const s = readState();
    if (!s || s.fighting || sessionActive(s) || run.phase !== "idle" || estado.testing) {
      log("Termine a batalha atual antes.", "warn");
      return false;
    }
    if (s.map !== suggested?.map) {
      log("Volte para o mapa do cálculo antes de usar o time.", "warn");
      return false;
    }
    try {
      if (s.mode !== mode) globalThis.state.board.send({ type: "setPlayMode", mode });
      setupTeam(team);
    } catch (error) {
      log("Usar o time: " + (error instanceof Halt ? error.message : "erro inesperado."), "bad");
      return false;
    }
    log("Time colocado no mapa: " + team.criaturas.map((c) => c.nome).join(", ") + ".", "good");
    return true;
  }
  async function trySandbox(list2, status) {
    if (!suggested) return log("Calcule o mapa atual antes de testar.", "warn");
    const { map, teams } = suggested;
    const lines = list2.querySelectorAll(".test");
    lines.forEach((l) => {
      l.textContent = "";
    });
    const buttons = root.querySelectorAll(".calc");
    buttons.forEach((b) => {
      b.disabled = true;
    });
    status.textContent = "Testando no sandbox. Não gasta stamina. STOP interrompe.";
    const report = (i, text, all) => {
      lines[i].textContent = "Sandbox: " + text;
      lines[i].className = "test " + (all ? "on" : "off");
    };
    const ok = await runTask("Teste no sandbox", (mine) => testTeams(map, teams, report, mine));
    unlock();
    status.textContent = ok ? "Teste terminado. Seu mapa voltou como estava." : "Teste interrompido. Veja o log.";
  }
  function openTeams(initialGoal) {
    const ui = {};
    if (estado.testing) return log("Aguarde o fim do teste no sandbox.", "warn");
    suggested = null;
    openPanel("team", "Melhor time", (body) => {
      const row2 = make("label", "row", "Objetivo");
      const goal = make("select");
      for (const [value, label2] of TEAM_GOALS) {
        const o = make("option", "", label2);
        o.value = value;
        goal.append(o);
      }
      row2.append(goal);
      if (typeof initialGoal === "string") goal.value = initialGoal;
      const status = make("p", "", "Usa suas criaturas e todos os seus itens, até os já equipados.");
      const list2 = make("div", "list teams");
      Object.assign(ui, { list: list2, status });
      const end = make("div", "end");
      const tryIt = make("button", "btn calc try", "Testar no sandbox", () => trySandbox(list2, status));
      tryIt.disabled = true;
      end.append(
        tryIt,
        make("button", "btn calc", "Todos os mapas", () => calculate(null, goal.value, list2, status)),
        make("button", "btn calc", "Mapa atual", () => searchCurrent(goal.value, list2, status))
      );
      body.append(row2, status, list2, make("p", "off", "Mapa atual luta no motor do próprio jogo. Todos os mapas é só uma estimativa, sem habilidades nem posição."), end);
    }, stopOptimizer);
    return ui;
  }
  var worker, suggested, unlock, describe;
  var init_melhor_time = __esm({
    "mod/src/janelas/melhor-time.js"() {
      init_avisos();
      init_erros();
      init_otimizador();
      init_motor();
      init_sandbox();
      init_times();
      init_exportar();
      init_base();
      init_iniciar2();
      init_constantes();
      init_estado();
      init_jogo();
      init_registro();
      init_tarefas();
      init_escolhido();
      worker = null;
      suggested = null;
      unlock = () => root.querySelectorAll(".calc").forEach((b) => {
        b.disabled = estado.busy || b.classList.contains("try") && !suggested;
      });
      describe = (c) => c.nome + " nv " + c.nivel + " (" + c.genes + "%)" + (c.item ? " + " + c.item.nome + " T" + c.item.tier + " " + STAT_NAMES[c.item.atributo] : "");
    }
  });

  // mod/src/batalha/fases.js
  function growthWatch() {
    let then = null;
    return () => {
      const now = player().monsters.reduce((sum, m) => sum + (m.tier ?? 0) * 100 + globalThis.state.utils.expToCurrentLevel(m.exp || 0), 0);
      if (then !== null && now <= then + 50 && now >= then - 50) return false;
      const grew2 = then !== null && now > then;
      then = now;
      return grew2;
    };
  }
  async function fightOnce(roomId, team, mine) {
    await readyToFight(roomId, team, mine);
    await startBattle();
    if (run.phase !== "watching") throw new Halt("A batalha não começou.");
    await waitFor(() => run.phase === "idle", TEST_TIMEOUT_MS, mine);
    if (!["victory", "defeat"].includes(run.last)) throw new Halt("Não consegui ler o resultado da batalha.");
    await sleep(1500);
    globalThis.state.board.send({ type: "closeRewards" });
    return run.last === "victory";
  }
  async function clearRooms(mine) {
    const stuck = /* @__PURE__ */ new Map();
    let battles = 0;
    let cleared = 0;
    try {
      for (; ; ) {
        checkEpoch(mine);
        const room = pendingRooms().find((x) => !stuck.has(x.id));
        if (!room) return;
        if (battles >= cfg.clearBattles) throw new Halt("Limite de " + cfg.clearBattles + " batalhas atingido.");
        gotoRoom(room.id);
        log("Fase " + roomName(room.id) + ": conferindo o time...");
        const saved = await bestSaved(room.id, mine);
        const team = saved && (settled(room.id) || percentOf(saved) >= Math.max(90, cfg.clearChance)) ? saved : (await searchTeams(room.id, "seguranca", (percent) => {
          estado.doing = "fase " + roomName(room.id) + ": time " + percent + "%";
        }, mine)).teams[0];
        if (percentOf(team) < cfg.clearChance) {
          stuck.set(room.id, percentOf(team));
          tooHard.add(room.id);
          log(roomName(room.id) + ": o melhor time vence só " + percentOf(team) + "%. Pulei, sem gastar stamina. Procuro de novo quando a sua conta estiver mais forte.", "warn");
          continue;
        }
        let won = false;
        for (let n = 1; n <= cfg.clearTries && !won; n++) {
          if (battles >= cfg.clearBattles) throw new Halt("Limite de " + cfg.clearBattles + " batalhas atingido.");
          await ensureStamina(room.staminaCost, mine);
          gotoRoom(room.id);
          placeTeam(team, "manual");
          log(roomName(room.id) + ", tentativa " + n + " (" + percentOf(team) + "%): " + team.criaturas.map((c) => c.nome).join(", ") + ".");
          battles++;
          estado.doing = "fase " + roomName(room.id) + ": lutando";
          won = await fightOnce(room.id, team, mine);
        }
        if (won && !await waitFor(() => player().rooms?.[room.id], 1e4, mine)) throw new Halt("Venci, mas o jogo não registrou a fase. Recarregue a página.");
        if (won) {
          cleared++;
          tooHard.delete(room.id);
          log("FASE ZERADA: " + roomName(room.id) + "!", "good");
        } else stuck.set(room.id, percentOf(team));
      }
    } finally {
      log("Zerar fases: " + cleared + " zerada(s) em " + battles + " batalha(s)." + (stuck.size ? " Travou em: " + [...stuck].map(([id, n]) => roomName(id) + " (" + n + "%)").join(", ") + "." : ""), cleared ? "good" : "warn");
    }
  }
  var tooHard, pendingRooms;
  var init_fases = __esm({
    "mod/src/batalha/fases.js"() {
      init_erros();
      init_autoplay();
      init_preparo();
      init_sandbox();
      init_times();
      init_config();
      init_estado();
      init_jogo();
      init_registro();
      init_tarefas();
      tooHard = /* @__PURE__ */ new Set();
      pendingRooms = () => openRooms().filter((room) => !player().rooms?.[room.id]).sort((a, b) => Number(tooHard.has(a.id)) - Number(tooHard.has(b.id)));
    }
  });

  // mod/src/inventario/itens.js
  async function rankItems(status, mine) {
    const sim = engine();
    const p = player();
    const byId = (all, id) => all.find((x) => String(x.id) === String(id));
    const known2 = Object.entries(loadTeams()).filter(([roomId]) => openRooms().some((x) => x.id === roomId));
    const jobs = [];
    for (const [roomId, teams] of known2) {
      const team = (teams[0] || []).map((b) => ({ m: byId(p.monsters, b.monsterId), e: b.equipId ? byId(p.equips, b.equipId) ?? null : null, tile: b.tileIndex }));
      if (team.length && team.every((x) => x.m)) jobs.push({ roomId, team });
    }
    if (!jobs.length) throw new Halt("Ainda não conheço nenhum time seu. Use Melhor time em um ou mais mapas antes.");
    const found = /* @__PURE__ */ new Map();
    let sliceEnd = 0;
    for (const [i, { roomId, team }] of jobs.entries()) {
      status("Testando os itens em " + roomName(roomId) + " (" + (i + 1) + " de " + jobs.length + ")...");
      if (!estado.busy) estado.doing = "itens: testando em " + roomName(roomId);
      const place2 = sim.arena(roomId);
      const seeds = Array.from({ length: FINAL_SEEDS }, randomSeed);
      const test = async (list2) => {
        let wins = 0;
        let points = 0;
        for (const seed of seeds) {
          if (performance.now() > sliceEnd) {
            await pause();
            checkEpoch(mine);
            sliceEnd = performance.now() + 12;
          }
          const f = sim.fight(place2, list2, seed);
          wins += f.won ? 1 : 0;
          points += f.won ? 1 + 0.3 * (1 - f.ticks / place2.maxTicks) : 0.3 * (1 - f.foesLeft);
        }
        return { wins: wins / seeds.length, points: points / seeds.length };
      };
      const base = await test(team);
      for (const x of team) {
        if (!x.e || x.e.tier >= 5) continue;
        const better = await test(team.map((y) => y === x ? { ...y, e: { ...y.e, tier: y.e.tier + 1 } } : y));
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
  function forgePair(e) {
    const p = player();
    const used = new Set(p.monsters.map((m) => m.equipId).filter(Boolean).map(String));
    for (const setup of Object.values(p.boardConfigs || {})) for (const b of setup || []) if (b?.equipId) used.add(String(b.equipId));
    const inTeams = /* @__PURE__ */ new Set([...savedItems(), ...Object.values(loadTeams()).flat(2).map((x) => String(x.equipId))]);
    return p.equips.filter((x) => x.id !== e.id && x.gameId === e.gameId && x.tier === e.tier && !used.has(String(x.id))).sort((a, b) => Number(b.stat === e.stat) - Number(a.stat === e.stat) || Number(inTeams.has(String(a.id))) - Number(inTeams.has(String(b.id))))[0] ?? null;
  }
  function itemSpots(gameId) {
    const boosted = contextOf("daily")?.boostedMap;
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
    if (!b || b.id !== idB || a.tier >= 5) throw new Halt("Seus itens mudaram. Abra a janela de novo.");
    if (!hasFlag("forge")) throw new Halt("A forja ainda não está liberada na sua conta.");
    if ((p.dust || 0) < forgeCost(a.tier)) throw new Halt("Falta poeira: " + (p.dust || 0) + " de " + forgeCost(a.tier) + ".");
    const reply = await api("inventory.forgeEquips", { equipA: idA, equipB: idB }, mine);
    if (!reply.nextEquip?.id || !Number.isFinite(Number(reply.dustDiff))) throw new Halt("Resposta inesperada da forja. Recarregue o jogo para conferir.");
    const gone = [idA, idB];
    const next = reply.nextEquip;
    updatePlayer((prev) => ({
      ...prev,
      dust: Math.max(0, (prev.dust || 0) + Number(reply.dustDiff)),
      equips: [...prev.equips.filter((x) => !gone.includes(x.id)), next],
      // Como o jogo faz: os times salvos perdem o item que não existe mais.
      boardConfigs: Object.fromEntries(Object.entries(prev.boardConfigs || {}).map(([k, list2]) => [k, Array.isArray(list2) ? list2.map((x) => gone.includes(x?.equipId) ? { ...x, equipId: void 0 } : x) : list2]))
    }));
    try {
      const teams = loadTeams();
      for (const list2 of Object.values(teams)) for (const team of list2) for (const x of team) if (x.equipId === idA) x.equipId = next.id;
      localStorage.setItem(TEAMS_KEY, JSON.stringify(teams));
    } catch (_) {
    }
    act("item", "Item melhorado: 2x " + itemName(a) + " viraram " + itemName(next) + " por " + -reply.dustDiff + " de poeira.");
  }
  async function farmItem(gameId, status, mine) {
    const count2 = () => player().equips.filter((e) => e.gameId === gameId).length;
    const start = count2();
    const [spot] = itemSpots(gameId);
    if (!spot) throw new Halt("Nenhum mapa aberto dá este item.");
    const battles = await fightUntil({ room: spot.room, done: () => count2() > start, what: "buscar item", status, mine });
    log("O item caiu depois de " + battles + " batalha(s)!", "good");
  }
  function spareEquips() {
    const p = player();
    const used = new Set(p.monsters.map((m) => m.equipId).filter(Boolean).map(String));
    for (const setup of Object.values(p.boardConfigs || {})) for (const b of setup || []) if (b?.equipId) used.add(String(b.equipId));
    for (const list2 of Object.values(loadTeams())) for (const team of list2) for (const x of team) if (x.equipId) used.add(String(x.equipId));
    for (const id of savedItems()) used.add(id);
    const free = p.equips.filter((e) => !used.has(String(e.id)));
    return free.filter((e) => {
      if (!(e.tier <= 2) || /santa hat/i.test(itemName(e))) return false;
      const same2 = p.equips.filter((x) => x.gameId === e.gameId && x.id !== e.id);
      if (same2.some((x) => used.has(String(x.id)) && x.tier === e.tier)) return false;
      return same2.some((x) => x.tier > e.tier || x.tier === e.tier && String(x.id) > String(e.id));
    });
  }
  async function disenchant(ids, mine) {
    const spare = new Set(spareEquips().map((e) => e.id));
    if (!ids.length || ids.some((id) => !spare.has(id))) throw new Halt("Seus itens mudaram. Abra o roteiro de novo.");
    const names = player().equips.filter((e) => ids.includes(e.id)).map(itemName).join(", ");
    const { dustDiff } = await api("game.equipsToDust", ids, mine);
    if (!Number.isFinite(Number(dustDiff))) throw new Halt("Resposta inesperada. Recarregue o jogo para conferir.");
    updatePlayer((prev) => ({ ...prev, dust: (prev.dust || 0) + Number(dustDiff), equips: prev.equips.filter((e) => !ids.includes(e.id)) }));
    act("item", "Desencantou " + ids.length + " item(ns) por " + dustDiff + " de poeira: " + names + ".");
  }
  var forgeCost, dustOf;
  var init_itens = __esm({
    "mod/src/inventario/itens.js"() {
      init_erros();
      init_farmar();
      init_motor();
      init_memoria();
      init_times();
      init_batalhas();
      init_estado();
      init_jogo();
      init_registro();
      init_servidor();
      init_tarefas();
      forgeCost = (tier) => 50 * Math.max(tier, 1);
      dustOf = (tier) => tier === 1 ? 25 : Math.round(20 * tier * (tier - 1));
    }
  });

  // mod/src/objetivos/subir.js
  function climbable() {
    if (!hasFloors()) return [];
    if (grew()) hard.clear();
    return openRooms().filter((room) => reached(room.id) >= 0 && reached(room.id) < limit() && !isBoosted(room) && !(hard.get(room.id) <= reached(room.id) + 1)).sort((a, b) => reached(a.id) - reached(b.id) || a.staminaCost - b.staminaCost);
  }
  function climbText() {
    if (!hasFloors()) return "Para passar de 100%, compre antes a melhoria Andares: menu Itens, Loja de melhorias.";
    const list2 = climbable();
    if (!list2.length) return "Nenhum mapa para subir agora até o " + floorName(limit()) + ".";
    return list2.length + " mapa(s) para subir até o " + floorName(limit()) + ". Começo por " + roomName(list2[0].id) + ", que está no " + floorName(reached(list2[0].id)) + ".";
  }
  async function teamFor(room, floor, mine) {
    const seconds = Math.max(1, Math.round(cfg.teamSeconds / 4));
    const learners = new Map(learnersNow().map((x) => [x.m.id, 1]));
    if (learners.size) {
      const { teams } = await searchTeams(room.id, "velocidade", () => {
      }, mine, { seconds, quick: true, floor, learners });
      const [team] = teams.filter((t) => percentOf(t) >= cfg.masterChance);
      if (team) return team;
    }
    return (await searchTeams(room.id, "seguranca", () => {
    }, mine, { seconds: seconds * 2, quick: true, floor })).teams[0] ?? null;
  }
  async function climbOnce(room, status, mine, enough = () => false) {
    const floor = reached(room.id) + 1;
    status("Testando " + roomName(room.id) + " no " + floorName(floor) + "...");
    const team = await teamFor(room, floor, mine);
    if (!team || percentOf(team) < cfg.clearChance) {
      hard.set(room.id, floor);
      log(roomName(room.id) + ": no " + floorName(floor) + " o melhor time vence só " + (team ? percentOf(team) : 0) + "%. Fico no " + floorName(floor - 1) + ", sem gastar stamina.", "warn");
      return false;
    }
    log(roomName(room.id) + " no " + floorName(floor) + " (vence " + percentOf(team) + "%): " + team.criaturas.map((c) => c.nome).join(", ") + ".");
    const up = () => reached(room.id) >= floor;
    const from = estado.battles;
    await fightUntil({ room, floor, team, done: () => up() || enough(), what: "subir ao " + floorName(floor), status, mine, max: cfg.clearTries, min: cfg.clearChance });
    if (up()) {
      log(roomName(room.id) + ": venci o " + floorName(floor) + "!", "good");
      return true;
    }
    if (!enough()) {
      hard.set(room.id, floor);
      log(roomName(room.id) + ": não venci o " + floorName(floor) + " em " + (estado.battles - from) + " batalha(s). Vou para o próximo mapa.", "warn");
    }
    return false;
  }
  async function climbRooms(status, mine, enough = null) {
    if (!hasFloors()) throw new Halt(climbText());
    const from = estado.battles;
    const over = () => enough ? enough() : estado.battles - from >= cfg.clearBattles;
    let up = 0;
    try {
      for (let room; !over() && ([room] = climbable()) && room; ) {
        checkEpoch(mine);
        if (await climbOnce(room, status, mine, over)) up++;
      }
    } finally {
      log("Subir andares: " + up + " andar(es) em " + (estado.battles - from) + " batalha(s).", up ? "good" : "warn");
    }
    return up;
  }
  var limit, isBoosted, hard, grew, climbLeft;
  var init_subir = __esm({
    "mod/src/objetivos/subir.js"() {
      init_andares();
      init_farmar();
      init_fases();
      init_times();
      init_config();
      init_erros();
      init_estado();
      init_jogo();
      init_registro();
      init_tarefas();
      init_grupo();
      limit = () => Math.min(TOP, cfg.climbTo);
      isBoosted = (room) => contextOf("daily")?.boostedMap?.roomId === room.id;
      hard = /* @__PURE__ */ new Map();
      grew = growthWatch();
      climbLeft = () => {
        const list2 = climbable();
        return { text: list2.length ? list2.length + " mapa(s) ainda sobem, agora " + roomName(list2[0].id) + " no " + floorName(reached(list2[0].id) + 1) : "Nenhum mapa para subir" };
      };
    }
  });

  // mod/src/treino/da-sala.js
  function locals(roomId) {
    const drops = speciesIn(roomId);
    return learnersNow().filter((x) => drops.has(x.m.gameId)).map((x) => x.m);
  }
  async function localTeam(room, status, mine, closest = () => {
  }) {
    const mates = locals(room.id);
    if (!mates.length) return null;
    const ids = new Set(mates.map((m) => m.id));
    const count2 = (t) => t.criaturas.filter((c) => ids.has(c.id)).length;
    const key = "sala:" + room.id;
    const sign = world() + "/" + whoOf(room.id);
    const old = await recall(key, cfg.masterChance, mine);
    if (old && old.sign === sign && count2(old.team)) return old.team;
    status("Procurando um time em " + roomName(room.id) + " com " + mates.map(speciesName).join(" e ") + "...");
    const { teams } = await searchTeams(room.id, "velocidade", () => {
    }, mine, { seconds: Math.max(2, Math.round(cfg.teamSeconds / 2)), quick: true, learners: new Map(mates.map((m) => [m.id, 1])) });
    const [best] = teams.filter((t) => percentOf(t) >= cfg.masterChance && count2(t)).sort((a, b) => count2(b) - count2(a) || b.vitoria - a.vitoria);
    if (!best) {
      closest(Math.max(0, ...teams.filter(count2).map(percentOf)));
      return null;
    }
    const team = await fillGaps(room, best, new Set(learnersNow().map((x) => x.m.id)), mine, ids);
    remember(key, room.id, team, sign);
    return team;
  }
  function localPicker(status, mine) {
    let who = null;
    return {
      next: async (room) => {
        const team = await localTeam(room, status, mine);
        who = whoOf(room.id);
        return team;
      },
      stale: (room) => who !== null && who !== whoOf(room.id)
    };
  }
  async function tryLocal(room, status, mine) {
    const mates = locals(room.id);
    const drops = [...speciesIn(room.id)];
    const names = drops.map((gameId) => speciesName({ gameId })).join(", ");
    const name = roomName(room.id);
    if (!mates.length) {
      const own = player().monsters.some((m) => drops.includes(m.gameId));
      throw new Halt(name + " dá " + names + ". " + (own ? "As suas já estão no nível máximo do tier e não ganhariam XP." : "Você ainda não tem nenhuma delas.") + " Vou com o time mais forte.");
    }
    let near = 0;
    const team = await localTeam(room, status, mine, (n) => {
      near = n;
    });
    if (!team) return name + ": levando " + mates.map(speciesName).join(" ou ") + ", o melhor time vence " + near + "% e o mínimo é " + cfg.masterChance + "%. Ao Começar, vou com o mais forte. O mínimo muda em Mais opções.";
    const growing = new Set(learnersNow().map((x) => x.m.id));
    const up = team.criaturas.filter((c) => growing.has(c.id));
    return name + ": vence " + percentOf(team) + "% com " + team.criaturas.map((c) => c.nome + " nv " + c.nivel).join(", ") + ". Ganham XP: " + up.map((c) => c.nome).join(" e ") + ", ~" + big(Math.round(xpOf(room.id))) + " cada por vitória.";
  }
  var whoOf;
  var init_da_sala = __esm({
    "mod/src/treino/da-sala.js"() {
      init_times();
      init_memoria();
      init_chances();
      init_config();
      init_erros();
      init_formato();
      init_jogo();
      init_grupo();
      init_xp();
      whoOf = (roomId) => locals(roomId).map((m) => m.id).sort().join("+");
    }
  });

  // mod/src/objetivos/task.js
  async function huntAndClimb(status, mine) {
    const task = taskState();
    if (!task?.gameId) throw new Halt("Você não tem task de caça agora.");
    const done = () => taskState()?.done !== false;
    if (topped(task.gameId) && !done()) {
      log("Você já masterizou " + task.name + ". Vou aproveitar a task para subir a porcentagem do mapa.");
      for (; ; ) {
        const room = huntSpot(task.gameId)?.room;
        checkEpoch(mine);
        if (done() || !room || !climbable().some((r) => r.id === room.id) || !await climbOnce(room, status, mine, done)) break;
      }
    }
    await huntTask(status, mine, localPicker(status, mine));
  }
  var topped;
  var init_task = __esm({
    "mod/src/objetivos/task.js"() {
      init_subir();
      init_erros();
      init_jogo();
      init_registro();
      init_tarefas();
      init_caca();
      init_da_sala();
      topped = (gameId) => player().monsters.some((m) => m.gameId === gameId && (m.tier ?? 0) >= 4);
    }
  });

  // mod/src/treino/treino.js
  function trainingRooms(plan2) {
    const forExp = plan2.expLeft > 0;
    const drops = new Map(plan2.missing ? dropSpots(plan2.m.gameId, copyTiers().length ? null : plan2.rarity).map((x) => [x.room.id, x.perStamina]) : []);
    const rooms = openRooms().map((room) => ({ room, same: drops.get(room.id) || 0 }));
    if (!forExp) return rooms.filter((x) => x.same > 0).sort((a, b) => b.same - a.same).slice(0, 15);
    const need = copyTiers().length ? bodiesMissing(plan2) : plan2.missing;
    const best = Math.max(...rooms.map((x) => x.same));
    for (const x of rooms) {
      const training = plan2.expLeft / (xpOf(x.room.id) / x.room.staminaCost);
      x.total = training + (best ? Math.max(0, need - training * x.same) / best : 0);
    }
    return rooms.filter((x) => Number.isFinite(x.total)).sort((a, b) => a.total - b.total || b.same - a.same).slice(0, 15);
  }
  async function lastTraining(plan2, mine) {
    const forExp = plan2.expLeft > 0;
    if (forExp ? inDaycareNow(plan2.m.id) : bestiary()?.full) return null;
    const old = await recall(keyOf2(plan2), forExp ? cfg.masterChance : cfg.copyChance, mine);
    if (!old || old.sign !== signOf(plan2) || forExp && !old.team.criaturas.some((c) => c.id === plan2.m.id)) return null;
    const needy = new Set(masteryList({ shinies: true }).filter((x) => x.expLeft).map((x) => x.m.id));
    log("Time guardado para " + speciesName(plan2.m) + " em " + roomName(old.room.id) + ", sem recalcular.");
    return { room: old.room, team: old.team, forExp, same: old.info.same, along: old.team.criaturas.filter((c) => c.id !== plan2.m.id && needy.has(c.id)).map((c) => c.nome) };
  }
  async function chosenTraining(room, plan2, status, mine) {
    const spot = await pickedTeam({ room, id: plan2.m.id }, status, mine);
    if (!spot.good) throw new Stuck(tooWeak(spot));
    const learners = learnerWorth();
    const along = spot.team.criaturas.filter((c) => c.id !== plan2.m.id && learners.has(c.id));
    if (spot.known) log("Time guardado para " + speciesName(plan2.m) + " em " + roomName(room.id) + ", sem recalcular.");
    return { room, team: spot.team, forExp: true, same: dropSpots(plan2.m.gameId).some((x) => x.room.id === room.id), along: along.map((c) => c.nome), alongIds: along.map((c) => c.id) };
  }
  async function pickTraining(plan2, status, mine, where) {
    const room = roomFor(where);
    if (room && plan2.expLeft > 0) return chosenTraining(room, plan2, status, mine);
    if (room && !bestiary()?.full) {
      if (trainingRooms(plan2).some((x) => x.room.id === room.id)) {
        const spot2 = await pickedTeam({ room, min: cfg.copyChance }, status, mine).catch((error) => {
          if (error instanceof Stuck) return null;
          throw error;
        });
        const { team } = spot2?.good ? spot2 : (await searchTeams(room.id, "velocidade", () => {
        }, mine, { quick: true })).teams.map((x) => ({ team: x }))[0] ?? {};
        if (team && percentOf(team) >= cfg.copyChance) return { room, team, forExp: false, same: 1, along: [] };
        log("Nenhum time vence " + cfg.copyChance + "% em " + roomName(room.id) + ". Para as cópias, procuro outro mapa.", "warn");
      } else log(roomName(room.id) + " não dá as cópias de " + speciesName(plan2.m) + " que faltam. Só para elas, vou a outro mapa.", "warn");
    }
    const old = await lastTraining(plan2, mine);
    if (old) return old;
    const spot = await findTraining(plan2, status, mine);
    remember(keyOf2(plan2), spot.room.id, spot.team, signOf(plan2), { same: spot.same });
    return spot;
  }
  async function findTraining(plan2, status, mine) {
    const { m } = plan2;
    const forExp = plan2.expLeft > 0;
    const name = speciesName(m);
    if (inDaycareNow(m.id) && forExp) throw new Stuck(name + " está na creche. Tire de lá para treinar em batalha.");
    const rooms = trainingRooms(plan2);
    if (!forExp && bestiary()?.full) throw new Stuck("Bestiário cheio: as cópias de " + name + " se perderiam. Venda as sobras antes.");
    if (!rooms.length) throw new Stuck("Nenhum mapa aberto dá " + name + "." + lockedText(plan2));
    const learners = new Map(masteryList({ shinies: true }).filter((x) => x.expLeft && !inDaycareNow(x.m.id)).map((x) => [x.m.id, x.need && !x.missing ? 1.5 : 1]));
    let closest = null;
    for (const [i, { room, same: same2 }] of rooms.entries()) {
      estado.doing = "treino: testando " + roomName(room.id);
      status("Testando " + roomName(room.id) + " (" + (i + 1) + " de " + rooms.length + ")...");
      const seconds = Math.max(5, Math.round(cfg.teamSeconds / (same2 || !forExp ? 1 : 4)));
      if (learners.size > Number(forExp)) {
        const group = await searchTeams(room.id, "velocidade", () => {
        }, mine, { seconds: Math.max(1, Math.round(seconds / 3)), quick: true, learners, must: forExp ? m : null });
        const value = (t) => t.criaturas.reduce((sum, c) => sum + (learners.get(c.id) || 0), 0);
        const [team] = group.teams.filter((t) => percentOf(t) >= cfg.masterChance && t.criaturas.some((c) => c.id !== m.id && learners.has(c.id))).sort((a, b) => value(b) - value(a));
        if (team) return { room, team, forExp, same: same2, along: team.criaturas.filter((c) => c.id !== m.id && learners.has(c.id)).map((c) => c.nome) };
      }
      const { teams } = await searchTeams(room.id, "velocidade", () => {
      }, mine, { seconds, quick: true, must: forExp ? m : null });
      if (!teams.length) continue;
      if (percentOf(teams[0]) >= (forExp ? cfg.masterChance : cfg.copyChance)) return { room, team: teams[0], forExp, same: same2, along: [] };
      if (!closest || teams[0].vitoria > closest.vitoria) closest = { ...teams[0], name: roomName(room.id) };
    }
    throw new Stuck("Nenhum time vence com segurança para " + (forExp ? "treinar " : "juntar cópias de ") + name + (closest ? ". O mais perto foi " + closest.name + ", com " + percentOf(closest) + "%." : "."));
  }
  async function beginTraining(id, { room, team, forExp, same: same2, along, alongIds = [] }, status, mine, max, enough = () => false) {
    const latest = planOf(id);
    if (!latest || (forExp ? !latest.expLeft : !latest.missing)) return false;
    const name = speciesName(latest.m);
    gotoRoom(room.id);
    placeTeam(team, "autoplay");
    const others = along.length ? " As outras vagas treinam " + along.join(", ") + "." : "";
    log((forExp ? "Treinando " + name : "Caçando cópias de " + name) + " em " + roomName(room.id) + " (vence " + percentOf(team) + "%)" + (forExp && same2 ? ", onde ela também cai" : "") + "." + (forExp && latest.missing && copyTiers().length ? " Dados só depois do nível " + latest.cap + ", para fechar as " + latest.missing + " cópia(s) " + RARITY_NAMES[latest.rarity] + " que faltarem." : "") + (forExp ? "" : " Ela já está no nível " + latest.cap + ", o máximo do tier, e não ganharia XP agora.") + others, "good");
    status("Treinando em " + roomName(room.id) + ". STOP pausa.");
    estado.doing = "treino de " + name + " em " + roomName(room.id);
    await readyToFight(room.id, team, mine);
    await startBattle(() => {
      if (enough()) return true;
      const now = planOf(id);
      if (alongIds.some((x) => !(planOf(x)?.expLeft > 0))) return true;
      return !now || (forExp ? now.expLeft === 0 : bodiesMissing(now) === 0 || bestiary()?.full);
    }, max);
    return true;
  }
  async function masterFully(id, status, mine, where = "", { enough = () => false, max = cfg.masterBattles } = {}) {
    try {
      await masterLoop(id, status, mine, where, enough, max);
    } finally {
      estado.farming = null;
      estado.diceOver = false;
    }
  }
  function nextInLine(skipped) {
    const list2 = masteryList({ shinies: true }).filter((x) => !skipped.has(x.m.id));
    return list2.find((x) => x.ready) ?? sequence().find((x) => x.plan && !x.blocked && !skipped.has(x.plan.m.id))?.plan ?? list2[0];
  }
  async function masterLoop(id, status, mine, where, enough, max) {
    estado.farming = id;
    if (id !== null && planOf(id)?.expLeft) await takeOut(id, mine);
    const skipped = /* @__PURE__ */ new Set();
    let diceLeft = cfg.diceMax;
    let battles = 0;
    let failed = 0;
    let spot = null;
    for (; ; ) {
      checkEpoch(mine);
      if (enough()) return;
      const plan2 = id === null ? nextInLine(skipped) : planOf(id);
      if (!plan2) throw new Halt(id === null ? "Nenhuma outra criatura tem como avançar agora." : "Criatura não encontrada.");
      const name = speciesName(plan2.m);
      estado.farming = plan2.m.id;
      if (plan2.done) return log(name + " MASTERIZADA: nível " + plan2.level + ", tier " + plan2.tier + "!", "good");
      if (plan2.ready) {
        await exclusive(mine, async () => {
          const x = planOf(plan2.m.id);
          if (x?.ready) await upgradeTier(x.m.id, x.copies.map((c) => c.id), mine);
        });
        spot = null;
        continue;
      }
      estado.diceOver = false;
      const noDice = !can("dice") || plan2.missing > 0 && !plan2.expLeft && !diceFits(plan2, diceLeft);
      if (spot && spot.noDice !== noDice) spot = null;
      estado.diceOver = noDice;
      if (plan2.missing && !plan2.expLeft && diceCloses(plan2, diceLeft)) {
        const spent2 = await exclusive(mine, () => rollCopies(plan2.m.id, diceLeft, mine));
        diceLeft -= spent2;
        if (diceLeft <= 0) {
          log("Limite de " + cfg.diceMax + " dados atingido. Daqui em diante só conto cópia que cair na cor certa.", "warn");
        }
        if (spent2) continue;
      }
      if (battles >= max && max < cfg.masterBattles) return;
      if (battles >= cfg.masterBattles) throw new Halt("Limite de " + cfg.masterBattles + " batalhas atingido. Ainda " + missingText(plan2) + ".");
      if (spot?.alongIds?.some((x) => !(planOf(x)?.expLeft > 0))) spot = null;
      if (spot?.id !== plan2.m.id || spot.forExp !== plan2.expLeft > 0) {
        try {
          spot = { ...await pickTraining(plan2, status, mine, where), id: plan2.m.id, noDice };
        } catch (error) {
          if (id !== null || !(error instanceof Stuck)) throw error;
          skipped.add(plan2.m.id);
          log("Pulei " + name + ": " + error.message, "warn");
          continue;
        }
      }
      await ensureStamina(spot.room.staminaCost, mine, true);
      if (spot.team.criaturas.some((c) => !player().monsters.some((m) => m.id === c.id) || inDaycareNow(c.id))) {
        spot = null;
        continue;
      }
      const before = { ...tally };
      if (!await beginTraining(plan2.m.id, spot, status, mine, max - battles, enough)) continue;
      if (run.phase === "idle") throw new Halt("O treino não começou.");
      await sessionEnd(spot.room.staminaCost, mine);
      const fought = tally.fights - before.fights || run.runs;
      const won = tally.fights > before.fights ? tally.wins - before.wins : run.runs;
      battles += Math.max(1, fought);
      failed = won ? 0 : failed + Math.max(1, fought);
      if (failed >= 5) throw new Halt("Foram 5 batalhas sem vencer. Parei para não gastar mais stamina.");
    }
  }
  var keyOf2, signOf;
  var init_treino = __esm({
    "mod/src/treino/treino.js"() {
      init_erros();
      init_autoplay();
      init_preparo();
      init_memoria();
      init_times();
      init_batalhas();
      init_chances();
      init_dados_stats();
      init_vaga_creche();
      init_config();
      init_constantes();
      init_estado();
      init_jogo();
      init_regras();
      init_registro();
      init_tarefas();
      init_copias();
      init_maestria();
      init_escolhido();
      init_ranking();
      init_xp();
      keyOf2 = (plan2) => "criatura:" + plan2.m.id + (plan2.expLeft ? ":xp" : ":copias");
      signOf = (plan2) => "2/" + world() + "/" + plan2.tier + "/" + (copyTiers().length > 0);
    }
  });

  // mod/src/objetivos/conta.js
  function worthy() {
    const place2 = new Map(sequence().filter((x) => x.plan).map((x, i) => [x.plan.m.id, i]));
    return masteryList({ shinies: true }).filter((x) => x.m.shiny || genesOf(x.m) >= RARITY_FROM[cfg.accountRarity]).sort((a, b) => genesOf(b.m) >= 80 && genesOf(a.m) < 80 ? 1 : genesOf(a.m) >= 80 && genesOf(b.m) < 80 ? -1 : (place2.get(a.m.id) ?? 999) - (place2.get(b.m.id) ?? 999));
  }
  function nextStep(skip) {
    const rows = [];
    const add = (key, text, run2) => {
      if (!skip.has(key)) rows.push({ key, text, run: run2 });
    };
    if (readyRewards().length) add("premios", "Pegar as recompensas prontas", (s, mine) => claimAll(mine));
    const task = taskState();
    if (task?.gameId && !task.done && huntSpot(task.gameId)) add("task", "Task: " + task.name + " " + task.kills + " de " + task.need, huntAndClimb);
    const list2 = worthy();
    const ready = list2.find((x) => x.ready);
    if (ready) add("tier-" + ready.m.id, "Subir " + speciesName(ready.m) + " para o tier " + (ready.tier + 1), (s, mine, enough, max) => masterFully(ready.m.id, s, mine, "", { enough: () => enough() || !list2.some((x) => x.m.id === ready.m.id && x.tier === player().monsters.find((m) => m.id === ready.m.id)?.tier), max }));
    const growing = list2.filter((x) => x.expLeft && !inDaycareNow(x.m.id));
    if (growing.length) add("xp", "Upar " + growing.slice(0, 4).map((x) => speciesName(x.m)).join(", ") + (growing.length > 4 ? " e mais " + (growing.length - 4) : ""), (s, mine, enough) => trainGroup(s, mine, enough, { only: new Set(growing.map((x) => x.m.id)) }));
    if (pendingRooms().some((r) => !tooHard.has(r.id))) add("zerar", "Zerar " + pendingRooms().filter((r) => !tooHard.has(r.id)).length + " mapa(s) que faltam", (s, mine) => clearRooms(mine));
    for (const x of list2.filter((y) => !y.expLeft && y.missing)) add("copias-" + x.m.id, "Cópias de " + speciesName(x.m) + ": " + missingText(x), (s, mine, enough, max) => masterFully(x.m.id, s, mine, "", { enough, max }));
    if (hasFloors() && climbable().length) add("andares", "Subir a porcentagem dos mapas, de sala em sala", (s, mine, enough) => climbRooms(s, mine, enough));
    return rows;
  }
  async function growAccount(status, mine) {
    const from = estado.battles;
    const over = () => estado.battles - from >= cfg.accountBattles;
    const skip = /* @__PURE__ */ new Set();
    const grew2 = growthWatch();
    let last3 = "";
    while (!over()) {
      checkEpoch(mine);
      if (grew2()) tooHard.clear();
      const [step] = nextStep(skip);
      if (!step) break;
      if (step.text !== last3) log("Sequência: " + step.text + ".", "good");
      last3 = step.text;
      status(step.text);
      const start = estado.battles;
      const max = Math.max(1, Math.min(SLICE, cfg.accountBattles - (start - from), cfg.masterBattles));
      const enough = () => over() || estado.battles - start >= max || !step.key.startsWith("task") && !skip.has("premios") && readyRewards().length > 0;
      const before = JSON.stringify(nextStep(/* @__PURE__ */ new Set()).map((x) => x.text));
      try {
        await step.run(status, mine, enough, max);
      } catch (error) {
        checkEpoch(mine);
        if (!(error instanceof Halt)) throw error;
        skip.add(step.key);
        log(step.text + ": " + error.message + " Sigo para o próximo da sequência.", "warn");
        continue;
      }
      if (estado.battles > start) {
        for (const key of [...skip]) if (key !== step.key) skip.delete(key);
      } else if (before === JSON.stringify(nextStep(/* @__PURE__ */ new Set()).map((x) => x.text))) skip.add(step.key);
    }
    log("Evoluir a conta: " + (estado.battles - from) + " batalha(s)." + (over() ? " Limite atingido; comece de novo para continuar." : " Não sobrou nada que desse para fazer com criaturas " + RARITY_MANY[cfg.accountRarity] + " ou melhores."), "good");
  }
  var SLICE, accountSteps, shown, accountLeft, leftNow;
  var init_conta2 = __esm({
    "mod/src/objetivos/conta.js"() {
      init_subir();
      init_andares();
      init_fases();
      init_config();
      init_constantes();
      init_erros();
      init_estado();
      init_jogo();
      init_registro();
      init_tarefas();
      init_caca();
      init_recompensas();
      init_task();
      init_grupo();
      init_maestria();
      init_ranking();
      init_treino();
      SLICE = 40;
      accountSteps = () => nextStep(/* @__PURE__ */ new Set());
      shown = { at: 0 };
      accountLeft = () => {
        if (Date.now() - shown.at > 5e3) shown = { at: Date.now(), left: leftNow() };
        return shown.left;
      };
      leftNow = () => {
        const [now, next] = accountSteps();
        return { text: now ? "Agora: " + now.text + (next ? ". Depois: " + next.text : "") : "Tudo em dia para a cor escolhida" };
      };
    }
  });

  // mod/src/objetivos/mapas.js
  function goldSpots() {
    const stats = roomStats();
    const drops = perWin((b) => b.d ? 1 : 0) ?? 1;
    const perStamina = perWin((b) => b.c ? b.o / b.c : 0) ?? GOLD_GUESS / 12;
    return openRooms().map((room) => {
      const seen2 = seenIn(room.id, stats);
      const each = (seen2?.wins >= 3 ? seen2.gold / seen2.wins : perStamina * room.staminaCost) + drops * SELL;
      return { room, each: Math.round(each), value: each / room.staminaCost };
    }).sort((a, b) => b.value - a.value);
  }
  function dustSpots() {
    const boosted = contextOf("daily")?.boostedMap?.roomId;
    return openRooms().map((room) => {
      let foes = [];
      try {
        foes = globalThis.state.utils.getBoardMonstersFromRoomId(room.id).filter((v) => v.villain !== false);
      } catch (_) {
      }
      const mine = room.id === boosted;
      const item = mine || foes.some((v) => v.equip) ? room.staminaCost * (mine ? 2 : 1) / 720 : 0;
      const amber = foes.reduce((sum, v) => sum + geneOdds(v.level || 0, mine)[5], 0) / (foes.length || 1);
      const each = item * dustOf(1) + amber * SQUEEZE2;
      return { room, each, value: each / room.staminaCost };
    }).filter((x) => x.each > 0).sort((a, b) => b.value - a.value);
  }
  var SELL, SQUEEZE2, GOLD_GUESS, perWin;
  var init_mapas = __esm({
    "mod/src/objetivos/mapas.js"() {
      init_chances();
      init_batalhas();
      init_itens();
      init_jogo();
      SELL = 65;
      SQUEEZE2 = 10;
      GOLD_GUESS = 100;
      perWin = (pick) => {
        const won = data.batalhas.filter((b) => b.w);
        return won.length >= 20 ? won.reduce((n, b) => n + pick(b), 0) / won.length : null;
      };
    }
  });

  // mod/src/objetivos/estamina.js
  function potionsIn(list2) {
    let amount = 0;
    let points = 0;
    let spent2 = 0;
    for (const b of list2) {
      spent2 += b.c || 0;
      for (const [key, tier, n] of b.i || []) if (key === "stamina") {
        amount += n;
        points += (POTION_POINTS[tier] || 0) * n;
      }
    }
    return { amount, points, share: spent2 ? Math.round(100 * points / spent2) : 0 };
  }
  function potionText() {
    const share = data.batalhas.length >= ENOUGH ? potionsIn(data.batalhas).share + "% no seu histórico" : "uns " + WIKI_SHARE + "%, segundo a wiki";
    const all = "Qualquer mapa devolve em poções a mesma parte da stamina gasta (" + share + "). O que rende a mais são as tasks de caça.";
    const t = taskState();
    if (!t) return all + " Você ainda não tem as tasks: elas ficam na Loja de melhorias, por gold.";
    const missing = SUPREME_RANK - t.rank;
    const prize2 = " Cada uma dá 1 poção " + POTION_NAMES[t.potion] + (missing > 0 ? "; com mais " + missing + " entregue(s), passa a dar Supreme." : ".");
    const spot = t.gameId && huntSpot(t.gameId);
    const now = !t.gameId ? t.canStart ? "pegar uma task nova" : "treinar até a próxima task, em " + inTime(t.resetAt) : t.done ? "entregar a task de " + t.name : spot ? "caçar " + t.name + " (" + t.kills + " de " + t.need + ") em " + roomName(spot.room.id) : "treinar: nenhum mapa aberto tem " + t.name + ", a sua task";
    return all + prize2 + " Agora: " + now + ".";
  }
  function potionLeft() {
    const t = taskState();
    if (t?.gameId) return { text: "Task de " + t.name + ": " + t.kills + " de " + t.need + ", vale 1 poção " + POTION_NAMES[t.potion], part: t.kills / t.need };
    return t ? { text: t.canStart ? "Pegando a próxima task" : "Próxima task em " + inTime(t.resetAt) } : null;
  }
  async function farmPotions(status, mine) {
    const from = tally.fights;
    const fought = () => tally.fights - from;
    const over = () => fought() >= cfg.masterBattles;
    const tooHard2 = /* @__PURE__ */ new Set();
    const huntable = () => {
      const t = taskState();
      return t?.gameId && !t.done && !tooHard2.has(t.gameId) && huntSpot(t.gameId) ? t : null;
    };
    while (!over()) {
      checkEpoch(mine);
      if (readyRewards().length) {
        status("Pegando as recompensas prontas.");
        await claimAll(mine);
      }
      const task = huntable();
      if (task) {
        const before = tally.fights;
        try {
          await huntAndClimb(status, mine);
        } catch (error) {
          checkEpoch(mine);
          if (!(error instanceof Halt) || tally.fights > before) throw error;
          tooHard2.add(task.gameId);
          log("Task de " + task.name + ": " + error.message + " Sigo treinando.", "warn");
        }
        continue;
      }
      const enough = () => over() || readyRewards().length > 0 || !!huntable();
      if (learnersNow().length) await trainGroup(status, mine, enough);
      else await farmBest({ spots: goldSpots(), done: enough, what: "farmar enquanto a task não chega", status, mine });
      await sleep(500);
    }
    log("Farm de poções terminado em " + fought() + " batalha(s).", "good");
  }
  var WIKI_SHARE, ENOUGH, inTime;
  var init_estamina = __esm({
    "mod/src/objetivos/estamina.js"() {
      init_farmar();
      init_batalhas();
      init_config();
      init_constantes();
      init_erros();
      init_jogo();
      init_registro();
      init_tarefas();
      init_task();
      init_caca();
      init_recompensas();
      init_grupo();
      init_mapas();
      WIKI_SHARE = 60;
      ENOUGH = 50;
      inTime = (at) => {
        const min = Math.max(1, Math.ceil((at - Date.now()) / 6e4));
        return min < 60 ? min + " min" : Math.floor(min / 60) + " h" + (min % 60 ? " " + min % 60 + " min" : "");
      };
    }
  });

  // mod/src/objetivos/seladas.js
  function costAt({ room, share, boosted }, floor, win = 1) {
    const climb = Math.max(0, floor - 1 - reached(room.id)) * room.staminaCost;
    return climb + room.staminaCost / (win * share * sealedChance(floor, boosted));
  }
  function sealedSpots(gameId) {
    if (!hasFloors()) return [];
    return dropSpots(gameId).filter((x) => x.open && ceiling(x) >= RED).map((x) => ({ ...x, least: costAt(x, ceiling(x)) })).sort((a, b) => a.least - b.least);
  }
  function sealedText({ id, amount }) {
    if (!hasFloors()) return "Selada só cai do " + floorName(RED) + " para cima. Antes, compre a melhoria Andares: menu Bot, Loja.";
    const [best] = sealedSpots(id);
    if (!best) return "Nenhum mapa aberto dá esta selada. Um Gazer serve no lugar dela.";
    const now = reached(best.room.id);
    const per = (floor) => pct(best.share * sealedChance(floor, best.boosted));
    return "Melhor mapa: " + roomName(best.room.id) + ", " + best.room.staminaCost + " de stamina. " + (now < 0 ? "Você ainda não venceu este mapa. " : "Você já venceu até o " + floorName(now) + ". ") + "Chance por vitória: " + per(RED) + " no " + floorName(RED) + (ceiling(best) > RED ? " e " + per(ceiling(best)) + " no " + floorName(ceiling(best)) : "") + ". " + amount + " selada(s) custam pelo menos " + big(amount * best.room.staminaCost / (best.share * sealedChance(ceiling(best), best.boosted))) + " de stamina, em média. Você tem " + sealedOf(id).length + ". Antes de lutar, simulo se o seu time aguenta.";
  }
  async function teamOn(room, floor, known2, mine, seconds = Math.max(1, Math.round(cfg.teamSeconds / 2))) {
    if (known2) {
      const again = await rateTeam(room.id, known2.pecas, mine, void 0, floor);
      if (percentOf(again) >= cfg.copyChance) return again;
    }
    return (await searchTeams(room.id, "seguranca", () => {
    }, mine, { seconds, quick: true, floor, starts: known2 ? [setupOf(known2)] : [] })).teams[0] ?? null;
  }
  async function findFloor(gameId, status, mine) {
    let best = null;
    let closest = null;
    for (const spot of sealedSpots(gameId).slice(0, ROOMS_TRIED)) {
      if (best && spot.least >= best.cost) break;
      let known2 = null;
      for (let floor = RED; floor <= ceiling(spot); floor++) {
        status("Testando " + roomName(spot.room.id) + " no " + floorName(floor) + "...");
        estado.doing = "selada: testando " + roomName(spot.room.id) + " no " + floorName(floor);
        const team = await teamOn(spot.room, floor, known2, mine);
        const win = team ? percentOf(team) : 0;
        if (floor === RED && (!closest || win > closest.win)) closest = { spot, win, team };
        if (win < cfg.copyChance) break;
        known2 = team;
        const cost = costAt(spot, floor, win / 100);
        if (!best || cost < best.cost) best = { ...spot, floor, team, win, cost };
      }
    }
    return best ?? { closest };
  }
  async function highest(room, status, mine) {
    let top = -1;
    for (let lo = 0, hi = RED - 1; lo <= hi; ) {
      const floor = Math.ceil((lo + hi) / 2);
      status("Vendo até onde o time chega: " + floorName(floor) + "...");
      const team = await teamOn(room, floor, null, mine, Math.max(1, Math.round(cfg.teamSeconds / 4)));
      if (team && percentOf(team) >= cfg.copyChance) {
        top = floor;
        lo = floor + 1;
      } else hi = floor - 1;
    }
    return top;
  }
  async function plan(gameId, status, mine) {
    if (!sealedSpots(gameId).length) throw new Halt(sealedText({ id: gameId, amount: 1 }));
    const found = await findFloor(gameId, status, mine);
    if (found.team) return found;
    const { spot, win } = found.closest;
    const top = await highest(spot.room, status, mine);
    throw new Halt("Ainda não dá: em " + roomName(spot.room.id) + " o melhor time vence " + win + "% no " + floorName(RED) + ", e o mínimo é " + cfg.copyChance + "%. " + (top < 0 ? "Hoje ele não segura nem o primeiro andar." : "Hoje ele segura até o " + floorName(top) + ".") + " Falta força: tier 4 no nível 50, genes altos e itens de tier maior. Não gastei stamina.");
  }
  async function trySealed(gameId, status, mine) {
    const x = await plan(gameId, status, mine);
    keep(gameId, x);
    const climb = Math.max(0, x.floor - 1 - reached(x.room.id));
    return "Dá: " + roomName(x.room.id) + " no " + floorName(x.floor) + ", vence " + x.win + "% com " + x.team.criaturas.map((c) => c.nome).join(", ") + ". " + (climb ? "Antes, subo " + climb + " andar(es), uma vitória em cada. " : "") + "A primeira selada sai em média com " + big(x.cost) + " de stamina.";
  }
  async function lastPlan(gameId, mine) {
    const old = await recall(keyOf3(gameId), cfg.copyChance, mine);
    if (!old || old.sign !== world() || Date.now() - old.info.since > DAY2 || old.info.boosted !== boostedNow2()) return null;
    const spot = sealedSpots(gameId).find((x) => x.room.id === old.room.id);
    return spot && old.info.floor <= ceiling(spot) ? { ...spot, floor: old.info.floor, team: old.team, win: percentOf(old.team) } : null;
  }
  async function farmSealed({ gameId, amount, status, mine }) {
    const before = new Set(sealedOf(gameId).map((m) => m.id));
    const got = () => sealedOf(gameId).filter((m) => !before.has(m.id)).length;
    const name = speciesName({ gameId });
    await ensureRoom(mine);
    const x = await lastPlan(gameId, mine) ?? await plan(gameId, status, mine);
    keep(gameId, x);
    const { room } = x;
    let battles = 0;
    log("Selada de " + name + ": " + roomName(room.id) + " no " + floorName(x.floor) + " (vence " + x.win + "%): " + x.team.criaturas.map((c) => c.nome).join(", ") + ".", "good");
    while (reached(room.id) < x.floor - 1) {
      const floor = reached(room.id) + 1;
      const team = await teamOn(room, floor, x.team, mine);
      if (!team || percentOf(team) < cfg.copyChance) throw new Halt("Na subida, o melhor time vence só " + (team ? percentOf(team) : 0) + "% no " + floorName(floor) + " de " + roomName(room.id) + ". Não vou gastar stamina.");
      battles += await fightUntil({ room, floor, team, done: () => reached(room.id) >= floor, what: "subir ao " + floorName(floor), status, mine, max: Math.min(CLIMB_TRIES, Math.max(1, cfg.masterBattles - battles)) });
      if (reached(room.id) < floor) throw new Halt("Não passei do " + floorName(floor) + " de " + roomName(room.id) + ". Parei para não gastar mais stamina.");
      log(roomName(room.id) + ": venci o " + floorName(floor) + ".", "good");
      if (battles >= cfg.masterBattles) throw new Halt("Limite de " + cfg.masterBattles + " batalhas atingido na subida. Comece de novo para continuar daqui.");
    }
    battles += await fightUntil({ room, floor: x.floor, team: x.team, done: () => got() >= amount, what: "selada de " + name, status, mine, max: cfg.masterBattles - battles });
    if (got() < amount) throw new Halt("Limite de " + battles + " batalhas: caíram " + got() + " de " + amount + " selada(s) de " + name + ". Comece de novo para continuar.");
    log("Você conseguiu " + got() + " selada(s) de " + name + " em " + battles + " batalha(s).", "good");
  }
  var ROOMS_TRIED, CLIMB_TRIES, DAY2, SEALED, sealedOf, setupOf, keyOf3, boostedNow2, keep;
  var init_seladas = __esm({
    "mod/src/objetivos/seladas.js"() {
      init_andares();
      init_farmar();
      init_memoria();
      init_times();
      init_chances();
      init_espaco();
      init_config();
      init_erros();
      init_estado();
      init_formato();
      init_jogo();
      init_registro();
      ROOMS_TRIED = 4;
      CLIMB_TRIES = 10;
      DAY2 = 864e5;
      SEALED = 5;
      sealedOf = (gameId) => player().monsters.filter((m) => m.tier === SEALED && m.gameId === gameId);
      setupOf = (team) => team.pecas.map(({ m, e, tile }) => ({ monsterId: m.id, equipId: e?.id ?? null, tileIndex: tile }));
      keyOf3 = (gameId) => "selada:" + gameId;
      boostedNow2 = () => contextOf("daily")?.boostedMap?.roomId ?? null;
      keep = (gameId, x) => remember(keyOf3(gameId), x.room.id, x.team, world(), { floor: x.floor, since: Date.now(), boosted: boostedNow2() });
    }
  });

  // mod/src/objetivos/objetivos.js
  function spotsFor({ what, id, room }) {
    const all = FARM[what].spots(id);
    const chosen = room && FARM[what].odds && all.filter((x) => x.room.id === room);
    return chosen?.length ? chosen : all;
  }
  function farmText({ what, id, amount, room }) {
    if (what === "pocoes") return potionText();
    if (what === "selada") return sealedText({ id, amount });
    const [best] = spotsFor({ what, id, room });
    if (what === "task" && !best) return taskState()?.done ? "A task está pronta para entregar. O Roteiro entrega." : "Você não tem task de caça que dê para fazer agora.";
    if (!best) return what === "boosted" ? "O mapa boosted de hoje não está aberto para você." : "Nenhum mapa aberto dá isto hoje.";
    const where = roomName(best.room.id) + (best.boosted ? " (boosted)" : "") + ", " + best.room.staminaCost + " de stamina por batalha.";
    if (FARM[what].odds) {
      const wins = Math.ceil(amount / best.chance);
      return (room === best.room.id ? "Mapa: " : "Melhor mapa: ") + where + " Em média " + big(wins) + " vitória(s) e " + big(wins * best.room.staminaCost) + " de stamina.";
    }
    if (what === "task") {
      const t = taskState();
      return t.name + " " + t.kills + " de " + t.need + ". Melhor mapa: " + where;
    }
    return "Melhor mapa: " + where + (best.each ? " Cerca de " + best.each.toLocaleString("pt-BR", { maximumFractionDigits: 1 }) + " " + FARM[what].unit + ", por vitória." : "");
  }
  function farming({ what, id, amount, room, team }) {
    const name = what === "criatura" ? speciesName({ gameId: id }) : what === "item" ? itemTitle(id) : FARM[what].name;
    if (what === "task") return { name: "Task de caça", left: () => {
      const t = taskState();
      return t?.gameId ? { text: t.name + ": " + t.kills + " de " + t.need, part: t.kills / t.need } : null;
    }, run: huntAndClimb };
    if (what === "pocoes") return { name: "Farmar poções", left: potionLeft, run: farmPotions };
    if (what === "selada") {
      const had = sealedOf(id).length;
      const title2 = speciesName({ gameId: id });
      return { name: "Selada de " + title2, left: () => {
        const n = Math.max(0, sealedOf(id).length - had);
        return { text: Math.min(n, amount) + " de " + amount + " selada(s) de " + title2, part: n / amount };
      }, run: (status, mine) => farmSealed({ gameId: id, amount, status, mine }) };
    }
    const own = () => (what === "item" ? player().equips : player().monsters).filter((x) => x.gameId === id).length;
    const start = { own: own(), at: Date.now(), fights: tally.fights };
    const got = () => Math.max(own() - start.own, what === "criatura" ? data.batalhas.filter((b) => b.t >= start.at && b.d?.g === id).length : 0);
    const fought = () => tally.fights - start.fights;
    const counted = FARM[what].counted;
    return {
      name: "Farmar " + name,
      left: () => counted ? { text: Math.min(got(), amount) + " de " + amount + " " + name, part: got() / amount } : { text: fought() + " de " + cfg.masterBattles + " batalhas", part: fought() / cfg.masterBattles },
      run: async (status, mine) => {
        if (what === "criatura") estado.hunting = id;
        try {
          const n = await farmBest({ spots: spotsFor({ what, id, room }), picker: team === "sala" ? localPicker(status, mine) : null, done: counted ? () => got() >= amount : () => false, what: "farmar " + name, status, mine, max: cfg.masterBattles });
          if (counted && got() < amount) throw new Halt("Limite de " + n + " batalhas: caíram " + got() + " de " + amount + " " + name + ".");
          log("Farm de " + name + " terminado em " + n + " batalha(s).", "good");
        } finally {
          estado.hunting = null;
        }
      }
    };
  }
  function build(goal) {
    if (goal.kind === "farmar") return farming(goal);
    if (goal.kind === "conta") return { name: "Evoluir a conta", left: accountLeft, run: growAccount };
    if (goal.kind === "zerar" && goal.what === "subir") return { name: "Subir a porcentagem", left: climbLeft, run: climbRooms };
    if (goal.kind === "zerar") {
      const total = pendingRooms().length;
      return { name: "Zerar mapas", left: () => {
        const n = pendingRooms().length;
        return { text: n ? n + " mapa(s) aberto(s) por zerar, agora " + roomName(pendingRooms()[0].id) : "Nenhum mapa por zerar", part: Math.max(0, 1 - n / Math.max(1, total)) };
      }, run: (status, mine) => clearRooms(mine) };
    }
    if (goal.kind === "upar" && goal.only?.length) {
      const only = new Set(goal.only);
      const mine = () => player().monsters.filter((m) => only.has(m.id));
      const names = mine().map(speciesName);
      if (!names.length) throw new Halt("As criaturas escolhidas não estão mais no bestiário.");
      const start = new Map(mine().map((m) => [m.id, planOf(m.id)?.expLeft || 0]));
      const total = [...start.values()].reduce((a, b) => a + b, 0);
      return {
        name: "Upar " + (names.length > 3 ? names.length + " escolhidas" : names.join(", ")),
        left: () => {
          const list2 = mine().map((m) => planOf(m.id)).filter((x) => x?.expLeft).sort((a, b) => a.expLeft - b.expLeft);
          const now = list2.reduce((sum, x) => sum + x.expLeft, 0);
          return { text: list2.length ? list2.slice(0, 3).map((x) => speciesName(x.m) + " nv " + x.level + " de " + x.cap + ", falta " + shortExp(x.expLeft)).join(". ") : "Todas no nível máximo do tier", part: total ? Math.min(1, Math.max(0, 1 - now / total)) : 1 };
        },
        run: (status, epoch) => trainGroup(status, epoch, void 0, { only, room: roomFor(goal.where) })
      };
    }
    if (goal.kind === "upar") {
      return { name: "Upar criaturas", left: () => {
        const list2 = learnersNow();
        return { text: list2.length ? list2.length + " criaturas ainda ganham XP. Mais perto: " + speciesName(list2[0].m) + ", falta " + shortExp(list2[0].expLeft) : "Todas no nível máximo do tier" };
      }, run: (status, mine) => {
        const room = roomFor(goal.where);
        return room ? trainPicked(room, status, mine) : trainGroup(status, mine);
      } };
    }
    if (goal.id == null) return { name: "Masterizar em fila", left: () => null, run: (status, mine) => masterFully(null, status, mine, goal.where) };
    const { m: chosen = {} } = planOf(goal.id) ?? {};
    const name = speciesName(chosen) + (chosen.shiny ? " shiny" : "");
    return {
      name: "Masterizar " + name,
      left: () => {
        const x = planOf(goal.id);
        return x && { text: "Tier " + x.tier + ", nível " + x.level + ": " + missingText(x), part: Math.min(1, x.level / 50) };
      },
      run: (status, mine) => masterFully(goal.id, status, mine, goal.where)
    };
  }
  async function launch(kind, job, goal = { kind, once: true }) {
    if (estado.busy) {
      log("Aguarde: " + (estado.doing || "outra tarefa") + " em andamento. STOP cancela.", "warn");
      return false;
    }
    const keep2 = Object.keys(auto).filter((key) => auto[key]);
    const mine = helpers(kind, goal.only).filter((key) => !auto[key]);
    for (const key of mine) setAuto(key, true, "O objetivo precisa dela.");
    if (blockedText(kind)) log(job.name + ": enquanto roda, não vou " + blockedText(kind) + ".");
    const say = (text) => {
      if (estado.task) estado.task.say = text;
    };
    const ok = await runTask(job.name, (epoch) => job.run(say, epoch), { goal, keep: keep2, left: job.left });
    for (const key of mine) if (auto[key]) setAuto(key, false, "Estava desligada antes do objetivo.");
    return ok;
  }
  async function begin(goal) {
    let job;
    try {
      job = build(goal);
    } catch (error) {
      log("Batalhar: " + (error instanceof Halt ? error.message : "não consegui ler a sua conta."), "bad");
      return false;
    }
    return launch(goal.kind, job, goal);
  }
  function farmChoices(what) {
    const ids = /* @__PURE__ */ new Set();
    for (const room of openRooms()) {
      let foes = [];
      try {
        foes = globalThis.state.utils.getBoardMonstersFromRoomId(room.id);
      } catch (_) {
      }
      for (const v of foes) if (v.villain !== false) {
        const id = what === "item" ? v.equip?.gameId : v.gameId;
        if (id) ids.add(id);
      }
    }
    return [...ids].map((id) => ({ id, name: what === "item" ? itemTitle(id) : speciesName({ gameId: id }) })).sort((a, b) => a.name.localeCompare(b.name));
  }
  function spent(task) {
    const end = task.ended?.at ?? Infinity;
    const list2 = data.batalhas.filter((b) => b.t >= task.began && b.t <= end);
    const sum = (key) => list2.reduce((n, b) => n + (b[key] || 0), 0);
    const now = task.ended?.count ?? count;
    const diff = (key) => now[key] - task.count[key];
    const fell = potionsIn(list2);
    return { potionsGot: fell.amount, potionsPoints: fell.points, fights: list2.length, wins: sum("w"), stamina: sum("c"), xp: sum("x"), gold: sum("o") + diff("gold"), drops: list2.filter((b) => b.d).length, potion: diff("potion"), dice: diff("dice"), sold: diff("sold") };
  }
  var NEEDS, helpers, itemTitle, boostedSpot, FARM, keepOnStop;
  var init_objetivos = __esm({
    "mod/src/objetivos/objetivos.js"() {
      init_automaticos();
      init_farmar();
      init_fases();
      init_batalhas();
      init_chances();
      init_itens();
      init_config();
      init_erros();
      init_estado();
      init_formato();
      init_jogo();
      init_regras();
      init_registro();
      init_tarefas();
      init_conta2();
      init_subir();
      init_task();
      init_caca();
      init_escolhido();
      init_da_sala();
      init_grupo();
      init_maestria();
      init_treino();
      init_estamina();
      init_seladas();
      init_mapas();
      NEEDS = {
        upar: ["potion", "sell", "evolve", "fuse", "care"],
        masterizar: ["potion", "sell", "evolve", "fuse", "care"],
        farmar: ["potion", "sell", "evolve", "fuse", "care"],
        conta: ["potion", "sell", "fuse", "care"],
        zerar: ["potion", "sell", "fuse", "care"]
      };
      helpers = (kind, only) => NEEDS[kind].filter((key) => cfg.goalHelps && !(only?.length && key === "evolve") && !blocked(kind, key));
      itemTitle = (gameId) => {
        try {
          return globalThis.state.utils.getEquipment(gameId).metadata.name;
        } catch (_) {
          return "#" + gameId;
        }
      };
      boostedSpot = () => {
        const id = contextOf("daily")?.boostedMap?.roomId;
        const room = openRooms().find((r) => r.id === id);
        return room ? [{ room }] : [];
      };
      FARM = {
        criatura: { icon: "creature", name: "Criatura", spots: (id) => dropSpots(id).filter((x) => x.open), counted: true, odds: true },
        selada: { icon: "star-tier-sealed", name: "Selada", spots: (id) => sealedSpots(id), counted: true },
        item: { icon: "equips", name: "Item", spots: (id) => itemSpots(id), counted: true, odds: true },
        gold: { icon: "goldpile", name: "Gold", spots: goldSpots, unit: "de gold, contando a venda do que cai" },
        poeira: { icon: "dust", name: "Poeira", spots: dustSpots, unit: "de poeira, desencantando os itens e espremendo as amarelas" },
        pocoes: { icon: "stamina3", name: "Poções", spots: () => openRooms().map((room) => ({ room })) },
        task: { icon: "quest", name: "Task", spots: () => {
          const t = taskState();
          const spot = t?.gameId && !t.done && huntSpot(t.gameId);
          return spot ? [spot] : [];
        } },
        boosted: { icon: "boosted-map", name: "Boosted", spots: boostedSpot }
      };
      keepOnStop = () => estado.busy && estado.task?.goal ? estado.task.keep : [];
    }
  });

  // mod/src/janelas/andamento.js
  function leftOf(task) {
    if (!task.left) return null;
    if (cache.task !== task || Date.now() - cache.at > EVERY) {
      let left = null;
      try {
        left = task.left();
      } catch (_) {
      }
      cache = { task, at: Date.now(), left };
    }
    return cache.left;
  }
  function current() {
    const task = estado.task;
    if (task && estado.busy && !task.ended) return task;
    if (run.phase !== "idle") return { ...task?.ended && !task.goal ? task : { began: Date.now(), count: null }, name: "Batalha em " + (readState()?.map ?? "andamento"), ended: null, loose: true };
    return task?.goal && task.ended && task !== seen ? task : null;
  }
  function progressPanel(task, redraw) {
    const box = make("div", "run");
    const head = make("div", "hero");
    const text = make("p");
    const title2 = make("b", "", task.ended ? task.name + (task.ended.ok ? ": pronto" : ": parou") : task.name);
    const doing = task.ended ? task.ended.why : task.loose ? "" : estado.doing && estado.doing !== task.name ? estado.doing[0].toUpperCase() + estado.doing.slice(1) : task.say;
    text.append(title2, make("span", "", doing || (task.ended ? "Tudo feito." : "Em andamento.")));
    head.append(ico(ICONS2[task.goal?.kind] ?? "fight"), text);
    box.append(head);
    const left = leftOf(task);
    if (left) {
      box.append(make("p", "left", left.text + "."));
      if (Number.isFinite(left.part)) {
        const meter = make("div", "meter");
        const fill = make("i");
        fill.style.width = Math.round(100 * Math.min(1, Math.max(0, left.part))) + "%";
        meter.append(fill);
        box.append(meter);
      }
    }
    if (task.count) {
      const s = spent(task);
      const sum = make("div", "sum");
      for (const [value, name] of [[s.wins + "/" + s.fights, "vitórias"], [big(s.stamina), "stamina gasta"], [s.xp ? shortExp(s.xp) : "0", "XP por criatura"], [big(s.gold), "gold ganho"]]) {
        const cell = make("div", "", name);
        cell.prepend(make("b", "", value));
        sum.append(cell);
      }
      const more = [plural(s.potion, "poção", "poções"), plural(s.dice, "dado", "dados")].filter(Boolean).join(" e ");
      const got = [s.potionsGot && plural(s.potionsGot, "poção caiu", "poções caíram") + " (+" + s.potionsPoints + " de stamina)", plural(s.drops, "criatura caiu", "criaturas caíram"), plural(s.sold, "vendida", "vendidas")].filter(Boolean).join(", ");
      box.append(sum, make("p", "off", (more ? "Gastou " + more + ". " : "Nenhuma poção nem dado gasto. ") + (got ? got + "." : "")));
    }
    if (task.ended) {
      const end = make("div", "end");
      if (!task.goal.once) end.append(make("button", "btn", "Repetir", () => begin(task.goal)));
      end.append(make("button", "btn", "Voltar", () => {
        seen = task;
        redraw();
      }));
      box.append(end);
    }
    return box;
  }
  var ICONS2, SHORT2, EVERY, seen, cache, plural;
  var init_andamento = __esm({
    "mod/src/janelas/andamento.js"() {
      init_base();
      init_estado();
      init_formato();
      init_jogo();
      init_objetivos();
      ICONS2 = { upar: "creature", masterizar: "star-tier-4", farmar: "goldpile", zerar: "map", conta: "up" };
      SHORT2 = { potion: "poção", fuse: "juntar", open: "abrir", sell: "venda", care: "creche", evolve: "evolução", quest: "quests" };
      EVERY = 3e3;
      seen = null;
      cache = { task: null, at: 0, left: null };
      plural = (n, one, many) => n ? n + " " + (n > 1 ? many : one) : "";
    }
  });

  // mod/src/janelas/automaticos.js
  function openAutos() {
    openPanel("autos", "Automáticos", (body) => {
      const box = make("div", "switches");
      for (const [key, icon, section, why] of AUTOS) {
        const row2 = make("div", "switch");
        const text = make("div");
        text.append(make("b", "", AUTO_NAMES[key]), make("span", "", why()), make("em", "ban"));
        const toggle = make("button", "toggle", null, () => {
          setAuto(key, !auto[key]);
        });
        toggle.dataset.auto = key;
        toggle.setAttribute("role", "switch");
        toggle.setAttribute("aria-label", AUTO_NAMES[key]);
        const adjust = key === "quest" ? make("i") : button("icon", "upgrades", "", () => openSettings(section));
        if (key !== "quest") adjust.setAttribute("aria-label", "Ajustar " + AUTO_NAMES[key]);
        row2.append(ico(icon), text, adjust, toggle);
        box.append(row2);
      }
      body.append(make("p", "off", "Os objetivos ligam sozinhos o que precisam. Aqui você liga por conta própria."), box, button("btn", "no", "O que cada função não pode", () => openRules()));
    });
    showAutos();
  }
  function showAutos() {
    for (const node of windows.autos?.querySelectorAll("[data-auto]") ?? []) {
      const key = node.dataset.auto;
      node.setAttribute("aria-checked", String(auto[key]));
      node.parentNode.querySelector("em").textContent = ACTIONS[key] && !can(key) ? "Proibido agora por " + MODES[modeNow()] + "." : key === "evolve" && !can("dice") ? "Sem dados: proibido por " + MODES[modeNow()] + "." : "";
    }
  }
  var AUTOS;
  var init_automaticos2 = __esm({
    "mod/src/janelas/automaticos.js"() {
      init_automaticos();
      init_base();
      init_configuracoes();
      init_config();
      init_constantes();
      init_estado();
      init_regras();
      init_regras2();
      AUTOS = [
        ["potion", "stamina3", "potion", () => "Bebe quando a stamina fica abaixo de " + cfg.potionBelow + ", até " + cfg.potionLimit + " por vez."],
        ["sell", "goldpile", "sell", () => "Vende as novas com genes abaixo de " + cfg.sellBelow + "% e mantém " + cfg.freeSlots + " vagas livres."],
        ["evolve", "up", "master", () => "Sobe o tier de quem está pronta, consumindo as cópias."],
        ["care", "daycare", "care", () => "Confirma os níveis para a creche não travar."],
        ["fuse", "summonscroll3", "fuse", () => "Junta os pergaminhos iguais até " + SCROLL_NAMES[cfg.fuseMaxTier] + "."],
        ["open", "summonscroll5", "scroll", () => "Abre a partir de " + SCROLL_NAMES[cfg.openTier] + "."],
        ["quest", "quest", "potion", () => "Pega as recompensas prontas e troca a task de caça."]
      ];
    }
  });

  // mod/src/janelas/mapa.js
  function mapPicker(key, idNow, onChange, canTest = () => true) {
    const row2 = make("label", "row");
    const select = make("select", "pick-map");
    select.name = key;
    const today = boostedRoom();
    const text = (r) => roomName(r.id) + " (" + r.staminaCost + " de stamina)";
    const options = [
      ["", "O bot escolhe"],
      ...today || cfg[key] === BOOSTED ? [[BOOSTED, "Boosted de hoje" + (today ? ": " + roomName(today.id) : " (fechado para você)")]] : [],
      ...openRooms().map((r) => [r.id, text(r)]).sort((a, b) => a[1].localeCompare(b[1]))
    ];
    for (const [value, label2] of options) {
      const o = make("option", "", label2);
      o.value = value;
      select.append(o);
    }
    if (!options.some(([value]) => value === cfg[key])) cfg[key] = "";
    select.value = cfg[key];
    row2.append(make("span", "", "Mapa"), select);
    const result = make("p", "here tested");
    const say = (t) => {
      result.textContent = t;
    };
    const test = button("btn", "sandbox", "Testar sem gastar stamina", async () => {
      test.disabled = true;
      result.hidden = false;
      const ok = await runTask("Testar time", async (mine) => say(await tryPicked({ where: cfg[key], id: idNow() }, say, mine)));
      if (!ok) say("Não deu para testar. Veja o motivo no log.");
      test.disabled = false;
    });
    const refresh2 = () => {
      test.hidden = !cfg[key] || !canTest();
      result.hidden = true;
    };
    select.addEventListener("change", () => {
      cfg[key] = select.value;
      saveConfig();
      refresh2();
      onChange?.();
    });
    refresh2();
    return { row: row2, test, result, refresh: refresh2 };
  }
  var init_mapa = __esm({
    "mod/src/janelas/mapa.js"() {
      init_base();
      init_config();
      init_jogo();
      init_tarefas();
      init_escolhido();
    }
  });

  // mod/src/janelas/maestria.js
  function copyOdds(x) {
    if (!x.missing) return x.done ? "" : "Não falta nenhuma cópia.";
    const name = RARITY_NAMES[x.rarity];
    const better = player().monsters.some((m) => m.gameId === x.m.gameId && m.id !== x.m.id && genesOf(m) > genesOf(x.m)) ? " Você tem outra com genes melhores que esta." : "";
    const { dice, spare, best, wins, stamina } = copyCost(x);
    if (spare === x.missing) return "Os dados resolvem as cópias que faltam com as repetidas que você já tem." + better;
    if (!best) return "Nenhum mapa aberto dá cópias." + lockedText(x) + better;
    return (dice ? "Com dados, qualquer uma que cair serve" + (spare ? " e " + spare + " já dá(ão) para rolar" : "") + ": " : "Cópia " + name + ": ") + pct(best.chance) + " a cada vitória em " + roomName(best.room.id) + (best.boosted ? " (boosted)" : "") + ". Em média " + big(wins) + " vitórias, " + big(stamina) + " de stamina." + better;
  }
  function wayText(c, dice) {
    if (!c.missing) return "Você já tem todas as cópias.";
    if (dice && c.dice === null) return "Você não tem dados que sirvam.";
    if (c.stamina === null) return "Nenhum mapa aberto dá esta criatura.";
    return (c.wins ? "~" + big(c.wins) + " vitórias, ~" + big(c.stamina) + " de stamina" : "Sem gastar stamina") + (dice ? ", ~" + big(c.dice) + " dados." : ", nenhum dado.");
  }
  function masterForm(selected) {
    const plans = masteryList({ shinies: true });
    if (!plans.length) throw new Halt("Nenhuma criatura para masterizar.");
    const row2 = make("label", "row", "Qual");
    const pick = make("select", "pick");
    for (const [value, text] of [...plans.map((x) => [x.m.id, title(x)]), [QUEUE, "Todas, na ordem das melhores"]]) {
      const o = make("option", "", text);
      o.value = value;
      pick.append(o);
    }
    if (plans.some((x) => x.m.id === selected)) pick.value = selected;
    row2.append(pick);
    const hero = make("div", "hero");
    const info = make("p");
    const meter = make("div", "meter");
    const path = make("div", "here path");
    const ways = make("div", "cards");
    const odds = make("p", "off");
    const warn = make("p", "off");
    const near = make("div", "nears");
    const one = make("div");
    const wayNotes = [1, 0].map((dice) => {
      const card2 = make("label", "card");
      const input = make("input");
      Object.assign(input, { type: "radio", name: "dados", value: dice, checked: cfg.diceCopies === dice });
      input.addEventListener("change", () => {
        cfg.diceCopies = dice;
        saveConfig();
        show();
      });
      const note = make("span");
      card2.append(input, ico(dice ? "mini-dicemanipulator" : "monster-list"), make("b", "", dice ? "Com dados" : "Sem dados"), note);
      ways.append(card2);
      return [note, dice];
    });
    const diceHave = () => Array.from({ length: cfg.diceCopyTier }, (_, i) => stock("diceManipulator" + (i + 1))).reduce((a, b) => a + b, 0);
    const current2 = () => plans.find((x) => x.m.id === pick.value);
    const again = () => {
      if (windows.goal) windows.goal.reopen?.(pick.value);
    };
    const up = make("button", "btn", "Subir tier agora", () => {
      const x = current2();
      const ids = x.copies.map((c) => c.id);
      confirmAction(
        "Subir tier",
        speciesName(x.m) + " vai para o tier " + (x.tier + 1) + ". Estas criaturas serão consumidas e não voltam:",
        x.copies.map((c) => creatureLine(c, speciesName(c) + " nv " + globalThis.state.utils.expToCurrentLevel(c.exp) + " - " + genesOf(c) + "% de genes")),
        "Consumir " + ids.length,
        () => runQuick("Subir tier", (mine) => upgradeTier(x.m.id, ids, mine)).then(again)
      );
    });
    const extra2 = make("button", "btn", "Vender sobras dela", () => {
      const x = current2();
      const list2 = leftovers(x);
      const ids = list2.map((m) => String(m.id));
      confirmAction(
        "Vender sobras",
        "Repetidas de " + speciesName(x.m) + " que não servem de cópia para os próximos tiers. Confira a lista:",
        list2.map((m) => creatureLine(m, speciesName(m) + " nv " + globalThis.state.utils.expToCurrentLevel(m.exp) + " - " + genesOf(m) + "% de genes")),
        "Vender " + ids.length,
        () => runQuick("Venda", (mine) => sellCreatures(ids, ids.length, mine, 101)).then(again)
      );
    });
    const map = mapPicker("masterRoom", () => current2()?.m.id ?? null, () => show());
    const mapNote = make("p", "off");
    function show() {
      const x = current2();
      map.refresh();
      mapNote.hidden = !cfg.masterRoom;
      mapNote.textContent = (x ? "Ela fica fixa no time, e as" : "As") + " outras vagas vão para quem também ganha XP. As cópias que não caem neste mapa eu busco em outro.";
      one.hidden = !x;
      up.hidden = !x?.ready;
      extra2.hidden = !x || !leftovers(x).length;
      const costs = x ? wayNotes.map(([note, dice]) => {
        const c = pathCost(x, dice);
        note.textContent = wayText(c, dice);
        return c;
      }) : (wayNotes.forEach(([note, dice]) => {
        note.textContent = dice ? "Fecham as cópias por último." : "Só cópia que cair na cor certa.";
      }), null);
      warn.textContent = (x ? "Consome cópias de " + speciesName(x.m) : "Uma depois da outra: primeiro quem já está pronta, depois a sequência das melhores. Consome cópias") + " sem perguntar de novo. Ficam de fora: travadas, shiny, equipadas, treinadas, em time salvo, na creche ou com " + cfg.protectGenes + "% de genes ou mais.";
      for (const n of near.children) n.classList.toggle("on", n.dataset.id === pick.value);
      if (!x) return;
      const { m } = x;
      const floor = x.tier ? globalThis.state.utils.expAtLevel(engine().caps[x.tier - 1]) : 0;
      const fill = make("i");
      fill.style.width = Math.round(100 * Math.min(1, Math.max(0, (m.exp - floor) / Math.max(1, m.exp + x.expLeft - floor)))) + "%";
      meter.replaceChildren(fill);
      hero.replaceChildren(face(m.gameId, genesOf(m), m.shiny), info);
      info.textContent = "Agora " + missingText(x) + ".";
      odds.textContent = copyOdds(x);
      const short = cfg.diceCopies && costs[0].dice > Math.min(cfg.diceMax, diceHave());
      path.replaceChildren(...pathOf(x).map((s) => make("div", "", pathLine(s))), ...short ? [make("div", "off", "Dados que servem: " + big(diceHave()) + ", até " + cfg.diceMax + " por vez. Quando acabarem, sigo sem dados.")] : []);
    }
    pick.addEventListener("change", show);
    const shinies = plans.filter((x) => x.m.shiny && !plans.slice(0, 4).includes(x)).slice(0, 2);
    for (const x of [...plans.slice(0, 4), ...shinies]) {
      const b = make("button", "near", null, () => {
        pick.value = x.m.id;
        show();
      });
      b.dataset.id = x.m.id;
      b.title = title(x) + ": " + missingText(x);
      b.append(face(x.m.gameId, genesOf(x.m), x.m.shiny), speciesName(x.m) + (x.m.shiny ? " shiny" : ""));
      near.append(b);
    }
    one.append(hero, meter, path);
    show();
    return {
      nodes: [make("p", "label", "Mais perto de evoluir"), near, row2, map.row, mapNote, map.test, map.result, one, ways, warn],
      more: [odds, up, extra2],
      goal: () => ({ kind: "masterizar", id: pick.value === QUEUE ? null : pick.value, where: cfg.masterRoom })
    };
  }
  var pathLine, QUEUE;
  var init_maestria2 = __esm({
    "mod/src/janelas/maestria.js"() {
      init_erros();
      init_motor();
      init_venda();
      init_mapa();
      init_base();
      init_config();
      init_constantes();
      init_formato();
      init_jogo();
      init_tarefas();
      init_maestria();
      init_copias();
      pathLine = (s) => (s.need ? "Tier " + s.tier + " para " + (s.tier + 1) + ": " : "Tier 4: ") + (s.xp ? shortExp(s.xp) + " de XP até o nível " + s.cap : "nível " + s.cap + " ok") + (s.need ? ", " + s.have + " de " + s.need + " cópias " + RARITY_MANY[s.rarity] : "");
      QUEUE = "fila";
    }
  });

  // mod/src/janelas/trocar.js
  function startOrSwap(name, start) {
    const s = readState();
    if (!estado.busy && !(run.phase !== "idle" || s && (s.fighting || sessionActive(s)))) return start();
    confirmAction("Trocar de objetivo", (estado.task && estado.busy ? '"' + estado.task.name + '" está rodando.' : "Há uma batalha rodando.") + ' Paro, espero a batalha atual terminar e começo "' + name + '".', [], "Trocar", async () => {
      stopAll("Trocando para: " + name + ".", keepOnStop());
      const mine = estado.epoch;
      for (const end = Date.now() + LONGEST; Date.now() < end; ) {
        const now = readState();
        if (mine !== estado.epoch) return;
        if (!estado.busy && run.phase === "idle" && now && !now.fighting && !sessionActive(now)) {
          await sleep(1500);
          if (mine === estado.epoch && !estado.busy) start();
          return;
        }
        await sleep(300);
      }
      log('A batalha atual não terminou. Não comecei "' + name + '".', "warn");
    });
  }
  var LONGEST;
  var init_trocar = __esm({
    "mod/src/janelas/trocar.js"() {
      init_automaticos();
      init_base();
      init_estado();
      init_jogo();
      init_registro();
      init_tarefas();
      init_objetivos();
      LONGEST = 3e5;
    }
  });

  // mod/src/roteiro/despertar.js
  function outlook(m) {
    const tier = m.tier ?? 0;
    const utils = globalThis.state.utils;
    const runes = GENES.map((g) => ({ gene: g, need: Math.max(0, 20 - m[g]), have: stock(GENE_RUNES[g]) })).filter((x) => x.need);
    const buy = runes.reduce((sum, x) => sum + Math.max(0, x.need - x.have), 0);
    const xp = Math.max(0, utils.expAtLevel(50) - m.exp);
    let copies2 = 0;
    for (let t = tier; t < 4; t++) copies2 += (5 - t) * COPY_COST[t + 2];
    const path = speciesName(m) === "Bear" && quests().tutorial && quests().tutorial.step <= 24;
    return { m, tier, runes, runesNeeded: runes.reduce((s, x) => s + x.need, 0), runesMissing: buy, xp, path, effort: buy * RUNE_COST + xp / XP_PER_STAMINA2 + copies2 - (path ? PATH_BONUS : 0) };
  }
  function awakenList() {
    const best = /* @__PURE__ */ new Map();
    for (const m of player().monsters) {
      if (genesOf(m) === null || (m.tier ?? 0) > 4 || isGazer(m)) continue;
      const x = outlook(m);
      if (!best.has(m.gameId) || best.get(m.gameId).effort > x.effort) best.set(m.gameId, x);
    }
    return [...best.values()].sort((a, b) => a.effort - b.effort);
  }
  function injections() {
    return player().monsters.filter((m) => m.tier === 6 && genesOf(m) !== null && genesOf(m) < 100).map((m) => ({
      m,
      missing: GENES.filter((g) => m[g] < 20).map((g) => ({ gene: g, need: 20 - m[g] })),
      options: sealedFor(m.gameId).map((s) => ({ s, gain: GENES.reduce((sum, g) => sum + Math.max(0, s[g] - m[g]), 0) })).filter((x) => x.gain).sort((a, b) => Number(isGazer(a.s)) - Number(isGazer(b.s)) || b.gain - a.gain)
    }));
  }
  async function useRunes(id, mine) {
    const target2 = () => {
      const m = player().monsters.find((x) => x.id === id);
      if (!m) throw new Halt("A criatura saiu do deck.");
      return m;
    };
    let used = 0;
    try {
      for (const gene of GENES) {
        while (target2()[gene] < 20 && stock(GENE_RUNES[gene]) > 0) {
          const reply = await api("inventory.monsterStatRune", { rune: GENE_RUNES[gene], monsterId: id }, mine);
          if (!(Number(reply.nextStatValue) > target2()[gene])) throw new Halt("Resposta inesperada. Recarregue o jogo para conferir.");
          receive({ ...reply, inventoryDiff: reply.inventoryDiff ?? { [GENE_RUNES[gene]]: -1 } });
          updatePlayer((prev) => ({ ...prev, monsters: prev.monsters.map((m) => m.id === id ? { ...m, [gene]: Number(reply.nextStatValue) } : m) }));
          used++;
        }
      }
    } finally {
      if (used) act("runa", speciesName(target2()) + " subiu para " + genesOf(target2()) + "% de genes com " + used + " runa(s).", { m: target2() });
    }
  }
  function stonesFor(id) {
    if (inDaycareNow(id)) return null;
    const plan2 = planOf(id);
    if (!plan2?.expLeft) return null;
    for (const tier of [5, 4, 3, 2, 1]) {
      const amount = Math.min(stock("insightStone" + tier), Math.round(plan2.expLeft / STONES[tier]));
      if (amount) return { tier, amount, full: amount * STONES[tier] >= plan2.expLeft };
    }
    return null;
  }
  async function useStones(id, mine) {
    const first = stonesFor(id);
    if (inDaycareNow(id)) throw new Halt("Ela está na creche, e lá o jogo não aceita pedra. Tire de lá antes.");
    const board = contextOf("board");
    if (board.gameStarted && board.mode !== "sandbox" && board.boardConfig.some((b) => b.type === "player" && b.databaseId === id)) throw new Halt("Ela está lutando agora. Use a pedra quando a batalha terminar.");
    if (!first) throw new Halt("Nenhuma pedra do saber cabe agora sem desperdiçar.");
    for (let i = 0; i < first.amount; i++) {
      const reply = await api("inventory.insightStone", { rarity: first.tier, monsterId: id }, mine);
      if (!(Number(reply.addedExp) > 0)) throw new Halt("Resposta inesperada. Recarregue o jogo para conferir.");
      receive(reply);
      updatePlayer((prev) => ({ ...prev, monsters: prev.monsters.map((m) => m.id === id ? { ...m, exp: m.exp + Number(reply.addedExp) } : m) }));
    }
    const plan2 = planOf(id);
    act("runa", first.amount + " pedra(s) do saber em " + speciesName(plan2.m) + ": nível " + plan2.level + " de " + plan2.cap + ".", { m: plan2.m });
  }
  async function useAvarice(mine) {
    let gold = 0;
    while (stock("runeAvarice") > 0) {
      const reply = await api("inventory.useAvariceRune", void 0, mine);
      if (!(Number(reply.goldDiff) > 0)) throw new Halt("Resposta inesperada. Recarregue o jogo para conferir.");
      receive(reply);
      gold += Number(reply.goldDiff);
    }
    act("runa", "Runas Avarentas viraram " + gold + " de gold.");
  }
  async function useBlank(mine) {
    if (!stock("runeBlank")) throw new Halt("Você não tem runa em branco.");
    if ((player().gold || 0) < BLANK_GOLD) throw new Halt("Falta gold: cada runa em branco custa " + BLANK_GOLD + ".");
    const reply = await api("inventory.useBlankRune", void 0, mine);
    if (!reply.rune) throw new Halt("Resposta inesperada. Recarregue o jogo para conferir.");
    receive(reply);
    act("runa", "A runa em branco virou " + (RUNE_NAMES[reply.rune] ?? reply.rune) + " e custou " + BLANK_GOLD + " de gold.");
  }
  var GENE_RUNES, STONES, RUNE_COST, XP_PER_STAMINA2, COPY_COST, PATH_BONUS, sealedFor, POINT_GOLD, usableRunes, BLANK_GOLD;
  var init_despertar = __esm({
    "mod/src/roteiro/despertar.js"() {
      init_erros();
      init_batalhas();
      init_constantes();
      init_jogo();
      init_servidor();
      init_maestria();
      init_conta();
      GENE_RUNES = { hp: "runeHp", ad: "runeAd", ap: "runeAp", armor: "runeAr", magicResist: "runeMr" };
      STONES = [0, 1e4, 2e4, 5e4, 1e5, 5e5];
      RUNE_COST = 480;
      XP_PER_STAMINA2 = 9e3;
      COPY_COST = [0, 0, 5, 15, 50, 150];
      PATH_BONUS = 3e3;
      sealedFor = (gameId) => player().monsters.filter((m) => m.tier === 5 && (m.gameId === gameId || isGazer(m)));
      POINT_GOLD = 1e3;
      usableRunes = (x) => x.runes.map((r) => ({ gene: r.gene, amount: Math.min(r.need, r.have) })).filter((r) => r.amount);
      BLANK_GOLD = 3e3;
    }
  });

  // mod/src/janelas/batalhar.js
  function field(key) {
    const [, label2, fallback, min, max] = Object.values(FIELDS).flat().find(([name]) => name === key);
    const row2 = make("label", "row");
    const choices = CHOICES[key];
    const input = make(choices ? "select" : "input");
    if (choices) for (let n = min; n <= max; n++) {
      const o = make("option", "", choices === YES_NO ? choices[n] : n + " - " + choices[n]);
      o.value = n;
      input.append(o);
    }
    else Object.assign(input, { type: "number", min, max });
    input.name = key;
    input.value = cfg[key];
    input.title = "De " + min + " a " + max + ". Padrão: " + fallback + ".";
    input.addEventListener("change", () => {
      const n = Number(input.value);
      const ok = input.value !== "" && Number.isInteger(n) && n >= min && n <= max;
      input.setAttribute("aria-invalid", String(!ok));
      if (!ok) return log("Valor fora do permitido (de " + min + " a " + max + ").", "bad");
      cfg[key] = n;
      saveConfig();
    });
    row2.append(make("span", "", label2), input);
    return row2;
  }
  function openGoal(kind, choice) {
    if (!player()) return log("Estado do jogo indisponível.", "bad");
    const [, , name] = GOALS.find(([key]) => key === kind);
    let form;
    try {
      form = FORMS[kind](choice);
    } catch (error) {
      if (!(error instanceof Halt)) console.error("[BestiaryBot NG]", error);
      return log(name + ": " + (error instanceof Halt ? error.message : "não consegui ler a sua conta."), "warn");
    }
    const win = openPanel("goal", name, (body) => {
      const more = make("details", "more");
      const sum = make("summary", "", "Mais opções");
      more.append(
        sum,
        ...form.more ?? [],
        ...MORE[kind].map(field),
        button("btn", "refresh", "Recalcular os times do zero", () => {
          forgetAll();
          log("Esqueci os times e mapas calculados. O próximo Começar procura tudo de novo.", "warn");
        }),
        button("btn", "no", "O que cada função não pode", () => openRules(kind)),
        button("btn", "upgrades", "Todas as configurações", () => openSettings(SETTINGS[kind]))
      );
      const end = make("div", "end stick");
      end.append(button("btn go wide", "fight", "Começar", () => {
        const goal = form.goal();
        if (!goal) return;
        startOrSwap(name, () => {
          closeWindow("goal");
          begin(goal);
        });
      }));
      body.append(...form.nodes, ruleChips(kind, kind === "masterizar" ? ["dice"] : []), more, end);
    });
    win.reopen = (id) => openGoal(kind, id);
  }
  function openSealed(gameId) {
    cfg.farmSealed = gameId;
    openGoal("farmar", "selada");
  }
  var GOALS, MORE, SETTINGS, GROUPS, KINDS, FORMS, openLevel, openMastery;
  var init_batalhar = __esm({
    "mod/src/janelas/batalhar.js"() {
      init_memoria();
      init_andares();
      init_fases();
      init_base();
      init_configuracoes();
      init_iniciar2();
      init_maestria2();
      init_mapa();
      init_config();
      init_regras();
      init_regras2();
      init_trocar();
      init_estado();
      init_constantes();
      init_erros();
      init_jogo();
      init_registro();
      init_tarefas();
      init_da_sala();
      init_chances();
      init_objetivos();
      init_conta2();
      init_subir();
      init_seladas();
      init_despertar();
      init_grupo();
      init_maestria();
      GOALS = [
        ["conta", "up", "Evoluir a conta", "Sigo a sequência sozinho, trocando de mapa"],
        ["upar", "creature", "Upar", "Mais XP para várias"],
        ["masterizar", "star-tier-4", "Masterizar", "Uma criatura até o máximo"],
        ["farmar", "goldpile", "Farmar", "Criatura, item, gold ou poção"],
        ["zerar", "map", "Zerar mapas", "Vencer as fases que faltam"]
      ];
      MORE = {
        conta: ["accountRarity", "accountBattles", "masterChance", "copyChance", "supremeLeft"],
        upar: ["masterBattles", "masterChance", "supremeLeft"],
        masterizar: ["masterBattles", "masterChance", "copyChance", "diceMax", "diceCopyTier"],
        farmar: ["masterBattles", "copyChance", "supremeLeft"],
        zerar: ["clearBattles", "clearChance", "clearTries", "climbTo"]
      };
      SETTINGS = { conta: "account", upar: "master", masterizar: "master", farmar: "battle", zerar: "clear" };
      GROUPS = [["criatura", "creature", "Criatura", ["criatura", "selada"]], ["item", "equips", "Item", ["item"]], ["recurso", "goldpile", "Recurso", ["gold", "poeira", "pocoes"]], ["dia", "quest", "Do dia", ["task", "boosted"]]];
      KINDS = { criatura: "Comum", selada: "Selada (andar 11 em diante)", gold: "Gold", poeira: "Poeira", pocoes: "Poções de stamina", task: "Task de caça", boosted: "Mapa boosted" };
      FORMS = {
        upar(selected) {
          const order = groupOrder();
          const away = masteryList({ shinies: true }).filter((x) => x.expLeft && inDaycareNow(x.m.id)).map((x) => ({ x, why: "está na creche; se você escolher, eu tiro de lá" }));
          const all = [...order, ...away];
          if (!all.length) throw new Halt("Todas as criaturas estão no nível máximo do tier delas. Para ganharem mais XP, suba o tier em Masterizar.");
          const known2 = new Set(all.map(({ x }) => x.m.id));
          const chosen = new Set((selected ? [selected] : cfg.upOnly.split(",")).filter((id) => known2.has(id)));
          const box = make("div", "list teams");
          const head = make("div", "head");
          const clear = button("btn", "refresh", "Limpar escolha", () => {
            chosen.clear();
            for (const b of box.querySelectorAll("input")) b.checked = false;
            show();
          });
          box.append(head);
          for (const { x, why } of [...all].sort((a, b) => Number(chosen.has(b.x.m.id)) - Number(chosen.has(a.x.m.id)))) {
            const row2 = make("label", "line pickable");
            const input = make("input");
            Object.assign(input, { type: "checkbox", checked: chosen.has(x.m.id), value: x.m.id });
            input.addEventListener("change", () => {
              if (input.checked) chosen.add(x.m.id);
              else chosen.delete(x.m.id);
              show();
            });
            row2.append(input, face(x.m.gameId, genesOf(x.m), x.m.shiny), title(x) + ": " + why);
            box.append(row2);
          }
          const last3 = lastRoom("grupo");
          const info = make("p");
          const show = () => {
            cfg.upOnly = [...chosen].join(",");
            saveConfig();
            map.refresh();
            clear.hidden = !chosen.size;
            head.textContent = chosen.size ? chosen.size + " escolhida(s)" : all.length + " precisam de XP";
            info.textContent = chosen.size ? "Upo " + (chosen.size > 1 ? "as escolhidas" : "a escolhida") + " até o nível máximo do tier. As vagas que sobram vão para outras que também ganham XP." + (cfg.upRoom ? " Luto só neste mapa." : "") + (auto.evolve && !blocked("upar", "evolve") ? " A evolução automática está ligada por você e continua consumindo cópias." : " Não consumo cópias nem dados.") : "Marque quem você quer upar, ou deixe sem marcar que eu escolho. " + (cfg.upRoom ? "Luto só neste mapa, com o máximo de criaturas que ganham XP e ainda vencem." : "Escolho o mapa e o time que mais rendem e troco quem chega ao máximo." + (last3 ? " Começo na hora pelo último treino, em " + roomName(last3) + "." : ""));
          };
          const map = mapPicker("upRoom", () => [...chosen][0] ?? null, () => show(), () => chosen.size < 2);
          show();
          return {
            nodes: [info, map.row, map.test, map.result, box, clear],
            goal: () => ({ kind: "upar", where: cfg.upRoom, only: [...chosen] })
          };
        },
        masterizar: (selected) => masterForm(selected),
        farmar(first) {
          const area = make("div");
          const info = make("p", "here");
          let what = FARM[first] ? first : FARM[cfg.farmWhat] ? cfg.farmWhat : "criatura";
          const slot = () => ({ criatura: "farmCreature", item: "farmItem", selada: "farmSealed" })[what];
          const picked = () => ({ kind: "farmar", what, id: slot() ? cfg[slot()] : null, amount: cfg.farmCount, room: FARM[what].odds ? cfg.farmRoom : "", team: cfg.farmTeam });
          const result = make("p", "here tested");
          const test = button("btn", "sandbox", "Testar sem gastar stamina", async () => {
            test.disabled = true;
            result.hidden = false;
            const say = (t) => {
              result.textContent = t;
            };
            const goal = picked();
            const ok = await runTask("Testar farm", async (mine) => {
              try {
                say(await (what === "selada" ? trySealed(cfg.farmSealed, say, mine) : tryLocal(spotsFor(goal)[0].room, say, mine)));
              } catch (error) {
                if (!(error instanceof Halt) || error.message === "Parado.") throw error;
                say(error.message);
              }
            });
            if (!ok) say("Não deu desta vez. O motivo está no log.");
            test.disabled = false;
          });
          const line = (text, node) => {
            const row2 = make("label", "row");
            row2.append(make("span", "", text), node);
            return row2;
          };
          const list2 = (name, options, value, onPick) => {
            const select = make("select", "pick-map");
            select.name = name;
            for (const [key, text] of options) {
              const o = make("option", "", text);
              o.value = key;
              select.append(o);
            }
            select.value = value;
            select.addEventListener("change", () => onPick(select.value));
            return select;
          };
          function mapRow() {
            const spots = FARM[what].spots(cfg[slot()]);
            if (!spots.some((x) => x.room.id === cfg.farmRoom)) cfg.farmRoom = "";
            const about2 = (x) => {
              const others = [...speciesIn(x.room.id)].filter((id) => what !== "criatura" || id !== cfg.farmCreature).map((gameId) => speciesName({ gameId }));
              return roomName(x.room.id) + (others.length ? (what === "criatura" ? ", com " : ": ") + others.join(", ") : "");
            };
            return line("Mapa", list2("farmRoom", [["", "O bot escolhe"], ...spots.map((x) => [x.room.id, about2(x)])], cfg.farmRoom, (v) => {
              cfg.farmRoom = v;
              show();
            }));
          }
          const teamed = () => !["selada", "pocoes", "task"].includes(what);
          function show() {
            info.textContent = farmText(picked());
            test.hidden = !(what === "selada" || teamed() && cfg.farmTeam === "sala") || !spotsFor(picked()).length;
            result.hidden = true;
            saveConfig();
          }
          function draw() {
            area.replaceChildren();
            const kinds = GROUPS.find(([, , , keys]) => keys.includes(what))[3];
            if (kinds.length > 1) area.append(line("Tipo", list2("farmKind", kinds.map((key) => [key, KINDS[key]]), what, (v) => {
              what = cfg.farmWhat = v;
              draw();
            })));
            if (slot()) {
              const all = farmChoices(what);
              if (!all.some((x) => x.id === cfg[slot()])) cfg[slot()] = what === "selada" && awakenList().find((x) => all.some((c) => c.id === x.m.gameId))?.m.gameId || what === "criatura" && masteryList().find((x) => x.missing && all.some((c) => c.id === x.m.gameId))?.m.gameId || all[0]?.id || 0;
              const who = list2("farmWho", all.map((x) => [x.id, x.name]), cfg[slot()], (v) => {
                cfg[slot()] = Number(v);
                cfg.farmRoom = "";
                draw();
              });
              who.className = "pick";
              const count2 = make("input");
              Object.assign(count2, { type: "number", min: 1, max: 99, value: cfg.farmCount, name: "farmCount" });
              count2.addEventListener("change", () => {
                cfg.farmCount = Math.max(1, Math.min(99, Math.round(Number(count2.value)) || 1));
                count2.value = cfg.farmCount;
                show();
              });
              area.append(line(what === "item" ? "Qual item" : "Qual criatura", who), line("Quantas", count2));
            }
            if (FARM[what].odds) area.append(mapRow());
            if (teamed()) area.append(line("Time", list2("farmTeam", [["sala", "Com quem cai no mapa, para upar junto"], ["forte", "O mais forte"]], cfg.farmTeam, (v) => {
              cfg.farmTeam = v;
              show();
            })));
            show();
          }
          const { bar, pick } = tabs(GROUPS.map(([key, icon, name]) => [key, icon, name]), (key) => {
            const [, , , kinds] = GROUPS.find(([k]) => k === key);
            if (!kinds.includes(what)) what = cfg.farmWhat = kinds[0];
            draw();
          });
          pick(GROUPS.find(([, , , kinds]) => kinds.includes(what))[0]);
          return {
            nodes: [bar, area, info, test, result],
            more: [button("btn", "fight", "Lutar no mapa aberto no jogo", () => openStart())],
            goal: () => {
              const goal = picked();
              if (spotsFor(goal).length) return goal;
              log("Farmar: " + farmText(goal), "warn");
              return null;
            }
          };
        },
        conta() {
          const pick = make("select", "pick-map");
          pick.name = "accountColor";
          for (const n of [5, 4, 3, 2]) {
            const o = make("option", "", n === 5 ? "Só amarelas" : RARITY_MANY[n][0].toUpperCase() + RARITY_MANY[n].slice(1) + " ou melhores");
            o.value = n;
            pick.append(o);
          }
          pick.value = cfg.accountRarity;
          const row2 = make("label", "row");
          row2.append(make("span", "", "Investir em"), pick);
          const box = make("div", "list path");
          const draw = () => {
            const steps = accountSteps();
            box.replaceChildren(make("div", "head", steps.length ? "A sequência de agora" : "Nada a fazer com esta cor"), ...steps.slice(0, 7).map((x, i) => make("div", "", i + 1 + ". " + x.text)), ...steps.length > 7 ? [make("div", "off", "e mais " + (steps.length - 7))] : []);
          };
          pick.addEventListener("change", () => {
            cfg.accountRarity = Number(pick.value);
            saveConfig();
            draw();
          });
          draw();
          return { nodes: [make("p", "", "Faço um passo de cada vez e troco de mapa sozinho. Olho a conta de novo a cada 40 batalhas, no máximo. As shiny entram sempre. Consome cópias para subir o tier de quem está na lista."), row2, box], goal: () => ({ kind: "conta" }) };
        },
        zerar() {
          const rooms = pendingRooms();
          if (!rooms.length && !climbable().length) throw new Halt("Nenhuma fase aberta por zerar. " + climbText());
          let what = rooms.length && !(cfg.clearWhat === "subir" && climbable().length) ? "zerar" : "subir";
          const info = make("p");
          const box = make("div", "list");
          const { bar, pick } = tabs([["zerar", "map", "Vencer os que faltam"], ["subir", "up", "Subir a porcentagem"]], (key) => {
            what = cfg.clearWhat = key;
            saveConfig();
            const list2 = key === "zerar" ? rooms.map((x) => roomName(x.id) + ": " + x.staminaCost + " de stamina") : climbable().map((x) => roomName(x.id) + ": " + floorName(reached(x.id)));
            info.textContent = key === "zerar" ? "Acho um time para cada fase e luto se a chance for de " + cfg.clearChance + "% ou mais. As próximas vão abrindo." : climbText() + " Subo um andar de cada mapa por vez, sempre levando quem ganha XP se ainda vencer.";
            box.replaceChildren(make("div", "head", list2.length + (key === "zerar" ? " por zerar" : " para subir")), ...list2.map((x) => make("div", "", x)));
          });
          pick(what);
          return { nodes: [bar, info, box], goal: () => {
            if (what === "zerar" ? pendingRooms().length : climbable().length) return { kind: "zerar", what };
            log("Zerar mapas: " + (what === "subir" ? climbText() : "nenhuma fase por zerar."), "warn");
            return null;
          } };
        }
      };
      openLevel = (id) => openGoal("upar", id);
      openMastery = (id) => openGoal("masterizar", id);
    }
  });

  // mod/src/janelas/confirmacoes.js
  function askSell() {
    const { keep: keep2, mastered } = herdNeeds();
    const found = [.../* @__PURE__ */ new Set([...sellable().filter((m) => !keep2.has(String(m.id))), ...cfg.sellMastered ? sellable(null, 101).filter((m) => mastered.has(m.gameId) && !keep2.has(String(m.id))) : []])].sort((a, b) => genesOf(a) - genesOf(b)).slice(0, cfg.sellLimit);
    if (!found.length) return log("Nenhuma criatura se encaixa nas regras de venda.", "warn");
    const ids = found.map((m) => String(m.id));
    confirmAction(
      "Vender criaturas",
      "Confira a lista. Só estas serão vendidas." + (daycareKnown() ? "" : " ATENÇÃO: não consegui conferir quais estão na creche."),
      found.map((m) => creatureLine(m, speciesName(m) + " - " + genesOf(m) + "% de genes")),
      "Vender " + ids.length,
      () => runQuick("Venda", (mine) => sellCreatures(ids, ids.length, mine, 101))
    );
  }
  function askFuse() {
    const plan2 = planFusions();
    if (!plan2.length) return log("Não há pergaminhos suficientes para juntar.", "warn");
    const total = plan2.reduce((sum, f) => sum + f.amount, 0);
    const seconds = Math.ceil(total * API_GAP_MS / 1e3);
    const pace = hasGenie() ? "" : " São " + total + " fusões, uma por vez: cerca de " + (seconds < 60 ? seconds + " segundos." : Math.ceil(seconds / 60) + " minutos.");
    confirmAction(
      "Juntar pergaminhos",
      "A fusão não pode ser desfeita." + pace,
      plan2.map((f) => f.uses + " " + SCROLL_NAMES[f.tier] + " viram " + f.amount + " " + SCROLL_NAMES[f.tier + 1]),
      "Juntar",
      () => runQuick("Fusão", fuseScrolls)
    );
  }
  function askScrolls() {
    const amount = Math.min(cfg.scrollCount, stock("summonScroll" + cfg.scrollTier));
    if (!amount) return log("Você não tem pergaminhos " + SCROLL_NAMES[cfg.scrollTier] + ".", "warn");
    confirmAction(
      "Usar pergaminhos",
      "Usar até " + amount + " " + SCROLL_NAMES[cfg.scrollTier] + "? Para antes se sair um shiny" + (splitNames(cfg.scrollWanted).length ? " ou uma criatura procurada" : "") + ".",
      [],
      "Usar",
      () => runQuick("Pergaminhos", useScrolls)
    );
  }
  var init_confirmacoes = __esm({
    "mod/src/janelas/confirmacoes.js"() {
      init_pergaminhos();
      init_venda();
      init_base();
      init_config();
      init_constantes();
      init_jogo();
      init_registro();
      init_tarefas();
    }
  });

  // mod/src/janelas/dados-criatura.js
  function oneCreature(selected) {
    const pick = make("select", "pick");
    const hero = make("div", "hero");
    const dice = make("div", "dice");
    const genes = make("div", "genes");
    const result = make("div", "result");
    const info = make("p");
    const goal = make("input");
    Object.assign(goal, { type: "number", min: 1, max: 100, name: "diceGoal" });
    const rolls = make("div", "list rolls");
    const one = button("btn go", "mini-dicemanipulator", "Rodar 1 dado", () => ask(false));
    const many = button("btn", "autoplay", "Rodar até chegar", () => ask(true));
    const stop = make("button", "btn stop", "Parar", () => {
      stopping = true;
    });
    let tier = 5;
    let chosen = [];
    let manual = false;
    let delta = null;
    let rolling = false;
    let stopping = false;
    let number = 0;
    let agreed = false;
    const current2 = () => player().monsters.find((m) => String(m.id) === pick.value);
    const weakest = (m) => [...GENES].sort((a, b) => m[a] - m[b]).slice(0, dicePower(tier));
    function fillPick(wanted) {
      const inCare = new Set(player().daycareSlots?.map((d) => String(d?.monsterId)));
      const all = player().monsters.filter((m) => canRoll(m) && !inCare.has(String(m.id))).sort((a, b) => speciesName(a).localeCompare(speciesName(b)) || genesOf(b) - genesOf(a));
      pick.replaceChildren(...all.map((m) => {
        const o = make("option", "", speciesName(m) + " nv " + globalThis.state.utils.expToCurrentLevel(m.exp) + " (" + genesOf(m) + "%)");
        o.value = m.id;
        return o;
      }));
      if (all.some((m) => String(m.id) === String(wanted))) pick.value = wanted;
    }
    function draw() {
      const m = current2();
      for (const x of [dice, genes, result, info, goal.parentNode, one, many, stop, rolls]) x.hidden = !m;
      if (!m) {
        hero.replaceChildren(make("p", "", "Nenhuma criatura para rolar agora. Travadas, shinies, despertadas, na creche ou já em 100% ficam de fora."));
        return;
      }
      if (!manual) chosen = weakest(m);
      const total = genesOf(m);
      const text = make("div");
      text.append(make("b", "", speciesName(m)), make("p", "", "Genes: " + total + "%"));
      hero.replaceChildren(face(m.gameId, total, m.shiny), text);
      dice.replaceChildren(...[1, 2, 3, 4, 5].map((t) => {
        const b = make("button", "", null, () => {
          tier = last.tier = t;
          manual = false;
          draw();
        });
        b.append(make("b", "", DICE_NAMES[t]), "roda " + dicePower(t) + (t < 5 ? " genes" : " gene"), make("br"), "tem " + have(t));
        b.setAttribute("aria-pressed", String(t === tier));
        b.disabled = rolling || !have(t);
        return b;
      }));
      genes.replaceChildren(...GENES.map((g) => {
        const on = chosen.includes(g);
        const row2 = make("button", "gene", null, () => toggle(g));
        row2.setAttribute("aria-pressed", String(on));
        row2.disabled = rolling;
        row2.dataset.gene = g;
        const meter = make("div", "meter");
        const fill = make("i");
        fill.style.width = m[g] * 5 + "%";
        meter.append(fill);
        const change = delta && g in delta ? delta[g] : null;
        row2.append(ico(GENE_ICONS[g]), GENE_NAMES[g], meter, make("b", "", m[g]), make("span", tone(change), change === null ? "" : signed(change)), make("em", "", on ? "vai rodar" : ""));
        return row2;
      }));
      const missing = dicePower(tier) - chosen.length;
      const step = missing ? null : bestRoll(m, total + 1, 100, [tier], chosen);
      const want = Number(goal.value);
      const reach = missing ? null : bestRoll(m, want, 100, [tier], chosen);
      info.textContent = missing ? "O dado " + DICE_NAMES[tier] + " roda " + dicePower(tier) + " gene(s). " + (missing > 0 ? "Marque mais " + missing + "." : "Desmarque " + -missing + ".") : !have(tier) ? "Acabaram os dados " + DICE_NAMES[tier] + ". Escolha outro." : "Neste dado: " + pct(step?.better ?? 0) + " de melhorar" + (total >= want ? ". A meta de " + want + "% já foi alcançada." : reach ? ", " + pct(reach.chance) + " de chegar em " + want + "%." : ". Com estes genes não dá para chegar em " + want + "%.") + " O resultado novo sempre fica, mesmo pior.";
      pick.disabled = goal.disabled = rolling;
      one.disabled = rolling || !!missing || !have(tier);
      many.disabled = one.disabled || !reach || total >= want;
      stop.hidden = !rolling;
      one.hidden = many.hidden = rolling;
    }
    function toggle(g) {
      const m = current2();
      if (!m) return restart();
      manual = true;
      if (chosen.includes(g)) chosen = chosen.filter((x) => x !== g);
      else {
        if (chosen.length >= dicePower(tier)) chosen = [...chosen].sort((a, b) => m[a] - m[b]).slice(0, dicePower(tier) - 1);
        chosen = [...chosen, g];
      }
      draw();
    }
    function restart() {
      if (!current2()) fillPick(pick.value);
      const m = current2();
      last.id = m?.id ?? null;
      delta = null;
      manual = agreed = false;
      number = 0;
      rolls.replaceChildren(make("div", "off", "Cada dado que você rodar aparece aqui."));
      result.className = "result";
      result.textContent = "Clique num gene para trocar qual vai rodar.";
      if (m) {
        if (!have(tier)) tier = [5, 4, 3, 2, 1].find(have) ?? 5;
        goal.value = Math.min(100, genesOf(m) + 5);
      }
      draw();
    }
    function ask(until) {
      const m = current2();
      if (!m) return restart();
      const want = Number(goal.value);
      if (until && (!Number.isInteger(want) || want > 100)) return log("Escolha uma meta de genes de 1 a 100.", "warn");
      if (!until && agreed) return roll(m.id, false);
      const which = chosen.map((g) => GENE_NAMES[g]).join(", ");
      confirmAction(
        "Rodar stats",
        until ? speciesName(m) + " tem " + genesOf(m) + "%. Vou rodar " + (manual ? which : dicePower(tier) < 5 ? "sempre os genes mais baixos" : "todos os genes") + " até " + want + "% ou mais, só com dados " + DICE_NAMES[tier] + ", no máximo " + Math.min(cfg.diceMax, have(tier)) + ". ATENÇÃO: cada dado troca os genes na hora, e não dá para voltar. Se os dados acabarem antes, ela pode ficar pior do que está." : "Vou rodar " + which + " de " + speciesName(m) + " com 1 dado " + DICE_NAMES[tier] + ". ATENÇÃO: o resultado novo sempre fica, mesmo pior, e não dá para voltar. Não pergunto de novo enquanto você estiver nesta criatura.",
        [creatureLine(m, GENES.map((g) => GENE_NAMES[g] + " " + m[g]).join(", "))],
        "Rodar",
        () => {
          agreed = true;
          roll(m.id, until);
        }
      );
    }
    function showRoll({ before, after, tier: used, stats }) {
      const from = genesOf(before);
      const to = genesOf(after);
      delta = Object.fromEntries(stats.map((g) => [g, after[g] - before[g]]));
      result.className = "result " + (to > from ? "good" : to < from ? "bad" : "");
      result.replaceChildren(make("b", tone(to - from), to > from ? "Melhorou " : to < from ? "Piorou " : "Ficou igual "), from + "% para " + to + "% (" + signed(to - from) + ")");
      if (!number) rolls.replaceChildren();
      const line = make("div", tone(to - from), ++number + ". " + DICE_NAMES[used] + ": " + from + "% para " + to + "%. " + stats.map((g) => GENE_NAMES[g] + " " + before[g] + " para " + after[g]).join(", "));
      rolls.prepend(line);
      draw();
    }
    async function roll(id, until) {
      if (rolling || String(id) !== pick.value) return;
      rolling = true;
      stopping = false;
      estado.handRolled.add(String(id));
      draw();
      const dado = tier;
      const from = genesOf(current2());
      let used = 0;
      const got = (x) => {
        used++;
        showRoll(x);
      };
      const ok = await runQuick("Dados", async (mine) => {
        if (!until) {
          got(await rollSingle(id, dado, [...chosen], mine));
          return log(speciesName(current2()) + ": " + result.textContent + " com 1 dado " + DICE_NAMES[dado] + ".", genesOf(current2()) > from ? "good" : "warn");
        }
        const r = await rollUntil(id, Number(goal.value), 100, [dado], cfg.diceMax, mine, { chosen: manual ? [...chosen] : void 0, allowed: () => !stopping && stop.isConnected, onRoll: got });
        const why = r.done ? "Meta alcançada" : r.kept ? "Parado por você" : r.why.replace(/\.$/, "");
        log(speciesName(current2()) + " foi de " + from + "% para " + r.genes + "% com " + r.used + " dado(s)." + (r.done ? "" : " " + why + "."), r.done ? "good" : "warn");
        result.className = "result " + (r.genes > from ? "good" : r.genes < from ? "bad" : "");
        result.textContent = why + ". De " + from + "% para " + r.genes + "% com " + r.used + " dado(s).";
      });
      rolling = false;
      if (!ok) {
        result.className = "result bad";
        result.textContent = "Parou depois de " + used + " dado(s). O motivo está no registro da janela principal.";
      }
      const m = current2();
      if (!m || !canRoll(m)) {
        const why = result.textContent;
        fillPick();
        restart();
        result.textContent = why;
        return;
      }
      fillPick(id);
      draw();
    }
    pick.addEventListener("change", restart);
    goal.addEventListener("input", draw);
    if ([1, 2, 3, 4, 5].includes(last.tier)) tier = last.tier;
    fillPick(selected ?? last.id);
    const who = make("label", "row", "Criatura");
    who.append(pick);
    const aim = make("label", "row", "Meta de genes (%)");
    aim.append(goal);
    const end = make("div", "end");
    end.append(stop, many, one);
    restart();
    return [who, hero, dice, genes, result, info, aim, end, make("p"), rolls];
  }
  var have, signed, tone, last;
  var init_dados_criatura = __esm({
    "mod/src/janelas/dados-criatura.js"() {
      init_dados_stats();
      init_base();
      init_config();
      init_constantes();
      init_estado();
      init_formato();
      init_jogo();
      init_registro();
      init_tarefas();
      have = (tier) => stock("diceManipulator" + tier);
      signed = (n) => n > 0 ? "+" + n : String(n);
      tone = (n) => n > 0 ? "up" : n < 0 ? "down" : "off";
      last = { id: null, tier: null };
    }
  });

  // mod/src/janelas/dados-stats.js
  function copies(refreshStock) {
    const list2 = make("div", "list teams");
    const now = make("div", "result", "O resultado de cada cópia aparece aqui.");
    const done = make("div", "list rolls");
    done.hidden = true;
    let rolling = false;
    const draw = () => {
      list2.replaceChildren();
      let plans = [];
      try {
        plans = masteryList().filter((x) => x.missing && rollable(x).length);
      } catch (error) {
        log("Dados: " + (error instanceof Halt ? error.message : "erro ao ler as criaturas."), "bad");
      }
      if (!plans.length) list2.append(make("div", "off", "Nenhuma repetida para rolar agora."));
      for (const x of plans) {
        const spare = rollable(x);
        const uses = Math.min(spare.length, x.missing);
        const roll = bestRoll(spare[0], RARITY_FROM[x.rarity], rarityTop(x.rarity), copyTiers());
        const row2 = make("button", "near", null, () => {
          if (!roll) return log("Você não tem dados do tipo permitido em Configurações > Dados.", "warn");
          confirmAction(
            "Rodar cópias",
            "Vou rolar " + speciesName(x.m) + " até " + uses + " ficar(em) " + RARITY_NAMES[x.rarity] + ". Gasta em média " + big(Math.ceil(uses / roll.chance)) + " dados, no máximo " + cfg.diceMax + ". Os genes antigos se perdem. A principal (" + genesOf(x.m) + "%) não é rolada.",
            spare.slice(0, uses).map((c) => creatureLine(c, speciesName(c) + " - " + genesOf(c) + "% de genes")),
            "Rodar",
            () => start(x)
          );
        });
        row2.disabled = rolling;
        row2.append(face(x.m.gameId, genesOf(x.m), x.m.shiny), title(x) + ": " + uses + " de " + x.missing + " " + RARITY_NAMES[x.rarity] + "(s) que faltam, " + (roll ? pct(roll.chance) + " por dado" : "sem dados"));
        list2.append(row2);
      }
    };
    async function start(x) {
      if (rolling) return;
      rolling = true;
      let used = 0;
      done.replaceChildren();
      now.className = "result";
      now.textContent = "Começando...";
      draw();
      const ok = await runQuick("Dados", (mine) => rollCopies(x.m.id, cfg.diceMax, mine, {
        onRoll: ({ before, after }) => {
          used++;
          refreshStock();
          now.textContent = "Dado " + used + ": " + speciesName(after) + " de " + genesOf(before) + "% para " + genesOf(after) + "%";
        },
        onCopy: (c) => {
          done.hidden = false;
          done.prepend(creatureLine(c.m, speciesName(c.m) + ": " + c.from + "% para " + c.to + "% com " + c.used + " dado(s), " + ENDS[c.how]));
        }
      }));
      rolling = false;
      now.className = "result " + (ok ? "good" : "bad");
      now.textContent = (ok ? "Terminou. " : "Parou. ") + used + " dado(s) usado(s).";
      draw();
    }
    draw();
    return [make("p", "", "Rola as repetidas fracas até ficarem na cor que a principal pede para subir de tier. Assim quase toda cópia que cai serve."), now, done, list2];
  }
  function openDice(selected) {
    openPanel("dice", "Rodar stats", (body) => {
      const have2 = make("div", "gauges");
      const refreshStock = () => {
        have2.replaceChildren();
        for (let t = 1; t <= 5; t++) {
          const g = make("span");
          g.title = DICE_NAMES[t] + ": rola " + dicePower(t) + (t < 5 ? " genes" : " gene");
          g.append(ico("mini-dicemanipulator"), DICE_NAMES[t] + " " + stock("diceManipulator" + t));
          have2.append(g);
        }
      };
      const area = make("div");
      const nav = tabs([["uma", "creature", "Uma criatura"], ["copias", "star-tier-4", "Cópias para o tier"]], (key) => {
        lastTab = key;
        have2.hidden = key === "uma";
        refreshStock();
        area.replaceChildren(...key === "uma" ? oneCreature(selected) : copies(refreshStock));
      });
      body.append(nav.bar, have2, area);
      nav.pick(selected ? "uma" : lastTab);
    });
  }
  var ENDS, lastTab;
  var init_dados_stats2 = __esm({
    "mod/src/janelas/dados-stats.js"() {
      init_erros();
      init_dados_stats();
      init_base();
      init_dados_criatura();
      init_config();
      init_constantes();
      init_formato();
      init_jogo();
      init_registro();
      init_tarefas();
      init_maestria();
      ENDS = { pronta: "pronta", guardada: "guardada para um tier mais alto", faltou: "ainda não serve" };
      lastTab = "uma";
    }
  });

  // mod/src/janelas/shiny.js
  function openShiny() {
    if (!player() || !globalThis.state.utils?.ROOMS) return log("Estado do jogo indisponível.", "bad");
    const { getBoardMonstersFromRoomId } = globalThis.state.utils;
    const species = /* @__PURE__ */ new Map();
    for (const room of openRooms()) try {
      for (const v of getBoardMonstersFromRoomId(room.id)) if (v.villain !== false) species.set(v.gameId, speciesName(v));
    } catch (_) {
    }
    openPanel("shiny", "Caça a shiny", (body) => {
      const mine = player().monsters.filter((m) => m.shiny);
      const have2 = make("div", "hero");
      have2.append(...mine.slice(0, 10).map((m) => face(m.gameId, genesOf(m), true)), mine.length ? "Você tem " + mine.length + " shiny. O bot nunca vende nem consome." : "Você ainda não tem shiny.");
      const scrolls = shinyScrolls();
      const chance = 1 - (1 - SHINY.scroll) ** scrolls;
      const more = shinyAfterFusing();
      const best = make("p", "", "Só o pergaminho Exceptional (amarelo) pode dar shiny: 1 em 100 cada. Você tem " + scrolls + (scrolls ? ": " + pct(chance) + " de sair pelo menos um." : ".") + (more > scrolls ? " Juntando os outros, daria " + more + "." : " Junte os outros até chegar nele."));
      const row2 = make("label", "row", "Procurar uma espécie");
      const pick = make("select", "pick");
      for (const [id, name] of [...species].sort((a, b) => a[1].localeCompare(b[1]))) {
        const o = make("option", "", name);
        o.value = id;
        pick.append(o);
      }
      row2.append(pick);
      const hero = make("div", "hero");
      const show = () => {
        const id = Number(pick.value);
        const [spot] = dropSpots(id);
        if (!spot) return hero.replaceChildren();
        const wins = 1 / (spot.chance * SHINY.battle);
        hero.replaceChildren(face(id, 0, true), make("p", "", "Melhor mapa: " + roomName(spot.room.id) + ", " + pct(spot.chance) + " de cair por vitória. Shiny em batalha é 1 em 100 mil drops: em média " + big(wins) + " vitórias e " + big(wins * spot.room.staminaCost) + " de stamina. Trate como sorte enquanto você upa."));
      };
      pick.addEventListener("change", show);
      const won = data.batalhas.filter((b) => b.d);
      const luck = make("p", "off", "Até agora: " + won.length + " drops e " + data.eventos.filter((e) => e.tipo === "pergaminho").length + " pergaminhos guardados, " + (won.filter((b) => b.d.s).length + data.eventos.filter((e) => e.tipo === "pergaminho" && e.s).length) + " shiny. Raids dão 1 em 10 mil.");
      const go = button("btn", "mini-summonscroll-shiny", "Usar Exceptional até sair", askShiny);
      go.disabled = !scrolls;
      const end = make("div", "end");
      end.append(button("btn", "summonscroll3", "Juntar", askFuse), button("btn", "upgrades", "Configurar", () => openSettings("shiny")), go);
      body.append(have2, best, row2, hero, luck, end);
      show();
    });
  }
  function askShiny() {
    const total = Math.min(shinyScrolls(), cfg.shinyMax);
    if (!total) return log("Você não tem pergaminho Exceptional. Junte os outros antes.", "warn");
    const room = bestiary();
    confirmAction("Caça a shiny", "Usar até " + total + " pergaminhos Exceptional, parando no primeiro shiny? A chance total é de " + pct(1 - (1 - SHINY.scroll) ** total) + ". Pergaminho usado não volta." + (room && room.size - room.have < total ? " Só há " + (room.size - room.have) + " vagas no bestiário; paro quando encher." : ""), [], "Usar", () => runQuick("Caça a shiny", huntShiny));
  }
  var init_shiny = __esm({
    "mod/src/janelas/shiny.js"() {
      init_batalhas();
      init_chances();
      init_pergaminhos();
      init_base();
      init_configuracoes();
      init_confirmacoes();
      init_config();
      init_formato();
      init_jogo();
      init_registro();
      init_tarefas();
    }
  });

  // mod/src/janelas/historico.js
  function openData(first = "mapas") {
    let current2 = first;
    let kind = "";
    const win = openPanel("data", "Dados", (body) => {
      const sum = make("div", "sum");
      const list2 = make("div", "list wide");
      const note = make("p", "off");
      const draw = () => {
        const all = data.batalhas;
        const drops = all.filter((b) => b.d && b.d.q !== null);
        const box = (value, label2) => {
          const d = make("div");
          d.append(make("b", "", value), label2);
          return d;
        };
        const stamina = all.reduce((n, b) => n + b.c, 0);
        sum.replaceChildren(
          box(big(all.length), "batalhas"),
          box(all.length ? Math.round(100 * averages(all.map((b) => b.w))) + "%" : "-", "vitórias"),
          box(big(stamina), "de stamina"),
          box(drops.length ? Math.round(averages(drops.map((b) => b.d.q))) + "%" : "-", "genes, em média")
        );
        const top = list2.scrollTop;
        list2.replaceChildren(...all.length || current2 === "historico" ? views[current2](drops) : [make("div", "off", "Nada guardado ainda. Cada batalha que terminar com o bot aberto entra aqui, mesmo as que você jogar na mão.")]);
        list2.scrollTop = top;
        note.textContent = { mapas: "Ordenado por XP por stamina. A XP é por criatura do time.", genes: "O esperado vem da regra de genes do jogo para os mapas onde você lutou.", historico: "Tudo o que o bot gastou, vendeu, consumiu ou ganhou neste aparelho." }[current2];
      };
      const views = {
        mapas: () => {
          const table = make("table");
          const row2 = (cells, tag) => {
            const tr = make("tr");
            tr.append(...cells.map((c) => make(tag, "", c)));
            return tr;
          };
          table.append(row2(["Mapa", "Lutas", "Vitórias", "XP/st.", "Gold/st.", "Criaturas"], "th"));
          const per = (value, s) => s.stamina ? big(value / s.stamina) : "-";
          for (const s of [...roomStats().values()].sort((a, b) => b.xp / (b.stamina || 1) - a.xp / (a.stamina || 1))) {
            table.append(row2([roomName(s.id) + (s.floor ? " andar " + s.floor : "") + (s.boosted ? " (boosted)" : ""), s.n, Math.round(100 * s.wins / s.n) + "%", per(s.xp, s), per(s.gold, s), s.drops], "td"));
          }
          return [table];
        },
        genes: (drops) => {
          const got = [0, 0, 0, 0, 0, 0];
          const hoped = [0, 0, 0, 0, 0, 0];
          for (const b of drops) {
            got[rarityOf(b.d.q)]++;
            let foes = [];
            try {
              foes = globalThis.state.utils.getBoardMonstersFromRoomId(b.m).filter((v) => v.gameId === b.d.g && v.villain !== false);
            } catch (_) {
            }
            for (const v of foes.length ? foes : [{ level: 0 }]) geneOdds(v.level || 0, !!b.b).forEach((p, i) => {
              hoped[i] += p / (foes.length || 1);
            });
          }
          const most = Math.max(1, ...got, ...hoped);
          const box = make("div", "bars");
          ["abaixo de 40%", ...RARITY_NAMES.slice(1)].forEach((name, i) => {
            const line = make("div");
            const meter = make("span", "meter");
            const fill = make("i");
            fill.style.width = 100 * got[i] / most + "%";
            meter.append(fill);
            line.append(make("span", "", name), meter, make("span", "", got[i] + " (esperado: " + hoped[i].toLocaleString("pt-BR", { maximumFractionDigits: 1 }) + ")"));
            box.append(line);
          });
          const best = [...drops].sort((a, b) => b.d.s - a.d.s || b.d.q - a.d.q).slice(0, 20);
          return [box, make("div", "head", "Melhores que caíram"), ...best.map((b) => {
            const line = make("div", "line");
            line.append(face(b.d.g, b.d.q, b.d.s), speciesName({ gameId: b.d.g }) + " " + b.d.q + "%" + (b.d.s ? " SHINY" : "") + ", " + roomName(b.m) + ", " + when(b.t));
            return line;
          })];
        },
        historico: () => {
          const today = data.eventos.filter((e) => new Date(e.t).toDateString() === (/* @__PURE__ */ new Date()).toDateString());
          const sold = today.filter((e) => e.tipo === "venda");
          const gold = sold.reduce((n, e) => n + (e.o || 0), 0);
          const pick = make("select");
          pick.setAttribute("aria-label", "O que mostrar");
          for (const [key, name] of [["", "Tudo"], ...KINDS2]) {
            const o = make("option", "", name);
            o.value = key;
            pick.append(o);
          }
          pick.value = kind;
          pick.addEventListener("change", () => {
            kind = pick.value;
            draw();
          });
          const head = make("div", "row");
          head.append(make("b", "head", "Hoje: " + sold.length + " vendida(s)" + (gold ? " por " + big(gold) + " gold" : "") + ", " + today.filter((e) => e.tipo === "consumo").length + " consumida(s)"), pick);
          const lines = data.eventos.filter((e) => !kind || e.tipo === kind).reverse().slice(0, 300).map((e) => {
            const line = make("div", "line");
            line.append(e.g ? face(e.g, e.q, e.s) : ico(KINDS2.find(([k]) => k === e.tipo)?.[2] ?? "info"), when(e.t) + " " + eventText(e));
            return line;
          });
          return [head, ...lines.length ? lines : [make("div", "off", "Nada disso ainda.")]];
        }
      };
      const nav = tabs([["mapas", "map", "Mapas"], ["genes", "grade", "Genes"], ["historico", "hourglass", "Histórico"]], (key) => {
        current2 = key;
        draw();
      });
      const end = make("div", "end");
      end.append(button("btn", "shiny-star", "Caça a shiny", () => openShiny()), button("btn", "graph", "Exportar CSV", exportData));
      body.append(nav.bar, sum, list2, note, end);
      nav.pick(first);
      body.draw = draw;
    });
    win.redraw = win.querySelector(".body").draw;
  }
  var KINDS2, OLD_NAMES, eventText, averages;
  var init_historico = __esm({
    "mod/src/janelas/historico.js"() {
      init_batalhas();
      init_chances();
      init_exportar();
      init_base();
      init_shiny();
      init_constantes();
      init_formato();
      init_jogo();
      KINDS2 = [
        ["venda", "Vendas", "goldpile"],
        ["espremida", "Espremidas", "goldpile"],
        ["consumo", "Consumidas no tier", "up"],
        ["tier", "Subidas de tier", "up"],
        ["dado", "Dados", "mini-dicemanipulator"],
        ["pergaminho", "Pergaminhos abertos", "summonscroll5"],
        ["juntou", "Pergaminhos juntados", "summonscroll3"],
        ["poção", "Poções", "stamina3"],
        ["creche", "Creche", "daycare"],
        ["item", "Itens", "equips"],
        ["runa", "Runas e pedras", "star-tier-awaken"],
        ["compra", "Loja", "goldpile"],
        ["recompensa", "Recompensas", "quest"]
      ];
      OLD_NAMES = { venda: "Vendeu", consumo: "Consumiu", pergaminho: "Pergaminho virou" };
      eventText = (e) => e.x ?? OLD_NAMES[e.tipo] + " " + speciesName({ gameId: e.g }) + (e.n ? " nv " + e.n : "") + " " + (e.q ?? "?") + "%" + (e.s ? " SHINY" : "");
      averages = (list2) => list2.reduce((a, b) => a + b, 0) / (list2.length || 1);
    }
  });

  // mod/src/janelas/itens.js
  function openItems() {
    if (!Array.isArray(player()?.equips)) return log("Não consegui ler seus itens.", "bad");
    openPanel("items", "Melhorar itens", (body) => {
      const status = make("p", "", "Repito suas batalhas no motor do jogo com cada item um tier acima, para ver qual melhora mais os seus times.");
      const box = make("div", "list teams");
      const info = make("p");
      const say = (text) => {
        status.textContent = text;
      };
      let ranked = [];
      let current2 = null;
      const up = button("btn", "up", "Melhorar", () => {
        const { e } = current2;
        const pair = forgePair(e);
        confirmAction(
          "Melhorar item",
          "Os dois itens somem e viram um T" + (e.tier + 1) + ", por " + forgeCost(e.tier) + " de poeira (você tem " + (player().dust || 0) + "). Não dá para desfazer." + (pair.stat !== e.stat ? " ATENÇÃO: os atributos são diferentes, então o jogo sorteia qual dos dois fica." : ""),
          [itemName(e), itemName(pair)],
          "Juntar os 2",
          () => runQuick("Melhorar item", (mine) => forge(e.id, pair.id, mine)).then((ok) => {
            if (ok) openItems();
          })
        );
      });
      const farm = button("btn", "fight", "Buscar o par", () => runTask("Buscar item", (mine) => farmItem(current2.e.gameId, say, mine), { mode: "farmar" }).then((ok) => say(ok ? "Pronto. Analise de novo." : "Parou. Veja o log.")));
      const pick = (item) => {
        current2 = item;
        const { e } = item;
        const pair = forgePair(e);
        const cost = forgeCost(e.tier);
        const dust = player().dust || 0;
        const [spot] = itemSpots(e.gameId);
        const wins = spot && Math.ceil(1 / spot.chance);
        info.textContent = itemName(e) + " para T" + (e.tier + 1) + ": " + (pair ? "você já tem o par (" + itemName(pair) + ")" : "falta outro " + itemName({ ...e, stat: "" })) + ", e custa " + cost + " de poeira (você tem " + dust + ")." + (spot ? " Cai em " + roomName(spot.room.id) + (spot.boosted ? " (boosted" + (spot.stat ? ", sempre com " + (STAT_NAMES[spot.stat] ?? spot.stat) : "") + ")" : "") + ": " + pct(spot.chance) + " por vitória, em média " + big(wins) + " vitórias e " + big(wins * spot.room.staminaCost) + " de stamina, de qualquer tier." : " Nenhum mapa aberto dá este item hoje.");
        up.disabled = !pair || dust < cost || !hasFlag("forge");
        farm.disabled = !spot;
        box.querySelectorAll(".near").forEach((n) => n.classList.toggle("on", n.dataset.id === String(e.id)));
      };
      const show = () => {
        box.replaceChildren(make("div", "head", "Do que mais ajuda para o que menos ajuda"), ...ranked.map((item) => {
          const { e, best } = item;
          const change = Math.round(best.from * 100) !== Math.round(best.to * 100) ? "vitória de " + Math.round(best.from * 100) + "% para " + Math.round(best.to * 100) + "% em " + roomName(best.roomId) : item.gain > 0.01 ? "vence um pouco mais rápido" : "quase não muda";
          const row2 = make("button", "near", null, () => pick(item));
          row2.dataset.id = e.id;
          row2.append(ico(forgePair(e) ? "yes" : "equips"), itemName(e) + ": " + change + " (em " + item.rooms + " mapa" + (item.rooms > 1 ? "s" : "") + ")");
          return row2;
        }));
        if (ranked.length) pick(ranked[0]);
        else box.append(make("div", "off", "Seus times não usam itens que ainda possam subir."));
      };
      up.disabled = farm.disabled = true;
      const go = button("btn", "graph", "Analisar", async () => {
        const ok = await runQuick("Analisar itens", async (mine) => {
          ranked = await rankItems(say, mine);
        });
        say(ok ? "Pronto. Escolha um item para ver o que falta." : "Parou. Veja o log.");
        if (ok) show();
      });
      const end = make("div", "end");
      end.append(farm, up, go);
      body.append(status, box, info, end);
    });
  }
  var init_itens2 = __esm({
    "mod/src/janelas/itens.js"() {
      init_itens();
      init_base();
      init_constantes();
      init_formato();
      init_jogo();
      init_registro();
      init_tarefas();
    }
  });

  // mod/src/batalha/analise.js
  function creatureSteps(m) {
    const { expAtLevel } = globalThis.state.utils;
    const { caps } = engine();
    const steps = [m];
    for (let tier = m.tier ?? 0; tier <= 4; tier++) {
      const exp = Math.max(m.exp, expAtLevel(caps[tier]));
      if (exp > steps[steps.length - 1].exp) steps.push({ ...m, tier, exp });
    }
    return steps;
  }
  function newCreatures() {
    const { getBoardMonstersFromRoomId, expAtLevel, getMonster } = globalThis.state.utils;
    const have2 = new Set(player().monsters.map((m) => m.gameId));
    const found = /* @__PURE__ */ new Map();
    for (const room of openRooms()) for (const v of getBoardMonstersFromRoomId(room.id)) {
      const kind = getMonster(v.gameId).metadata.codexAvailability;
      if (v.villain === false || have2.has(v.gameId) || kind && kind !== "obtainable") continue;
      found.set(v.gameId, { id: "nova-" + v.gameId, gameId: v.gameId, nova: true, hp: NEW_GENES, ad: NEW_GENES, ap: NEW_GENES, armor: NEW_GENES, magicResist: NEW_GENES, tier: 4, exp: expAtLevel(50) });
    }
    return [...found.values()];
  }
  function describe2(x, base) {
    const lines = [];
    const { expToCurrentLevel } = globalThis.state.utils;
    if (x.m.nova) {
      const [spot] = dropSpots(x.m.gameId);
      lines.push("Conseguir " + speciesName(x.m) + " e levar ao nível 50" + (spot ? ". Cai em " + roomName(spot.room.id) : ""));
    } else if (x.m.tier === AWAKEN) {
      lines.push("Despertar " + speciesName(x.m) + " e deixar com 100% de genes de novo" + (x.m.exp > base.m.exp ? ". Antes, levar ao nível 50 (" + shortExp(x.m.exp - base.m.exp) + " de XP)" : ""));
    } else if (x.m.exp > base.m.exp) {
      lines.push(speciesName(x.m) + ": do nível " + expToCurrentLevel(base.m.exp) + " ao " + expToCurrentLevel(x.m.exp) + (x.m.tier > (base.m.tier ?? 0) ? ", do tier " + (base.m.tier ?? 0) + " ao " + x.m.tier : "") + " (" + shortExp(x.m.exp - base.m.exp) + " de XP)");
    }
    if (x.e && x.e.tier > base.e.tier) lines.push(itemName(base.e) + ": melhorar até T" + x.e.tier);
    return lines;
  }
  async function whatIsMissing(roomId, status, mine) {
    const goal = cfg.clearChance;
    const search = (label2, deck) => searchTeams(roomId, "seguranca", (percent) => status(label2 + ": " + percent + "%", percent), mine, { seconds: Math.min(SECONDS, cfg.teamSeconds), deck });
    const { teams: [now] } = await search("Com o que você tem", null);
    const agora = percentOf(now);
    if (agora >= goal) return { agora, chance: agora, falta: [], time: now };
    const p = player();
    const creatures = new Map(p.monsters.filter((m) => Number.isFinite(m.exp) && !((m.tier ?? 0) > 4)).map((m) => [m.id, creatureSteps(m)]));
    const items = new Map(p.equips.map((e) => [e.id, itemSteps(e)]));
    for (const stage of STAGES) {
      const deck = {
        monsters: [...p.monsters.map((m) => creatures.has(m.id) ? stage.creature(creatures.get(m.id)) : m), ...stage.extra?.() ?? []],
        equips: p.equips.map((e) => stage.item(items.get(e.id)))
      };
      const { teams: [found] } = await search("Imaginando " + stage.name, deck);
      if (percentOf(found) < goal) continue;
      let team = found.pecas;
      let best = found;
      const spots = team.flatMap((x, i) => [[i, "e", x.e && items.get(x.e.id)], [i, "m", creatures.get(x.m.id)]]).filter(([i, part, steps]) => steps && (steps.length > 1 || team[i][part].tier === AWAKEN));
      for (const [n, [i, part, steps]] of spots.entries()) {
        status("Tirando o que não faz falta...", Math.round(n / spots.length * 100));
        for (const step of steps) {
          const wanted = team[i][part];
          if (step.tier === wanted.tier && step.exp === wanted.exp) break;
          const trial = team.map((x, k) => k === i ? { ...x, [part]: step } : x);
          const rated = await rateTeam(roomId, trial, mine, PROOF);
          if (percentOf(rated) >= goal) {
            team = trial;
            best = rated;
            break;
          }
        }
      }
      const falta = team.flatMap((x) => describe2(x, { m: creatures.get(x.m.id)?.[0], e: x.e && items.get(x.e.id)[0] }));
      const result = { agora, chance: percentOf(best), falta, time: best };
      noteMap(roomId, { v: agora, falta, com: result.chance, time: best.criaturas.map((c) => c.nome) });
      return result;
    }
    noteMap(roomId, { v: agora, falta: null });
    return { agora, chance: agora, falta: null, time: now };
  }
  var SECONDS, NEW_GENES, PROOF, AWAKEN, awakened, itemSteps, last2, STAGES;
  var init_analise = __esm({
    "mod/src/batalha/analise.js"() {
      init_motor();
      init_times();
      init_chances();
      init_config();
      init_constantes();
      init_formato();
      init_jogo();
      SECONDS = 12;
      NEW_GENES = 16;
      PROOF = 30;
      AWAKEN = 6;
      awakened = (m) => ({ ...m, ...Object.fromEntries(GENES.map((g) => [g, 20])), tier: AWAKEN, exp: Math.max(m.exp, globalThis.state.utils.expAtLevel(50)) });
      itemSteps = (e) => Array.from({ length: Math.max(1, 6 - e.tier) }, (_, i) => ({ ...e, tier: e.tier + i }));
      last2 = (list2) => list2[list2.length - 1];
      STAGES = [
        { name: "subindo os níveis", creature: (s) => s[Math.min(1, s.length - 1)], item: (s) => s[0] },
        { name: "subindo um tier e melhorando itens", creature: (s) => s[Math.min(2, s.length - 1)], item: (s) => s[Math.min(1, s.length - 1)] },
        { name: "com tudo no máximo", creature: last2, item: last2 },
        { name: "com criaturas novas", creature: last2, item: last2, extra: newCreatures },
        { name: "despertando suas criaturas", creature: (s) => awakened(s[0]), item: last2 }
      ];
    }
  });

  // mod/src/janelas/mapas.js
  function resultText({ agora, chance, falta }) {
    if (falta === null) return ["Nem com tudo no máximo e as criaturas despertadas o bot achou um time que vença. Aqui a posição decide: vale testar à mão ou ver um vídeo."];
    if (!falta.length) return ["Já dá para vencer: " + agora + "%."];
    return ["Para passar de " + agora + "% para cerca de " + chance + "%:", ...falta];
  }
  function goFight(room) {
    try {
      gotoRoom(room.id);
    } catch (error) {
      return log(error instanceof Halt ? error.message : "Não consegui abrir o mapa.", "warn");
    }
    openStart();
  }
  function openMaps() {
    if (!player()) return log("Estado do jogo indisponível.", "bad");
    openPanel("maps", "Meus mapas", (body) => {
      const maps = loadMaps();
      const order = (room) => {
        const v = known(room, maps);
        return v === null ? 1 : v < cfg.clearChance ? 0 : 2;
      };
      const rooms = openRooms().sort((a, b) => order(a) - order(b) || (known(a, maps) ?? 0) - (known(b, maps) ?? 0));
      const missing = rooms.filter((room) => known(room, maps) === null);
      const hard2 = rooms.filter((room) => order(room) === 0).length;
      const status = make("p", "", rooms.length - missing.length + " de " + rooms.length + " mapas calculados." + (hard2 ? " Em " + hard2 + " você ainda não vence " + cfg.clearChance + "%." : ""));
      const box = make("div", "list steps");
      const redraw = () => {
        if (windows.maps) openMaps();
      };
      const analyse = (room) => runTask("O que falta em " + roomName(room.id), async (mine) => {
        const r = await whatIsMissing(room.id, (text) => {
          status.textContent = roomName(room.id) + ": " + text;
        }, mine);
        for (const line of resultText(r)) log(roomName(room.id) + ": " + line, r.falta?.length === 0 ? "good" : "warn");
      }).then(redraw);
      for (const room of rooms) {
        const info = maps[room.id];
        const row2 = make("div", "step");
        const text = make("div");
        const state = order(room);
        text.append(
          make("b", "", roomName(room.id) + (player().rooms?.[room.id] ? "" : " (não zerado)")),
          make("p", "", info ? "Vence " + info.v + "%" + (info.t ? ", em " + info.t + " ticks" : "") + ". " + room.staminaCost + " de stamina. Calculado em " + new Date(info.em).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" }) + "." : "Ainda não calculado.")
        );
        if (info && "falta" in info && state === 0) for (const line of resultText({ agora: info.v, chance: info.com, falta: info.falta })) text.append(make("p", "need", line));
        row2.append(make("i", "dot " + ["bad", "", "good"][state]), text, state === 0 ? button("btn", null, "O que falta", () => analyse(room)) : button("btn", "fight", "Lutar", () => goFight(room)));
        box.append(row2);
      }
      const all = button("btn", "refresh", missing.length ? "Calcular os " + missing.length + " que faltam" : "Calcular todos de novo", () => {
        const list2 = missing.length ? missing : rooms;
        runTask("Calcular mapas", async (mine) => {
          for (const [i, room] of list2.entries()) await searchTeams(room.id, "seguranca", (percent) => {
            status.textContent = i + 1 + " de " + list2.length + ", " + roomName(room.id) + ": " + percent + "%. STOP para, e o que já foi fica guardado.";
          }, mine, { seconds: EACH_SECONDS });
          log(list2.length + " mapa(s) calculado(s).", "good");
        }).then(redraw);
      });
      const end = make("div", "end");
      end.append(make("span", "off grow", "Cerca de " + Math.max(1, Math.ceil((missing.length || rooms.length) * (EACH_SECONDS + 1) / 60)) + " min. Não gasta stamina."), all);
      body.append(status, box, end);
      if (!rooms.length) box.append(ico("map"), "Nenhum mapa aberto.");
    });
  }
  var EACH_SECONDS, known;
  var init_mapas2 = __esm({
    "mod/src/janelas/mapas.js"() {
      init_analise();
      init_times();
      init_base();
      init_iniciar2();
      init_config();
      init_erros();
      init_jogo();
      init_registro();
      init_tarefas();
      EACH_SECONDS = 8;
      known = (room, maps) => maps[room.id]?.v ?? null;
    }
  });

  // mod/src/roteiro/evoluir.js
  async function getFirst(x, status, mine) {
    await farmBest({ spots: dropSpots(x.gameId).filter((s) => s.open), done: () => owned(x.gameId), what: "caça de " + x.name, status, mine });
    log("Você conseguiu " + x.name + "!", "good");
  }
  function evolveStep(x) {
    if (x.blocked) return { title: x.name + (x.plan ? "" : ": você ainda não tem"), why: "Nenhum mapa aberto dá esta criatura." + whereText(x) };
    if (!x.plan) {
      return {
        title: "Conseguir " + x.name,
        why: "Você ainda não tem. Cai em " + roomName(x.spot.room.id) + ": " + pct(x.spot.chance) + " por vitória, " + x.spot.room.staminaCost + " de stamina cada.",
        action: { label: "Caçar", long: true, run: (mine, status) => getFirst(x, status, mine) }
      };
    }
    const { plan: plan2, name } = x;
    const cost = plan2.missing ? copyCost(plan2) : null;
    const total = copiesToTop(plan2);
    const copies2 = !plan2.missing ? "" : cost.spare >= plan2.missing ? " Os dados resolvem as cópias com as repetidas que você já tem." : cost.best ? " As cópias caem em " + roomName(cost.best.room.id) + ": " + pct(cost.best.chance) + " por vitória, em média " + big(cost.wins) + " vitórias e " + big(cost.stamina) + " de stamina." : " Nenhum mapa aberto dá as cópias." + whereText(x);
    return {
      title: plan2.ready ? "Subir " + name + " para o tier " + (plan2.tier + 1) : plan2.expLeft ? "Treinar " + name + " até o nível " + plan2.cap : "Farmar " + name + ": falta(m) " + plan2.missing + " cópia(s) " + RARITY_NAMES[plan2.rarity] + "(s) para o tier " + (plan2.tier + 1),
      why: "Hoje: " + title(plan2).slice(name.length + 1) + "." + copies2 + (plan2.tier < 4 && total > 0 ? " Até o tier 4, que libera o nível 50, são " + total + " cópias." : ""),
      action: {
        label: "Masterizar",
        long: true,
        text: "Vou farmar, treinar e subir " + name + " em sequência, até o tier 4 no nível 50. Gasta stamina" + (cfg.diceCopies ? ", dados (até " + cfg.diceMax + ") nas repetidas" : "") + " e CONSOME cópias de " + name + " sem perguntar de novo. Não entram: travadas, shiny, equipadas, treinadas, em time salvo, na creche ou com " + cfg.protectGenes + "% de genes ou mais.",
        lines: [title(plan2), "Limite: " + cfg.masterBattles + " batalhas"],
        run: (mine, status) => masterFully(plan2.m.id, status, mine)
      }
    };
  }
  var owned;
  var init_evoluir = __esm({
    "mod/src/roteiro/evoluir.js"() {
      init_farmar();
      init_chances();
      init_config();
      init_constantes();
      init_formato();
      init_jogo();
      init_registro();
      init_copias();
      init_maestria();
      init_ranking();
      init_treino();
      owned = (gameId) => player().monsters.some((m) => m.gameId === gameId && !((m.tier ?? 0) > 4));
    }
  });

  // mod/src/janelas/ranking.js
  function power2(x) {
    const meter = make("div", "meter");
    const fill = make("i");
    fill.style.width = x.power + "%";
    meter.append(fill);
    meter.title = "Força " + x.power + " de 100";
    return meter;
  }
  function row(x, genes, texts, action) {
    const line = make("div", "step");
    const text = make("div");
    text.append(...texts, power2(x));
    line.append(face(x.gameId, genes), text);
    if (action) line.append(action);
    return line;
  }
  function actions(x, step) {
    const box = make("div", "acts");
    const { plan: plan2 } = x;
    if (plan2?.expLeft) box.append(button("btn", "creature", "Upar", () => openLevel(plan2.m.id)));
    if (plan2) box.append(button("btn", "star-tier-4", "Masterizar", () => openMastery(plan2.m.id)));
    else if (step?.action) box.append(button("btn", "fight", step.action.label, () => startOrSwap(step.title, () => launch("farmar", { name: step.title, run: (say, epoch) => step.action.run(epoch, say) }).then((ok) => {
      if (ok && windows.ranking) openRanking();
    }))));
    return box.children.length ? box : null;
  }
  function openRanking() {
    if (!player()) return log("Estado do jogo indisponível.", "bad");
    let list2;
    try {
      list2 = sequence();
    } catch (error) {
      return log("Melhores criaturas: " + (error instanceof Halt ? error.message : "não consegui ler as suas criaturas."), "bad");
    }
    openPanel("ranking", "Melhores criaturas", (body) => {
      const area = make("div");
      const status = make("p");
      const mine = () => {
        status.textContent = "A ordem que mais rende nesta conta. Upar só dá XP e não consome cópias. Masterizar junta cópias e sobe de tier.";
        const box = make("div", "list steps");
        for (const [i, x] of list2.slice(0, SHOWN).entries()) {
          const step = evolveStep(x);
          box.append(row(x, x.plan ? genesOf(x.plan.m) : 0, [make("b", "", i + 1 + ". " + step.title), make("p", "", "Força " + x.power + ", nº " + x.place + " do ranking. " + step.why)], actions(x, step)));
        }
        area.replaceChildren(box);
      };
      const all = () => {
        status.textContent = "Força simulada no motor do jogo, com todas no mesmo nível e com bons itens, em mapas de verdade. É uma estimativa e não depende da sua conta.";
        const pick = make("select");
        for (const [name, value] of STAGES2) {
          const o = make("option", "", name);
          o.value = value;
          pick.append(o);
        }
        pick.value = STAGES2.reduce((a, b) => Math.abs(b[1] - accountStage()) < Math.abs(a[1] - accountStage()) ? b : a)[1];
        const box = make("div", "list steps");
        const draw = () => {
          const have2 = /* @__PURE__ */ new Map();
          for (const m of player().monsters) if (!(have2.get(m.gameId)?.exp >= m.exp)) have2.set(m.gameId, m);
          const missing = new Map(list2.filter((x) => !x.plan).map((x) => [x.gameId, x]));
          box.replaceChildren(...ranking(Number(pick.value)).map((x) => {
            const m = have2.get(x.gameId);
            return row(x, m ? genesOf(m) : 0, [make("b", "", x.place + ". " + x.name + " (" + x.power + ")"), make("p", "", m ? "Você tem: nível " + globalThis.state.utils.expToCurrentLevel(m.exp) + ", tier " + (m.tier ?? 0) + ", " + genesOf(m) + "% de genes." : "Você ainda não tem.")], m ? actions({ plan: planOf(m.id) }) : missing.has(x.gameId) ? actions(missing.get(x.gameId), evolveStep(missing.get(x.gameId))) : null);
          }));
        };
        pick.addEventListener("change", draw);
        const label2 = make("label", "row", "Ponto da conta");
        label2.append(pick);
        draw();
        area.replaceChildren(label2, box);
      };
      const nav = tabs([["minha", "up", "Sequência desta conta"], ["geral", "star-tier-4", "Ranking geral"]], (key) => key === "minha" ? mine() : all());
      body.append(nav.bar, status, area);
      nav.pick("minha");
    });
  }
  var STAGES2, SHOWN;
  var init_ranking2 = __esm({
    "mod/src/janelas/ranking.js"() {
      init_erros();
      init_batalhar();
      init_trocar();
      init_base();
      init_jogo();
      init_registro();
      init_objetivos();
      init_evoluir();
      init_maestria();
      init_ranking();
      STAGES2 = [["Começo de conta (nível 30)", 0], ["Meio (nível 40)", 0.5], ["Fim (nível 50)", 1]];
      SHOWN = 20;
    }
  });

  // mod/src/janelas/cartao.js
  function card(icon, title2, why, action) {
    const row2 = make("div", "step");
    const text = make("div");
    text.append(make("b", "", title2), make("p", "", why));
    row2.append(ico(icon), text);
    if (action) row2.append(action);
    return row2;
  }
  var reading;
  var init_cartao = __esm({
    "mod/src/janelas/cartao.js"() {
      init_base();
      init_erros();
      init_registro();
      reading = (name, fn) => {
        try {
          return fn();
        } catch (error) {
          if (!(error instanceof Halt)) console.error("[BestiaryBot NG]", error);
          log(name + ": " + (error instanceof Halt ? error.message : "não consegui ler a sua conta."), "bad");
          return null;
        }
      };
    }
  });

  // mod/src/roteiro/loja.js
  function capWhy() {
    const spent2 = data.batalhas.reduce((n, b) => n + (b.c || 0), 0);
    const each = SELL_GOLD + (spent2 ? data.batalhas.reduce((n, b) => n + (b.o || 0), 0) / spent2 : 8);
    const uses = Math.ceil(100 * (extra() + 1) / each);
    const have2 = stock("stamina5");
    return "cada Supreme render +1 e a barra demorar mais a encher parada. Com as " + have2 + " que você tem, são +" + have2 + " de stamina. O gold volta depois de umas " + uses + " Supreme usadas" + (have2 >= uses ? ": já compensa" : ", então deixe para quando sobrar");
  }
  async function buyUpgrade(id, mine) {
    const item = UPGRADES.find((u) => u.id === id);
    if (!item || item.have()) throw new Halt("Você já tem essa melhoria.");
    if ((player().gold || 0) < item.price) throw new Halt("Falta gold: " + (player().gold || 0) + " de " + item.price + ".");
    const reply = await api("store." + item.call, item.input, mine);
    if (!(Number(reply.goldDiff) < 0)) throw new Halt("Resposta inesperada da loja. Recarregue o jogo para conferir.");
    updatePlayer((prev) => {
      const next = item.gain({ ...prev, gold: (prev.gold || 0) + Number(reply.goldDiff), questLog: { ...prev.questLog, ...reply.questLogDiff } }, reply);
      return reply.nextStaminaWillBeFullAt ? { ...next, staminaWillBeFullAt: reply.nextStaminaWillBeFullAt, staminaExcessMs: (prev.staminaExcessMs || 0) + (Number(reply.staminaExcessMsDiff) || 0) } : next;
    });
    act("compra", "Comprou " + item.name + " por " + -reply.goldDiff + " de gold.");
  }
  var flag, flagB, quest, EXTRA_CAP, extra, SELL_GOLD, UPGRADES, missingUpgrades;
  var init_loja = __esm({
    "mod/src/roteiro/loja.js"() {
      init_erros();
      init_batalhas();
      init_jogo();
      init_servidor();
      init_conta();
      flag = (name) => ({ have: () => hasFlag(name), gain: (next) => ({ ...next, flags: withFlag(next.flags, name) }) });
      flagB = (name) => ({ have: () => hasFlagB(name), gain: (next) => ({ ...next, flagsB: withFlagB(next.flagsB, name) }) });
      quest = (name) => ({ have: () => !!quests()[name], gain: (next) => next });
      EXTRA_CAP = 120;
      extra = () => Number(player()?.extraStaminaPoints) || 0;
      SELL_GOLD = 5;
      UPGRADES = [
        { id: "mountainFortress", name: "Forte da Montanha", price: 1500, call: "buyMountainFortress", why: "subir o tier das criaturas", ...flag("mountainFortress") },
        { id: "daycare", name: "Creche", price: 1500, call: "buyDaycareSlot", why: "ganhar XP o dia todo sem gastar stamina", have: () => player().daycareSlots?.length >= 1, gain: (next, r) => ({ ...next, daycareSlots: [...next.daycareSlots, { id: r.nextDaycareSlotId }] }) },
        { id: "daycare2", name: "2ª vaga da creche", price: 2e3, call: "buyDaycareSlot", why: "dobrar o XP da creche", needs: () => player().daycareSlots?.length >= 1, have: () => player().daycareSlots?.length >= 2, gain: (next, r) => ({ ...next, daycareSlots: [...next.daycareSlots, { id: r.nextDaycareSlotId }] }) },
        { id: "npcTask", name: "Tasks de caça (Grizzly Adams)", price: 3e3, call: "buyNpcTask", why: "ganhar uma recompensa a cada 6 horas", ...quest("task") },
        { id: "containerSlot", name: "Mais 10 vagas no bestiário", price: 4e3, call: "buyBestiaryContainerSlots", input: { currency: "gold" }, why: "não perder criaturas", have: () => hasFlag("storeBestiaryContainer"), gain: (next, r) => ({ ...next, flags: withFlag(next.flags, "storeBestiaryContainer"), monsterContainerTierGold: next.monsterContainerTierGold + (Number(r.monsterContainerTierGoldDiff) || 0) }) },
        { id: "sandbox", name: "Sandbox", price: 3e3, call: "buySandbox", why: "testar times sem gastar stamina", ...flag("sandbox") },
        { id: "autosetup", name: "Autoconfigurar", price: 5e3, call: "buyAutosetup", why: "cumprir a quest principal", ...flag("autosetup") },
        { id: "boostedMap", name: "Mapas boostados", price: 1e4, call: "buyBoostedMap", why: "ganhar mais XP e itens", ...flag("boostedMap") },
        { id: "raids", name: "Invasões", price: 2e4, call: "buyRaids", why: "conseguir criaturas e itens exclusivos", ...flagB("raids") },
        { id: "yasir", name: "Contrato do Yasir", price: 25e3, call: "buyYasir", why: "trocar gold e poeira", ...flag("yasir") },
        { id: "monsterSqueezer", name: "Espremedor", price: 3e4, call: "buyMonsterSqueezer", why: "virar poeira as amarelas que sobram", ...flag("monsterSqueezer") },
        { id: "forge", name: "Forja", price: 5e4, call: "buyForge", why: "melhorar itens", ...flag("forge") },
        { id: "rookgaardDlc", name: "Expansão Rookgaard", price: 3e4, call: "buyRookgaardDlc", why: "abrir mapas novos", map: true, ...flag("rookgaardDlc") },
        { id: "monsterSoup", name: "Caldeirão Monstruoso", price: 15e3, call: "buyMonsterSoup", why: "recuperar o que for vendido por engano, e é a etapa seguinte da quest principal", ...flag("monsterSoup") },
        { id: "villainDlc", name: "Covil dos Vilões", price: 4e4, call: "buyVillainDlc", why: "abrir mapas novos", map: true, ...flag("villainDlc") },
        { id: "carlinDlc", name: "Maze of the Lost Souls", price: 5e4, call: "buyCarlinDlc", why: "abrir mapas novos", map: true, ...flag("carlinDlc") },
        { id: "floors", name: "Andares", price: 6e4, call: "buyFloors", why: "ganhar mais recompensa e criaturas seladas", ...flagB("floors") },
        { id: "ankDlc", name: "Ankrahmun", price: 1e5, call: "buyAnkDlc", why: "abrir uma região inteira, que também é o caminho para Edron", map: true, ...flagB("ankDlc") },
        { id: "mountainFortressB", name: "Despertar", price: 65e3, call: "buyMountainFortressB", why: "despertar criaturas", needs: () => hasFlag("mountainFortress"), ...flagB("mountainFortressB") },
        { id: "doctor", name: "Dr. Mefistófeles", price: 66666, call: "buyDoctor", why: "melhorar criaturas já despertadas; antes disso não adianta", ...flagB("doctor") },
        { id: "genie", name: "Hy'genie", price: 15e3, call: "buyGenie", why: "juntar tudo de uma vez; o bot já junta sozinho, só mais devagar", ...flag("genie") },
        { id: "plant", name: "Planta Dragão", price: 1e5, call: "buyPlant", why: "vender sozinha durante o autoplay; o bot já faz isso", ...quest("plant") },
        { id: "goto", name: "Teleporte Gnômico", price: 2e4, call: "buyGoto", why: "trocar de mapa mais rápido; o bot já faz isso", ...flagB("goto") },
        { id: "staminaCap", name: "Stamina máxima +1", get price() {
          return 100 * (extra() + 1);
        }, call: "buyExtraStaminaPoints", get why() {
          return capWhy();
        }, have: () => extra() >= EXTRA_CAP, gain: (next, r) => ({ ...next, extraStaminaPoints: extra() + (Number(r.extraStaminaPointsDiff) || 0) }) },
        { id: "staminaRefiller", name: "Refil de Stamina", price: 15e4, call: "buyStaminaRefiller", why: "beber poções sozinho; o bot já faz isso", ...flagB("staminaRefiller") }
      ];
      missingUpgrades = () => UPGRADES.filter((u) => !u.have() && (!u.needs || u.needs()));
    }
  });

  // mod/src/janelas/despertar.js
  function sealedLine(gameId) {
    const mine = sealedFor(gameId);
    if (mine.length) {
      const own = mine.filter((s) => !isGazer(s));
      const best = own.sort((a, b) => genesOf(b) - genesOf(a))[0];
      return best ? "você tem " + own.length + " selada(s), a melhor com " + genesOf(best) + "%, e usar essa custa " + big(genesOf(best) * POINT_GOLD) + " de gold" : "você não tem selada dela, mas tem Gazer, que serve";
    }
    const [spot] = sealedSpots(gameId);
    return "falta uma selada" + (spot ? ", que cai em " + roomName(spot.room.id) + (reached(spot.room.id) >= 0 ? " (você já venceu até o " + floorName(reached(spot.room.id)) + ")" : "") : "");
  }
  function target(x) {
    const { m } = x;
    const runes = usableRunes(x);
    const has = sealedFor(m.gameId).length > 0;
    const ready = !x.runes.length && !x.xp && x.tier === 4;
    const acts = make("div", "acts");
    if (runes.length) acts.append(button("btn", null, "Usar runas", () => confirmAction("Usar runas", "As runas são gastas nesta criatura. Não dá para desfazer.", runes.map((r) => r.amount + " runa(s) de " + GENE_NAMES[r.gene]), "Usar", () => {
      closeWindow("awaken");
      runQuick("Runas", (mine) => useRunes(m.id, mine)).then(openAwaken);
    })));
    if (x.xp || x.tier < 4) acts.append(button("btn", null, "Masterizar", () => openMastery(m.id)));
    if (!has && sealedSpots(m.gameId).length) acts.append(button("btn", null, "Farmar selada", () => openSealed(m.gameId)));
    return withFace(card("star-tier-awaken", speciesName(m) + " " + genesOf(m) + "%, tier " + x.tier + (ready && has ? ": PRONTA para despertar" : ""), [
      x.runes.length ? "Runas: " + x.runes.map((r) => GENE_NAMES[r.gene] + " " + r.need + " (tem " + r.have + ")").join(", ") : "Genes completos",
      x.xp ? big(x.xp) + " de XP até o nível 50" : "nível 50",
      sealedLine(m.gameId)
    ].join(". ") + ".", acts.children.length ? acts : null), m);
  }
  function awakened2({ m, missing, options }) {
    const [best] = options;
    const acts = !best && sealedSpots(m.gameId).length ? button("btn", null, "Farmar selada", () => openSealed(m.gameId)) : null;
    return withFace(card("star-tier-awaken", speciesName(m) + " despertada, " + genesOf(m) + "%", "Falta " + missing.map((x) => GENE_NAMES[x.gene] + " " + x.need).join(", ") + ". " + (best ? "Injete " + (isGazer(best.s) ? "o " + speciesName(best.s) : "a selada de " + genesOf(best.s) + "%") + " no Dr. Mefistófeles: +" + best.gain + " pontos por " + big(best.gain * POINT_GOLD) + " de gold." : "Nenhuma selada sua melhora os genes dela."), acts), m);
  }
  function openAwaken() {
    const all = reading("Despertar", () => ({ list: awakenList(), done: injections() }));
    if (!all) return;
    openPanel("awaken", "Despertar e seladas", (body) => {
      const account2 = make("div", "list");
      account2.append(make("div", "head", "Na conta"), ...NEEDED.map(([id, text]) => {
        const u = UPGRADES.find((x) => x.id === id);
        return make("div", "", u.have() ? "✓ " + text : "○ " + text + ": falta comprar, " + big(u.price) + " de gold");
      }));
      const box = make("div", "list steps");
      box.append(...all.done.map(awakened2), ...all.list.slice(0, 12).map(target));
      body.append(make("p", "", "Para passar do nível 50: tier 4 no nível 50, os 5 genes em 20 e uma criatura SELADA da mesma espécie, ou um Gazer. Shiny não entra nisso. Os genes caem para os da selada e voltam com outras seladas no Dr. Mefistófeles. O bot não desperta nem injeta sozinho, e nunca vende selada nem Gazer."), account2, box);
    });
  }
  var NEEDED, withFace;
  var init_despertar2 = __esm({
    "mod/src/janelas/despertar.js"() {
      init_andares();
      init_base();
      init_batalhar();
      init_cartao();
      init_constantes();
      init_formato();
      init_jogo();
      init_tarefas();
      init_seladas();
      init_despertar();
      init_loja();
      NEEDED = [["floors", "Andares, para as seladas caírem (do " + floorName(RED) + " para cima)"], ["mountainFortress", "Forte da Montanha"], ["mountainFortressB", "Despertar"], ["doctor", "Dr. Mefistófeles, para completar os genes depois"]];
      withFace = (row2, m) => {
        row2.replaceChild(face(m.gameId, genesOf(m), m.shiny), row2.firstChild);
        return row2;
      };
    }
  });

  // mod/src/roteiro/passos.js
  function nextSteps() {
    const p = player();
    const steps = [];
    const add = (weight, step) => steps.push({ weight, ...step });
    const gold = p.gold || 0;
    const rewards = readyRewards();
    if (rewards.length) add(100, { id: "premios", icon: "yes", title: "Pegar " + rewards.length + " recompensa" + (rewards.length > 1 ? "s" : "") + " pronta" + (rewards.length > 1 ? "s" : ""), why: rewards.map((r) => r.name).join(", ") + ". De graça.", action: { label: "Pegar", run: (mine) => claimAll(mine) } });
    const plans = masteryList();
    for (const x of plans.filter((y) => y.ready).slice(0, 3)) {
      add(95, {
        id: "tier-" + x.m.id,
        icon: "up",
        title: "Subir " + speciesName(x.m) + " para o tier " + (x.tier + 1),
        why: "Já está pronta, e as " + x.need + " cópias saem do bestiário.",
        action: { label: "Subir", text: "Estas cópias somem. Não dá para desfazer.", lines: x.copies.map((c) => speciesName(c) + " " + genesOf(c) + "%"), run: (mine) => upgradeTier(x.m.id, x.copies.map((c) => c.id), mine) }
      });
    }
    const free = slotsFree();
    if (free !== null && free < cfg.freeSlots) {
      const up = plans.filter((x) => x.ready);
      const eaten = up.reduce((sum, x) => sum + x.need, 0);
      const used = new Set(up.flatMap((x) => x.copies.map((c) => c.id)));
      const out = roomPlan(true).filter((x) => !used.has(x.m.id)).slice(0, Math.max(cfg.freeSlots - free - eaten, eaten ? 0 : 1));
      const opens = eaten + out.length;
      add(free ? 88 : 98, {
        id: "vagas",
        icon: "creature",
        title: free ? "Só " + free + " vaga(s) no bestiário" : "Bestiário cheio: o que cai se perde",
        why: opens ? "Dá para abrir " + opens + " vaga(s)" + (eaten ? ", " + eaten + " delas consumindo cópias para subir de tier." : " com as sobras que menos fazem falta.") : "Não há sobra segura para tirar. Suba tiers, ou venda à mão as criaturas que não quer.",
        ...opens ? { action: { label: "Abrir vagas", text: "O que acontece com cada uma. Não dá para desfazer:", lines: [...up.map((x) => "Subir " + speciesName(x.m) + " para o tier " + (x.tier + 1) + ", consumindo " + x.copies.map((c) => genesOf(c) + "%").join(", ")), ...out.map((x) => (x.action === "espremer" ? "Espremer (+10 de poeira): " : "Vender: ") + speciesName(x.m) + " " + genesOf(x.m) + "%, " + x.why)], run: async (mine) => {
          for (const x of up) await upgradeTier(x.m.id, x.copies.map((c) => c.id), mine);
          if (out.length) await makeRoom(slotsFree() + out.length, mine, out.length);
        } } } : {}
      });
    }
    const quick = plans.filter((x) => x.tier < 4 && x.expLeft && !bodiesMissing(x)).map((x) => ({ x, s: stonesFor(x.m.id) })).filter((y) => y.s?.full).sort((a, b) => b.x.need / b.s.amount - a.x.need / a.s.amount)[0];
    if (quick) add(84, {
      id: "pedras",
      icon: "insightstone5",
      title: quick.s.amount + " pedra(s) do saber em " + speciesName(quick.x.m),
      why: "Chega ao nível " + quick.x.cap + " na hora. As " + quick.x.need + " cópias " + ["", "cinzas", "verdes", "azuis", "roxas", "amarelas"][quick.x.rarity] + " " + (quick.x.missing ? "saem com as repetidas e dados" : "você já tem") + ", e subir o tier abre " + quick.x.need + " vagas.",
      action: { label: "Usar", text: "As pedras são gastas. Não dá para desfazer.", lines: [title(quick.x) + ": " + quick.s.amount + " de " + stock("insightStone" + quick.s.tier) + " pedras"], run: (mine) => useStones(quick.x.m.id, mine) }
    });
    const open = openSpecies();
    const strong = strongest();
    const lost = [...new Map((Array.isArray(p.soldMonsters) ? p.soldMonsters : []).filter((m) => m?.gameId && genesOf(m) !== null && (strong.has(m.gameId) || open.size && !open.has(m.gameId)) && !p.monsters.some((x) => x.gameId === m.gameId)).sort((a, b) => genesOf(a) - genesOf(b)).map((m) => [m.gameId, m])).values()].slice(0, 3);
    if (lost.length) add(81, { id: "recomprar", icon: "creature", title: "Dá para recuperar " + lost.map((m) => speciesName(m) + " " + genesOf(m) + "%").join(", "), why: "Foi vendida e você não tem outra. No jogo, o Caldeirão Monstruoso devolve por 5 vezes o que ela rendeu" + (hasFlag("monsterSoup") ? "." : ", e custa 15 mil de gold na loja.") + " Ele guarda só as últimas 100." });
    const task = taskState();
    if (task?.gameId && !task.done) {
      const spot = huntSpot(task.gameId);
      const left = task.need - task.kills;
      add(80, {
        id: "task",
        icon: "quest",
        title: "Task: " + task.name + " " + task.kills + "/" + task.need,
        why: spot ? "Melhor mapa: " + roomName(spot.room.id) + ", cerca de " + big(Math.ceil(left / spot.each) * spot.room.staminaCost) + " de stamina. Dá marca de caça, XP e 1 poção " + POTION_NAMES[task.potion] + (quests().xmas ? ", e tokens de Natal" : "") + "." : "Nenhum mapa aberto tem essa criatura.",
        ...spot ? { action: { label: "Caçar", long: true, run: (mine, status) => huntTask(status, mine) } } : {}
      });
    }
    const story2 = quests().tutorial;
    if (story2 && !story2.ready && STORY[story2.step]) {
      const runes = story2.step === 19 && stock("runeAvarice");
      add(runes ? 82 : 60, {
        id: "quest",
        icon: "quest",
        title: "Quest principal: " + STORY[story2.step],
        why: runes ? "Você tem " + runes + " runa(s) Avarenta(s), que valem 2.000 de gold cada e contam para a quest." : "É a próxima etapa.",
        ...runes ? { action: { label: "Usar " + runes, text: "As runas viram gold. Não dá para desfazer.", lines: [], run: useAvarice } } : {}
      });
    }
    const [next] = awakenList();
    if (next) {
      const name = speciesName(next.m);
      const runes = usableRunes(next);
      const sealed = sealedFor(next.m.gameId).length;
      const pending = [next.runesNeeded && next.runesNeeded + " ponto(s) de gene", next.xp && big(next.xp) + " de XP até o nível 50", next.tier < 4 && "subir do tier " + next.tier + " ao 4", !sealed && "a criatura selada da mesma espécie (cai do andar 11 para cima) ou um Gazer", !hasFlagB("mountainFortressB") && "a melhoria Despertar"].filter(Boolean);
      add(74, { id: "despertar", icon: "star-tier-awaken", title: "Despertar: " + name + " é a mais perto", why: "Está com " + genesOf(next.m) + "%. Falta " + pending.join(", ") + "." + (next.path ? " A trilha de quests do jogo pede justamente o Bear e devolve 50 mil de gold, runas, pedras e Gazers." : ""), open: "awaken" });
      if (runes.length && (next.path || next.tier >= 2) && next.runesMissing === 0) add(83, {
        id: "runas",
        icon: "rune-ar",
        title: "Deixar " + name + " com 100% de genes",
        why: "As runas que faltam você já tem: " + runes.map((r) => r.amount + " de " + GENE_NAMES[r.gene]).join(" e ") + ".",
        action: { label: "Usar runas", text: "As runas são gastas nesta criatura. Não dá para desfazer.", lines: [title({ ...next, level: globalThis.state.utils.expToCurrentLevel(next.m.exp) }), ...runes.map((r) => r.amount + " runa(s) de " + GENE_NAMES[r.gene])], run: (mine) => useRunes(next.m.id, mine) }
      });
    }
    const [best, ...after] = sequence().filter((x) => !x.blocked && !x.plan?.ready);
    if (best) {
      const step = evolveStep(best);
      add(86, { id: "evoluir", icon: "star-tier-4", ...step, why: "É a melhor para investir agora: força " + best.power + ", nº " + best.place + " do ranking. " + step.why + (after.length ? " Depois dela: " + after.slice(0, 3).map((x) => x.name).join(", ") + "." : "") });
      add(61, { id: "ranking", icon: "star-tier-4", title: "Ver a sequência completa", why: "As melhores criaturas, na ordem que rende mais nesta conta.", open: "ranking" });
    }
    const shop = missingUpgrades();
    if (shop.length) {
      const [u] = shop;
      const can2 = gold >= u.price;
      add(can2 ? 78 : 55, { id: "loja", icon: "goldpile", title: (can2 ? "Comprar " : "Juntar gold para ") + u.name + " (" + big(u.price) + ")", why: "Serve para " + u.why + "." + (can2 ? "" : " Faltam " + big(u.price - gold) + ".") + " Faltam " + shop.length + " melhorias na loja.", open: "shop" });
    }
    const teamItems = new Set([...p.monsters.map((m) => m.equipId), ...Object.values(loadTeams()).flat(2).map((x) => x.equipId)].filter(Boolean).map(String));
    const pairs = p.equips.filter((e) => teamItems.has(String(e.id)) && e.tier < 5 && forgePair(e)).sort((a, b) => a.tier - b.tier);
    const spare = spareEquips();
    const gain = spare.reduce((sum, e) => sum + dustOf(e.tier), 0);
    const [pair] = pairs;
    if (pair && hasFlag("forge") && (p.dust || 0) >= forgeCost(pair.tier)) {
      const other = forgePair(pair);
      add(77, { id: "forja", icon: "equips", title: "Melhorar " + itemName(pair), why: "Você tem o par e a poeira (" + forgeCost(pair.tier) + ").", action: { label: "Melhorar", text: "Os dois viram um T" + (pair.tier + 1) + ". Não dá para desfazer." + (other.stat !== pair.stat ? " ATENÇÃO: os atributos são diferentes, e o jogo sorteia qual fica." : ""), lines: [itemName(pair), itemName(other)], run: (mine) => forge(pair.id, other.id, mine) } });
    } else if (spare.length) add(70, {
      id: "poeira",
      icon: "dust",
      title: "Desencantar " + spare.length + " item(ns) parados: +" + gain + " de poeira",
      why: "Ninguém usa e você tem outro igual ou melhor." + (pair ? " Para melhorar " + itemName(pair) + " custa " + forgeCost(pair.tier) + ", e você tem " + (p.dust || 0) + "." : ""),
      action: { label: "Desencantar", text: "Os itens somem e viram poeira. Não dá para desfazer.", lines: spare.map((e) => itemName(e) + ": +" + dustOf(e.tier)), run: (mine) => disenchant(spare.map((e) => e.id), mine) }
    });
    if (stock("runeBlank") && gold >= BLANK_GOLD) add(50, { id: "branco", icon: "rune-blank", title: "Transformar runa em branco (" + stock("runeBlank") + ")", why: "Vira uma runa sorteada por 3.000 de gold. Pouco mais da metade das vezes sai uma runa de gene.", action: { label: "Transformar 1", text: "Gasta a runa e 3.000 de gold. O resultado é sorteado.", lines: [], run: useBlank } });
    if (task && task.points >= 2) add(48, { id: "marcas", icon: "quest", title: "Você tem " + task.points + " marcas de caça para gastar", why: "No jogo, a runa em branco custa 2 marcas e o pergaminho Special custa 1. A partir de 29 tasks abre o baú de equipamento, por 3." });
    const { xmas } = quests();
    if (xmas && Date.now() < Date.parse("2027-01-04T02:59:59Z")) {
      const left = [!xmas.gotB && "matar goblins do Grynch (" + xmas.kills + " de 2500), que dá 10 vagas no bestiário", !xmas.gotI && "vencer reis (" + (xmas.defeatedReigns?.count || 0) + " de 10)"].filter(Boolean);
      if (left.length || xmas.tokens) add(66, { id: "natal", icon: "xmas-token", title: "Natal acaba em 3 de janeiro, à meia-noite", why: "Você tem " + big(xmas.tokens) + " tokens." + (left.length ? " Falta " + left.join(" e ") + "." : "") + " Na loja do Ruprecht, a runa em branco custa 2.500 e o baú de equipamento, 3.000." });
    }
    const rooms = pendingRooms();
    const maps = loadMaps();
    const stuck = rooms.filter((r) => maps[r.id]?.v < cfg.clearChance);
    if (stuck.length) {
      const info = maps[stuck[0].id];
      add(63, { id: "travou", icon: "map", title: roomName(stuck[0].id) + " travou em " + info.v + "%", why: info.falta?.length ? "Falta: " + info.falta.join("; ") + "." : info.falta === null ? "Nem com tudo no máximo e as criaturas despertadas o bot achou um time. A posição decide; vale testar à mão." : "Em Meus mapas, o botão O que falta mostra o que melhorar.", open: "maps" });
    }
    if (rooms.length > stuck.length) add(64, { id: "fases", icon: "map", title: rooms.length - stuck.length + " fase(s) por zerar", why: "Próxima: " + roomName(rooms.find((r) => !stuck.includes(r)).id) + ". Zerar abre mapas novos.", open: "clear" });
    const learners = learnersNow();
    if (learners.length) add(62, { id: "treino", icon: "creature", title: "Treinar em grupo", why: learners.length + " criaturas ainda ganham XP. É o melhor uso da stamina quando não há task.", open: "group" });
    const { boostedMap } = contextOf("daily") || {};
    if (boostedMap?.equipId && pairs.length === 0) {
      const wanted = p.equips.find((e) => teamItems.has(String(e.id)) && e.gameId === boostedMap.equipId && e.tier < 5);
      const [spot] = wanted ? itemSpots(wanted.gameId) : [];
      if (spot?.boosted) add(68, { id: "boosted", icon: "boosted-map", title: "Boosted de hoje dá " + itemName(wanted), why: "Seu time usa esse item, e a chance hoje é maior em " + roomName(spot.room.id) + ".", open: "items" });
    }
    if (copyTiers().length === 0 && plans.some((x) => !x.expLeft && x.missing)) add(40, { id: "dados", icon: "mini-dicemanipulator", title: "Sem dados para acertar as cópias", why: "Ligue o uso de dados nas cópias ou junte mais.", open: "dice" });
    return steps.sort((a, b) => b.weight - a.weight);
  }
  var STORY;
  var init_passos = __esm({
    "mod/src/roteiro/passos.js"() {
      init_constantes();
      init_chances();
      init_itens();
      init_dados_stats();
      init_espaco();
      init_fases();
      init_times();
      init_config();
      init_formato();
      init_jogo();
      init_grupo();
      init_maestria();
      init_ranking();
      init_caca();
      init_conta();
      init_despertar();
      init_evoluir();
      init_loja();
      init_recompensas();
      STORY = {
        11: "derrotar 50 criaturas",
        12: "liberar as tasks de caça",
        13: "liberar a autoconfiguração",
        14: "liberar os mapas boostados",
        15: "assinar o contrato do Yasir",
        16: "espremer uma criatura",
        17: "liberar a forja",
        18: "liberar as invasões",
        19: "ganhar 10.000 de gold com Runas Avarentas (caem em Rookgaard)",
        20: "recuperar uma criatura no Caldeirão Monstruoso",
        21: "levar um Bear ao nível 50",
        22: "deixar um Bear com 100% de genes",
        23: "chegar aos andares vermelhos da Honeyflower Tower",
        24: "despertar um Bear",
        25: "injetar uma selada no Bear com o Dr. Mefistófeles",
        26: "injetar um Gazer em qualquer criatura"
      };
    }
  });

  // mod/src/janelas/roteiro.js
  function openPlan() {
    if (!player()) return log("Estado do jogo indisponível.", "bad");
    const steps = reading("Roteiro", nextSteps);
    if (!steps) return;
    openPanel("plan", "Roteiro", (body) => {
      const status = make("p", "", "O que mais vale a pena agora na sua conta, em ordem.");
      const box = make("div", "list steps");
      const again = () => {
        if (windows.plan) openPlan();
      };
      for (const s of steps) {
        let act2 = null;
        if (s.open) act2 = button("btn", null, "Abrir", OPEN[s.open]);
        if (s.action) act2 = button("btn", null, s.action.label, () => {
          const { long, run: run2, text, lines } = s.action;
          const start = () => (long ? launch(s.id === "evoluir" ? "masterizar" : "farmar", { name: s.title, run: (say, mine) => run2(mine, say) }) : runQuick(s.title, (mine) => run2(mine))).then(again);
          const go = () => long ? startOrSwap(s.title, start) : start();
          if (text) confirmAction(s.title, text, lines, s.action.label, go);
          else go();
        });
        box.append(card(s.icon, s.title, s.why, act2));
      }
      if (!steps.length) box.append(make("div", "off", "Tudo em dia."));
      const end = make("div", "end");
      end.append(button("btn", auto.quest ? "yes" : "quest", auto.quest ? "Quests automáticas ligadas" : "Ligar quests automáticas", () => {
        setAuto("quest", !auto.quest);
        openPlan();
      }), button("btn", "goldpile", "Loja", openShop), button("btn", "refresh", "Atualizar", openPlan));
      body.append(status, box, end);
    });
  }
  function openShop() {
    if (!player()) return log("Estado do jogo indisponível.", "bad");
    openPanel("shop", "Melhorias da loja", (body) => {
      const missing = missingUpgrades();
      const box = make("div", "list steps");
      for (const [i, u] of missing.entries()) {
        const buy = button("btn", "goldpile", big(u.price), () => confirmAction("Comprar melhoria", "Gasta " + big(u.price) + " de gold. Você tem " + big(player().gold || 0) + ". Não dá para desfazer.", [u.name + ": " + u.why], "Comprar", () => runQuick("Loja", (mine) => buyUpgrade(u.id, mine)).then(() => {
          if (windows.shop) openShop();
        })));
        buy.disabled = (player().gold || 0) < u.price;
        box.append(card(u.map ? "map" : "upgrades", i + 1 + ". " + u.name, "Serve para " + u.why + ".", buy));
      }
      if (!missing.length) box.append(make("div", "off", "Você já tem todas as melhorias que se compram com gold."));
      body.append(make("p", "", "Você tem " + big(player().gold || 0) + " de gold e " + UPGRADES.filter((u) => u.have()).length + " de " + UPGRADES.length + " melhorias. A ordem é a que mais ajuda agora. Beast Coins nunca são usadas."), box);
    });
  }
  var OPEN;
  var init_roteiro = __esm({
    "mod/src/janelas/roteiro.js"() {
      init_automaticos();
      init_base();
      init_batalhar();
      init_cartao();
      init_dados_stats2();
      init_despertar2();
      init_itens2();
      init_mapas2();
      init_ranking2();
      init_trocar();
      init_estado();
      init_formato();
      init_jogo();
      init_registro();
      init_tarefas();
      init_objetivos();
      init_loja();
      init_passos();
      OPEN = { ranking: () => openRanking(), maps: () => openMaps(), shop: () => openShop(), awaken: () => openAwaken(), group: () => openGoal("upar"), items: openItems, clear: () => openGoal("zerar"), dice: () => openDice() };
    }
  });

  // mod/src/janelas/principal.js
  function showStatus() {
    openPanel("status", "Status", (body) => {
      body.append(make("div", "list"));
    });
    refresh();
  }
  function dropdown(items, left, top, level2) {
    root.querySelectorAll(".drop").forEach((d) => {
      if (Number(d.dataset.level) >= level2) d.remove();
    });
    const drop = make("div", "drop");
    drop.dataset.level = level2;
    drop.setAttribute("role", "menu");
    for (const item of items) {
      if (!item) {
        drop.append(make("hr"));
        continue;
      }
      const [label2, action, checked, icon] = item;
      const sub = Array.isArray(action);
      const entry = make("button");
      entry.setAttribute("role", checked === void 0 ? "menuitem" : "menuitemcheckbox");
      if (checked !== void 0) entry.setAttribute("aria-checked", String(checked));
      const mark = make("span", "", icon ? null : checked ? "✓" : "");
      if (icon) mark.append(ico(icon));
      entry.append(mark, make("span", "", label2), make("span", "", sub ? "▸" : checked ? "✓" : ""));
      const openSub = () => {
        const r = entry.getBoundingClientRect();
        dropdown(action, r.right - 2, r.top - 3, level2 + 1);
      };
      entry.addEventListener("click", () => {
        if (sub) return openSub();
        closeMenu();
        action();
      });
      entry.addEventListener("pointerenter", (e) => {
        if (e.pointerType !== "mouse") return;
        if (sub) openSub();
        else root.querySelectorAll(".drop").forEach((d) => {
          if (Number(d.dataset.level) > level2) d.remove();
        });
      });
      drop.append(entry);
    }
    root.append(drop);
    place(drop, left, top);
  }
  function toggleMenu(name, button2) {
    const same2 = estado.openMenu === name;
    closeMenu();
    if (same2) return;
    estado.openMenu = name;
    button2.classList.add("open");
    const r = button2.getBoundingClientRect();
    dropdown(MENUS[name](), r.left, r.bottom, 1);
  }
  function buildMain() {
    const win = openWindow("main", "BestiaryBot NG", () => notify("sair"));
    const menu = make("div", "menu");
    for (const name of Object.keys(MENUS)) {
      const entry = make("button", "", name, () => toggleMenu(name, entry));
      entry.addEventListener("pointerenter", (e) => {
        if (e.pointerType === "mouse" && estado.openMenu && estado.openMenu !== name) toggleMenu(name, entry);
      });
      menu.append(entry);
    }
    const main = make("div", "main");
    const gauges = make("div", "gauges");
    for (const [key, icon, name] of [["stamina", "stamina", "Stamina"], ["bestiary", "creature", "Vagas no bestiário"], ["scrolls", "summonscroll1", "Pergaminhos (tipos 1 a 5)"], ["potions", "stamina1", "Poções (tipos 1 a 5)"], ["gold", "goldpile", "Gold"], ["where", "map", "Mapa aberto"]]) {
      const g = make("span");
      g.title = name;
      g.append(ico(icon), make("span", key, "-"));
      gauges.append(g);
    }
    const strip = make("div", "strip keep");
    strip.append(make("i", "led"), make("div", "off"), make("button", "btn stop", "STOP", () => stopAll(void 0, keepOnStop())));
    const box = make("div", "list log");
    box.setAttribute("role", "log");
    win.style.width = "512px";
    win.append(menu, main, strip, box, gauges);
    drawMain();
    place(win, cfg.left, cfg.top);
  }
  function home() {
    const tiles = make("div", "tiles");
    for (const [kind, icon, name, why] of GOALS) {
      const tile = button(kind === "conta" ? "big first" : "big", icon, "", () => {
        closeMenu();
        openGoal(kind);
      });
      const text = make("span");
      text.append(make("b", "", name), make("small", "", why));
      tile.append(text);
      tiles.append(tile);
    }
    const side = make("div", "side");
    for (const [icon, name, action] of [["quest", "Roteiro", openPlan], ["star-tier-4", "Melhores", openRanking], ["autoplay", "Automáticos", openAutos], ["graph", "Histórico", () => openData()]]) side.append(button("btn", icon, name, () => {
      closeMenu();
      action();
    }));
    return [make("p", "label", "Batalhar para..."), tiles, side];
  }
  function drawMain() {
    const main = windows.main?.querySelector(".main");
    if (!main) return;
    const task = current();
    if (task) main.replaceChildren(progressPanel(task, drawMain));
    else if (shown2 !== main) main.replaceChildren(...home());
    shown2 = task ? null : main;
    if (small() && !windows.main.classList.contains("rolled")) place(windows.main, 0, innerHeight);
  }
  function logLine({ level: level2, text }) {
    const [, time, rest] = /^(\d\d:\d\d:\d\d )?(.*)$/s.exec(text);
    const line = make("div", level2);
    line.append(make("time", "", time || ""), rest);
    return line;
  }
  function renderLog() {
    const box = windows.main?.querySelector(".log");
    if (!box) return;
    box.replaceChildren(...logLines.map((l) => logLine(l)));
    box.scrollTop = box.scrollHeight;
  }
  function refresh() {
    const line = windows.main?.querySelector(".strip div");
    if (!line) return;
    const board = current();
    const full = windows.main.classList.contains("rolled") || !board || !!board.ended;
    const active = [...Object.keys(auto).filter((key) => auto[key]).map((key) => SHORT2[key]), full && run.phase !== "idle" && "batalha", estado.testing ? "teste no sandbox" : full && estado.busy && estado.doing, worker && "calculando"].filter(Boolean);
    const busy = estado.busy || run.phase !== "idle";
    line.textContent = active.length ? (full ? "Ativo: " : "Ligados: ") + active.join(", ") : busy ? "Rodando" : "Parado";
    line.title = line.textContent;
    line.className = active.length || busy ? "on" : "off";
    windows.main.querySelector(".led").classList.toggle("lit", active.length > 0 || busy);
    windows.start?.redraw?.();
    showAutos();
    drawMain();
    const s = readState();
    const show = (v) => v ?? "?";
    const space = bestiary();
    const sumOf = (prefix) => [1, 2, 3, 4, 5].reduce((n, t) => n + stock(prefix + t), 0);
    const gauge = (key, text, bad) => {
      const g = windows.main.querySelector(".gauges ." + key);
      g.textContent = text;
      g.classList.toggle("bad", !!bad);
    };
    gauge("stamina", show(s?.stamina), false);
    gauge("bestiary", space ? space.have + "/" + space.size : "?", space?.full);
    gauge("scrolls", sumOf("summonScroll"), false);
    gauge("potions", sumOf("stamina"), false);
    gauge("gold", s?.gold == null ? "?" : s.gold.toLocaleString("pt-BR"), false);
    gauge("where", s?.map ?? "-", false);
    const list2 = windows.status?.querySelector(".list");
    if (!list2) return;
    list2.replaceChildren(...(!s ? ["Aguardando o estado do jogo..."] : [
      "Jogador: " + s.name + " | Gold: " + show(s.gold),
      "Stamina: " + show(s.stamina) + " | Custo do mapa: " + show(s.cost),
      "Mapa: " + show(s.map) + " | Modo: " + show(s.mode),
      "Autoplay: " + s.session + " | Batalhas: " + s.runs,
      "Poções (1 a 5): " + [1, 2, 3, 4, 5].map((t) => stock("stamina" + t)).join(" / "),
      "Pergaminhos (1 a 5): " + [1, 2, 3, 4, 5].map((t) => stock("summonScroll" + t)).join(" / "),
      "Nesta sessão: " + count.potion + " poções, " + count.fused + " fusões, " + count.scrolls + " pergaminhos",
      "Vendidas: " + count.sold + " por " + count.gold + " gold"
    ]).map((t) => make("div", "", t)));
  }
  var about, MENUS, shown2;
  var init_principal = __esm({
    "mod/src/janelas/principal.js"() {
      init_automaticos();
      init_andamento();
      init_automaticos2();
      init_batalhar();
      init_exportar();
      init_avisos();
      init_pocoes();
      init_base();
      init_configuracoes();
      init_confirmacoes();
      init_dados_stats2();
      init_historico();
      init_iniciar2();
      init_itens2();
      init_mapas2();
      init_melhor_time();
      init_ranking2();
      init_regras2();
      init_despertar2();
      init_roteiro();
      init_shiny();
      init_config();
      init_constantes();
      init_estado();
      init_jogo();
      init_registro();
      init_tarefas();
      init_objetivos();
      about = () => openPanel("about", "Sobre", (body) => {
        body.append(
          make("p", "", "BestiaryBot NG " + VERSION + ". Homenagem ao TibiaBot NG, sem ligação com ele nem com o jogo."),
          make("p", "", "Funções adaptadas do Bestiary Arena Mod Loader (TheMegafuji, MathiasBynens) e do SuperMod Loader (Muhamad), licença MIT. Ícones e retratos são os do próprio jogo."),
          make("p", "", "STOP para o objetivo e deixa ligado o que você já tinha ligado. Outro STOP desliga tudo. Os automáticos voltam desligados quando a página recarrega.")
        );
      });
      MENUS = {
        Batalhar: () => [
          ...GOALS.map(([kind, icon, name]) => [name + "...", () => openGoal(kind), void 0, icon]),
          null,
          ["Roteiro...", openPlan, void 0, "quest"],
          ["Iniciar batalha...", openStart, void 0, "fight"],
          ["Melhor time...", () => openTeams(), void 0, "autosetup"],
          ["Meus mapas...", openMaps, void 0, "boosted-map"]
        ],
        Criaturas: () => [
          ["Melhores criaturas...", openRanking, void 0, "star-tier-4"],
          ["Rodar stats (dados)...", () => openDice(), void 0, "mini-dicemanipulator"],
          ["Vender criaturas...", askSell, void 0, "goldpile"],
          ["Despertar e seladas...", openAwaken, void 0, "star-tier-awaken"],
          ["Caça a shiny...", openShiny, void 0, "shiny-star"]
        ],
        Itens: () => [
          ["Melhorar itens...", openItems, void 0, "equips"],
          ["Loja de melhorias...", openShop, void 0, "goldpile"],
          null,
          ["Beber uma poção", () => runQuick("Poção", drinkPotion), void 0, "stamina1"],
          ["Juntar pergaminhos...", askFuse, void 0, "summonscroll3"],
          ["Usar pergaminhos...", askScrolls, void 0, "summonscroll1"]
        ],
        Bot: () => [
          ["Automáticos...", openAutos, void 0, "autoplay"],
          ["O que não pode...", () => openRules(), void 0, "no"],
          ["Configurações...", () => openSettings(), void 0, "upgrades"],
          ["Dados...", () => openData(), void 0, "graph"],
          ["Status", showStatus, void 0, "monster-list"],
          null,
          ["Exportar deck...", exportDeck, void 0, "bag"],
          ["Limpar log", () => {
            logLines.length = 0;
            renderLog();
          }, void 0, "refresh"],
          ["Restaurar padrões", () => confirmAction("Restaurar padrões", "Todas as configurações voltam ao padrão. Seus dados e times guardados ficam.", [], "Restaurar", () => {
            Object.assign(cfg, defaults, { left: cfg.left, top: cfg.top });
            saveConfig();
            log("Configurações restauradas.");
          }), void 0, "upgrades"],
          null,
          ["Sobre", about, void 0, "info"],
          ["Sair", () => notify("sair"), void 0, "no"]
        ]
      };
      shown2 = null;
    }
  });

  // mod/src/inicio.js
  var require_inicio = __commonJS({
    "mod/src/inicio.js"() {
      var import_instancia_anterior = __toESM(require_instancia_anterior());
      init_automaticos();
      init_autoplay();
      init_batalhas();
      init_base();
      init_estilo();
      init_melhor_time();
      init_principal();
      init_avisos();
      init_constantes();
      init_estado();
      init_jogo();
      init_registro();
      init_objetivos();
      var onOutside = (e) => {
        if (estado.openMenu && !e.composedPath().some((n) => n.classList?.contains("drop") || n.classList?.contains("menu"))) closeMenu();
      };
      var onResize = () => {
        for (const win of Object.values(windows)) place(win, win.offsetLeft, win.offsetTop);
      };
      var timer = null;
      function tick() {
        if ((Object.values(auto).some(Boolean) || estado.busy || run.phase === "watching") && humanCheckVisible()) stopAll("Verificação humana na tela. Tudo desligado; resolva você mesmo.");
        const s = readState();
        try {
          recordBattle();
        } catch (error) {
          estado.pending = null;
          console.error("[BestiaryBot NG]", error);
        }
        watchBattle(s);
        runCare();
        runAutos(s);
        refresh();
      }
      function cleanup() {
        clearInterval(timer);
        stopOptimizer();
        estado.epoch++;
        for (const key of Object.keys(auto)) auto[key] = false;
        const s = readState();
        if (["starting", "watching"].includes(run.phase) && run.mode === "autoplay" && s && sessionActive(s)) findPause()?.click();
        if (run.control) window.AutoplayManager?.releaseControl?.(OWNER);
        Object.assign(run, { phase: "idle", control: false });
        document.removeEventListener("pointerdown", onOutside, true);
        removeEventListener("resize", onResize);
        host.remove();
        if (window.__bestiaryBotNG === handle) delete window.__bestiaryBotNG;
      }
      listen("log", renderLog);
      listen("mudou", refresh);
      listen("sair", cleanup);
      listen("batalha", () => windows.data?.redraw?.());
      listen("parou", () => {
        stopOptimizer();
        closeWindow("confirm");
      });
      var now = () => {
        const goal = estado.busy && !estado.task?.goal?.once ? estado.task?.goal ?? null : null;
        return { goal, autos: estado.busy && estado.task?.goal ? estado.task.keep : Object.keys(auto).filter((key) => auto[key]) };
      };
      var resume = ({ goal, autos }) => {
        for (const key of autos) setAuto(key, true);
        if (goal) begin(goal);
      };
      var handle = { cleanup, testes: testResults, atual: now, retomar: resume };
      window.__bestiaryBotNG = handle;
      var style = make("style", "", CSS);
      root.append(style);
      document.body.append(host);
      document.addEventListener("pointerdown", onOutside, true);
      addEventListener("resize", onResize);
      buildMain();
      log("BestiaryBot NG " + VERSION + " carregado. Tudo começa desligado.");
      timer = setInterval(tick, TICK_MS);
      refresh();
      if (typeof context !== "undefined" && context) context.exports = { cleanup };
    }
  });
  require_inicio();
})();
}
