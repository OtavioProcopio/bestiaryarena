// ==UserScript==
// @name         BestiaryBot NG
// @namespace    https://github.com/OtavioProcopio/bestiaryarena
// @version      0.36.1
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
// BestiaryBot NG 0.36.1. ARQUIVO GERADO por ferramentas/empacotar.mjs: edite mod/src/ e rode npm run build.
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
  var VERSION, HOST_ID, OWNER, STORE_KEY, TICK_MS, WAIT_MS, API_GAP_MS, POTION_GAP_MS, FUSE_RATIO, SCROLL_NAMES, DICE_NAMES, TEAM_GOALS, YES_NO, POTION_NAMES, POTION_POINTS, MAX_SELL_EXP, GENES, GENE_NAMES, GENE_ICONS, AUTO_NAMES, STOCK_NAMES, RUNE_NAMES, STAT_NAMES, LEVEL_CAPS, RARITY_NAMES, RARITY_MANY, RARITY_FROM;
  var init_constantes = __esm({
    "mod/src/nucleo/constantes.js"() {
      VERSION = "0.36.1";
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
      LEVEL_CAPS = [30, 35, 40, 45, 50, 50, 99];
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
    const find2 = (words3, valid) => {
      for (const [id, factory] of Object.entries(load2.m)) {
        const code = text(factory);
        if (!words3.every((w) => code.includes(w))) continue;
        const found = load2(id);
        if (valid(found)) return found;
      }
      return fail();
    };
    const pick = (words3, valid) => Object.values(find2(words3, (m) => Object.values(m).some(valid))).find(valid);
    const Base = pick(["this.serverPlay=", "this.spawnMonster="], (v) => typeof v === "function" && text(v).includes("this.tickEngine="));
    const World = pick(["super({...", "resolveMonster:", "resolveEquipment:"], (v) => typeof v === "function" && Object.getPrototypeOf(v) === Base);
    const rules = find2([text(utils.expToCurrentLevel)], (m) => Object.values(m).includes(utils.expToCurrentLevel));
    const maps = find2(["floorFiles:", "maxGameDurationTicks:"], (m) => Object.values(m).includes(utils.ROOMS) && typeof m.aD === "function");
    const ranks = find2(["aliveCount:", "maxTeamSize:", '"S+"'], (m) => typeof m.yk === "function" && typeof m.tE === "function");
    const tiers = find2(["sacrificeCount:", "Invalid current tier"], (m) => typeof m.DG === "function");
    const caps = [rules.nbd, rules.nb].find((v) => v?.maxByTier)?.maxByTier;
    const isAwaken = [rules.jsQ, rules.js].find((v) => typeof v === "function");
    const rarity = find2(['"rarity-5"', '"rarity-1"'], (m) => typeof m._e === "function")._e;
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
      const { hitboxes, blocked } = file.data;
      const taken = /* @__PURE__ */ new Set([...blocked || [], ...villains.map((v) => v.tileIndex)]);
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
      const pieces2 = [...place2.villains, ...team.map(({ m, e, tile }) => ({
        ...ally(m),
        tileIndex: tile,
        equip: e ? { gameId: e.gameId, tier: e.tier, stat: e.stat, id: e.id } : null
      }))].sort((a, b) => Number(b.villain) - Number(a.villain) || a.tileIndex - b.tileIndex);
      const world2 = new World({ seed, floor: place2.floor, maxDurationTicks: place2.maxTicks, perfMode: true, sandbox: true });
      let winner = null;
      let off;
      try {
        world2.setupGameMap(place2.roomId, place2.file);
        for (const piece of pieces2) world2.spawnMonster({ ...piece, genes: { ...piece.genes } }).tags.add("playerMonster");
        const foes = [...world2.grid.actors].filter((a) => a.villany.wasSpawnVillain && !a.ignoreForGameEndCondition);
        off = world2.onGameEnd.once((side) => {
          winner = side;
        });
        world2.onGameStart.publish();
        const hpOf = () => foes.reduce((sum, a) => sum + (a.hp.isAlive ? a.hp.getPercent() * a.hp.max : 0), 0);
        let hp = hpOf();
        let damage = 0;
        const measure = () => {
          const now2 = hpOf();
          if (now2 < hp) damage += hp - now2;
          hp = now2;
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
        dice: false,
        // o passo atual usa dados nas cópias
        focus: null,
        // criaturas do plano enquanto ele roda: elas e as que valem investir levam a XP. null = sem plano rodando
        species: /* @__PURE__ */ new Set(),
        // espécies que o plano está masterizando: as cópias úteis delas não saem
        withDice: /* @__PURE__ */ new Set(),
        // destas, também não saem as que os dados do plano vão rolar
        combo: null,
        // caçada que serve a vários passos: { room, steps, text }
        floorPick: null,
        // andar escolhido por você para a caçada de agora. null = o bot usa o que mais rende
        step: null,
        // passo do plano que está rodando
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
      autoStart = { potion: 0, sell: 0, open: 0 };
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
    const missing2 = Math.ceil((p.staminaWillBeFullAt - Date.now()) / 6e4);
    return Math.floor(Math.min(max, Math.max(0, max - missing2)) + Math.max(0, Number(p.staminaExcessMs) || 0) / 6e4);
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
    for (const [key, change2] of Object.entries(diff || {})) inventory[key] = Math.max(0, (inventory[key] || 0) + Number(change2 || 0));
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
    const onFloor2 = () => contextOf("board").floor ?? 0;
    if (onFloor2() !== floor) globalThis.state.board.send({ type: "setFloor", floor });
    if (onFloor2() !== floor) throw new Halt("O jogo não abriu o andar " + floor + " de " + roomName(roomId) + ".");
  }
  var contextOf, player, visible, sessionActive, stock, humanCheckVisible, findButton, findStart, findSkip, findPause, isGazer, genesOf, rarityOf, updatePlayer, FLAGS_B, hasFlagB, withFlagB, withFlag, daycareKnown, updateBoard, roomNow, openRooms, roomName, inDaycareNow, itemName;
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
      findButton = (test2) => [...document.querySelectorAll("button")].find((b) => !b.disabled && visible(b) && test2(b)) || null;
      findStart = () => findButton((b) => ["Start", "Iniciar"].includes(b.textContent.trim()));
      findSkip = () => findButton((b) => /^(Skip|Pular)\s*(\(\s*\d+\s*\))?$/.test(b.textContent.trim()));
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

  // mod/src/batalha/formacoes.js
  function noteWin(roomId, floor, setup) {
    if (!setup?.length || setup.some((b) => b.monsterId == null || !Number.isInteger(b.tileIndex))) return;
    const all = read(WINS_KEY);
    const list2 = all[roomId] || [];
    const old = list2.find((x) => x.f === floor && sameTeam(x.s, setup));
    if (old && old === list2[0] && Date.now() - old.em < FRESH) return;
    all[roomId] = [{ f: floor, s: setup, em: Date.now() }, ...list2.filter((x) => x !== old)].slice(0, PER_ROOM);
    try {
      localStorage.setItem(WINS_KEY, JSON.stringify(all));
    } catch (_) {
    }
  }
  function forgetWins() {
    try {
      localStorage.removeItem(WINS_KEY);
    } catch (_) {
    }
  }
  function knownSetups(roomId, floor = 0) {
    const ofGame = Object.entries(player()?.boardConfigs || {}).filter(([key, list2]) => (key === roomId || key.slice(0, key.lastIndexOf("-")) === roomId) && Array.isArray(list2) && list2.length).map(([key, setup]) => ({ setup, from: "salva no jogo", f: key === roomId ? 0 : Number(key.slice(key.lastIndexOf("-") + 1)) || 0 }));
    const won = [...(read(WINS_KEY)[roomId] || []).map((x) => ({ setup: x.s, from: "que já venceu aqui", f: x.f })), ...ofGame];
    const here = won.filter((x) => x.f >= floor).sort((a, b) => a.f - b.f).map((x) => ({ ...x, proven: true }));
    const below = won.filter((x) => x.f < floor).sort((a, b) => b.f - a.f);
    return [...here, ...below, ...(loadTeams()[roomId] || []).map((setup) => ({ setup, from: "já calculada" }))];
  }
  function rebuild(setup, exact = false) {
    const p = player();
    const away = new Set((p.daycareSlots || []).map((d) => String(d?.monsterId)));
    const free = p.monsters.filter((m) => genesOf(m) !== null && Number.isFinite(m.exp) && !away.has(String(m.id))).sort((a, b) => strength(b) - strength(a));
    const team = setup.map((b) => ({ m: free.find((m) => String(m.id) === String(b.monsterId)) ?? null, e: b.equipId ? p.equips.find((e) => String(e.id) === String(b.equipId)) ?? null : null, tile: b.tileIndex }));
    const taken = (m) => team.some((t) => t.m && (t.m.id === m.id || speciesName(t.m) === speciesName(m)));
    for (const [i, b] of setup.entries()) {
      if (!team[i].m && exact) return null;
      if (!team[i].m) team[i].m = free.find((m) => m.gameId === b.gameId && !taken(m)) ?? free.find((m) => !taken(m)) ?? null;
      if (b.equipId && b.equipGame && !team[i].e) team[i].e = p.equips.filter((e) => e.gameId === b.equipGame && !team.some((t) => t.e === e)).sort((x, y) => y.tier - x.tier)[0] ?? null;
    }
    return team.length && team.every((t) => t.m) ? team : null;
  }
  var TEAMS_KEY, WINS_KEY, read, loadTeams, PER_ROOM, FRESH, boardSetup, sameTeam, wonSince, strength;
  var init_formacoes = __esm({
    "mod/src/batalha/formacoes.js"() {
      init_constantes();
      init_jogo();
      TEAMS_KEY = STORE_KEY + "-times";
      WINS_KEY = STORE_KEY + "-vitorias";
      read = (key) => {
        try {
          return JSON.parse(localStorage.getItem(key)) || {};
        } catch (_) {
          return {};
        }
      };
      loadTeams = () => read(TEAMS_KEY);
      PER_ROOM = 6;
      FRESH = 6e5;
      boardSetup = () => (contextOf("board")?.boardConfig || []).filter((b) => b.type === "player").map((b) => ({ monsterId: b.databaseId, equipId: b.equipId ?? null, tileIndex: b.tileIndex, gameId: player()?.monsters?.find((m) => m.id === b.databaseId)?.gameId, ...b.equipId && { equipGame: player()?.equips?.find((e) => e.id === b.equipId)?.gameId } }));
      sameTeam = (a, b) => a.length === b.length && a.every((x) => b.some((y) => y.monsterId === x.monsterId && y.tileIndex === x.tileIndex && y.equipId === x.equipId));
      wonSince = (ms) => new Set(Object.values(read(WINS_KEY)).flat().filter((x) => Date.now() - x.em < ms).flatMap((x) => x.s.map((b) => String(b.monsterId))));
      strength = (m) => globalThis.state.utils.expToCurrentLevel(m.exp) * (100 + genesOf(m));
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

  // mod/src/nucleo/conta.js
  function tell() {
    at = Date.now();
    if (at - told < SHOW_MS) return;
    told = at;
    notify("conta");
  }
  async function counting(what, fn, { light = false } = {}) {
    if (now?.open) return fn(() => {
    });
    const mine = now = { what, part: 0, open: true };
    tell();
    try {
      return await fn((part, name) => {
        if (name) mine.what = name;
        if (!light || !series.length) mine.part = Math.max(0, Math.min(1, part));
        tell();
      });
    } finally {
      mine.open = false;
      at = Date.now();
      setTimeout(() => notify("conta"), GONE_MS + 50);
    }
  }
  function* inSeries(list2) {
    const me = { i: 0, n: list2.length };
    if (!series.length) most = 0;
    series.push(me);
    try {
      for (const [i, x] of list2.entries()) {
        me.i = i;
        if (now && !now.open) now.part = 0;
        yield [i, x];
      }
    } finally {
      series.splice(series.indexOf(me), 1);
    }
  }
  function calcNow() {
    if (!now || !now.open && Date.now() - at > GONE_MS) return null;
    const total = series.reduceRight((x, s) => (s.i + x) / s.n, now.part);
    if (series.length) most = Math.max(most, total);
    const many = series.find((s) => s.n > 1);
    return { what: now.what, percent: Math.min(99, Math.floor(100 * (series.length ? most : total))), step: many ? many.i + 1 + " de " + many.n : "" };
  }
  var SHOW_MS, GONE_MS, series, now, at, told, most, calculating;
  var init_conta = __esm({
    "mod/src/nucleo/conta.js"() {
      init_avisos();
      SHOW_MS = 150;
      GONE_MS = 600;
      series = [];
      now = null;
      at = 0;
      told = 0;
      most = 0;
      calculating = () => !!now?.open;
    }
  });

  // mod/src/batalha/notas.js
  function short(text) {
    let [a, b] = [3735928559, 1103547991];
    for (let i = 0; i < text.length; i++) {
      const c = text.charCodeAt(i);
      a = Math.imul(a ^ c, 2654435761);
      b = Math.imul(b ^ c, 1597334677);
    }
    a = Math.imul(a ^ a >>> 16, 2246822507) ^ Math.imul(b ^ b >>> 13, 3266489909);
    b = Math.imul(b ^ b >>> 16, 2246822507) ^ Math.imul(a ^ a >>> 13, 3266489909);
    return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
  }
  function shelf(name, most2) {
    let map = null;
    let timer = null;
    const version = () => String(globalThis.state?.GAME_VERSION ?? "");
    const open3 = () => {
      if (map) return map;
      try {
        const x = JSON.parse(localStorage.getItem(name));
        map = new Map(x?.v === version() ? x.list : []);
      } catch (_) {
        map = /* @__PURE__ */ new Map();
      }
      return map;
    };
    const save = () => {
      timer = null;
      try {
        localStorage.setItem(name, JSON.stringify({ v: version(), list: [...map] }));
      } catch (_) {
      }
    };
    return {
      get: (key) => open3().get(short(key)),
      set(key, value) {
        const id = short(key);
        open3().delete(id);
        map.set(id, value);
        for (const old of map.keys()) {
          if (map.size <= most2) break;
          map.delete(old);
        }
        timer ??= setTimeout(save, 400);
      },
      clear() {
        clearTimeout(timer);
        timer = null;
        map = /* @__PURE__ */ new Map();
        try {
          localStorage.removeItem(name);
        } catch (_) {
        }
      }
    };
  }
  function noteOf(key, { now: now2, fights, min }) {
    const x = notes.get(key);
    if (!x || x.at.length !== now2.length) return null;
    if (x.min === void 0 ? x.n < fights : min < x.min) return null;
    const pairs2 = now2.map((n, i) => [n, x.at[i]]);
    if (pairs2.some(([n, o]) => n.some((v, j) => v < o[j]))) return null;
    if (x.min === void 0 && x.won >= SURE) return x;
    return pairs2.every(([n, o]) => n[1] === o[1] && n[2] === o[2]) && pairs2.reduce((sum, [n, o]) => sum + n[0] - o[0], 0) < GROWN ? x : null;
  }
  function searchOf(key, weakest) {
    const x = searches.get(key);
    return x ? { teams: x.teams, fresh: Date.now() - x.em < AGAIN && x.p > weakest } : null;
  }
  function forgetNotes() {
    notes.clear();
    searches.clear();
  }
  var NOTES, SEARCHES, MOST_NOTES, MOST_SEARCHES, SURE, GROWN, AGAIN, notes, searches, keepNote, keepSearch;
  var init_notas = __esm({
    "mod/src/batalha/notas.js"() {
      init_constantes();
      NOTES = STORE_KEY + "-notas";
      SEARCHES = STORE_KEY + "-buscas";
      MOST_NOTES = 600;
      MOST_SEARCHES = 80;
      SURE = 0.9;
      GROWN = 3;
      AGAIN = 2 * 36e5;
      notes = shelf(NOTES, MOST_NOTES);
      searches = shelf(SEARCHES, MOST_SEARCHES);
      keepNote = (key, note) => notes.set(key, note);
      keepSearch = (key, teams, p) => {
        if (teams.length) searches.set(key, { teams, p, em: Date.now() });
      };
    }
  });

  // mod/src/nucleo/config.js
  function loadConfig() {
    const cfg2 = { ...defaults };
    try {
      const saved2 = JSON.parse(localStorage.getItem(STORE_KEY)) || {};
      for (const key of Object.keys(defaults)) if (typeof saved2[key] === typeof defaults[key]) cfg2[key] = saved2[key];
      if (typeof saved2.blocked === "string") {
        const off = saved2.blocked.split(",");
        const everywhere = (action) => ["livre", "upar", "masterizar", "farmar", "zerar", "conta"].every((mode) => off.includes(mode + ":" + action));
        for (const [action, key] of [["sell", "allowSell"], ["evolve", "allowEvolve"], ["squeeze", "squeezeAuto"], ["potion", "allowPotion"], ["fuse", "allowFuse"], ["open", "allowOpen"], ["care", "allowCare"]]) if (typeof saved2[key] !== "number" && everywhere(action)) cfg2[key] = 0;
      }
      if (typeof saved2.bans !== "string") {
        const bans = [];
        const limit2 = (key, action, allowed) => {
          if (Number.isInteger(saved2[key])) {
            for (let t = 1; t <= 5; t++) if (action !== "fuse" && action !== "potion" || t < 5) bans.push(action + ":tipo" + t + "=" + Number(!allowed(t, saved2[key])));
          }
        };
        limit2("potionMaxTier", "potion", (t, n) => t <= n);
        limit2("fuseMaxTier", "fuse", (t, n) => t < n);
        limit2("openTier", "open", (t, n) => t >= n);
        if (saved2.sellRare === 1) bans.push("sell:fechado=0");
        cfg2.bans = bans.join(",");
        cfg2.squeezeAuto = defaults.squeezeAuto;
      }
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
      PHONE = innerWidth <= 640 || innerHeight <= 500;
      FIELDS = {
        allow: [
          ["allowSell", "Vender as sobras", 1, 0, 1],
          ["allowEvolve", "Consumir cópias para subir o tier", 1, 0, 1],
          ["squeezeAuto", "Espremer amarelas", 0, 0, 1],
          ["allowPotion", "Beber poção de stamina", 1, 0, 1],
          ["allowFuse", "Juntar pergaminhos", 1, 0, 1],
          ["allowOpen", "Abrir pergaminhos", 1, 0, 1],
          ["allowCare", "Cuidar da creche", 1, 0, 1]
        ],
        potion: [
          ["potionBelow", "Beber quando a stamina for menor que", 30, 1, 360],
          ["potionKeep", "Guardar de cada tipo", 5, 0, 99999],
          ["supremeLeft", "Supreme que ainda posso usar", 0, 0, 999],
          ["potionLimit", "Máximo de poções por ativação", 10, 1, 1e3]
        ],
        fuse: [
          ["fuseKeep", "Guardar de cada tipo", 0, 0, 99999]
        ],
        scroll: [
          ["scrollTier", "Tipo do pergaminho", 1, 1, 5],
          ["scrollCount", "Quantos usar", 5, 1, 500],
          ["openMax", "Máximo aberto por ativação", 30, 1, 1e3]
        ],
        sell: [
          ["sellAt", "Só vender com o bestiário a partir de (% ocupado)", 90, 0, 100],
          ["sellBelow", "Enquanto não enche, só sai com genes abaixo de (%)", 50, 1, 100],
          ["sellKeep", "Guardar as melhores de cada espécie", 1, 0, 999],
          ["freeSlots", "Deixar vagas livres no bestiário", 5, 0, 50],
          ["sellLimit", "Máximo de vendas por ativação", 50, 1, 1e3],
          ["protectGenes", "Nunca vender nem consumir com genes a partir de (%)", 90, 50, 101]
        ],
        shiny: [
          ["shinyMax", "Máximo de pergaminhos por ativação", 50, 1, 500]
        ],
        battle: [
          ["battleMax", "Máximo de batalhas (autoplay)", 20, 1, 1e3],
          ["battleReserve", "Reserva de stamina", 0, 0, 9999],
          ["skip", "Pular as batalhas (2 de stamina cada)", 0, 0, 1],
          ["skipPotions", "Pulando: máximo de poções cada vez que você começa", 10, 0, 999]
        ],
        clear: [
          ["climbTo", "Subir a porcentagem até o andar", 15, 1, 15],
          ["clearChance", "Só tentar se vencer pelo menos (%)", 60, 10, 100],
          ["clearTries", "Tentativas por fase", 3, 1, 20],
          ["clearBattles", "Máximo de batalhas por ativação", 15, 1, 200]
        ],
        account: [
          ["accountRarity", "Vale investir em criaturas a partir da cor", 5, 2, 5],
          ["accountBattles", "Máximo de batalhas cada vez que você começa", 300, 1, 5e3],
          ["queueRefill", "Quando a fila acabar, o bot põe mais coisas sozinho", 0, 0, 1]
        ],
        master: [
          ["masterChance", "Só treinar onde vence pelo menos (%)", 85, 10, 100],
          ["copyChance", "Para juntar cópias, aceitar a partir de (%)", 60, 10, 100]
        ],
        dice: [
          ["diceCopyTier", "Nas cópias, gastar dados até o tipo", 1, 1, 5],
          ["diceMax", "Máximo de dados por ativação", 100, 1, 5e3]
        ],
        screen: [
          ["slotPercent", "Mostrar no slot a porcentagem do nível", 1, 0, 1]
        ],
        care: [
          ["careSwap", "Trocar por outra quando chegar ao máximo", 1, 0, 1]
        ],
        team: [
          ["teamSeconds", "Segundos procurando o melhor time", PHONE ? 90 : 40, 1, 600]
        ]
      };
      CHOICES = { skip: YES_NO, slotPercent: YES_NO, scrollTier: SCROLL_NAMES, allowSell: YES_NO, allowEvolve: YES_NO, allowPotion: YES_NO, allowFuse: YES_NO, allowOpen: YES_NO, allowCare: YES_NO, queueRefill: YES_NO, careSwap: YES_NO, squeezeAuto: YES_NO, diceCopyTier: DICE_NAMES, accountRarity: RARITY_MANY };
      defaults = { sellNever: "", bans: "", mains: "", spares: "", noRooms: "", scrollWanted: "", left: 80, top: PHONE ? 99999 : 80, rolled: Number(PHONE), panel: 1, nubLeft: 0, nubY: 620, tab: "cacar", huntRoom: "", huntAt: -1, huntTeam: "xp", huntWho: "", huntOnly: 0, huntAmount: 0, textSize: 0, planDice: 0, herdShow: "evoluindo" };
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

  // mod/src/nucleo/registro.js
  function log(text, level2, quiet2 = false) {
    const time = (/* @__PURE__ */ new Date()).toTimeString().slice(0, 8);
    const last5 = logLines.at(-1);
    if (last5 && last5.what === text) Object.assign(last5, { text: time + " " + text, times: last5.times + 1 });
    else logLines.push({ what: text, text: time + " " + text, level: level2 || "", times: 1, quiet: quiet2 });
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
  async function runQuick(name, fn, { auto: auto3 = false } = {}) {
    const mine = estado.epoch;
    while (estado.quick) {
      await sleep(200);
      if (mine !== estado.epoch) return false;
    }
    estado.quick = true;
    try {
      if (!player()) throw new Halt("Estado do jogo indisponível.");
      await fn(auto3 ? mine : { epoch: mine, byHand: true });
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
    await quiet(mine);
    estado.quick = true;
    try {
      return await fn();
    } finally {
      estado.quick = false;
    }
  }
  async function quiet(mine) {
    while (estado.quick) {
      await sleep(200);
      checkEpoch(mine);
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
    const task2 = estado.task = { name, epoch: mine, began: Date.now(), count: { ...count }, say: "", ...extra2 };
    const end = (ok, why) => {
      task2.ended = { ok, why, at: Date.now(), count: { ...count } };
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
  async function waitFor(test2, ms, mine) {
    for (const end = Date.now() + ms; Date.now() < end; ) {
      checkEpoch(mine);
      if (test2()) return true;
      await sleep(100);
    }
    return false;
  }
  var battleCap, sleep, checkEpoch, herdFree, sparesFree, pause;
  var init_tarefas = __esm({
    "mod/src/nucleo/tarefas.js"() {
      init_conta();
      init_erros();
      init_avisos();
      init_estado();
      init_jogo();
      init_registro();
      battleCap = () => estado.focus ? Infinity : 60;
      sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
      checkEpoch = (mine) => {
        if ((mine?.epoch ?? mine) !== estado.epoch) throw new Halt("Parado.");
      };
      herdFree = () => !estado.busy || run.phase !== "idle";
      sparesFree = () => herdFree() || calculating();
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
    forgetNotes();
  }
  function tallyOf(all) {
    const won = all.filter((f) => f.won);
    return {
      n: all.length,
      won: won.length / all.length,
      rank: won.length ? Math.min(...won.map((f) => f.rank)) : 0,
      ticks: won.length ? Math.round(won.reduce((sum, f) => sum + f.ticks, 0) / won.length) : null,
      left: all.reduce((sum, f) => sum + f.foesLeft, 0) / all.length
    };
  }
  async function rateTeam(roomId, team, mine, fights = FINAL_SEEDS, floor = 0, min = 0) {
    const sim = engine();
    const place2 = sim.arena(roomId, floor);
    const key = [roomId, floor, place2.villains.map((v) => v.gameId + ":" + v.tileIndex + ":" + v.level), ...team.map((x) => [x.m.id, x.e ? x.e.id + ":" + x.e.tier : "", x.tile].join("/")).sort()].join("|");
    const now2 = [...team].sort((a, b) => String(a.m.id) < String(b.m.id) ? -1 : 1).map(({ m }) => [globalThis.state.utils.expToCurrentLevel(m.exp), m.tier ?? 0, genesOf(m)]);
    const old = noteOf(key, { now: now2, fights, min });
    if (old) return described(team, old);
    const all = [];
    const lose = Math.floor(fights * (100 - min) / 100);
    await counting("Testando o time em " + roomName(roomId) + onFloor(floor), async (report) => {
      for (let i = 0; i < fights && all.filter((f) => !f.won).length <= lose; i++) {
        if (i % 2 === 0) {
          report(i / fights);
          await pause();
          checkEpoch(mine);
        }
        all.push(sim.fight(place2, team, randomSeed()));
      }
    }, { light: true });
    keepNote(key, { ...tallyOf(all), at: now2, ...all.length < fights && { min } });
    return summary(team, all);
  }
  async function search(roomId, goal, onProgress, mine, { seconds = cfg.teamSeconds, must: wanted = null, only: only2 = false, quick = false, learners = null, deck = null, starts = [], floor = 0, enough: enough2 = null }, report) {
    const musts = [].concat(wanted ?? []);
    const must = musts.length > 0;
    const sim = engine();
    const p = deck ? { ...player(), ...deck } : player();
    const place2 = sim.arena(roomId, floor);
    const inDaycare = new Set((p.daycareSlots || []).map((d) => String(d?.monsterId)));
    const strongest2 = /* @__PURE__ */ new Map();
    for (const m of p.monsters) {
      if (genesOf(m) === null || !Number.isFinite(m.exp) || inDaycare.has(String(m.id))) continue;
      const power2 = (x) => globalThis.state.utils.expToCurrentLevel(x.exp) * (100 + genesOf(x));
      const name = speciesName(m).replace("Barrel ", "");
      if (!strongest2.has(name) || power2(m) > power2(strongest2.get(name))) strongest2.set(name, m);
    }
    if (learners) {
      for (const m of [...learners.keys()].reverse().map((id) => p.monsters.find((x) => x.id === id))) if (m && !inDaycare.has(String(m.id))) strongest2.set(speciesName(m).replace("Barrel ", ""), m);
    }
    for (const m of musts) strongest2.set(speciesName(m).replace("Barrel ", ""), m);
    const creatures = only2 && must ? musts : [...strongest2.values()];
    const students = learners ? creatures.filter((m) => learners.has(m.id)) : [];
    const items = [null, ...new Map(p.equips.map((e) => [e.gameId + "|" + e.tier + "|" + e.stat, e])).values()];
    if (musts.length > place2.maxTeam) throw new Halt("Neste mapa cabem " + place2.maxTeam + " criaturas. Tire " + (musts.length - place2.maxTeam) + ".");
    if (!creatures.length || !place2.tiles.length) throw new Halt("Não há criaturas ou casas livres para calcular.");
    const any = (list2) => list2[Math.floor(Math.random() * list2.length)];
    const legal = (t) => t.length > 0 && musts.every((m) => t.some((x) => x.m === m)) && t.length <= place2.maxTeam && (!only2 || t.length === musts.length) && new Set(t.map((x) => x.m)).size === t.length && new Set(t.map((x) => x.tile)).size === t.length && new Set(t.map((x) => x.e).filter(Boolean)).size === t.filter((x) => x.e).length;
    const anyone = () => students.length && Math.random() < 0.7 ? any(students) : likely();
    const weights = creatures.map((m) => globalThis.state.utils.expToCurrentLevel(m.exp) ** 3);
    const weight = weights.reduce((a, b) => a + b, 0);
    function likely() {
      let x = Math.random() * weight;
      return creatures.find((_, i) => (x -= weights[i]) <= 0) ?? creatures[0];
    }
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
        else if (kind < 0.55) {
          if (!musts.includes(a.m)) a.m = anyone();
        } else if (kind < 0.75) a.e = any(items);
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
    let improved = Date.now();
    const group = (t) => t.map((x) => x.m.id).sort().join("+");
    const keyOf4 = (t) => t.map((x) => x.m.id + "/" + (x.e?.id ?? "") + "/" + x.tile).sort().join("+");
    const tried = /* @__PURE__ */ new Set();
    async function consider(team) {
      if (!legal(team) || tried.has(keyOf4(team))) return;
      tried.add(keyOf4(team));
      const first = await score(team, seeds.slice(0, 1));
      const bar = best.find((x) => x.group === group(team))?.points ?? (best.length < KEEP ? -1 : best[best.length - 1].points);
      if (first.points < bar - CLOSE) return;
      let { points, all } = await score(team, seeds.slice(0, SCREEN_SEEDS));
      if (points <= bar) return;
      if (all.every((f) => f.won)) ({ points } = await score(team, seeds));
      if (points <= bar) return;
      if (!(points <= best[0]?.points)) improved = Date.now();
      best = [...best.filter((x) => x.group !== group(team)), { team, points, group: group(team) }].sort((a, b) => b.points - a.points).slice(0, KEEP);
    }
    const byId = (list2, id) => list2.find((x) => String(x.id) === String(id));
    const given = [];
    for (const setup of [roomNow()?.id === roomId ? boardSetup() : [], ...knownSetups(roomId, floor).map((x) => x.setup), ...starts]) {
      const team = setup.map((b) => ({ m: byId(p.monsters, b.monsterId), e: b.equipId ? byId(p.equips, b.equipId) ?? null : null, tile: b.tileIndex }));
      if (team.length && team.every((x) => x.m && !inDaycare.has(String(x.m.id)) && place2.tiles.includes(x.tile))) {
        await consider(team);
        if (starts.includes(setup) && legal(team)) given.push({ team });
      }
    }
    const begin = Date.now();
    const limit2 = seconds * 1e3;
    const winning = learners ? 200 : 1e3;
    const settledDown = () => best[0]?.points >= winning && Date.now() - improved > limit2 * STALE;
    const tell2 = (part) => {
      report(part);
      onProgress(Math.min(99, Math.floor(100 * part)), fights);
    };
    while (Date.now() - begin < limit2 && !(best.length && enough2?.()) && !(quick && settledDown()) && !(quick === true && best[0]?.points >= (learners ? 200 + 800 * Math.min(1, students.length / place2.maxTeam) : 1e3))) {
      const wild = !best.length || Math.random() < (Date.now() - begin < limit2 / 5 ? 0.6 : 0.08);
      const team = wild ? Array.from({ length: Math.min(place2.maxTeam, creatures.length) }, (_, i) => musts[i] ? { ...fresh(), m: musts[i] } : fresh()) : mutate(best[Math.floor(Math.random() ** 2 * best.length)].team);
      await consider(team);
      if (performance.now() > sliceEnd) {
        await pause();
        checkEpoch(mine);
        sliceEnd = performance.now() + 12;
      }
      tell2(PROOF_FROM * Math.min(1, (Date.now() - begin) / limit2));
    }
    const finalSeeds = Array.from({ length: FINAL_SEEDS }, randomSeed);
    const checked = [];
    const last5 = [...best.slice(0, floor ? 12 : 6), ...given.filter((x) => !best.some((y) => keyOf4(y.team) === keyOf4(x.team)))];
    for (const { team } of last5) {
      tell2(PROOF_FROM + (1 - PROOF_FROM) * checked.length / last5.length);
      checked.push({ team, ...await score(team, finalSeeds) });
    }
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
  var SEARCH_GOALS, SCREEN_SEEDS, CLOSE, STALE, RACE_SEEDS, MAPS_KEY, loadMaps, STRONGER, settled, forceNow, FINAL_SEEDS, randomSeed, summary, described, PROOF_FROM, KNOWN_GOOD, MOST_KNOWN, readyTeam, hopeless, onFloor, searchTeams, askedOf, setupOf, percentOf;
  var init_times = __esm({
    "mod/src/batalha/times.js"() {
      init_conta();
      init_erros();
      init_formacoes();
      init_motor();
      init_notas();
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
      CLOSE = 25;
      STALE = 0.2;
      RACE_SEEDS = 12;
      MAPS_KEY = STORE_KEY + "-mapas";
      loadMaps = () => {
        try {
          return JSON.parse(localStorage.getItem(MAPS_KEY)) || {};
        } catch (_) {
          return {};
        }
      };
      STRONGER = 30;
      settled = (roomId) => {
        const p = loadMaps()[roomId]?.p;
        return Number.isFinite(p) && power() - p < STRONGER;
      };
      forceNow = () => Math.floor(power() / STRONGER);
      FINAL_SEEDS = 20;
      randomSeed = () => Math.floor(Math.random() * 2147483647);
      summary = (team, all) => described(team, tallyOf(all));
      described = (team, x) => ({
        pecas: team,
        vitoria: x.won,
        rank: x.rank,
        ticks: x.ticks,
        sobra: x.left,
        casas: team.map((x2) => x2.tile),
        presas: 0,
        criaturas: team.map(({ m, e }) => ({
          id: m.id,
          nome: speciesName(m),
          nivel: globalThis.state.utils.expToCurrentLevel(m.exp),
          genes: genesOf(m),
          item: e ? { id: e.id, nome: globalThis.state.utils.getEquipment(e.gameId).metadata.name, tier: e.tier, atributo: e.stat } : null
        }))
      });
      PROOF_FROM = 0.9;
      KNOWN_GOOD = 90;
      MOST_KNOWN = 8;
      readyTeam = (roomId, mine, { floor = 0, min = 0 } = {}) => counting("Conferindo os times de " + roomName(roomId) + onFloor(floor), async (report) => {
        const place2 = engine().arena(roomId, floor);
        const tried = /* @__PURE__ */ new Set();
        let best = null;
        for (const { setup, from, proven } of knownSetups(roomId, floor)) {
          const team = rebuild(setup);
          if (!team || team.length > place2.maxTeam || !team.every((x) => place2.tiles.includes(x.tile)) || new Set(team.map((x) => x.m.gameId)).size < team.length) continue;
          const key = team.map((x) => x.m.id + "/" + (x.e?.id ?? "") + "/" + x.tile).sort().join();
          if (tried.has(key)) continue;
          report(tried.size / MOST_KNOWN);
          tried.add(key);
          const now2 = { ...await rateTeam(roomId, team, mine, FINAL_SEEDS, floor, min), from };
          if (percentOf(now2) >= (proven && min ? min : Math.max(min, KNOWN_GOOD))) return now2;
          if (percentOf(now2) >= min && (!best || now2.vitoria > best.vitoria)) best = now2;
          if (tried.size >= MOST_KNOWN) break;
        }
        return best;
      }, { light: true });
      hopeless = (roomId, min) => settled(roomId) && loadMaps()[roomId].v < min - 10;
      onFloor = (floor) => floor ? ", dificuldade " + (100 + 20 * floor) + "%" : "";
      searchTeams = (roomId, goal, onProgress, mine, opts = {}) => counting(opts.label ?? "Procurando time em " + roomName(roomId) + onFloor(opts.floor), async (report) => {
        const key = opts.quick && !opts.deck ? askedOf(roomId, goal, opts) : null;
        const old = key && searchOf(key, power() - STRONGER);
        const teams = [];
        for (const setup of old?.teams ?? []) {
          const team = rebuild(setup, true);
          if (team) teams.push(await rateTeam(roomId, team, mine, FINAL_SEEDS, opts.floor));
        }
        if (!opts.again && teams.length && (old.fresh || percentOf(teams[0]) >= KNOWN_GOOD)) return { fights: 0, maxRank: 2 * engine().arena(roomId, opts.floor).maxTeam - 1, teams };
        const found = await search(roomId, goal, onProgress, mine, { ...opts, starts: [...opts.starts ?? [], ...teams.map(setupOf)] }, report);
        if (key) keepSearch(key, found.teams.map(setupOf), power());
        return found;
      });
      askedOf = (roomId, goal, { floor = 0, must, only: only2 = false, learners }) => [
        roomId,
        goal,
        floor,
        Number(only2),
        [].concat(must ?? []).map((m) => m.id + ":" + Math.floor(globalThis.state.utils.expToCurrentLevel(m.exp) / 5) + ":" + (m.tier ?? 0)).sort().join("+"),
        learners ? [...learners.keys()].sort().join("+") : ""
      ].join("|");
      setupOf = (team) => team.pecas.map(({ m, e, tile }) => ({ monsterId: m.id, equipId: e?.id ?? null, tileIndex: tile }));
      percentOf = (team) => Math.round(team.vitoria * 100);
    }
  });

  // mod/src/batalha/memoria.js
  function remember(key, roomId, team, sign, info = {}) {
    const setup = team.criaturas.map((c, i) => ({ monsterId: c.id, equipId: c.item?.id ?? null, equipGame: team.pecas[i].e?.gameId, tileIndex: team.casas[i] }));
    const all = { ...load(), [key]: { roomId, setup, sign, info, em: Date.now() } };
    const kept2 = Object.entries(all).sort((a, b) => b[1].em - a[1].em).slice(0, MOST);
    try {
      localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(kept2)));
    } catch (_) {
    }
  }
  async function recall(key, min, mine) {
    const x = load()[key];
    const room = x && !x.no && openRooms().find((r) => r.id === x.roomId);
    if (!room) return null;
    const team = rebuild(x.setup);
    if (!team) return null;
    const now2 = await rateTeam(room.id, team, mine, FINAL_SEEDS, x.info?.floor ?? 0, min - SLACK);
    return percentOf(now2) >= min - SLACK ? { room, team: now2, sign: x.sign, info: x.info } : null;
  }
  function giveUp(key, roomId, sign) {
    try {
      localStorage.setItem(KEY, JSON.stringify({ ...load(), [key]: { roomId, setup: [], sign, no: 1, em: Date.now() } }));
    } catch (_) {
    }
  }
  function forgetAll() {
    try {
      localStorage.removeItem(KEY);
    } catch (_) {
    }
    forgetMaps();
    forgetWins();
  }
  var KEY, MOST, load, world, SLACK, setupsOf, NO_FOR, gaveUp, lastTrained, savedItems;
  var init_memoria = __esm({
    "mod/src/batalha/memoria.js"() {
      init_constantes();
      init_jogo();
      init_formacoes();
      init_times();
      KEY = STORE_KEY + "-treinos";
      MOST = 100;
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
      NO_FOR = 6 * 36e5;
      gaveUp = (key, sign) => {
        const x = load()[key];
        return !!x?.no && x.sign === sign && Date.now() - x.em < NO_FOR;
      };
      lastTrained = () => new Set(Object.entries(load()).filter(([key, x]) => !x.no && !/^(grupo|quase):/.test(key)).sort((a, b) => b[1].em - a[1].em).slice(0, 3).flatMap(([, x]) => x.setup.map((b) => String(b.monsterId))));
      savedItems = () => Object.values(load()).flatMap((x) => x.setup.map((b) => String(b.equipId)));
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
      estado.pending = { seed: res.seed, screen, team: boardSetup(), cost: Number(room?.floorRules?.[screen.floor ?? 0]?.staminaCost ?? room?.staminaCost) || 0, boosted: contextOf("daily")?.boostedMap?.roomId === screen.roomId };
    }
    const ended = board.openRewards === true || ["victory", "defeat"].includes(contextOf("gameTimer")?.state) || !board.gameStarted && board.mode === "autoplay";
    if (estado.pending && ended) commitBattle();
  }
  function commitBattle() {
    const { seed, screen, cost, boosted: boosted2, team } = estado.pending;
    estado.pending = null;
    tally.fights++;
    if (screen.victory) {
      tally.wins++;
      noteWin(screen.roomId, screen.floor ?? 0, team);
    }
    const drop = screen.victory && screen.monsterDrop ? screen.monsterDrop : null;
    const genes = drop?.genes ? genesOf(drop.genes) : null;
    data.batalhas.push({
      k: seed,
      t: Date.now(),
      m: screen.roomId,
      f: screen.floor ?? 0,
      b: boosted2 ? 1 : 0,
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
    const where2 = roomName(screen.roomId) + (boosted2 ? " (boosted)" : "");
    if (drop?.shiny) log("SHINY! Caiu " + speciesName(drop) + " shiny " + (genes ?? "?") + "% em " + where2 + "!", "good");
    const equip = screen.victory && screen.equipDrop;
    const got = [
      "+" + big(screen.expReward || 0) + " de XP",
      screen.loot?.goldAmount && screen.loot.goldAmount + " gold",
      drop && "criatura " + creatureText({ ...drop, ...drop.genes, tier: drop.tier ?? 0 }),
      equip && "item " + itemName(equip),
      ...(screen.loot?.droppedItems || []).map((x) => stockText(x.tooltipKey ?? "?", x.amount ?? 1, x.rarityLevel))
    ].filter(Boolean);
    if (screen.victory) log("Venceu " + where2 + ": " + got.join(", ") + ".", genes >= 70 || equip ? "good" : "");
    else log("Perdeu em " + where2 + ".", "warn");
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
      init_formacoes();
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
          const saved2 = JSON.parse(localStorage.getItem(DATA_KEY));
          if (Array.isArray(saved2?.batalhas) && Array.isArray(saved2?.eventos)) return { batalhas: saved2.batalhas, eventos: saved2.eventos };
        } catch (_) {
        }
        return { batalhas: [], eventos: [] };
      })();
      tally = { fights: 0, wins: 0 };
    }
  });

  // mod/src/nucleo/principais.js
  function chosenMain(gameId) {
    const id = pairs().get(String(gameId));
    return id && player()?.monsters.find((m) => String(m.id) === id && m.gameId === gameId && !((m.tier ?? 0) > 4)) || null;
  }
  function spareFree(m) {
    const s = readState();
    return isSpare(m) && !isMain(m) && !inDaycareNow(m.id) && !(s && (s.fighting || sessionActive(s)));
  }
  function setMain(m) {
    cfg.mains = [...pairs().set(String(m.gameId), String(m.id))].map((x) => x.join("=")).join(",");
    setSpare(m.id, false);
  }
  function setSpare(id, on) {
    const have2 = new Set(player().monsters.map((m) => String(m.id)));
    cfg.spares = [.../* @__PURE__ */ new Set([...words(cfg.spares).filter((x) => x !== String(id) && have2.has(x)), ...on ? [String(id)] : []])].join(",");
    saveConfig();
  }
  function backTo(was) {
    Object.assign(cfg, was);
    saveConfig();
  }
  var words, pairs, isMain, isSpare, mainsNow;
  var init_principais = __esm({
    "mod/src/nucleo/principais.js"() {
      init_config();
      init_jogo();
      words = (text) => text.split(",").filter(Boolean);
      pairs = () => new Map(words(cfg.mains).map((x) => x.split("=")));
      isMain = (m) => chosenMain(m.gameId)?.id === m.id;
      isSpare = (m) => words(cfg.spares).includes(String(m.id));
      mainsNow = () => ({ mains: cfg.mains, spares: cfg.spares });
    }
  });

  // mod/src/nucleo/proibicoes.js
  function banned(action, key) {
    const value = saved().get(action + ":" + key);
    return value === void 0 ? !!BANS[action].list.find((x) => x[0] === key)?.[2] : value === "1";
  }
  function setBan(action, key, on) {
    const all = saved().set(action + ":" + key, on ? "1" : "0");
    cfg.bans = [...all].map((x) => x.join("=")).join(",");
    saveConfig();
  }
  function colorBanned(action, m) {
    const genes = m ? genesOf(m) : null;
    if (action === "care" && m?.shiny) return false;
    if (genes === null) return true;
    const color = COLORS[Math.max(1, rarityOf(genes)) - 1];
    return BANS[action].list.some((x) => x[0] === color) && banned(action, color);
  }
  var COLORS, colors, SCROLLS, BANS, saved, OLD, trained, offRooms, mayHunt, huntRooms;
  var init_proibicoes = __esm({
    "mod/src/nucleo/proibicoes.js"() {
      init_config();
      init_constantes();
      init_jogo();
      COLORS = ["cinza", "verde", "azul", "roxa", "amarela"];
      colors = (on) => COLORS.map((c, i) => [c, c === "azul" ? "Azuis" : c[0].toUpperCase() + c.slice(1) + "s", Number(on.includes(c)), i + 1]);
      SCROLLS = (on) => [1, 2, 3, 4].map((t) => ["tipo" + t, SCROLL_NAMES[t], on]);
      BANS = {
        sell: {
          allow: "allowSell",
          icon: "goldpile",
          name: "Vender",
          ban: "Nunca vender",
          list: [
            ...colors(["roxa", "amarela"]),
            ["fechado", "As que nenhum mapa aberto dá", 1],
            ["copia", "Cópias que servem para as amarelas, as shiny e as da fila", 1],
            ["copiaOutras", "Cópias que servem para as outras", 0],
            ["treinada", "As que passaram do nível 10", 1],
            ["forte", "As das 20 espécies mais fortes", 0]
          ],
          species: "sellNever",
          always: "Shiny, trancada, selada, equipada, em time, na creche e a melhor de cada espécie também nunca saem."
        },
        squeeze: {
          allow: "squeezeAuto",
          icon: "dust",
          name: "Espremer amarelas",
          ban: "Nunca espremer",
          list: [["tier", "De espécie que ainda não chegou ao tier 4", 1], ["fechado", "As que nenhum mapa aberto dá", 1], ["forte", "As das 20 espécies mais fortes", 0]],
          always: "Só quando falta vaga, e nunca a melhor da espécie."
        },
        evolve: {
          allow: "allowEvolve",
          icon: "up",
          name: "Consumir cópias para subir o tier",
          ban: "Nunca consumir",
          list: [...colors([]).slice(1), ["fechado", "As que nenhum mapa aberto dá", 0], ["treinada", "As que passaram do nível 10", 0]],
          always: "Shiny, trancada, equipada, em time ou na creche nunca são consumidas."
        },
        dice: {
          icon: "mini-dicemanipulator",
          name: "Usar dados",
          ban: "Nunca rolar",
          list: colors(["roxa", "amarela"]),
          always: "Só saem num passo de masterizar em que você ligar os dados, e nunca na principal."
        },
        potion: {
          allow: "allowPotion",
          icon: "stamina3",
          name: "Beber poção",
          ban: "Nunca beber",
          list: [1, 2, 3, 4].map((t) => ["tipo" + t, POTION_NAMES[t], Number(t > 3)]),
          always: "Supreme só sai se você liberar a quantidade nos ajustes."
        },
        fuse: { allow: "allowFuse", icon: "summonscroll3", name: "Juntar pergaminhos", ban: "Nunca juntar", list: SCROLLS(0) },
        open: { allow: "allowOpen", icon: "summonscroll5", name: "Abrir pergaminhos", ban: "Nunca abrir", list: [...SCROLLS(1), ["tipo5", SCROLL_NAMES[5], 0]] },
        care: { allow: "allowCare", icon: "daycare", name: "Cuidar da creche", ban: "Nunca colocar", list: colors([]) },
        hunt: { icon: "fight", name: "Escolher onde caçar", ban: "Nunca ir sozinho a", list: [["boosted", "O mapa boosted", 0], ["alto", "Andares acima do que você já venceu", 0]], rooms: "noRooms", always: "Vale quando o bot escolhe. O mapa que você escolher ele sempre usa." }
      };
      saved = () => new Map(cfg.bans.split(",").filter(Boolean).map((x) => x.split("=")));
      OLD = 10;
      trained = (m) => globalThis.state.utils.expToCurrentLevel(m.exp) > OLD;
      offRooms = () => new Set(cfg.noRooms.split(",").filter(Boolean));
      mayHunt = (roomId) => !offRooms().has(roomId) && !(banned("hunt", "boosted") && contextOf("daily")?.boostedMap?.roomId === roomId);
      huntRooms = () => openRooms().filter((r) => mayHunt(r.id));
    }
  });

  // mod/src/nucleo/regras.js
  function guard(procedure, json, byHand) {
    if (byHand || FREE.test(procedure)) return;
    if (!SPENDS[procedure]) throw new Halt("Isto só pode ser feito quando você clica. Não gastei nada.");
    const action = SPENDS[procedure](json);
    if (action && !can(action)) throw new Halt(action === "dice" ? "Dados só saem num passo de masterizar em que você escolheu usar. Não gastei nada." : "Você não deixou o bot " + ACTIONS[action] + ". Não gastei nada. Isso muda nas Configurações.");
    for (const id of USES[procedure]?.(json) ?? []) if (!(ACTION_OF[procedure] === "evolve" && isSpare({ id })) && colorBanned(ACTION_OF[procedure], player()?.monsters.find((m) => m.id === id))) throw new Halt("Uma regra sua proíbe " + ACTIONS[ACTION_OF[procedure]] + " desta cor. Não gastei nada.");
  }
  var ACTIONS, FIELD, inStep, can, SPENDS, FREE, USES, ACTION_OF;
  var init_regras = __esm({
    "mod/src/nucleo/regras.js"() {
      init_config();
      init_erros();
      init_estado();
      init_jogo();
      init_principais();
      init_proibicoes();
      ACTIONS = { dice: "usar dados", evolve: "consumir cópias", sell: "vender criaturas", squeeze: "espremer amarelas", potion: "beber poção", open: "abrir pergaminhos", fuse: "juntar pergaminhos", care: "mexer na creche" };
      FIELD = { evolve: "allowEvolve", sell: "allowSell", squeeze: "squeezeAuto", potion: "allowPotion", open: "allowOpen", fuse: "allowFuse", care: "allowCare" };
      inStep = () => estado.busy && estado.task?.epoch === estado.epoch;
      can = (action) => action === "dice" ? inStep() && estado.dice && !!estado.farming : !!cfg[FIELD[action]];
      SPENDS = {
        "inventory.diceManipulator": () => "dice",
        "inventory.upgradeMonsterTier": (x) => inStep() && x.upgradingMonsterId === estado.farming ? null : "evolve",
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
      USES = { "inventory.diceManipulator": (x) => [x.monsterId], "inventory.upgradeMonsterTier": (x) => x.sacrificingMonsterIds, "game.sellMonster": (id) => [id], "inventory.addToDaycare": (x) => [x.monsterId] };
      ACTION_OF = { "inventory.diceManipulator": "dice", "inventory.upgradeMonsterTier": "evolve", "game.sellMonster": "sell", "inventory.addToDaycare": "care" };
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
      for (const list2 of Object.values(p.boardConfigs || {})) for (const b of list2 || []) {
        if (!isSpare({ id: b?.monsterId })) used.add(b?.monsterId);
        used.add(b?.equipId);
      }
      for (const d of p.daycareSlots || []) used.add(d?.monsterId);
      for (const m of p.monsters) used.add(m.equipId);
    }
    const differs = (list2, there, test2) => list2.some((id) => {
      if (touched.has(id)) return false;
      const now2 = there.find((x) => x.id === id);
      return !now2 || used.has(id) || !test2(now2);
    });
    return differs(monsters, p.monsters, (now2) => equal(now2, player().monsters.find((m) => m.id === now2.id) || {})) || differs(equips, p.equips, () => true);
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
      init_principais();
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
      ceiling = ({ room, boosted: boosted2 }) => boosted2 ? Math.max(0, reached(room.id)) : TOP;
      sealedChance = (floor, boosted2) => floor < RED ? 0 : 0.02 * (floor - RED + 1) + (boosted2 ? 0.05 : 0);
    }
  });

  // mod/src/historico/chances.js
  function geneOdds(level2, boosted2) {
    const best = boosted2 ? 5 : level2 < 30 ? 0 : Math.min(5, Math.floor((level2 - 30) / 5) + 1);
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
    const boostedId3 = contextOf("daily")?.boostedMap?.roomId;
    const open3 = new Set(openRooms().map((x) => x.id));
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
      const boosted2 = room.id === boostedId3;
      const all = [...pool, ...room.extraMonsterDrops || []];
      const same2 = all.filter((v) => v.gameId === gameId);
      if (!same2.length) continue;
      const chance = rate * same2.reduce((sum, v) => sum + (rarity === null ? 1 : geneOdds(v.level || 0, boosted2)[rarity]), 0) / all.length;
      if (chance > 0) spots.push({ room, open: open3.has(room.id), boosted: boosted2, chance, share: same2.length / all.length, perStamina: chance / room.staminaCost });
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

  // mod/src/treino/maestria.js
  function mastery(m, inUse = inUseIds(player())) {
    const sim = engine();
    const tier = m.tier ?? 0;
    if (tier > 4 || genesOf(m) === null) return null;
    const utils = globalThis.state.utils;
    const goalExp = utils.expAtLevel(sim.caps[tier]);
    const expLeft = Math.max(0, goalExp - m.exp);
    const plan3 = { m, tier, level: utils.expToCurrentLevel(m.exp), cap: sim.caps[tier], expLeft, rarity: 0, need: 0, copies: [] };
    if (tier < 4) {
      plan3.rarity = tier + 2;
      plan3.need = 5 - tier;
      plan3.copies = copiesOf(m, plan3.rarity, inUse).slice(0, plan3.need);
    }
    plan3.missing = plan3.need - plan3.copies.length;
    plan3.done = tier === 4 && !expLeft;
    plan3.ready = tier < 4 && !expLeft && !plan3.missing;
    plan3.effort = (expLeft / 1e5 + plan3.missing * COPY_EFFORT[plan3.rarity]) * (complete(m) ? 0.3 : 1);
    return plan3;
  }
  function masteryList({ shinies = false } = {}) {
    const p = player();
    const inUse = inUseIds(p);
    const main = /* @__PURE__ */ new Map();
    const rank = (m) => (m.tier ?? 0) * 1e10 + (complete(m) ? 1e9 : 0) + m.exp + genesOf(m);
    for (const m of p.monsters) if (genesOf(m) !== null && !((m.tier ?? 0) > 4) && !(main.has(m.gameId) && rank(main.get(m.gameId)) >= rank(m))) main.set(m.gameId, m);
    for (const gameId of main.keys()) {
      const mine = chosenMain(gameId);
      if (mine) main.set(gameId, mine);
    }
    const plans2 = (list2) => list2.map((m) => mastery(m, inUse)).filter((x) => x && !x.done).sort((a, b) => a.effort - b.effort || genesOf(b.m) - genesOf(a.m));
    return [...plans2([...main.values()]), ...shinies ? plans2(p.monsters.filter((m) => m.shiny && main.get(m.gameId) !== m)) : []];
  }
  function betterOf(m) {
    if (m.shiny || complete(m) || chosenMain(m.gameId)) return null;
    const [best] = player().monsters.filter((x) => x.gameId === m.gameId && x.id !== m.id && !((x.tier ?? 0) > 4) && genesOf(x) >= RARITY_FROM[5] && genesOf(x) >= genesOf(m) + BETTER).sort((a, b) => genesOf(b) - genesOf(a) || b.exp - a.exp);
    return best ?? null;
  }
  function copiesToTop(plan3) {
    let sum = -plan3.copies.length;
    for (let t = plan3.tier; t < 4; t++) sum += 5 - t;
    return sum;
  }
  function missingText(x) {
    if (x.done) return "já está no máximo antes de despertar";
    if (x.ready) return "PRONTA para o tier " + (x.tier + 1);
    const parts = [];
    if (x.expLeft) parts.push(shortExp(x.expLeft) + " de XP até o nível " + x.cap);
    if (x.missing) parts.push(x.missing + (x.missing > 1 ? " cópias " + RARITY_NAMES[x.rarity] + "s" : " cópia " + RARITY_NAMES[x.rarity]));
    return (!x.expLeft && x.missing > 1 ? "faltam " : "falta ") + parts.join(" e ");
  }
  async function upgradeTier(id, ids, mine) {
    const m = player().monsters.find((x) => x.id === id);
    const plan3 = m && mastery(m);
    if (!plan3?.ready || plan3.copies.map((x) => x.id).join() !== ids.join()) throw new Halt("Suas criaturas mudaram. Abra a janela de novo.");
    const consumed = plan3.copies;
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
  var COPY_EFFORT, complete, invest, copiesOf, BETTER, title, planOf;
  var init_maestria = __esm({
    "mod/src/treino/maestria.js"() {
      init_erros();
      init_motor();
      init_batalhas();
      init_config();
      init_estado();
      init_constantes();
      init_formato();
      init_proibicoes();
      init_chances();
      init_principais();
      init_jogo();
      init_servidor();
      COPY_EFFORT = [0, 1, 2, 5, 12, 30];
      complete = (m) => genesOf(m) === 100;
      invest = (m) => !!m.shiny || genesOf(m) >= RARITY_FROM[cfg.accountRarity] || !!estado.focus?.has(m.id);
      copiesOf = (m, rarity, inUse = inUseIds(player())) => (banned("evolve", "fechado") && openSpecies().size && !openSpecies().has(m.gameId) ? [] : player().monsters).filter((x) => x.gameId === m.gameId && x.id !== m.id && !isMain(x) && !((x.tier ?? 0) > 4) && genesOf(x) !== null && engine().rarity(genesOf(x)) === rarity && !(m.shiny && ((x.tier ?? 0) > (m.tier ?? 0) || x.exp > m.exp)) && // a shiny nunca consome a que está mais avançada que ela
      !x.locked && !x.shiny && !isGazer(x) && !x.equipId && (spareFree(x) || !isSpare(x) && !colorBanned("evolve", x) && !(banned("evolve", "treinada") && trained(x)) && genesOf(x) < cfg.protectGenes && !(Number(x.exp) >= MAX_SELL_EXP) && !inUse.has(String(x.id)))).sort((a, b) => Number(isSpare(a)) - Number(isSpare(b)) || genesOf(a) - genesOf(b));
      BETTER = 8;
      title = (x) => speciesName(x.m) + (x.m.shiny ? " SHINY" : "") + " nv " + x.level + " ★" + x.tier + " (" + genesOf(x.m) + "%)";
      planOf = (id) => {
        const m = player()?.monsters.find((x) => x.id === id);
        return m ? mastery(m) : null;
      };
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
  function waiting() {
    const all = player().monsters;
    const list2 = new Map(masteryList({ shinies: true }).map((x) => [x.m.id, x]));
    for (const species of new Set(all.map((m) => m.gameId))) {
      const mine = all.filter((m) => m.gameId === species && genesOf(m) !== null && !((m.tier ?? 0) > 4));
      const main = [...list2.values()].find((x) => x.m.gameId === species);
      const [top] = mine.sort((a, b) => genesOf(b) - genesOf(a));
      if (main && top && !list2.has(top.id) && rarityOf(genesOf(top)) > rarityOf(genesOf(main.m))) list2.set(top.id, planOf(top.id));
    }
    return [...list2.values()].filter((x) => x?.expLeft > 0 && !refused.has(x.m.id) && !colorBanned("care", x.m));
  }
  function careNext() {
    if (!herdFree()) return null;
    const p = player();
    const busy = /* @__PURE__ */ new Set([...boardSetup().map((b) => String(b.monsterId)), ...wonSince(3 * HOUR), ...[...lastTrained(), ...estado.chosen, estado.farming].map(String)]);
    for (const slot of p.daycareSlots) busy.add(String(slot?.monsterId));
    const saved2 = /* @__PURE__ */ new Set([...inUseIds(p), ...Object.values(loadTeams()).flat(2).map((x) => String(x.monsterId))]);
    const order2 = (x) => [colorOf(x.m), Number(!saved2.has(String(x.m.id))), genesOf(x.m), -x.expLeft];
    return waiting().filter((x) => !busy.has(String(x.m.id))).map((x) => ({ m: x.m, at: order2(x) })).sort((a, b) => b.at.map((n, i) => n - a.at[i]).find(Boolean) || 0)[0]?.m ?? null;
  }
  async function tendDaycare(mine) {
    for (const { id } of player().daycareSlots) {
      const slotNow = () => player().daycareSlots.find((x) => x.id === id);
      if (slotNow()?.monsterId != null) {
        let c = careState(slotNow());
        if (!c) continue;
        const levelled = c.ready;
        if (levelled) {
          putSlot(await api("inventory.levelUpAtDaycare", { slotId: id }, mine));
          const now2 = player().monsters.find((x) => x.id === c.m.id);
          const level2 = globalThis.state.utils.expToCurrentLevel(now2.exp);
          act("creche", "Creche: " + speciesName(c.m) + " subiu para o nível " + level2 + (level2 >= c.cap ? ", o máximo do tier." : "."), { m: now2 });
          c = careState(slotNow());
        }
        const better = c && (c.full || levelled && !c.ready) ? swapFor(c) : null;
        if (better) {
          putSlot(await api("inventory.removeFromDaycare", { slotId: id }, mine));
          const x = planOf(c.m.id);
          if (!c.full) act("creche", "Creche: " + speciesName(c.m) + " saiu no nível " + c.level + " para dar a vaga a " + speciesName(better) + ", de cor mais alta.", { m: c.m });
          else act("creche", "Creche: " + speciesName(c.m) + " saiu no nível máximo (" + c.cap + ")." + (x ? " " + (x.ready ? "PRONTA para o tier " + (x.tier + 1) + "." : "Agora " + missingText(x) + ".") : ""), { m: c.m });
        }
      }
      if (slotNow() && slotNow().monsterId == null && cfg.careSwap) {
        const next = careNext();
        if (!next) continue;
        try {
          putSlot(await api("inventory.addToDaycare", { slotId: id, monsterId: next.id }, mine));
        } catch (error) {
          if (!error.recusado || refused.size >= REFUSED_MAX) throw error;
          refused.add(next.id);
          log("Creche: o jogo não aceitou " + speciesName(next) + " agora. Tento a próxima.", "warn");
          return;
        }
        act("creche", "Creche: " + speciesName(next) + " tier " + (next.tier ?? 0) + " entrou para treinar. Genes " + genesOf(next) + "% (" + (next.shiny ? "shiny" : RARITY_NAMES[rarityOf(genesOf(next))] || "cinza") + "), a prioridade entre as que ainda não estão no nível máximo.", { m: next });
      }
    }
  }
  function careWork() {
    return (player()?.daycareSlots || []).some((slot) => {
      if (slot.monsterId == null) return cfg.careSwap && !!careNext();
      const c = careState(slot);
      return c && (c.ready || c.full && !!swapFor(c));
    });
  }
  var CARE_XP, HOUR, REFUSED_MAX, refused, colorOf, swapFor;
  var init_creche = __esm({
    "mod/src/inventario/creche.js"() {
      init_motor();
      init_memoria();
      init_formacoes();
      init_batalhas();
      init_config();
      init_constantes();
      init_jogo();
      init_servidor();
      init_vaga_creche();
      init_estado();
      init_tarefas();
      init_proibicoes();
      init_registro();
      init_maestria();
      CARE_XP = 3e3;
      HOUR = 36e5;
      REFUSED_MAX = 3;
      refused = /* @__PURE__ */ new Set();
      colorOf = (m) => m.shiny ? 5 : rarityOf(genesOf(m));
      swapFor = (c) => {
        const next = cfg.careSwap ? careNext() : null;
        return next && (c.full || colorOf(next) > colorOf(c.m)) ? next : null;
      };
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
  function endBattle(text, level2, quiet2) {
    if (run.control) window.AutoplayManager?.releaseControl?.(OWNER);
    Object.assign(run, { phase: "idle", mode: null, control: false, until: null });
    log(text, level2, quiet2);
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
    run.max = estado.focus ? max : Math.min(cfg.battleMax, max);
    findStart().click();
    const deadline = Date.now() + WAIT_MS;
    while (Date.now() < deadline) {
      await sleep(100);
      if (run.phase !== "starting") return;
      const now2 = readState();
      if (now2 && (now2.fighting || sessionActive(now2))) {
        run.phase = "watching";
        return log(s.mode === "autoplay" ? "Autoplay iniciado." : "Batalha iniciada (" + s.mode + ").", "good", !!cfg.skip);
      }
    }
    endBattle("Cliquei em Start, mas o jogo não iniciou. Não vou repetir.", "bad");
  }
  async function stopBattle(reason) {
    if (run.phase === "stopping") return;
    run.phase = "stopping";
    const begin = Date.now();
    let clicked = false;
    while (Date.now() - begin < WAIT_MS) {
      const s = readState();
      if (s && s.mode !== "autoplay") return endBattle(reason + (s.fighting ? " A batalha atual termina sozinha." : ""), "warn");
      if (s) countRuns(s);
      if (s && !sessionActive(s) && (clicked || Date.now() - begin > 1500)) return endBattle(reason, "warn");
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
  function foughtSince(before) {
    const s = readState();
    return Math.max(tally.fights - before.fights, run.runs, run.mode !== "manual" && s?.mode === "autoplay" ? s.runs || 0 : 0);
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
        endBattle("Batalha encerrada: " + ({ victory: "vitória", defeat: "derrota" }[s.result] || "sem resultado") + ".", "good", !!cfg.skip);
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
      init_batalhas();
      init_estado();
      init_jogo();
      init_registro();
      init_tarefas();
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
  function bestRoll(m, lo, hi, tiers, chosen2) {
    const genes = GENES.map((g) => ({ g, v: m[g] })).sort((a, b) => a.v - b.v);
    const total = genesOf(m);
    let best = null;
    for (const tier of tiers) {
      const have2 = stock("diceManipulator" + tier);
      if (!have2) continue;
      const n = dicePower(tier);
      const picked = chosen2 ? genes.filter((x) => chosen2.includes(x.g)) : total > hi ? genes.slice(-n) : genes.slice(0, n);
      const kept2 = total - picked.reduce((sum, x) => sum + x.v, 0);
      const chance = range(n, lo - kept2, hi - kept2);
      const better = range(n, total + 1 - kept2, 100);
      if (chance > 0 && !(best && best.chance * best.have >= chance * have2)) best = { tier, stats: picked.map((x) => x.g), chance, better, have: have2 };
    }
    return best;
  }
  async function rollOnce(m, roll, mine, quiet2) {
    const reply = await api("inventory.diceManipulator", { rarity: roll.tier, manipStats: roll.stats, monsterId: m.id }, mine);
    const next = reply.manipulatingMonster;
    if (!next || next.id !== m.id || genesOf(next) === null) throw new Halt("Resposta inesperada do dado. Recarregue o jogo.");
    updatePlayer((prev) => ({ ...applyInventory(prev, reply.inventoryDiff, reply.questLogDiff), monsters: prev.monsters.map((x) => x.id === m.id ? { ...x, ...next } : x) }));
    count.dice++;
    const after = { ...m, ...next };
    if (!quiet2) act("dado", "Dado " + DICE_NAMES[roll.tier] + " em " + speciesName(m) + ": genes de " + genesOf(m) + "% para " + genesOf(after) + "% (" + roll.stats.map((g) => GENE_NAMES[g] + " " + m[g] + "→" + after[g]).join(", ") + ").", { m: after, level: "" });
    return after;
  }
  async function rollSingle(id, tier, stats, mine) {
    const before = player().monsters.find((x) => String(x.id) === String(id));
    if (!canRoll(before)) throw new Halt("Esta criatura não pode ser rolada agora.");
    if (!stock("diceManipulator" + tier)) throw new Halt("Acabaram os dados deste tipo.");
    return { before, after: await rollOnce(before, { tier, stats }, mine), tier, stats };
  }
  async function rollUntil(id, lo, hi, tiers, max, mine, { allowed = () => true, onRoll, chosen: chosen2, quiet: quiet2 } = {}) {
    let used = 0;
    for (; ; ) {
      const m = player().monsters.find((x) => x.id === id);
      const genes = m && genesOf(m);
      if (!canRoll(m)) throw new Halt("A criatura mudou no meio. Parei de usar dados.");
      if (genes >= lo && genes <= hi) return { used, done: true, genes };
      if (!allowed(m)) return { used, done: false, kept: true, genes };
      if (used >= max) return { used, done: false, genes, why: "Limite de " + max + " dados atingido." };
      const roll = bestRoll(m, lo, hi, tiers, chosen2);
      if (!roll) return { used, done: false, genes, why: "Acabaram os dados que servem." };
      const after = await rollOnce(m, roll, mine, quiet2);
      used++;
      onRoll?.({ before: m, after, tier: roll.tier, stats: roll.stats });
    }
  }
  function dicePerCopy(rarity) {
    const typical = { ...Object.fromEntries(GENES.map((g) => [g, 8])), exp: 0 };
    const roll = bestRoll(typical, RARITY_FROM[rarity], rarityTop(rarity), copyTiers());
    return roll ? 1 / roll.chance : null;
  }
  function diceFits(plan3, max) {
    const roll = copyTiers().length && bestRoll(rollable(plan3)[0] ?? { ...Object.fromEntries(GENES.map((g) => [g, 8])) }, RARITY_FROM[plan3.rarity], rarityTop(plan3.rarity), copyTiers());
    return !!roll && plan3.missing / roll.chance <= Math.min(max, roll.have);
  }
  function rollable(plan3, even = false) {
    if (plan3.tier >= 4 || !diceOn(even)) return [];
    const inUse = inUseIds(player());
    const free = player().monsters.filter((x) => x.gameId === plan3.m.gameId && x.id !== plan3.m.id && !isMain(x) && !isSpare(x) && canRoll(x) && !colorBanned("dice", x) && !x.equipId && !((x.tier ?? 0) > 0) && genesOf(x) < cfg.protectGenes && genesOf(x) <= genesOf(plan3.m) && !(Number(x.exp) >= MAX_SELL_EXP) && !inUse.has(String(x.id)));
    const kept2 = /* @__PURE__ */ new Set();
    for (let tier = plan3.tier; tier < 4; tier++) free.filter((x) => rarityOf(genesOf(x)) === tier + 2).sort((a, b) => genesOf(a) - genesOf(b)).slice(0, 5 - tier).forEach((x) => kept2.add(x.id));
    return free.filter((x) => !kept2.has(x.id)).sort((a, b) => genesOf(b) - genesOf(a));
  }
  async function rollCopies(id, max, mine, { onRoll, onCopy } = {}) {
    const byHand = !!mine?.byHand;
    const free = () => byHand || can("dice");
    let used = 0;
    let made = 0;
    try {
      for (; ; ) {
        const plan3 = planOf(id);
        const target2 = plan3?.missing ? rollable(plan3, byHand)[0] : null;
        if (!target2 || !copyTiers(byHand).length || used >= max || !free()) return used;
        const from = genesOf(target2);
        if (!estado.busy) estado.doing = "dados: " + speciesName(target2) + " até ficar " + RARITY_NAMES[plan3.rarity];
        const r = await rollUntil(target2.id, RARITY_FROM[plan3.rarity], rarityTop(plan3.rarity), copyTiers(byHand), max - used, mine, { onRoll, quiet: true, allowed: (m) => free() && rollable(planOf(id), byHand).some((x) => x.id === m.id) });
        used += r.used;
        const now2 = () => player().monsters.find((x) => x.id === target2.id) ?? target2;
        onCopy?.({ m: player().monsters.find((x) => x.id === target2.id) ?? target2, from, to: r.genes, used: r.used, how: r.kept ? "guardada" : r.done ? "pronta" : "faltou" });
        if (!free()) return used;
        if (r.kept) {
          act("dado", speciesName(target2) + " foi de " + from + "% para " + r.genes + "% (" + RARITY_NAMES[rarityOf(r.genes)] + ") com " + r.used + " dado(s). Guardei, porque serve para um tier mais alto.", { m: now2() });
          continue;
        }
        if (!r.done) {
          act("dado", speciesName(target2) + " foi de " + from + "% para " + r.genes + "%, ainda sem ficar " + RARITY_NAMES[plan3.rarity] + ". " + r.why, { m: now2(), level: "warn" });
          return used;
        }
        made++;
        act("dado", speciesName(target2) + " foi de " + from + "% para " + r.genes + "% (" + RARITY_NAMES[plan3.rarity] + ") com " + r.used + " dado(s).", { m: now2() });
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
      init_proibicoes();
      init_principais();
      init_regras();
      init_registro();
      init_servidor();
      init_maestria();
      rollCache = [[1]];
      dicePower = (tier) => 6 - tier;
      range = (dice, lo, hi) => rollOdds(dice).reduce((sum, p, i) => sum + (i >= lo && i <= hi ? p : 0), 0);
      canRoll = (m) => m && !m.shiny && !m.locked && !((m.tier ?? 0) > 4) && !m.awaken && genesOf(m) !== null && genesOf(m) < 100;
      diceCloses = (plan3, max) => rollable(plan3).length >= plan3.missing && diceFits(plan3, max);
      tiersUpTo = (n) => Array.from({ length: n }, (_, i) => i + 1);
      diceOn = (even) => even || estado.dice;
      copyTiers = (even = false) => diceOn(even) && !estado.diceOver ? tiersUpTo(cfg.diceCopyTier).filter((t) => stock("diceManipulator" + t)) : [];
      rarityTop = (rarity) => Math.min(rarity === 5 ? 100 : RARITY_FROM[rarity] + 9, cfg.protectGenes - 1);
      bodiesMissing = (plan3) => Math.max(0, plan3.missing - (copyTiers().length ? rollable(plan3).length : 0));
    }
  });

  // mod/src/inventario/evolucao.js
  async function evolveOne({ m }, mine) {
    const plan3 = planOf(m.id);
    if (plan3?.ready) await upgradeTier(m.id, plan3.copies.map((x) => x.id), mine);
  }
  var evolveNext;
  var init_evolucao = __esm({
    "mod/src/inventario/evolucao.js"() {
      init_regras();
      init_maestria();
      evolveNext = () => can("evolve") ? masteryList({ shinies: true }).find((x) => x.ready && !x.copies.some((c) => betterOf(x.m)?.id === c.id)) ?? null : null;
    }
  });

  // mod/src/treino/copias.js
  function copyCost(plan3) {
    const dice = copyTiers().length > 0;
    const spare = dice ? Math.min(plan3.missing, rollable(plan3).length) : 0;
    const [best] = dropSpots(plan3.m.gameId, dice ? null : plan3.rarity);
    if (!best?.open) return { dice, spare, best: null };
    const wins = Math.ceil((plan3.missing - spare) / best.chance);
    return { dice, spare, best, wins, stamina: wins * best.room.staminaCost };
  }
  function pathOf(plan3) {
    const { caps } = engine();
    const { expAtLevel } = globalThis.state.utils;
    return Array.from({ length: 5 - plan3.tier }, (_, i) => {
      const tier = plan3.tier + i;
      const xp = Math.max(0, expAtLevel(caps[tier]) - Math.max(plan3.m.exp, i ? expAtLevel(caps[tier - 1]) : 0));
      const need = tier < 4 ? 5 - tier : 0;
      return { tier, cap: caps[tier], xp, need, rarity: tier + 2, have: need ? Math.min(need, copiesOf(plan3.m, tier + 2).length) : 0 };
    });
  }
  function pathCost(plan3, withDice) {
    const saved2 = estado.dice;
    estado.dice = !!withDice;
    try {
      const lack = pathOf(plan3).filter((x) => x.need > x.have).map((x) => ({ rarity: x.rarity, n: x.need - x.have }));
      const missing2 = lack.reduce((sum, x) => sum + x.n, 0);
      if (!missing2) return { missing: missing2, room: null, wins: 0, stamina: 0, dice: 0 };
      let dice = 0;
      if (withDice) for (const x of lack) {
        const each = dicePerCopy(x.rarity);
        dice = each === null || dice === null ? null : dice + x.n * each;
      }
      const boosted2 = contextOf("daily")?.boostedMap?.roomId;
      const bodies = withDice ? Math.max(0, missing2 - rollable(plan3).length) : 0;
      const spots = dropSpots(plan3.m.gameId).filter((x) => x.open).map((x) => {
        const foes = globalThis.state.utils.getBoardMonstersFromRoomId(x.room.id).filter((v) => v.villain !== false && v.gameId === plan3.m.gameId);
        const color = (rarity) => foes.reduce((sum, v) => sum + geneOdds(v.level || 0, x.room.id === boosted2)[rarity], 0) / (foes.length || 1);
        const wins = withDice ? bodies / x.chance : Math.max(...lack.map((l) => l.n / (x.chance * color(l.rarity))));
        return { room: x.room, wins: Math.ceil(wins), stamina: Math.ceil(wins) * x.room.staminaCost };
      }).filter((x) => Number.isFinite(x.wins)).sort((a, b) => a.stamina - b.stamina);
      return { missing: missing2, room: null, wins: null, stamina: bodies || !withDice ? null : 0, ...spots[0], dice: dice === null ? null : Math.ceil(dice) };
    } finally {
      estado.dice = saved2;
    }
  }
  function closedText(gameId, rarity = null) {
    const closed = dropSpots(gameId, rarity).filter((x) => !x.open).slice(0, 3).map((x) => roomName(x.room.id));
    return closed.length ? " Cai também em: " + closed.join(", ") + " (ainda fechado). Zerar mapas pode abrir." : "";
  }
  var lockedText;
  var init_copias = __esm({
    "mod/src/treino/copias.js"() {
      init_motor();
      init_chances();
      init_dados_stats();
      init_estado();
      init_jogo();
      init_maestria();
      lockedText = (plan3) => closedText(plan3.m.gameId, plan3.rarity || null);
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
    const plans2 = new Map(masteryList().map((x) => [x.m.gameId, x]));
    const top = new Set(player().monsters.filter((m) => (m.tier ?? 0) >= 4 && !plans2.has(m.gameId)).map((m) => m.gameId));
    const { expAtLevel } = globalThis.state.utils;
    const dice = copyTiers().length > 0;
    return ranking().filter((x) => !top.has(x.gameId)).map((x) => {
      const plan3 = plans2.get(x.gameId) ?? null;
      const bodies = plan3 ? Math.max(0, copiesToTop(plan3) - (dice ? rollable(plan3).length : 0)) : 15;
      const [best] = bodies ? dropSpots(x.gameId, dice ? null : 2) : [];
      const spot = best?.open ? best : null;
      const blocked = !!bodies && !spot && !(plan3 && (plan3.ready || plan3.expLeft || copyCost(plan3).spare >= plan3.missing));
      const xp = Math.max(0, expAtLevel(50) - (plan3?.m.exp ?? 0));
      const cost = (spot ? bodies / spot.perStamina : bodies * 60) + xp / XP_PER_STAMINA;
      return { ...x, plan: plan3, bodies, cost: Math.round(cost), spot, blocked, value: x.power ** 2 / (BASE_COST + cost) * (plan3 && complete(plan3.m) ? 1.2 : 1) };
    }).sort((a, b) => Number(a.blocked) - Number(b.blocked) || b.value - a.value);
  }
  var XP_PER_STAMINA, BASE_COST, TEAM, STRONGEST, strongest;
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
    }
  });

  // mod/src/inventario/venda.js
  function bansOf(action) {
    const reachable = banned(action, "fechado") ? openSpecies() : null;
    const strong = banned(action, "forte") ? strongest() : null;
    return (m) => !!reachable?.size && genesOf(m) >= RARITY_FROM[2] && !reachable.has(m.gameId) || !!strong?.has(m.gameId);
  }
  function sellable(onlyIds, below = cfg.sellBelow, forSqueeze = false) {
    const p = player();
    if (!p || !Array.isArray(p.monsters)) return [];
    const inUse = inUseIds(p);
    const bansOfSqueeze = forSqueeze ? bansOf("squeeze") : null;
    const best = /* @__PURE__ */ new Set();
    const bySpecies = /* @__PURE__ */ new Map();
    for (const m of p.monsters) if (genesOf(m) !== null) bySpecies.set(m.gameId, [...bySpecies.get(m.gameId) || [], m]);
    for (const list2 of bySpecies.values()) {
      list2.sort((a, b) => genesOf(b) - genesOf(a) || (b.exp || 0) - (a.exp || 0));
      list2.slice(0, cfg.sellKeep).forEach((m) => best.add(String(m.id)));
    }
    const no = bansOf("sell");
    const never = splitNames(cfg.sellNever);
    return p.monsters.filter((m) => {
      const id = String(m.id);
      const genes = genesOf(m);
      return m.id != null && !isMain(m) && !isSpare(m) && genes !== null && genes < Math.min(below, cfg.protectGenes) && !m.locked && !m.shiny && !m.metadata?.shiny && !m.awaken && !m.awakened && !(Number(m.tier) >= 5) && !isGazer(m) && !m.equipId && !(Number(m.exp) >= MAX_SELL_EXP) && !inUse.has(id) && !best.has(id) && !(banned("sell", "treinada") && trained(m)) && !never.includes(speciesName(m).toLowerCase()) && (!onlyIds || onlyIds.has(id)) && (forSqueeze ? !bansOfSqueeze(m) : !colorBanned("sell", m) && !no(m));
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
  var init_venda = __esm({
    "mod/src/inventario/venda.js"() {
      init_erros();
      init_batalhas();
      init_chances();
      init_config();
      init_constantes();
      init_estado();
      init_jogo();
      init_proibicoes();
      init_principais();
      init_registro();
      init_servidor();
      init_ranking();
    }
  });

  // mod/src/inventario/espaco.js
  function useOf(m, plan3, mastered) {
    if (mastered.has(m.gameId)) return { done: true, use: 0, why: "a espécie já está no tier 4" };
    if (!plan3) return { use: 2, why: "" };
    const kept2 = estado.species.has(m.gameId) || estado.hunting === m.gameId || plan3.m.id === estado.farming || plan3.tier > 0 || invest(plan3.m);
    const copy = (why) => ({ use: kept2 ? 2 : 1, why });
    if (plan3.copies.some((c) => c.id === m.id)) return copy("cópia para o tier " + (plan3.tier + 1));
    const rarity = rarityOf(genesOf(m));
    const dice = estado.withDice.has(m.gameId);
    if ((dice || copyTiers().length) && rollable(plan3, dice).slice(0, plan3.missing).some((c) => c.id === m.id)) return { use: 2, why: "vira cópia com dados" };
    if (rarity >= plan3.tier + 2) {
      const better = player().monsters.filter((x) => x.gameId === m.gameId && x.id !== plan3.m.id && rarityOf(genesOf(x)) === rarity && (genesOf(x) < genesOf(m) || genesOf(x) === genesOf(m) && String(x.id) < String(m.id))).length;
      if (better < 7 - rarity) return copy("cópia para um tier mais à frente");
    }
    return { use: 0, why: "não serve de cópia para nenhum tier" };
  }
  function roomPlan(byHand = false, squeezing = true) {
    const mastered = new Set(player().monsters.filter((m) => (m.tier ?? 0) >= 4).map((m) => m.gameId));
    const plans2 = /* @__PURE__ */ new Map();
    const main = /* @__PURE__ */ new Set();
    for (const x of masteryList({ shinies: true })) {
      main.add(x.m.id);
      if (!plans2.has(x.m.gameId) || x.m.id === estado.farming) plans2.set(x.m.gameId, x);
      if (x.tier < 4) mastered.delete(x.m.gameId);
    }
    const look = (list2, action) => list2.filter((m) => !estado.handRolled.has(String(m.id)) && !main.has(m.id)).map((m) => ({ m, action, color: rarityOf(genesOf(m)), ...useOf(m, plans2.get(m.gameId), mastered) }));
    const sell = byHand || can("sell") ? look(sellable(null, 101), "vender").filter((x) => !(x.use === 2 && banned("sell", "copia")) && !(x.use === 1 && banned("sell", "copiaOutras")) && (x.color < 5 || x.done)) : [];
    const squeezed = squeezing && (byHand || can("squeeze")) ? look(sellable(null, 101, true).filter(canSqueeze), "espremer").filter((x) => (x.done || !banned("squeeze", "tier")) && x.use < 2) : [];
    const gone2 = new Set(squeezed.map((x) => x.m.id));
    return [...sell.filter((x) => !gone2.has(x.m.id)).sort((a, b) => a.color - b.color || a.use - b.use || genesOf(a.m) - genesOf(b.m)), ...squeezed.sort((a, b) => genesOf(a.m) - genesOf(b.m))];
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
    if (!warned) log("Bestiário cheio: o que cair agora se perde. " + (!can("sell") || !can("evolve") ? "Você não deixou o bot vender ou consumir cópias (veja as Configurações)." : auto.sell && auto.evolve ? "As suas regras guardam tudo o que sobrou, então não vendi nada. Para abrir vaga, suba o tier de alguém ou mude as Configurações." : "Ligue a Evolução e a Venda automáticas."), "warn");
    warned = true;
  }
  var SQUEEZE, canSqueeze, slotsFree, roomLimit, roomNeeded, roomTurn, crowd, weak, weakNeeded, consumeReady, warned;
  var init_espaco = __esm({
    "mod/src/inventario/espaco.js"() {
      init_dados_stats();
      init_evolucao();
      init_venda();
      init_batalhas();
      init_config();
      init_erros();
      init_estado();
      init_jogo();
      init_proibicoes();
      init_regras();
      init_registro();
      init_servidor();
      init_tarefas();
      init_maestria();
      SQUEEZE = { genes: 80, level: 10, dust: 10 };
      canSqueeze = (m) => hasFlag("monsterSqueezer") && !(m.tier >= 5) && genesOf(m) >= SQUEEZE.genes && globalThis.state.utils.expToCurrentLevel(m.exp) <= SQUEEZE.level;
      slotsFree = () => {
        const b = bestiary();
        return b ? b.size - b.have : null;
      };
      roomLimit = () => estado.focus ? Infinity : cfg.sellLimit - (count.sold - autoStart.sell);
      roomNeeded = () => auto.sell && slotsFree() !== null && slotsFree() < cfg.freeSlots && roomLimit() > 0 && roomPlan().length > 0;
      roomTurn = (mine) => makeRoom(cfg.freeSlots, mine, roomLimit());
      crowd = () => {
        const b = bestiary();
        return b ? Math.max(0, b.have - Math.floor(b.size * cfg.sellAt / 100)) : 0;
      };
      weak = () => roomPlan().filter((x) => x.action === "vender" && !x.use && genesOf(x.m) < cfg.sellBelow);
      weakNeeded = () => auto.sell && crowd() > 0 && roomLimit() > 0 && weak().length > 0;
      consumeReady = (mine) => exclusive(mine, async () => {
        for (let next; next = evolveNext(); ) await evolveOne(next, mine);
      });
      warned = false;
    }
  });

  // mod/src/inventario/pergaminhos.js
  function planFusions() {
    const plan3 = [];
    let made = 0;
    for (let tier = 1; tier < SCROLL_TOP; tier++) {
      if (banned("fuse", "tipo" + tier)) {
        made = 0;
        continue;
      }
      const amount = Math.floor(Math.max(0, stock("summonScroll" + tier) + made - cfg.fuseKeep) / FUSE_RATIO[tier]);
      if (amount > 0) plan3.push({ tier, amount, uses: amount * FUSE_RATIO[tier] });
      made = amount;
    }
    return plan3;
  }
  async function fuseScrolls(mine) {
    const genie = hasGenie();
    for (let tier = 1; tier < SCROLL_TOP; tier++) {
      if (banned("fuse", "tipo" + tier)) continue;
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
  async function summon(tier, label, mine) {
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
    act("pergaminho", label + " virou " + creatureText(monster) + ".", { m: monster, level: monster.shiny ? "good" : "" });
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
  var SCROLL_TOP, hasGenie, SHINY_TIER, shinyScrolls;
  var init_pergaminhos = __esm({
    "mod/src/inventario/pergaminhos.js"() {
      init_erros();
      init_batalhas();
      init_config();
      init_constantes();
      init_estado();
      init_jogo();
      init_proibicoes();
      init_registro();
      init_servidor();
      SCROLL_TOP = 5;
      hasGenie = () => hasFlag("genie");
      SHINY_TIER = 5;
      shinyScrolls = () => stock("summonScroll" + SHINY_TIER);
    }
  });

  // mod/src/inventario/pocoes.js
  function nextPotion() {
    for (let tier = 1; tier < SUPREME; tier++) if (!banned("potion", "tipo" + tier) && stock("stamina" + tier) > cfg.potionKeep) return tier;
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
  var SUPREME, potionsLeft;
  var init_pocoes = __esm({
    "mod/src/inventario/pocoes.js"() {
      init_erros();
      init_config();
      init_constantes();
      init_estado();
      init_jogo();
      init_proibicoes();
      init_batalhas();
      init_servidor();
      SUPREME = 5;
      potionsLeft = () => [1, 2, 3, 4].reduce((sum, tier) => sum + (banned("potion", "tipo" + tier) ? 0 : Math.max(0, stock("stamina" + tier) - cfg.potionKeep)), Math.min(cfg.supremeLeft, stock("stamina" + SUPREME)));
    }
  });

  // mod/src/roteiro/conta.js
  function receive(reply, extra2) {
    updatePlayer((prev) => {
      const inventory = { ...prev.inventory };
      for (const [key, change2] of Object.entries(reply.inventoryDiff || {})) inventory[key] = Math.max(0, plus(inventory[key], change2));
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
  var init_conta2 = __esm({
    "mod/src/roteiro/conta.js"() {
      init_jogo();
      plus = (a, b) => (Number(a) || 0) + (Number(b) || 0);
      quests = () => player()?.questLog || {};
      setQuest = (name, value) => (next) => ({ ...next, questLog: { ...next.questLog, [name]: value } });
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

  // mod/src/batalha/preparo.js
  function placeTeam(team, mode, floor = 0) {
    if (contextOf("board").mode !== mode) globalThis.state.board.send({ type: "setPlayMode", mode });
    setupTeam(team, floor);
  }
  async function ensureStamina(cost, mine, wait = false) {
    await ensureRoom(mine);
    for (let told4 = false; ; ) {
      const now2 = readStamina();
      if (now2 === null) throw new Halt("Não consegui ler a stamina.");
      if (now2 >= cost + cfg.battleReserve) return;
      if (wait && !(drinks() && count.potion - autoStart.potion < cfg.potionLimit && nextPotion())) {
        if (!told4) log("Stamina " + now2 + " de " + (cost + cfg.battleReserve) + ". Espero voltar e continuo sozinho.", "warn");
        told4 = true;
        estado.doing = "esperando stamina (" + now2 + " de " + (cost + cfg.battleReserve) + ")";
        await sleep(1e3);
        checkEpoch(mine);
        continue;
      }
      if (!drinks()) throw new Halt("Stamina insuficiente (" + now2 + "). " + (auto.potion ? "Você não deixou o bot beber poção (veja as Configurações)." : "Com a Poção automática ligada, eu continuo."));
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
      drinks = () => auto.potion && can("potion") && !(cfg.skip && estado.task?.noSkip);
    }
  });

  // mod/src/batalha/pular.js
  async function fuel(cost, mine) {
    for (; ; ) {
      checkEpoch(mine);
      const now2 = readStamina();
      if (now2 === null) throw new Halt("Não consegui ler a stamina.");
      if (now2 >= cost + SKIP_COST + cfg.battleReserve) return true;
      if (!can("potion") || drunk() >= cfg.skipPotions || !nextPotion()) break;
      await drinkPotion(mine);
      await sleep(500);
    }
    estado.task.noSkip = true;
    log("Parei de pular: " + (drunk() >= cfg.skipPotions ? "já usei " + drunk() + " poção(ões), o limite que você deu" : "não há mais poção dentro das suas regras") + ". Sigo no ritmo normal, sem beber mais.", "warn");
    return false;
  }
  async function press(mine) {
    let button2 = null;
    await waitFor(() => run.phase !== "watching" || (button2 = findSkip()), LOOK_MS, mine);
    if (!button2 || run.phase !== "watching" || humanCheckVisible()) return;
    const price = Number(/\d+/.exec(button2.textContent)?.[0] ?? 0);
    if (price > SKIP_COST) {
      estado.task.noSkip = true;
      return log("Pular agora custa " + price + " de stamina, e não " + SKIP_COST + ". Não pulei.", "warn");
    }
    button2.click();
  }
  async function skipOne({ room, team = null, floor = 0 }, mine) {
    if (!skipping()) return false;
    await ensureRoom(mine);
    if (!await fuel(room.staminaCost, mine)) return false;
    const s = readState();
    if (!s || s.fighting || sessionActive(s)) throw new Halt("Já existe uma batalha em andamento.");
    if (contextOf("board").openRewards) globalThis.state.board.send({ type: "closeRewards" });
    if (team) {
      gotoRoom(room.id, floor);
      placeTeam(team, "manual", floor);
      await readyToFight(room.id, team, mine, floor);
    } else if (contextOf("board").mode !== "manual") globalThis.state.board.send({ type: "setPlayMode", mode: "manual" });
    await startBattle();
    if (run.phase !== "watching") throw new Halt("A batalha não começou.");
    await press(mine);
    await waitFor(() => run.phase === "idle", TEST_TIMEOUT_MS, mine);
    await sleep(300);
    if (contextOf("board").mode === "manual") globalThis.state.board.send({ type: "closeRewards" });
    await sleep(300);
    return true;
  }
  var SKIP_COST, LOOK_MS, drunk, skipping, skipExtra;
  var init_pular = __esm({
    "mod/src/batalha/pular.js"() {
      init_autoplay();
      init_preparo();
      init_sandbox();
      init_espaco();
      init_pocoes();
      init_config();
      init_erros();
      init_estado();
      init_jogo();
      init_regras();
      init_registro();
      init_tarefas();
      SKIP_COST = 2;
      LOOK_MS = 6e3;
      drunk = () => count.potion - (estado.task?.count.potion ?? 0);
      skipping = () => !!cfg.skip && estado.busy && !estado.task?.noSkip;
      skipExtra = (cost) => Math.round(100 * SKIP_COST / cost);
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
        const seen = seenIn(roomId);
        return seen?.wins ? seen.xpWon / seen.wins : xpLevels(roomId) * XP_PER_LEVEL;
      };
    }
  });

  // mod/src/batalha/melhor-andar.js
  function floorGain(kind) {
    const stats = roomStats();
    let wins = 0;
    let sum = 0;
    for (const s of stats.values()) {
      if (!s.floor || s.floor >= RED || s.boosted || !s.wins) continue;
      const ground = stats.get(s.id);
      let base = 0;
      try {
        base = kind === "xp" ? xpLevels(s.id) * XP_PER_LEVEL : ground?.wins >= 5 ? ground.gold / ground.wins : 0;
      } catch (_) {
      }
      if (!base) continue;
      wins += s.wins;
      sum += ((kind === "xp" ? s.xpWon : s.gold) / base - s.wins) / s.floor;
    }
    return wins >= ENOUGH ? Math.max(0, sum / wins) : null;
  }
  function topFloor(room) {
    if (!hasFloors() || reached(room.id) < 0) return 0;
    const most2 = banned("hunt", "alto") ? Math.max(0, reached(room.id)) : ceiling({ room, boosted: boosted(room.id) });
    return Math.max(0, Math.min(most2, RED - 1, (weak2.get(room.id) ?? TOP + 1) - 1));
  }
  async function floorFor(room, team, mine, opts = {}) {
    const pick = estado.floorPick;
    const climb = (goal, t) => ({ goal, floor: Math.min(goal, Math.max(0, reached(room.id) + 1)), team: t });
    if (pick !== null) {
      const goal = !hasFloors() || reached(room.id) < 0 ? 0 : Math.min(pick, ceiling({ room, boosted: boosted(room.id) }));
      return climb(goal, goal ? await rateTeam(room.id, team.pecas, mine, void 0, goal) : team);
    }
    const before = estado.doing;
    const best = await bestFloor(room, team, mine, { ...opts, onTry: (f) => {
      estado.doing = "vendo em que andar rende mais: " + (100 + 20 * f) + "% em " + roomName(room.id);
    } });
    estado.doing = before;
    const next = best.tries.filter((x) => x.floor > best.floor).sort((a, b) => a.floor - b.floor)[0];
    const sign = room.id + ":" + best.floor;
    if (best.tries.length && told2 !== sign) {
      told2 = sign;
      log(roomName(room.id) + ": o que mais rende é " + (100 + 20 * best.floor) + "% (vence " + percentOf(best.team) + "%)" + (next ? ". Em " + (100 + 20 * next.floor) + "% " + (next.win >= (opts.min ?? 60) ? "venceria " + next.win + "%, e as derrotas não compensam" : "não chega a " + (opts.min ?? 60) + "%") : "") + ".", "good");
    }
    return climb(best.floor, best.team);
  }
  var LOOT, ENOUGH, worthAt, weak2, lower, forgetWeak, boosted, MOST2, bestFloor, told2;
  var init_melhor_andar = __esm({
    "mod/src/batalha/melhor-andar.js"() {
      init_conta();
      init_andares();
      init_times();
      init_batalhas();
      init_estado();
      init_jogo();
      init_proibicoes();
      init_registro();
      init_xp();
      LOOT = 0.02;
      ENOUGH = 10;
      worthAt = (floor, kind = "xp") => 1 + floor * (LOOT + (floorGain(kind) ?? 0));
      weak2 = /* @__PURE__ */ new Map();
      lower = (roomId, floor) => weak2.set(roomId, Math.min(floor, weak2.get(roomId) ?? TOP));
      forgetWeak = () => weak2.clear();
      boosted = (roomId) => contextOf("daily")?.boostedMap?.roomId === roomId;
      MOST2 = 6;
      bestFloor = (room, team, mine, { min = 60, swap = false, kind = "xp", onTry = () => {
      } } = {}) => counting("Vendo que dificuldade rende mais em " + roomName(room.id), async (report) => {
        const top = topFloor(room);
        let best = { floor: 0, team, value: team.vitoria };
        const tries = [];
        if (!top) return { ...best, tries };
        const value = (t, f) => t.vitoria * worthAt(f, kind);
        const test2 = async (floor) => {
          onTry(floor);
          report(tries.length / MOST2, "Testando a dificuldade " + (100 + 20 * floor) + "% em " + roomName(room.id));
          let rated = await rateTeam(room.id, team.pecas, mine, void 0, floor, min);
          if (swap && percentOf(rated) < min) rated = await readyTeam(room.id, mine, { floor, min }) ?? rated;
          tries.push({ floor, win: percentOf(rated) });
          const ok = percentOf(rated) >= min;
          if (ok && value(rated, floor) >= best.value) best = { floor, team: rated, value: value(rated, floor) };
          return ok;
        };
        let [lo, hi] = [1, top];
        const first = Math.min(top, Math.max(1, reached(room.id)));
        if (await test2(first)) lo = first + 1;
        else hi = first - 1;
        while (lo <= hi && tries.length < MOST2 - 1) {
          const mid = Math.ceil((lo + hi) / 2);
          if (await test2(mid)) lo = mid + 1;
          else hi = mid - 1;
        }
        const last5 = lo - 1;
        for (let f = last5 - 1; f > 0 && tries.length < MOST2 && worthAt(f, kind) > best.value; f--) if (!tries.some((x) => x.floor === f)) await test2(f);
        return { ...best, tries };
      });
      told2 = "";
    }
  });

  // mod/src/batalha/farmar.js
  async function knownTeam(roomId, mine) {
    const saved2 = await readyTeam(roomId, mine, { min: cfg.copyChance }) ?? (settled(roomId) ? await readyTeam(roomId, mine) : null);
    if (saved2) return saved2;
    return (await searchTeams(roomId, "velocidade", () => {
    }, mine, { quick: true })).teams[0];
  }
  async function farmBest({ spots, done, what, status, mine, max, picker: picker2 = null }) {
    await ensureRoom(mine);
    let closest = null;
    for (const { room } of spots.slice(0, TRIES)) {
      status("Procurando um time para " + roomName(room.id) + "...");
      estado.doing = what + ": testando " + roomName(room.id);
      const team = await picker2?.next(room) ?? await knownTeam(room.id, mine);
      const chance = team ? percentOf(team) : 0;
      if (chance >= cfg.copyChance) {
        log(what[0].toUpperCase() + what.slice(1) + " em " + roomName(room.id) + " (vence " + chance + "%" + (team.from ? ", formação " + team.from : "") + "): " + team.criaturas.map((c) => c.nome).join(", ") + ".", "good");
        return fightUntil({ room, team, done, what, status, mine, max, picker: picker2 });
      }
      if (!closest || chance > closest.chance) closest = { chance, name: roomName(room.id) };
    }
    throw new Halt(closest ? "O melhor time vence só " + closest.chance + "% em " + closest.name + " e o mínimo é " + cfg.copyChance + "%. Não vou gastar stamina." : "Nenhum mapa aberto dá isto hoje.");
  }
  async function fightUntil({ room, team, done, what, status, mine, max = Infinity, min = cfg.copyChance, floor = null, picker: picker2 = null, losses = 5, kind = "xp", swap = !picker2 }) {
    const auto3 = floor === null;
    let at2 = { floor: floor ?? 0, goal: floor ?? 0 };
    let base = team;
    if (!team) {
      await ensureRoom(mine);
      status("Procurando um time para " + roomName(room.id) + "...");
      base = team = await knownTeam(room.id, mine);
    }
    if (!team || percentOf(team) < min) throw new Halt("O melhor time vence só " + (team ? percentOf(team) : 0) + "% em " + roomName(room.id) + ". Não vou gastar stamina.");
    let battles2 = 0;
    let failed = 0;
    while (!done()) {
      if (battles2 >= max) return battles2;
      const gone2 = () => team.criaturas.some((c) => !player().monsters.some((m) => m.id === c.id) || inDaycareNow(c.id));
      if (picker2?.stale(room) || gone2()) {
        status("Refazendo o time para " + roomName(room.id) + "...");
        const next = floor || team.fixed ? null : await picker2?.next(room) ?? await knownTeam(room.id, mine);
        if (!next || percentOf(next) < min) throw new Halt("O time mudou e o melhor de agora não vence o bastante em " + roomName(room.id) + ". Não vou gastar stamina.");
        base = team = next;
        log("Time novo em " + roomName(room.id) + " (vence " + percentOf(team) + "%): " + team.criaturas.map((c) => c.nome).join(", ") + ".", "good");
      }
      if (battles2 >= battleCap()) throw new Halt("Limite de " + battleCap() + " batalhas atingido (" + what + ").");
      if (auto3) {
        at2 = await floorFor(room, base, mine, { min: estado.floorPick === null ? Math.max(min, picker2 ? cfg.masterChance : min) : min, swap: swap && !base.fixed, kind });
        team = { ...at2.team, fixed: base.fixed };
        if (percentOf(team) < min) throw new Halt("Em " + (100 + 20 * at2.goal) + "% de " + roomName(room.id) + " este time vence só " + percentOf(team) + "%, e o mínimo é " + min + "%. Não gastei stamina.");
      }
      const name = roomName(room.id) + (at2.floor ? " em " + (100 + 20 * at2.floor) + "%" : "");
      if (!skipping()) await ensureStamina(room.staminaCost, mine, true);
      await quiet(mine);
      if (gone2()) continue;
      status("Lutando em " + name + " (" + what + "). STOP pausa.");
      estado.doing = what + ": " + name;
      const before = { ...tally };
      if (!await skipOne({ room, team, floor: at2.floor }, mine)) {
        if (cfg.skip) await ensureStamina(room.staminaCost, mine, true);
        gotoRoom(room.id, at2.floor);
        placeTeam(team, "autoplay", at2.floor);
        await readyToFight(room.id, team, mine, at2.floor);
        await startBattle(() => done() || skipping() || !!picker2?.stale(room) || at2.floor < at2.goal && reached(room.id) >= at2.floor, Math.min(max, battleCap()) - battles2);
        if (run.phase === "idle") throw new Halt("A batalha não começou.");
        await sessionEnd(room.staminaCost, mine);
      }
      const fought = foughtSince(before);
      battles2 += Math.max(1, fought);
      failed = tally.wins > before.wins || run.runs && tally.fights === before.fights ? 0 : failed + Math.max(1, fought);
      if (failed >= 3) forgetNotes();
      if (auto3 && at2.floor && estado.floorPick === null && failed >= 3) {
        lower(room.id, at2.floor);
        log("Perdi " + failed + " seguidas em " + name + ". Desço um andar.", "warn");
        failed = 0;
      }
      if (failed >= losses) throw new Halt("Foram " + failed + " batalhas sem vencer. Parei para não gastar mais stamina.");
    }
    return battles2;
  }
  var TRIES;
  var init_farmar = __esm({
    "mod/src/batalha/farmar.js"() {
      init_erros();
      init_autoplay();
      init_preparo();
      init_andares();
      init_pular();
      init_melhor_andar();
      init_notas();
      init_times();
      init_espaco();
      init_batalhas();
      init_config();
      init_estado();
      init_jogo();
      init_registro();
      init_tarefas();
      TRIES = 6;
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
    return huntRooms().map((room) => ({
      room,
      each: globalThis.state.utils.getBoardMonstersFromRoomId(room.id).filter((v) => v.villain !== false && v.gameId === gameId).length
    })).filter((x) => x.each).sort((a, b) => b.each / b.room.staminaCost - a.each / a.room.staminaCost);
  }
  async function newTask(mine) {
    const task2 = await api("quest.setNewHuntingTask", void 0, mine);
    if (!task2.gameId) throw new Halt("Resposta inesperada. Recarregue o jogo.");
    receive({}, setQuest("task", task2));
    log("Nova task: " + killsFor(task2.rank) + " " + speciesName(task2) + ".", "good");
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
  async function huntTask(status, mine, picker2 = null, enough2 = () => false) {
    const task2 = taskState();
    if (!task2?.gameId) throw new Halt("Você não tem task de caça agora.");
    const spot = huntSpot(task2.gameId);
    if (!spot) throw new Halt("Nenhum mapa aberto tem " + task2.name + ".");
    const done = () => taskState()?.done !== false;
    if (!done()) await farmBest({ spots: huntSpots(task2.gameId), done: () => done() || enough2(), what: "task de " + task2.name, status, mine, picker: picker2 });
    if (!done()) return;
    const got = gains(await finishTask(mine));
    act("recompensa", "Task de " + task2.name + " entregue!" + (got ? " Ganhou " + got + "." : ""));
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
      init_conta2();
      init_proibicoes();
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
      const task2 = reply.taskState ?? (reply.marksDiff && next.questLog.task ? { ...next.questLog.task, points: next.questLog.task.points + reply.marksDiff } : next.questLog.task);
      return { ...next, questLog: { ...next.questLog, seashell: reply.nextState, task: task2 } };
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
    const task2 = taskState();
    if (task2?.done) list2.push({ name: "Task de caça: " + task2.name, icon: "quest", run: finishTask });
    if (task2?.canStart) list2.push({ name: "Pegar nova task de caça", icon: "quest", run: newTask });
    return list2.filter((r) => !(Date.now() < refused2.get(r.name)));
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
        refused2.set(next.name, Date.now() + 36e5);
        log(next.name + ": o jogo não liberou. " + error.message, "warn");
      }
    }
  }
  var playerLevel, XMAS, refused2;
  var init_recompensas = __esm({
    "mod/src/roteiro/recompensas.js"() {
      init_erros();
      init_batalhas();
      init_jogo();
      init_registro();
      init_servidor();
      init_conta2();
      init_caca();
      playerLevel = () => Math.floor((player()?.exp || 0) / 400) + 1;
      XMAS = [
        ["xmasQuestB", "gotB", "O Grynch Clan (+10 vagas no bestiário)", (x) => x.kills >= 2500],
        ["xmasQuestD", "gotD", "Cashback do Ruprecht", (x) => x.tokensSpent >= 25e3],
        ["xmasQuestI", "gotI", "Regicida", (x) => x.defeatedReigns?.count >= 10]
      ];
      refused2 = /* @__PURE__ */ new Map();
    }
  });

  // mod/src/automaticos.js
  function setAuto(key, on, reason, quiet2 = false) {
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
    }
    auto[key] = on;
    if (on && ACTIONS[key] && !can(key)) reason = (reason ? reason + " " : "") + "Mas você não deixou o bot " + ACTIONS[key] + ", nas Configurações.";
    log(AUTO_NAMES[key] + (on ? " LIGADA." : " desligada.") + (reason ? " " + reason : ""), on ? "good" : "warn", quiet2);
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
    if (!sparesFree()) return;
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
      const tier = [5, 4, 3, 2, 1].find((t) => !banned("open", "tipo" + t) && stock("summonScroll" + t));
      if (tier && count.scrolls - autoStart.open >= cfg.openMax) return setAuto("open", false, "Limite de pergaminhos atingido.");
      const room = bestiary();
      if (tier && !(room && room.size - room.have < 3)) return autoTask("open", (mine) => summon(tier, "Pergaminho " + SCROLL_NAMES[tier], mine));
    }
    if (auto.sell && Date.now() >= roomCheckAt) {
      roomCheckAt = Date.now() + 3e3;
      if (!estado.focus && count.sold - autoStart.sell >= cfg.sellLimit) return setAuto("sell", false, "Limite de vendas atingido.");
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
      init_proibicoes();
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
    for (const [key, icon, label] of options) {
      const b = button("", icon, label, () => pick(key));
      b.dataset.key = key;
      bar.append(b);
    }
    return { bar, pick };
  }
  function goTab(key) {
    cfg.tab = key;
    saveConfig();
    windows.main?.setRolled(false);
    notify("mudou");
  }
  function place(node, left, top) {
    node.style.left = Math.max(0, Math.min(left, innerWidth - node.offsetWidth)) + "px";
    node.style.top = Math.max(0, Math.min(top, innerHeight - node.offsetHeight)) + "px";
  }
  function closeMenu() {
    root.querySelectorAll(".drop").forEach((d) => d.remove());
    root.querySelectorAll(".bar .open").forEach((b) => b.classList.remove("open"));
    estado.openMenu = null;
  }
  function minimize(key, waiting2 = true) {
    windows[key]?.classList.add("mini");
    windows[key]?.classList.toggle("waiting", waiting2);
    if (waiting2 && small()) windows.main?.setRolled(true);
  }
  function restore(key = Object.keys(windows).find((k) => windows[k].matches(".mini.waiting"))) {
    const win = windows[key];
    if (!win?.classList.contains("mini")) return false;
    win.classList.remove("mini", "waiting");
    raise(win);
    return true;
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
    bar.append(make("b", "", title2));
    const roll = make("button", "", "", () => setRolled(!win.classList.contains("rolled")));
    const setRolled = (on) => {
      win.classList.toggle("rolled", on);
      roll.textContent = on ? "+" : "–";
      roll.setAttribute("aria-label", on ? "Abrir" : "Recolher");
      if (key === "main") {
        cfg.rolled = Number(on);
        saveConfig();
      }
      if (win.isConnected && !(key === "main" && small())) place(win, win.offsetLeft, win.offsetTop);
    };
    win.setRolled = (on) => {
      if (win.classList.contains("rolled") !== on) setRolled(on);
    };
    bar.append(key === "main" ? roll : close);
    if (key === "main") bar.addEventListener("dblclick", (e) => {
      if (e.target.tagName !== "BUTTON") setRolled(!win.classList.contains("rolled"));
    });
    win.addEventListener("pointerdown", () => raise(win), true);
    bar.addEventListener("pointerdown", (e) => {
      if (e.target.tagName === "BUTTON" || key === "main" && small()) return;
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
  function openPanel(key, title2, build, onClosed, { calc = false } = {}) {
    const win = openWindow(key, title2, () => {
      onClosed?.();
      if (calc) minimize(key, false);
      else closeWindow(key);
    });
    if (calc) {
      const b = make("button", "", "–", () => minimize(key));
      b.setAttribute("aria-label", "Minimizar");
      win.querySelector(".bar").lastChild.before(b);
    }
    const body = make("div", "body");
    build(body);
    win.appendChild(body);
    if (!body.classList.contains("logpage")) win.classList.add("fit");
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
    const win = openPanel("confirm", title2, (body) => {
      body.append(make("p", "", text));
      if (lines.length) {
        const list2 = make("div", "list");
        list2.append(...lines.map((line) => line instanceof Node ? line : make("div", "", line)));
        body.append(list2);
      }
      const end = make("div", "end");
      end.append(make("button", "btn go wide", action, () => {
        closeWindow("confirm");
        onYes();
      }));
      body.append(end);
    });
    win.classList.add("ask");
  }
  var host, root, ico, face, small, windows, front;
  var init_base = __esm({
    "mod/src/janelas/base.js"() {
      init_avisos();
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
      small = () => matchMedia("(max-width: 640px), (max-height: 500px)").matches;
      windows = {};
      front = 0;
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
    await counting("Testando os itens", async (report) => {
      for (const [i, { roomId, team }] of jobs.entries()) {
        status("Testando os itens em " + roomName(roomId) + " (" + (i + 1) + " de " + jobs.length + ")...");
        report(i / jobs.length, "Testando os itens em " + roomName(roomId));
        if (!estado.busy) estado.doing = "itens: testando em " + roomName(roomId);
        const place2 = sim.arena(roomId);
        const seeds = Array.from({ length: FINAL_SEEDS }, randomSeed);
        const test2 = async (list2) => {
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
        const base = await test2(team);
        for (const x of team) {
          if (!x.e || x.e.tier >= 5) continue;
          const better = await test2(team.map((y) => y === x ? { ...y, e: { ...y.e, tier: y.e.tier + 1 } } : y));
          const item = found.get(x.e.id) || { e: x.e, gain: 0, rooms: 0, best: null };
          const gain = better.points - base.points;
          item.gain += gain;
          item.rooms++;
          if (!item.best || gain > item.best.gain) item.best = { gain, roomId, from: base.wins, to: better.wins };
          found.set(x.e.id, item);
        }
      }
    });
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
    const boosted2 = contextOf("daily")?.boostedMap;
    return openRooms().map((room) => {
      if (room.id === boosted2?.roomId) return { room, boosted: true, stat: boosted2.equipStat, chance: boosted2.equipId === gameId ? room.staminaCost * 2 / 720 : 0 };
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
    const gone2 = [idA, idB];
    const next = reply.nextEquip;
    updatePlayer((prev) => ({
      ...prev,
      dust: Math.max(0, (prev.dust || 0) + Number(reply.dustDiff)),
      equips: [...prev.equips.filter((x) => !gone2.includes(x.id)), next],
      // Como o jogo faz: os times salvos perdem o item que não existe mais.
      boardConfigs: Object.fromEntries(Object.entries(prev.boardConfigs || {}).map(([k, list2]) => [k, Array.isArray(list2) ? list2.map((x) => gone2.includes(x?.equipId) ? { ...x, equipId: void 0 } : x) : list2]))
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
    const battles2 = await fightUntil({ room: spot.room, done: () => count2() > start, what: "buscar item", status, mine });
    log("O item caiu depois de " + battles2 + " batalha(s)!", "good");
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
    const names3 = player().equips.filter((e) => ids.includes(e.id)).map(itemName).join(", ");
    const { dustDiff } = await api("game.equipsToDust", ids, mine);
    if (!Number.isFinite(Number(dustDiff))) throw new Halt("Resposta inesperada. Recarregue o jogo para conferir.");
    updatePlayer((prev) => ({ ...prev, dust: (prev.dust || 0) + Number(dustDiff), equips: prev.equips.filter((e) => !ids.includes(e.id)) }));
    act("item", "Desencantou " + ids.length + " item(ns) por " + dustDiff + " de poeira: " + names3 + ".");
  }
  var forgeCost, dustOf;
  var init_itens = __esm({
    "mod/src/inventario/itens.js"() {
      init_conta();
      init_erros();
      init_farmar();
      init_motor();
      init_memoria();
      init_formacoes();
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

  // mod/src/batalha/adiantar.js
  function ahead(key, fn, mine) {
    if (going) return;
    const me = going = { key, over: null };
    me.over = (async () => {
      try {
        while (run.phase !== "watching") {
          await sleep(300);
          checkEpoch(mine);
        }
        await fn();
      } catch (error) {
        if (!(error instanceof Halt)) console.error("[BestiaryBot NG]", error);
      } finally {
        if (going === me) going = null;
      }
    })();
  }
  var going, joined;
  var init_adiantar = __esm({
    "mod/src/batalha/adiantar.js"() {
      init_erros();
      init_estado();
      init_tarefas();
      going = null;
      joined = async (key) => {
        if (going?.key === key) await going.over;
      };
    }
  });

  // mod/src/batalha/fases.js
  function growthWatch() {
    let then = null;
    return () => {
      const now2 = player().monsters.reduce((sum, m) => sum + (m.tier ?? 0) * 100 + globalThis.state.utils.expToCurrentLevel(m.exp || 0), 0);
      if (then !== null && now2 <= then + 50 && now2 >= then - 50) return false;
      const grew2 = then !== null && now2 > then;
      then = now2;
      return grew2;
    };
  }
  async function fightOnce(room, team, mine) {
    if (await skipOne({ room, team }, mine)) return run.last === "victory";
    await ensureStamina(room.staminaCost, mine);
    gotoRoom(room.id);
    placeTeam(team, "manual");
    await readyToFight(room.id, team, mine);
    await startBattle();
    if (run.phase !== "watching") throw new Halt("A batalha não começou.");
    await waitFor(() => run.phase === "idle", TEST_TIMEOUT_MS, mine);
    if (!["victory", "defeat"].includes(run.last)) throw new Halt("Não consegui ler o resultado da batalha.");
    await sleep(1500);
    globalThis.state.board.send({ type: "closeRewards" });
    return run.last === "victory";
  }
  async function clearRooms(mine, enough2 = null) {
    const stuck2 = /* @__PURE__ */ new Map();
    let battles2 = 0;
    let cleared = 0;
    const limit2 = enough2 ? Infinity : cfg.clearBattles;
    try {
      for (; ; ) {
        checkEpoch(mine);
        if (enough2?.()) return;
        const room = pendingRooms().find((x) => !stuck2.has(x.id));
        if (!room) return;
        if (battles2 >= limit2) throw new Halt("Limite de " + cfg.clearBattles + " batalhas atingido.");
        gotoRoom(room.id);
        log("Fase " + roomName(room.id) + ": conferindo o time...", "", true);
        await joined("fase:" + room.id);
        const team = await teamFor(room, mine, (percent2) => {
          estado.doing = "fase " + roomName(room.id) + ": time " + percent2 + "%";
        });
        if (percentOf(team) < cfg.clearChance) {
          stuck2.set(room.id, percentOf(team));
          tooHard.add(room.id);
          log(roomName(room.id) + ": o melhor time vence só " + percentOf(team) + "%. Pulei, sem gastar stamina. Procuro de novo quando a sua conta estiver mais forte.", "warn");
          continue;
        }
        const next = pendingRooms().find((x) => x.id !== room.id && !stuck2.has(x.id));
        if (next) ahead("fase:" + next.id, () => teamFor(next, mine), mine);
        let won = false;
        for (let n = 1; n <= cfg.clearTries && !won && !enough2?.(); n++) {
          if (battles2 >= limit2) throw new Halt("Limite de " + cfg.clearBattles + " batalhas atingido.");
          log(roomName(room.id) + ", tentativa " + n + " (" + percentOf(team) + "%): " + team.criaturas.map((c) => c.nome).join(", ") + ".");
          battles2++;
          estado.doing = "fase " + roomName(room.id) + ": lutando";
          won = await fightOnce(room, team, mine);
        }
        if (!won && enough2?.()) return;
        if (won && !await waitFor(() => player().rooms?.[room.id], 1e4, mine)) throw new Halt("Venci, mas o jogo não registrou a fase. Recarregue a página.");
        if (won) {
          cleared++;
          tooHard.delete(room.id);
          log("FASE ZERADA: " + roomName(room.id) + "!", "good");
        } else stuck2.set(room.id, percentOf(team));
      }
    } finally {
      log("Zerar fases: " + cleared + " zerada(s) em " + battles2 + " batalha(s)." + (stuck2.size ? " Travou em: " + [...stuck2].map(([id, n]) => roomName(id) + " (" + n + "%)").join(", ") + "." : ""), cleared ? "good" : "warn");
    }
  }
  var tooHard, pendingRooms, teamFor;
  var init_fases = __esm({
    "mod/src/batalha/fases.js"() {
      init_erros();
      init_adiantar();
      init_autoplay();
      init_preparo();
      init_sandbox();
      init_pular();
      init_times();
      init_config();
      init_estado();
      init_jogo();
      init_registro();
      init_tarefas();
      init_proibicoes();
      tooHard = /* @__PURE__ */ new Set();
      pendingRooms = () => huntRooms().filter((room) => !player().rooms?.[room.id]).sort((a, b) => Number(tooHard.has(a.id)) - Number(tooHard.has(b.id)));
      teamFor = async (room, mine, say2 = () => {
      }) => await readyTeam(room.id, mine, { min: cfg.clearChance }) ?? (settled(room.id) ? await readyTeam(room.id, mine) : null) ?? (await searchTeams(room.id, "seguranca", say2, mine, { quick: true })).teams[0];
    }
  });

  // mod/src/treino/grupo.js
  function groupOrder(only2 = null, anyone = false) {
    const place2 = new Map(sequence().filter((x) => x.plan).map((x, i) => [x.plan.m.id, i + 1]));
    return learnersNow(anyone).filter((x) => !only2 || only2.has(x.m.id)).map((x) => {
      const ready = !!x.need && !x.missing;
      const xp = "falta " + shortExp(x.expLeft) + " de XP até o nível " + x.cap;
      const at2 = place2.get(x.m.id);
      return { x, ready, spare: anyone && !!estado.focus && !invest(x.m), at: at2 ?? Infinity, why: ready ? "já tem as cópias do tier " + (x.tier + 1) + ", " + xp : (at2 ? "nº " + at2 + " da sua sequência, " : "fora do ranking, ") + xp };
    }).sort((a, b) => Number(a.spare) - Number(b.spare) || Number(b.ready) - Number(a.ready) || a.at - b.at || a.x.expLeft - b.x.expLeft);
  }
  async function seat(room, team, m, mine) {
    if (team.pecas.some((x) => x.m.id === m.id)) return team;
    const level2 = (x) => globalThis.state.utils.expToCurrentLevel(x.m.exp);
    const twin = team.pecas.findIndex((x) => x.m.gameId === m.gameId);
    const order2 = twin >= 0 ? [twin] : team.pecas.map((_, i) => i).sort((a, b) => level2(team.pecas[a]) - level2(team.pecas[b]));
    for (const i of order2) {
      const next = await rateTeam(room.id, team.pecas.map((x, j) => j === i ? { ...x, m } : x), mine, FINAL_SEEDS, 0, cfg.masterChance);
      if (percentOf(next) >= cfg.masterChance) return next;
    }
    return null;
  }
  async function fillGaps(room, team, needy, mine, first = null, floor = 0) {
    let best = team;
    for (const [i, { m }] of team.pecas.entries()) {
      if (needy.has(m.id)) continue;
      const others = new Set(best.pecas.filter((_, j) => j !== i).map((x) => x.m.gameId));
      const line = groupOrder(null, true).map((g) => g.x.m).filter((x) => !others.has(x.gameId)).sort((a, b) => first ? Number(first.has(b.id)) - Number(first.has(a.id)) : 0).slice(0, TRY_FIRST);
      for (const next of line) {
        const rated = await rateTeam(room.id, best.pecas.map((x, j) => j === i ? { ...x, m: next } : x), mine, FINAL_SEEDS, floor, cfg.masterChance);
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
    if (!old || !(pick.room || mayHunt(old.room.id))) return null;
    const needy = needyOf(pick);
    const team = await fillGaps(old.room, old.team, needy, mine, pick.only);
    const { since = 0, boosted: boosted2 } = old.info;
    if (team !== old.team) remember(keyOf(pick), old.room.id, team, old.sign, old.info);
    const ids = team.criaturas.map((c) => c.id).filter((id) => needy.has(id));
    const wanted = ids.filter((id) => !pick.only || pick.only.has(id)).length;
    if (!wanted) return null;
    const seen = seenIn(old.room.id);
    return { room: old.room, team, ids, count: ids.length, known: true, seen: !!seen?.wins, xp: xpOf(old.room.id), fresh: old.sign === world() && Date.now() - since < DAY && boosted2 === boostedNow() };
  }
  async function findGroup(status, mine, before, pick) {
    const best = await pickGroup(status, mine, before, pick);
    if (pick.only) {
      const needy = needyOf(pick);
      best.team = await fillGaps(best.room, best.team, needy, mine, pick.only);
      best.ids = best.team.criaturas.map((c) => c.id).filter((id) => needy.has(id));
    }
    remember(keyOf(pick), best.room.id, best.team, world(), { since: Date.now(), count: best.count, boosted: boostedNow() });
    return { ...best, count: best.ids.length, fresh: true };
  }
  async function pickGroup(status, mine, before, pick) {
    const order2 = groupOrder(pick.only).map((g) => g.x);
    if (order2.length > FIRST) {
      const best = await searchGroup(order2.slice(0, FIRST), status, mine, before, pick.room);
      if (best) return best;
    }
    return searchGroup(order2, status, mine, before, pick.room, true);
  }
  async function searchGroup(list2, status, mine, before, only2, last5) {
    if (!list2.length) throw new Halt("Nenhuma criatura precisa de XP: todas estão no nível máximo do tier delas.");
    const ids = new Set(list2.map((x) => x.m.id));
    const ready = new Set(list2.filter((x) => x.need && !x.missing).map((x) => x.m.id));
    const stats = roomStats();
    const rooms = (only2 ? [only2] : huntRooms()).map((room) => {
      const seen = seenIn(room.id, stats);
      const xp = xpOf(room.id);
      return { room, xp, seen: !!seen?.wins, top: xp * Math.min(room.maxTeamSize || 4, list2.length) / room.staminaCost };
    }).filter((x) => x.top > 0).sort((a, b) => b.top - a.top).slice(0, 8);
    let best = null;
    for (const [i, x] of inSeries(rooms)) {
      if (best && x.top * 2 <= best.gain) break;
      estado.doing = "treino em grupo: testando " + roomName(x.room.id);
      status("Testando " + roomName(x.room.id) + " (" + (i + 1) + " de até " + rooms.length + ")..." + (best ? " Melhor até agora: " + roomName(best.room.id) + ", com " + best.count + " aprendendo." : ""));
      const base = await readyTeam(x.room.id, mine, { min: cfg.masterChance });
      const filled = base && await fillGaps(x.room, base, ids, mine, ids);
      const learning = filled ? filled.criaturas.filter((c) => ids.has(c.id)).length : 0;
      const enough2 = learning >= Math.min(list2.length, Math.max(1, filled?.criaturas.length - 1));
      const { teams } = enough2 ? { teams: [filled] } : await searchTeams(x.room.id, "velocidade", () => {
      }, mine, { seconds: Math.max(1, Math.round(cfg.teamSeconds / 5)), quick: true, learners: ids, starts: setupsOf("grupo:" + x.room.id).map((s) => s.setup) });
      if (teams[0] && percentOf(teams[0]) >= cfg.masterChance) remember("grupo:" + x.room.id, x.room.id, teams[0], "");
      if (learning && !enough2) teams.push(filled);
      for (const team of teams) {
        const count2 = team.criaturas.filter((c) => ids.has(c.id)).length;
        const value = team.criaturas.reduce((sum, c) => sum + (ids.has(c.id) ? (ready.has(c.id) ? 1.5 : 1) * (before.has(c.id) ? 1.3 : 1) : 0), 0);
        const gain = team.vitoria * value * x.xp / x.room.staminaCost;
        if (count2 && percentOf(team) >= cfg.masterChance && !(best && best.gain >= gain)) best = { ...x, team, count: count2, gain, ids: team.criaturas.map((c) => c.id).filter((id) => ids.has(id)) };
      }
    }
    if (!best && last5) throw new Halt("Nenhum time vence " + cfg.masterChance + "% ou mais " + (only2 ? "em " + roomName(only2.id) + " " : "") + "levando " + (list2.length > 4 ? "criaturas que precisam de XP" : list2.map((x) => speciesName(x.m)).join(", ")) + ". O mínimo muda em Configurações, Masterizar.");
    return best;
  }
  function tellChanges(before, ids) {
    const why = new Map(groupOrder(null, true).map((g) => [g.x.m.id, g.why]));
    const named = (id) => {
      const m = player().monsters.find((x) => x.id === id);
      return m && speciesName(m) + " nv " + globalThis.state.utils.expToCurrentLevel(m.exp);
    };
    for (const id of before) {
      if (ids.includes(id) || planOf(id)?.expLeft === 0) continue;
      log("Saiu " + (named(id) ?? "uma criatura que não está mais no bestiário") + (!named(id) ? "" : inDaycareNow(id) ? ": foi para a creche" : ": outro time rende mais agora") + ".");
    }
    for (const id of ids) if (!before.has(id)) log("Entrou " + named(id) + (why.has(id) ? ": " + why.get(id) : "") + ".");
  }
  function refine(spot, mine, before, pick) {
    const later = { next: null, busy: true };
    const same2 = (t) => t.criaturas.map((c) => c.id).sort().join();
    const doing = estado.doing;
    const worth = (x) => x.team.vitoria * x.ids.length * x.xp / x.room.staminaCost;
    const old = setupsOf(keyOf(pick)).find((x) => x.roomId === spot.room.id);
    if (old) remember(keyOf(pick), spot.room.id, spot.team, world(), { ...old.info, since: Date.now(), boosted: boostedNow() });
    findGroup(() => {
      estado.doing = doing + " (procurando um melhor)";
    }, mine, before, pick).then((best) => {
      estado.doing = doing;
      if (same2(best.team) !== same2(spot.team) && worth(best) > worth(spot) * BETTER2) later.next = best;
      else remember(keyOf(pick), spot.room.id, spot.team, world(), { since: Date.now(), count: spot.count, boosted: boostedNow() });
    }).catch(() => {
      estado.doing = doing;
    }).finally(() => {
      later.busy = false;
    });
    return later;
  }
  async function trainGroup(status, mine, enough2 = () => false, pick = {}) {
    let later = null;
    let again = false;
    const better = () => {
      const n = later?.next;
      if (n) later = null;
      return n && n.ids.every((id) => planOf(id)?.expLeft && !inDaycareNow(id)) ? n : null;
    };
    let training = /* @__PURE__ */ new Set();
    let battles2 = 0;
    let failed = 0;
    let total = 0;
    let told4 = "";
    const levels = () => new Map(player().monsters.map((m) => [m.id, m.exp]));
    try {
      for (const id of pick.only ?? []) {
        estado.chosen.add(id);
        if (planOf(id)?.expLeft) await takeOut(id, mine);
      }
      while (!enough2()) {
        const left = battleCap() - battles2;
        if (left <= 0) throw new Halt("Limite de " + battleCap() + " batalhas atingido.");
        await ensureRoom(mine);
        if (pick.only && !groupOrder(pick.only).length) return log("Pronto: as escolhidas chegaram ao nível máximo do tier. Para passar daí, só subindo o tier.", "good");
        const spot = better() ?? (again ? null : await lastGroup(mine, pick)) ?? await findGroup(status, mine, training, pick);
        again = false;
        tellChanges(training, spot.ids);
        training = new Set(spot.ids);
        const missing2 = () => spot.ids.filter((id) => planOf(id)?.expLeft > 0).length;
        while (missing2() === spot.ids.length && battles2 < battleCap() && !enough2()) {
          if (!skipping()) await ensureStamina(spot.room.staminaCost, mine, true);
          await quiet(mine);
          const gone2 = spot.team.criaturas.some((c) => !player().monsters.some((m) => m.id === c.id) || inDaycareNow(c.id));
          if (gone2) {
            log("Uma criatura do time saiu do deck. Vou procurar outro time.", "warn");
            break;
          }
          const at2 = await floorFor(spot.room, spot.team, mine, { min: cfg.masterChance });
          if (percentOf(at2.team) < cfg.copyChance) throw new Halt("Em " + (100 + 20 * at2.goal) + "% de " + roomName(spot.room.id) + " o time vence só " + percentOf(at2.team) + "%. Não gastei stamina.");
          const where2 = roomName(spot.room.id) + (at2.floor ? " em " + (100 + 20 * at2.floor) + "%" : "");
          const names3 = spot.team.criaturas.filter((c) => spot.ids.includes(c.id)).map((c) => c.nome + " " + c.nivel).join(", ");
          if (!skipping() || told4 !== where2 + names3) log((spot.known ? "Time guardado, sem recalcular. " : "") + "Treino em grupo em " + where2 + " (vence " + percentOf(at2.team) + "%): " + spot.count + " ganhando ~" + big(spot.xp) + " de XP cada: " + names3 + ".", "good");
          told4 = where2 + names3;
          status("Treinando " + spot.count + " em " + where2 + ". STOP pausa.");
          estado.doing = "treino em grupo: " + where2;
          const before = { ...tally };
          const exp = levels();
          const worse = () => {
            const s = at2.floor ? null : seenIn(spot.room.id);
            return !spot.seen && s?.wins && s.xpWon / s.wins < spot.xp * 0.8;
          };
          if (!spot.fresh && !later?.busy) {
            later = refine(spot, mine, training, pick);
            spot.fresh = true;
          }
          if (!await skipOne({ room: spot.room, team: at2.team, floor: at2.floor }, mine)) {
            if (cfg.skip) await ensureStamina(spot.room.staminaCost, mine, true);
            gotoRoom(spot.room.id, at2.floor);
            placeTeam(at2.team, "autoplay", at2.floor);
            await readyToFight(spot.room.id, at2.team, mine, at2.floor);
            await startBattle(() => skipping() || missing2() < spot.ids.length || at2.floor < at2.goal && reached(spot.room.id) >= at2.floor || worse() || enough2() || !!later?.next, battleCap() - battles2);
            if (run.phase === "idle") throw new Halt("O treino não começou.");
            await sessionEnd(spot.room.staminaCost, mine);
          }
          const fought = tally.fights - before.fights || run.runs;
          battles2 += Math.max(1, fought);
          failed = tally.wins > before.wins || run.runs && tally.fights === before.fights ? 0 : failed + Math.max(1, fought);
          if (failed >= 3) forgetNotes();
          for (const m of player().monsters) if (exp.has(m.id)) total += Math.max(0, m.exp - exp.get(m.id));
          if (at2.floor && estado.floorPick === null && failed >= 3) {
            lower(spot.room.id, at2.floor);
            log("Perdi " + failed + " seguidas em " + where2 + ". Desço um andar.", "warn");
            failed = 0;
          }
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
          if (x && !x.expLeft) log(speciesName(x.m) + " chegou ao nível " + x.cap + ". " + (x.done ? "MASTERIZADA!" : x.ready ? "PRONTA para o tier " + (x.tier + 1) + "." : "Agora " + missingText(x) + "."), "good");
        }
      }
    } finally {
      estado.chosen.clear();
      if (battles2) log("Treino em grupo: " + battles2 + " batalha(s), " + big(total) + " de XP somada.", "good");
    }
  }
  var learnersNow, FIRST, keyOf, needyOf, DAY, boostedNow, TRY_FIRST, BETTER2;
  var init_grupo = __esm({
    "mod/src/treino/grupo.js"() {
      init_conta();
      init_erros();
      init_autoplay();
      init_preparo();
      init_memoria();
      init_andares();
      init_pular();
      init_melhor_andar();
      init_notas();
      init_times();
      init_batalhas();
      init_espaco();
      init_vaga_creche();
      init_config();
      init_estado();
      init_formato();
      init_jogo();
      init_registro();
      init_tarefas();
      init_maestria();
      init_ranking();
      init_xp();
      init_proibicoes();
      learnersNow = (anyone = false) => masteryList({ shinies: true }).filter((x) => x.expLeft && !inDaycareNow(x.m.id) && (anyone || !estado.focus || invest(x.m))).sort((a, b) => a.expLeft - b.expLeft);
      FIRST = 10;
      keyOf = ({ key, only: only2, room }) => key ?? (only2 ? "escolhidas:" + [...only2].sort().join("+") + ":" + (room?.id ?? "") : "grupo");
      needyOf = (pick) => new Set(learnersNow().map((x) => x.m.id).filter((id) => !pick.over?.has(id)));
      DAY = 864e5;
      boostedNow = () => contextOf("daily")?.boostedMap?.roomId ?? null;
      TRY_FIRST = 8;
      BETTER2 = 1.15;
    }
  });

  // mod/src/objetivos/subir.js
  function climbable({ room: only2 = "", top = limit() } = {}) {
    if (!hasFloors()) return [];
    if (grew()) hard.clear();
    return openRooms().filter((room) => (only2 ? room.id === only2 : mayHunt(room.id)) && reached(room.id) >= 0 && reached(room.id) < top && !isBoosted(room) && !(hard.get(room.id) <= reached(room.id) + 1)).sort((a, b) => reached(a.id) - reached(b.id) || a.staminaCost - b.staminaCost);
  }
  async function teamFor2(room, floor, mine) {
    const team = await readyTeam(room.id, mine, { floor, min: cfg.clearChance }) ?? (await searchTeams(room.id, "seguranca", () => {
    }, mine, { seconds: Math.max(1, Math.round(cfg.teamSeconds / 2)), quick: true, floor })).teams[0] ?? null;
    const learners = new Set(learnersNow().map((x) => x.m.id));
    if (!team || percentOf(team) < cfg.masterChance || !learners.size || team.criaturas.some((c) => learners.has(c.id))) return team;
    return fillGaps(room, team, learners, mine, learners, floor);
  }
  async function climbOnce(room, status, mine, enough2 = () => false, pick = {}) {
    const floor = reached(room.id) + 1;
    status("Testando " + roomName(room.id) + " no " + floorName(floor) + "...");
    await joined("andar:" + room.id + ":" + floor);
    const team = await teamFor2(room, floor, mine);
    if (!team || percentOf(team) < cfg.clearChance) {
      hard.set(room.id, floor);
      log(roomName(room.id) + ": no " + floorName(floor) + " o melhor time vence só " + (team ? percentOf(team) : 0) + "%. Fico no " + floorName(floor - 1) + ", sem gastar stamina.", "warn");
      return false;
    }
    log(roomName(room.id) + " no " + floorName(floor) + " (vence " + percentOf(team) + "%" + (team.from ? ", formação " + team.from : "") + "): " + team.criaturas.map((c) => c.nome).join(", ") + ".");
    const up = () => reached(room.id) >= floor;
    const from = estado.battles;
    const after = climbable(pick).find((x) => x.id !== room.id);
    const next = after && reached(after.id) <= floor ? { room: after, floor: reached(after.id) + 1 } : floor < (pick.top ?? limit()) ? { room, floor: floor + 1 } : null;
    if (next) ahead("andar:" + next.room.id + ":" + next.floor, () => teamFor2(next.room, next.floor, mine), mine);
    await fightUntil({ room, floor, team, done: () => up() || enough2(), what: "subir ao " + floorName(floor), status, mine, max: cfg.clearTries, min: cfg.clearChance });
    if (up()) {
      log(roomName(room.id) + ": venci o " + floorName(floor) + "!", "good");
      return true;
    }
    if (!enough2()) {
      hard.set(room.id, floor);
      log(roomName(room.id) + ": não venci o " + floorName(floor) + " em " + (estado.battles - from) + " batalha(s). Vou para o próximo mapa.", "warn");
    }
    return false;
  }
  async function climbRooms(status, mine, enough2 = null, pick = {}) {
    if (!hasFloors()) throw new Halt("Para passar de 100%, compre antes a melhoria Andares: menu ⋯, Loja de melhorias.");
    const from = estado.battles;
    const over = () => enough2 ? enough2() : estado.battles - from >= cfg.clearBattles;
    let up = 0;
    try {
      for (let room; !over() && ([room] = climbable(pick)) && room; ) {
        checkEpoch(mine);
        if (await climbOnce(room, status, mine, over, pick)) up++;
      }
    } finally {
      log("Subir andares: " + up + " andar(es) em " + (estado.battles - from) + " batalha(s).", up ? "good" : "warn");
    }
    return up;
  }
  var limit, isBoosted, hard, grew;
  var init_subir = __esm({
    "mod/src/objetivos/subir.js"() {
      init_andares();
      init_adiantar();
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
      init_proibicoes();
      limit = () => Math.min(TOP, cfg.climbTo);
      isBoosted = (room) => contextOf("daily")?.boostedMap?.roomId === room.id;
      hard = /* @__PURE__ */ new Map();
      grew = growthWatch();
    }
  });

  // mod/src/treino/escolhido.js
  function roomFor(where2) {
    if (!where2) return null;
    const room = where2 === BOOSTED ? boostedRoom() : openRooms().find((r) => r.id === where2);
    if (!room) log(where2 === BOOSTED ? "O mapa boosted de hoje não está aberto para você. Escolho o mapa eu mesmo." : roomName(where2) + " não está aberto para você. Escolho o mapa eu mesmo.", "warn");
    return room ?? null;
  }
  async function pickedTeam({ room, id = null, min = cfg.masterChance }, status, mine) {
    if (id) await takeOut(id, mine);
    const m = id ? player().monsters.find((x) => x.id === id) : null;
    if (id && !m) throw new Stuck("A criatura escolhida não está mais no bestiário.");
    if (m && inDaycareNow(id)) throw new Stuck(speciesName(m) + " está na creche. Tire de lá para treinar em batalha.");
    const key = "escolhido:" + room.id + ":" + (id ?? "");
    const learners = learnerWorth();
    const worth = (t) => t.criaturas.reduce((sum, c) => sum + (learners.get(c.id) || 0), 0);
    status("Conferindo o time guardado...", 0);
    const old = await recall(key, min, mine);
    if (old && (!id || old.team.criaturas.some((c) => c.id === id))) {
      const team = await fillGaps(room, old.team, /* @__PURE__ */ new Set([...learners.keys(), id]), mine);
      if (id || worth(team)) return { room, team, known: true, good: true };
    }
    const base = await readyTeam(room.id, mine, { min: Math.max(min, cfg.masterChance) });
    const seated = base && (m ? await seat(room, base, m, mine) : base);
    const ready = seated && await fillGaps(room, seated, /* @__PURE__ */ new Set([...learners.keys(), id]), mine);
    if (ready && (id || worth(ready))) {
      remember(key, room.id, ready, world());
      return { room, team: ready, known: true, good: true };
    }
    const seconds = Math.max(2, Math.round(cfg.teamSeconds / 2));
    let closest = null;
    for (const [, opts] of inSeries([{ learners }, {}].filter((x) => x.learners ? learners.size : id))) {
      const { teams } = await searchTeams(room.id, "velocidade", (percent2) => status("Procurando um time em " + roomName(room.id) + ": " + percent2 + "%", percent2), mine, { seconds, quick: true, must: m, ...opts });
      const [best] = teams.filter((t) => percentOf(t) >= min && (id || worth(t))).sort((a, b) => worth(b) - worth(a) || b.vitoria - a.vitoria);
      if (best) {
        remember(key, room.id, best, world());
        return { room, team: best, good: true };
      }
      for (const team of teams) if (!closest || team.vitoria > closest.vitoria) closest = team;
    }
    if (!closest) throw new Stuck("Nenhuma criatura precisa de XP: todas estão no nível máximo do tier delas.");
    return { room, team: closest, good: false };
  }
  async function tryPicked({ where: where2, id }, status, mine) {
    if (id && inDaycareNow(id)) throw new Halt("Ela está na creche. Ao Começar, eu tiro de lá.");
    const room = roomFor(where2);
    if (!room) throw new Halt("Escolha um mapa aberto para testar.");
    const { team, good } = await pickedTeam({ room, id }, status, mine);
    const xp = xpOf(room.id);
    const plan3 = id && planOf(id);
    const learners = learnerWorth();
    const gain = team.criaturas.filter((c) => learners.has(c.id)).length;
    return roomName(room.id) + ": vence " + percentOf(team) + "% com " + team.criaturas.map((c) => c.nome).join(", ") + ". " + gain + " de " + team.criaturas.length + " ganham XP, ~" + big(xp) + " cada por vitória." + (!plan3 ? "" : plan3.expLeft > 0 ? xp ? " " + speciesName(plan3.m) + " chega ao nível " + plan3.cap + " em ~" + big(Math.ceil(plan3.expLeft / xp)) + " vitórias." : "" : " " + speciesName(plan3.m) + " já está no nível máximo do tier e não ganha XP agora.") + (good ? "" : " Está abaixo do mínimo de " + cfg.masterChance + "%, que você muda em Configurações, Masterizar.");
  }
  var BOOSTED, boostedRoom, SPARE, learnerWorth, tooWeak;
  var init_escolhido = __esm({
    "mod/src/treino/escolhido.js"() {
      init_conta();
      init_memoria();
      init_times();
      init_vaga_creche();
      init_config();
      init_erros();
      init_estado();
      init_formato();
      init_jogo();
      init_registro();
      init_grupo();
      init_maestria();
      init_xp();
      BOOSTED = "boosted";
      boostedRoom = () => {
        const id = contextOf("daily")?.boostedMap?.roomId;
        return openRooms().find((r) => r.id === id) ?? null;
      };
      SPARE = 0.2;
      learnerWorth = () => new Map(learnersNow(true).map((x) => [x.m.id, (estado.focus && !invest(x.m) ? SPARE : 1) * (x.need && !x.missing ? 1.5 : 1) * (estado.focus?.has(x.m.id) ? 1.3 : 1)]));
      tooWeak = ({ room, team }, min = cfg.masterChance) => "O melhor time vence só " + percentOf(team) + "% em " + roomName(room.id) + " e o mínimo é " + min + "%. Não gastei stamina. O mínimo muda em Configurações, Masterizar.";
    }
  });

  // mod/src/treino/da-sala.js
  function locals(roomId) {
    const drops2 = speciesIn(roomId);
    return learnersNow(true).filter((x) => drops2.has(x.m.gameId)).map((x) => x.m);
  }
  async function localTeam(room, status, mine, closest = () => {
  }) {
    const mates = locals(room.id);
    if (!mates.length) return null;
    const ids = new Set(mates.map((m) => m.id));
    const worth = learnerWorth();
    const count2 = (t) => t.criaturas.reduce((sum, c) => sum + (ids.has(c.id) ? worth.get(c.id) || 0 : 0), 0);
    const key = "sala:" + room.id;
    const sign = world() + "/" + whoOf(room.id);
    const growing2 = new Set(learnersNow(true).map((x) => x.m.id));
    const old = await recall(key, cfg.masterChance, mine);
    if (old && count2(old.team)) return fillGaps(room, old.team, growing2, mine, ids);
    if (gaveUp(key, sign)) return null;
    const base = await readyTeam(room.id, mine, { min: cfg.masterChance });
    const swapped = base && await fillGaps(room, base, ids, mine, ids);
    if (swapped && count2(swapped)) {
      remember(key, room.id, swapped, sign);
      return swapped;
    }
    status("Procurando um time em " + roomName(room.id) + " com " + mates.map(speciesName).join(" e ") + "...");
    const { teams } = await searchTeams(room.id, "velocidade", () => {
    }, mine, { seconds: Math.max(2, Math.round(cfg.teamSeconds / 2)), quick: true, learners: new Map(mates.map((m) => [m.id, worth.get(m.id) || 0])) });
    const [best] = teams.filter((t) => percentOf(t) >= cfg.masterChance && count2(t)).sort((a, b) => count2(b) - count2(a) || b.vitoria - a.vitoria);
    if (!best) {
      giveUp(key, room.id, sign);
      closest(Math.max(0, ...teams.filter(count2).map(percentOf)));
      return null;
    }
    const team = await fillGaps(room, best, growing2, mine, ids);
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
    const drops2 = [...speciesIn(room.id)];
    const names3 = drops2.map((gameId) => speciesName({ gameId })).join(", ");
    const name = roomName(room.id);
    if (!mates.length) {
      const own = player().monsters.some((m) => drops2.includes(m.gameId));
      throw new Halt(name + " dá " + names3 + ". " + (own ? "As suas já estão no nível máximo do tier e não ganhariam XP." : "Você ainda não tem nenhuma delas.") + " Vou com o time mais forte.");
    }
    let near = 0;
    const team = await localTeam(room, status, mine, (n) => {
      near = n;
    });
    if (!team) return name + ": levando " + mates.map(speciesName).join(" ou ") + ", o melhor time vence " + near + "% e o mínimo é " + cfg.masterChance + "%. Ao Começar, vou com o mais forte. O mínimo muda em Configurações.";
    const growing2 = new Set(learnersNow(true).map((x) => x.m.id));
    const up = team.criaturas.filter((c) => growing2.has(c.id));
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
      init_escolhido();
      init_grupo();
      init_xp();
      whoOf = (roomId) => locals(roomId).map((m) => m.id).sort().join("+");
    }
  });

  // mod/src/objetivos/task.js
  async function huntAndClimb(status, mine, enough2 = () => false) {
    const task2 = taskState();
    if (!task2?.gameId) throw new Halt("Você não tem task de caça agora.");
    const over = () => taskState()?.done !== false;
    const done = () => over() || enough2();
    if (topped(task2.gameId) && !done()) {
      log("Você já masterizou " + task2.name + ". Vou aproveitar a task para subir a porcentagem do mapa.");
      for (; ; ) {
        const room = huntSpot(task2.gameId)?.room;
        checkEpoch(mine);
        if (done() || !room || !climbable().some((r) => r.id === room.id) || !await climbOnce(room, status, mine, done)) break;
      }
    }
    if (over() || !enough2()) await huntTask(status, mine, localPicker(status, mine), enough2);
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

  // mod/src/objetivos/mapas.js
  function goldSpots() {
    const stats = roomStats();
    const drops2 = perWin((b) => b.d ? 1 : 0) ?? 1;
    const perStamina2 = perWin((b) => b.c ? b.o / b.c : 0) ?? GOLD_GUESS / 12;
    return huntRooms().map((room) => {
      const seen = seenIn(room.id, stats);
      const each = (seen?.wins >= 3 ? seen.gold / seen.wins : perStamina2 * room.staminaCost) + drops2 * SELL;
      return { room, each: Math.round(each), value: each / room.staminaCost };
    }).sort((a, b) => b.value - a.value);
  }
  function dustSpots() {
    const boosted2 = contextOf("daily")?.boostedMap?.roomId;
    return huntRooms().map((room) => {
      let foes = [];
      try {
        foes = globalThis.state.utils.getBoardMonstersFromRoomId(room.id).filter((v) => v.villain !== false);
      } catch (_) {
      }
      const mine = room.id === boosted2;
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
      init_proibicoes();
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
    const share = data.batalhas.length >= ENOUGH2 ? potionsIn(data.batalhas).share + "% no seu histórico" : "uns " + WIKI_SHARE + "%, segundo a wiki";
    const all = "Qualquer mapa devolve em poções a mesma parte da stamina gasta (" + share + "). O que rende a mais são as tasks de caça.";
    const t = taskState();
    if (!t) return all + " Você ainda não tem as tasks: elas ficam na Loja de melhorias, por gold.";
    const missing2 = SUPREME_RANK - t.rank;
    const prize = " Cada uma dá 1 poção " + POTION_NAMES[t.potion] + (missing2 > 0 ? "; com mais " + missing2 + " entregue(s), passa a dar Supreme." : ".");
    const spot = t.gameId && huntSpot(t.gameId);
    const now2 = !t.gameId ? t.canStart ? "pegar uma task nova" : "treinar até a próxima task, em " + inTime(t.resetAt) : t.done ? "entregar a task de " + t.name : spot ? "caçar " + t.name + " (" + t.kills + " de " + t.need + ") em " + roomName(spot.room.id) : "treinar: nenhum mapa aberto tem " + t.name + ", a sua task";
    return all + prize + " Agora: " + now2 + ".";
  }
  function potionLeft() {
    const t = taskState();
    if (t?.gameId) return { text: "Task de " + t.name + ": " + t.kills + " de " + t.need + ", vale 1 poção " + POTION_NAMES[t.potion], part: t.kills / t.need };
    return t ? { text: t.canStart ? "Pegando a próxima task" : "Próxima task em " + inTime(t.resetAt) } : null;
  }
  async function farmPotions(status, mine, enough2 = () => false) {
    const from = tally.fights;
    const fought = () => tally.fights - from;
    const over = () => enough2() || fought() >= battleCap();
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
      const task2 = huntable();
      if (task2) {
        const before = tally.fights;
        try {
          await huntAndClimb(status, mine, over);
        } catch (error) {
          checkEpoch(mine);
          if (!(error instanceof Halt) || tally.fights > before) throw error;
          tooHard2.add(task2.gameId);
          log("Task de " + task2.name + ": " + error.message + " Sigo treinando.", "warn");
        }
        continue;
      }
      const next = () => over() || readyRewards().length > 0 || !!huntable();
      if (learnersNow().length) await trainGroup(status, mine, next);
      else await farmBest({ spots: goldSpots(), done: next, what: "farmar enquanto a task não chega", status, mine });
      await sleep(500);
    }
    log("Farm de poções terminado em " + fought() + " batalha(s).", "good");
  }
  var WIKI_SHARE, ENOUGH2, inTime;
  var init_estamina = __esm({
    "mod/src/objetivos/estamina.js"() {
      init_farmar();
      init_batalhas();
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
      ENOUGH2 = 50;
      inTime = (at2) => {
        const min = Math.max(1, Math.ceil((at2 - Date.now()) / 6e4));
        return min < 60 ? min + " min" : Math.floor(min / 60) + " h" + (min % 60 ? " " + min % 60 + " min" : "");
      };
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
  function describe(x, base) {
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
  async function whatIsMissing(roomId, status, mine, { floor = 0, goal = cfg.clearChance, known: known2 = null } = {}) {
    const note = (info) => {
      if (!floor) noteMap(roomId, info);
    };
    const starts = known2 ? [setupOf(known2)] : [];
    const search2 = (label, deck) => searchTeams(roomId, "seguranca", (percent2) => status(label + ": " + percent2 + "%", percent2), mine, { label: label + ", " + roomName(roomId), seconds: Math.min(floor ? FLOOR_SECONDS : SECONDS, cfg.teamSeconds), deck, floor, starts, quick: !!floor });
    const now2 = known2 ?? (await search2("Com o que você tem", null)).teams[0];
    const agora = percentOf(now2);
    if (agora >= goal) return { agora, chance: agora, falta: [], time: now2 };
    const p = player();
    const creatures = new Map(p.monsters.filter((m) => Number.isFinite(m.exp) && !((m.tier ?? 0) > 4)).map((m) => [m.id, creatureSteps(m)]));
    const items = new Map(p.equips.map((e) => [e.id, itemSteps(e)]));
    for (const [, stage] of inSeries(floor ? STAGES.filter((s) => !s.awaken) : STAGES)) {
      const deck = {
        monsters: [...p.monsters.map((m) => creatures.has(m.id) ? stage.creature(creatures.get(m.id)) : m), ...stage.extra?.() ?? []],
        equips: p.equips.map((e) => stage.item(items.get(e.id)))
      };
      const { teams: [found] } = await search2("Imaginando " + stage.name, deck);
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
          const rated = await rateTeam(roomId, trial, mine, PROOF, floor);
          if (percentOf(rated) >= goal) {
            team = trial;
            best = rated;
            break;
          }
        }
      }
      const falta = team.flatMap((x) => describe(x, { m: creatures.get(x.m.id)?.[0], e: x.e && items.get(x.e.id)[0] }));
      const result = { agora, chance: percentOf(best), falta, time: best };
      note({ v: agora, falta, com: result.chance, time: best.criaturas.map((c) => c.nome) });
      return result;
    }
    note({ v: agora, falta: null });
    return { agora, chance: agora, falta: null, time: now2 };
  }
  var SECONDS, FLOOR_SECONDS, NEW_GENES, PROOF, AWAKEN, awakened, itemSteps, last, STAGES;
  var init_analise = __esm({
    "mod/src/batalha/analise.js"() {
      init_conta();
      init_motor();
      init_times();
      init_chances();
      init_config();
      init_constantes();
      init_formato();
      init_jogo();
      SECONDS = 12;
      FLOOR_SECONDS = 30;
      NEW_GENES = 16;
      PROOF = 30;
      AWAKEN = 6;
      awakened = (m) => ({ ...m, ...Object.fromEntries(GENES.map((g) => [g, 20])), tier: AWAKEN, exp: Math.max(m.exp, globalThis.state.utils.expAtLevel(50)) });
      itemSteps = (e) => Array.from({ length: Math.max(1, 6 - e.tier) }, (_, i) => ({ ...e, tier: e.tier + i }));
      last = (list2) => list2[list2.length - 1];
      STAGES = [
        { name: "subindo os níveis", creature: (s) => s[Math.min(1, s.length - 1)], item: (s) => s[0] },
        { name: "subindo um tier e melhorando itens", creature: (s) => s[Math.min(2, s.length - 1)], item: (s) => s[Math.min(1, s.length - 1)] },
        { name: "com tudo no máximo", creature: last, item: last },
        { name: "com criaturas novas", creature: last, item: last, extra: newCreatures },
        { name: "despertando suas criaturas", awaken: true, creature: (s) => awakened(s[0]), item: last }
      ];
    }
  });

  // mod/src/objetivos/seladas.js
  function costAt({ room, share, boosted: boosted2 }, floor, win = 1) {
    const climb = Math.max(0, floor - 1 - reached(room.id)) * room.staminaCost;
    return climb + room.staminaCost / (win * share * sealedChance(floor, boosted2));
  }
  function sealedSpots(gameId) {
    if (!hasFloors()) return [];
    return dropSpots(gameId).filter((x) => x.open && ceiling(x) >= RED).map((x) => ({ ...x, least: costAt(x, ceiling(x)) })).sort((a, b) => a.least - b.least);
  }
  function sealedText({ id, amount }) {
    if (!hasFloors()) return "Selada só cai do " + floorName(RED) + " para cima. Antes, compre a melhoria Andares: menu ⋯, Loja de melhorias.";
    const [best] = sealedSpots(id);
    if (!best) return "Nenhum mapa aberto dá esta selada. Um Gazer serve no lugar dela.";
    const now2 = reached(best.room.id);
    const per = (floor) => pct(best.share * sealedChance(floor, best.boosted));
    return "Melhor mapa: " + roomName(best.room.id) + ", " + best.room.staminaCost + " de stamina. " + (now2 < 0 ? "Você ainda não venceu este mapa. " : "Você já venceu até o " + floorName(now2) + ". ") + "Chance por vitória: " + per(RED) + " no " + floorName(RED) + (ceiling(best) > RED ? " e " + per(ceiling(best)) + " no " + floorName(ceiling(best)) : "") + ". " + amount + " selada(s) custam pelo menos " + big(amount * best.room.staminaCost / (best.share * sealedChance(ceiling(best), best.boosted))) + " de stamina, em média. Você tem " + sealedOf(id).length + ". Antes de lutar, simulo se o seu time aguenta.";
  }
  async function teamOn(room, floor, known2, mine, { seconds = Math.max(1, Math.round(cfg.teamSeconds / 2)), min = cfg.copyChance } = {}) {
    if (known2) {
      const again = await rateTeam(room.id, known2.pecas, mine, void 0, floor);
      if (percentOf(again) >= min) return again;
    }
    const ready = await readyTeam(room.id, mine, { floor, min });
    if (ready) return ready;
    const near = nearOn(room.id, floor);
    return (await searchTeams(room.id, "seguranca", () => {
    }, mine, { seconds, quick: true, again: true, floor, starts: [...known2 ? [setupOf(known2)] : [], ...near ? [near] : []] })).teams[0] ?? null;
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
        const team = await teamOn(spot.room, floor, known2, mine, floor === RED && !closest ? { seconds: cfg.teamSeconds * 2 } : {});
        const win = team ? percentOf(team) : 0;
        if (team && win < cfg.copyChance) remember(nearKey(spot.room.id, floor), spot.room.id, team, world(), { floor });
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
    let top = Math.min(RED - 1, reached(room.id));
    for (let lo = top + 1, hi = RED - 1; lo <= hi; ) {
      const floor = Math.ceil((lo + hi) / 2);
      status("Vendo até onde o time chega: " + floorName(floor) + "...");
      const team = await teamOn(room, floor, null, mine, { seconds: Math.max(1, Math.round(cfg.teamSeconds / 4)) });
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
    const { spot, win, team } = found.closest;
    if (win >= climbMin() && reached(spot.room.id) < RED) return { ...spot, floor: RED, team, win, once: true };
    const need = await whatIsMissing(spot.room.id, (text) => status("O que falta: " + text), mine, { floor: RED, goal: cfg.copyChance, known: team });
    const top = await highest(spot.room, status, mine);
    throw new Halt("Ainda não dá: em " + roomName(spot.room.id) + " o melhor time vence " + win + "% no " + floorName(RED) + ", e o mínimo é " + cfg.copyChance + "%. " + (top < 0 ? "Hoje ele não segura nem o primeiro andar." : "Hoje ele segura até o " + floorName(top) + ".") + " " + missing(need) + " Não gastei stamina.");
  }
  async function trySealed(gameId, status, mine) {
    const x = await plan(gameId, status, mine);
    if (x.once) return "Dá para abrir, não para repetir: em " + roomName(x.room.id) + " o time vence " + x.win + "% no " + floorName(RED) + " com " + x.team.criaturas.map((c) => c.nome).join(", ") + ". Ao começar, subo até vencer esse andar uma vez. Para caçar a selada lá, o mínimo é " + cfg.copyChance + "%.";
    keep(gameId, x);
    const climb = Math.max(0, x.floor - 1 - reached(x.room.id));
    return "Dá: " + roomName(x.room.id) + " no " + floorName(x.floor) + ", vence " + x.win + "% com " + x.team.criaturas.map((c) => c.nome).join(", ") + ". " + (climb ? "Antes, subo " + climb + " andar(es), uma vitória em cada. " : "") + "A primeira selada sai em média com " + big(x.cost) + " de stamina.";
  }
  async function lastPlan(gameId, mine) {
    const old = await recall(keyOf2(gameId), cfg.copyChance, mine);
    if (!old || old.sign !== world() || Date.now() - old.info.since > DAY2 || old.info.boosted !== boostedNow2()) return null;
    const spot = sealedSpots(gameId).find((x) => x.room.id === old.room.id);
    return spot && old.info.floor <= ceiling(spot) ? { ...spot, floor: old.info.floor, team: old.team, win: percentOf(old.team) } : null;
  }
  async function farmSealed({ gameId, amount, status, mine, enough: enough2 = () => false }) {
    const before = new Set(sealedOf(gameId).map((m) => m.id));
    const got = () => sealedOf(gameId).filter((m) => !before.has(m.id)).length;
    const name = speciesName({ gameId });
    await ensureRoom(mine);
    let x = await lastPlan(gameId, mine);
    if (!x) {
      const key = "semselada:" + gameId;
      const sign = world() + "/" + forceNow();
      if (gaveUp(key, sign)) throw new Halt("o time ainda não aguenta os andares de " + name + " selada. Tento de novo quando a conta crescer ou em algumas horas.");
      try {
        x = await plan(gameId, status, mine);
      } catch (error) {
        checkEpoch(mine);
        if (error instanceof Halt) giveUp(key, "", sign);
        throw error;
      }
    }
    if (!x.once) keep(gameId, x);
    const { room } = x;
    let battles2 = 0;
    log("Selada de " + name + ": " + roomName(room.id) + " no " + floorName(x.floor) + " (vence " + x.win + "%): " + x.team.criaturas.map((c) => c.nome).join(", ") + ".", "good");
    while (reached(room.id) < x.floor - (x.once ? 0 : 1)) {
      const floor = reached(room.id) + 1;
      const team = floor === x.floor ? x.team : await teamOn(room, floor, x.team, mine, { min: climbMin() });
      if (!team || percentOf(team) < climbMin()) throw new Halt("Na subida, o melhor time vence só " + (team ? percentOf(team) : 0) + "% no " + floorName(floor) + " de " + roomName(room.id) + ". Não vou gastar stamina.");
      battles2 += await fightUntil({ room, floor, team, done: () => reached(room.id) >= floor || enough2(), what: "subir ao " + floorName(floor), status, mine, min: climbMin(), losses: CLIMB_TRIES, max: Math.min(CLIMB_TRIES, Math.max(1, battleCap() - battles2)) });
      if (enough2()) return;
      if (reached(room.id) < floor) throw new Halt("Não passei do " + floorName(floor) + " de " + roomName(room.id) + ". Parei para não gastar mais stamina.");
      log(roomName(room.id) + ": venci o " + floorName(floor) + ".", "good");
      if (battles2 >= battleCap()) throw new Halt("Limite de " + battleCap() + " batalhas atingido na subida. Comece de novo para continuar daqui.");
    }
    if (x.once) {
      giveUp("semselada:" + gameId, "", world() + "/" + forceNow());
      throw new Halt("Abri o " + floorName(x.floor) + " de " + roomName(room.id) + ". Para caçar a selada lá o time ainda vence só " + x.win + "%, e o mínimo é " + cfg.copyChance + "%. Volto quando a conta crescer.");
    }
    battles2 += await fightUntil({ room, floor: x.floor, team: x.team, done: () => got() >= amount || enough2(), what: "selada de " + name, status, mine, max: battleCap() - battles2 });
    if (got() < amount && enough2()) return;
    if (got() < amount) throw new Halt("Limite de " + battles2 + " batalhas: caíram " + got() + " de " + amount + " selada(s) de " + name + ". Comece de novo para continuar.");
    log("Você conseguiu " + got() + " selada(s) de " + name + " em " + battles2 + " batalha(s).", "good");
  }
  var ROOMS_TRIED, CLIMB_TRIES, CLIMB_MIN, climbMin, DAY2, SEALED, sealedOf, nearKey, nearOn, missing, keyOf2, boostedNow2, keep;
  var init_seladas = __esm({
    "mod/src/objetivos/seladas.js"() {
      init_andares();
      init_farmar();
      init_memoria();
      init_analise();
      init_times();
      init_chances();
      init_espaco();
      init_config();
      init_erros();
      init_estado();
      init_formato();
      init_jogo();
      init_registro();
      init_tarefas();
      ROOMS_TRIED = 4;
      CLIMB_TRIES = 12;
      CLIMB_MIN = 30;
      climbMin = () => Math.min(CLIMB_MIN, cfg.copyChance);
      DAY2 = 864e5;
      SEALED = 5;
      sealedOf = (gameId) => player().monsters.filter((m) => m.tier === SEALED && m.gameId === gameId);
      nearKey = (roomId, floor) => "quase:" + roomId + ":" + floor;
      nearOn = (roomId, floor) => setupsOf(nearKey(roomId, floor))[0]?.setup;
      missing = ({ falta, chance }) => falta?.length ? "Para chegar a " + chance + "%: " + falta.join("; ") + "." : "Imaginei suas criaturas e itens no máximo e ainda não achei time que passe. Na próxima tentativa continuo do melhor time de hoje.";
      keyOf2 = (gameId) => "selada:" + gameId;
      boostedNow2 = () => contextOf("daily")?.boostedMap?.roomId ?? null;
      keep = (gameId, x) => remember(keyOf2(gameId), x.room.id, x.team, world(), { floor: x.floor, since: Date.now(), boosted: boostedNow2() });
    }
  });

  // mod/src/objetivos/objetivos.js
  function spotsFor({ what, id, room }) {
    const all = FARM[what](id);
    const chosen2 = room && ODDS.includes(what) && all.filter((x) => x.room.id === room);
    return chosen2?.length ? chosen2 : all.filter((x) => mayHunt(x.room.id) || what === "boosted");
  }
  async function launch(job, goal, extra2 = []) {
    if (estado.busy) {
      log("Aguarde: " + (estado.doing || "outra tarefa") + " em andamento. STOP cancela.", "warn");
      return false;
    }
    const keep2 = Object.keys(auto).filter((key) => auto[key]);
    const mine = [...NEEDS, ...extra2].filter((key) => !auto[key] && (key === "quest" || can(key)));
    for (const key of mine) setAuto(key, true, "A caçada precisa dela.", true);
    const say2 = (text) => {
      if (estado.task) estado.task.say = text;
    };
    const ok = await runTask(job.name, (epoch) => job.run(say2, epoch), { goal, keep: keep2, left: job.left });
    for (const key of mine) if (auto[key]) setAuto(key, false, "Estava desligada antes de começar.", true);
    return ok;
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
  function spent(task2) {
    const end = task2.ended?.at ?? Infinity;
    const list2 = data.batalhas.filter((b) => b.t >= task2.began && b.t <= end);
    const sum = (key) => list2.reduce((n, b) => n + (b[key] || 0), 0);
    const now2 = task2.ended?.count ?? count;
    const diff = (key) => now2[key] - task2.count[key];
    const fell = potionsIn(list2);
    return { potionsGot: fell.amount, potionsPoints: fell.points, fights: list2.length, wins: sum("w"), stamina: sum("c"), xp: sum("x"), gold: sum("o") + diff("gold"), drops: list2.filter((b) => b.d).length, potion: diff("potion"), dice: diff("dice"), sold: diff("sold") };
  }
  var NEEDS, itemTitle, boostedSpot, FARM, ODDS, keepOnStop;
  var init_objetivos = __esm({
    "mod/src/objetivos/objetivos.js"() {
      init_automaticos();
      init_batalhas();
      init_chances();
      init_itens();
      init_estado();
      init_jogo();
      init_proibicoes();
      init_regras();
      init_registro();
      init_tarefas();
      init_estamina();
      init_seladas();
      init_mapas();
      NEEDS = ["potion", "sell", "evolve", "fuse", "care"];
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
        criatura: (id) => dropSpots(id).filter((x) => x.open),
        selada: (id) => sealedSpots(id),
        item: (id) => itemSpots(id),
        gold: goldSpots,
        poeira: dustSpots,
        boosted: boostedSpot
      };
      ODDS = ["criatura", "item"];
      keepOnStop = () => estado.busy && estado.task?.goal ? estado.task.keep : [];
    }
  });

  // mod/src/batalha/cacada.js
  function floorsOf(room) {
    if (!hasFloors() || reached(room.id) < 0) return [0];
    const top = Math.min(ceiling({ room, boosted: contextOf("daily")?.boostedMap?.roomId === room.id }), reached(room.id) + 1);
    return Array.from({ length: top + 1 }, (_, i) => i);
  }
  async function fightBoard(room, { at: at2, amount }, status, mine, done) {
    const here = () => {
      if (roomNow()?.id !== room.id) throw new Halt("O mapa aberto no jogo não é mais " + roomName(room.id) + ". Parei sem gastar stamina.");
    };
    const mode = amount === 1 ? "manual" : "autoplay";
    let battles2 = 0;
    let failed = 0;
    while (!done() && !(amount && battles2 >= amount)) {
      here();
      const s = readState();
      if (!s?.allies) throw new Halt("Não há criatura sua no mapa. Coloque no jogo ou escolha outro tipo de time.");
      if (s.fighting || sessionActive(s)) throw new Halt("Já existe uma batalha em andamento.");
      if (at2 >= 0) gotoRoom(room.id, at2);
      const before = { ...tally };
      status("Lutando em " + roomName(room.id) + " com o time do mapa. STOP pausa.");
      estado.doing = "caçada: " + roomName(room.id) + ", com o time do mapa";
      if (!await skipOne({ room }, mine)) {
        await ensureStamina(s.cost ?? room.staminaCost ?? 0, mine, true);
        here();
        if (contextOf("board").mode !== mode) globalThis.state.board.send({ type: "setPlayMode", mode });
        if (!await waitFor(findStart, WAIT_MS, mine)) throw new Halt("O jogo não liberou o botão Iniciar.");
        await startBattle(() => done() || skipping(), amount ? amount - battles2 : Infinity);
        if (run.phase === "idle") throw new Halt("A batalha não começou.");
        await sessionEnd(s.cost ?? 0, mine);
      }
      const fought = Math.max(1, foughtSince(before));
      battles2 += fought;
      failed = tally.fights > before.fights && tally.wins === before.wins ? failed + fought : 0;
      if (failed >= LOSSES && mode !== "manual") throw new Halt("Foram " + failed + " batalhas sem vencer com o time do mapa. Parei para não gastar mais stamina.");
    }
    return battles2;
  }
  async function teamWith(room, { kind, ids, only: only2, floor, min }, status, mine) {
    const musts = ids.map((id) => player().monsters.find((m) => m.id === id)).filter(Boolean);
    if (musts.length < ids.length) throw new Halt("Uma das criaturas que você escolheu não está mais no bestiário.");
    const away = musts.find((m) => inDaycareNow(m.id));
    if (away) throw new Halt(speciesName(away) + " está na creche. Quando você clicar em Caçar, eu tiro de lá.");
    const learners = kind === "xp" && !only2 ? learnerWorth() : /* @__PURE__ */ new Map();
    const key = ["meu", room.id, floor, only2 ? "so" : kind, ...[...ids].sort()].join(":");
    const old = await recall(key, min, mine);
    if (old && ids.every((id) => old.team.criaturas.some((c) => c.id === id))) return learners.size ? fillGaps(room, old.team, /* @__PURE__ */ new Set([...learners.keys(), ...ids]), mine, null, floor) : old.team;
    let best = null;
    for (const [, opts] of inSeries(learners.size ? [{ learners }, {}] : [{}])) {
      const { teams } = await searchTeams(room.id, "velocidade", (p) => status("Montando um time com " + musts.map(speciesName).join(", ") + ": " + p + "%"), mine, { quick: true, floor, must: musts, only: only2, seconds: Math.max(2, Math.round(cfg.teamSeconds / 2)), ...opts });
      for (const t of teams) if (!best || t.vitoria > best.vitoria) best = t;
      if (best && percentOf(best) >= min) break;
    }
    if (!best) throw new Halt("Não consegui pôr essas criaturas em " + roomName(room.id) + ".");
    if (percentOf(best) >= min) remember(key, room.id, best, world(), { floor });
    return best;
  }
  async function teamFor3(room, { kind, ids, only: only2, at: at2, min }, status, mine) {
    const floor = at2 > 0 ? at2 : 0;
    const who = ids[0] ?? "";
    if (ids.length > 1 || ids.length && (only2 || kind !== "xp")) return teamWith(room, { kind, ids, only: only2, floor, min }, status, mine);
    const learners = learnerWorth();
    const xp = kind === "xp" && (who || learners.size);
    if (kind === "xp" && !xp) log("Nenhuma criatura precisa de XP agora. Uso o time que vence mais rápido.", "warn");
    if (xp) {
      const { team } = await pickedTeam({ room, id: who || null }, status, mine);
      if (!floor) return team;
      const up = await rateTeam(room.id, team.pecas, mine, void 0, floor);
      if (percentOf(up) >= min) return up;
    } else {
      const ready = await readyTeam(room.id, mine, { floor, min });
      if (ready) return ready;
    }
    status("Procurando um time para " + roomName(room.id) + (floor ? " em " + (100 + 20 * floor) + "%" : "") + "...");
    const must = who ? player().monsters.find((m) => m.id === who) : null;
    const near = await readyTeam(room.id, mine, { floor });
    let best = near && (!must || near.criaturas.some((c) => c.id === who)) ? near : null;
    for (const [, opts] of inSeries(xp && learners.size ? [{ learners }, {}] : [{}])) {
      const { teams } = await searchTeams(room.id, "velocidade", () => {
      }, mine, { quick: true, floor, must, seconds: Math.max(2, Math.round(cfg.teamSeconds / 2)), starts: near ? [setupOf(near)] : [], ...opts });
      for (const t of teams) if (!best || t.vitoria > best.vitoria) best = t;
      if (best && percentOf(best) >= min) break;
    }
    if (!best) throw new Halt("Não achei um time para " + roomName(room.id) + ".");
    return best;
  }
  async function huntMap({ room: id, at: at2 = BEST, team: kind = "xp", who = [], only: only2 = false, amount = 0, force = false }, status, mine, done = () => false) {
    const room = roomOf(id);
    if (!room) throw new Halt(roomName(id) + " não está aberto para você.");
    if (kind === "mapa") return fightBoard(room, { at: at2, amount }, status, mine, done);
    const min = force ? 0 : cfg.copyChance;
    const ids = idsOf(who);
    for (const x of ids) await takeOut(x, mine);
    const pick = { kind, ids, only: only2, at: at2, min };
    const next = async () => teamFor3(room, pick, status, mine);
    const growing2 = (t) => t.criaturas.map((c) => c.id).filter((x) => planOf(x)?.expLeft > 0);
    let team = null;
    let learning = [];
    const picker2 = {
      next: async () => {
        team = await next();
        learning = growing2(team);
        return team;
      },
      // No time de XP, quem chega ao máximo do tier dá a vaga a outra.
      stale: () => kind === "xp" && learning.some((x) => planOf(x)?.expLeft === 0 || inDaycareNow(x))
    };
    const first = await picker2.next();
    for (const c of first.criaturas) estado.chosen.add(c.id);
    estado.floorPick = at2 >= 0 ? at2 : null;
    forgetWeak();
    try {
      return await fightUntil({ room, team: first, done, what: "caçada", status, mine, max: amount || Infinity, min, picker: picker2, losses: force ? 15 : 5, swap: kind === "rapido" && !ids.length });
    } finally {
      estado.floorPick = null;
      estado.chosen.clear();
    }
  }
  async function tryFloors({ room: id, team: kind, who, only: only2 = false, at: at2 }, status, mine) {
    const room = roomOf(id);
    if (!room) throw new Halt(roomName(id) + " não está aberto para você.");
    const mapa = kind === "mapa" ? rebuild(boardSetup()) : null;
    if (kind === "mapa" && !(mapa?.length && roomNow()?.id === id)) throw new Halt("Não há time seu neste mapa para testar.");
    if (mapa && at2 < 0) at2 = contextOf("board").floor || 0;
    const team = mapa ? await rateTeam(room.id, mapa, mine, void 0, Math.max(0, at2)) : await teamFor3(room, { kind, ids: idsOf(who), only: only2, at: Math.max(0, at2), min: cfg.copyChance }, status, mine);
    if (at2 > 0 || mapa) return { tries: [{ floor: at2, win: percentOf(team) }], best: at2, team };
    const base = await rateTeam(room.id, team.pecas, mine);
    const r = await bestFloor(room, base, mine, { min: cfg.masterChance, swap: kind === "rapido" && !idsOf(who).length, onTry: (f) => status("Testando " + (100 + 20 * f) + "%...") });
    return { tries: [{ floor: 0, win: percentOf(base) }, ...r.tries], best: r.floor, team: r.team };
  }
  var LOSSES, idsOf, BEST, roomOf, startHunt;
  var init_cacada = __esm({
    "mod/src/batalha/cacada.js"() {
      init_conta();
      init_andares();
      init_pular();
      init_autoplay();
      init_farmar();
      init_formacoes();
      init_melhor_andar();
      init_preparo();
      init_memoria();
      init_times();
      init_config();
      init_constantes();
      init_batalhas();
      init_erros();
      init_estado();
      init_jogo();
      init_registro();
      init_tarefas();
      init_objetivos();
      init_escolhido();
      init_grupo();
      init_vaga_creche();
      init_maestria();
      LOSSES = 8;
      idsOf = (who) => [].concat(who || []);
      BEST = -1;
      roomOf = (id) => openRooms().find((r) => r.id === id) ?? null;
      startHunt = (set) => launch({
        name: "Caçar em " + roomName(set.room),
        run: async (status, mine) => {
          estado.focus = new Set(idsOf(set.who));
          try {
            const n = await huntMap(set, status, mine);
            log("Caçada terminada: " + n + " batalha(s).", "good");
          } finally {
            if (estado.task?.epoch === mine || !estado.busy) estado.focus = null;
          }
        }
      }, { kind: "cacar", hunt: set }, ["quest"]);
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
    const rows2 = data.batalhas.map((b) => [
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
    saveFile("bestiary-dados.csv", "text/csv", "\uFEFF" + [["data", "mapa", "boosted", "resultado", "ticks", "stamina", "xp", "gold", "criatura", "genes", "shiny", "itens"], ...rows2].map((x) => x.map(quote).join(",")).join("\n"));
    log("Dados exportados: " + rows2.length + " batalhas.", "good");
  }
  var init_exportar = __esm({
    "mod/src/historico/exportar.js"() {
      init_batalhas();
      init_constantes();
      init_jogo();
      init_registro();
    }
  });

  // mod/src/janelas/melhor-time.js
  function stopOptimizer() {
    worker?.terminate();
    worker = null;
    working(false);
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
      team.criaturas.forEach((c, j) => list2.append(make("div", "unit", j + 1 + ". " + describe2(c) + (team.casas ? ", casa " + team.casas[j] : ""))));
      if (team.presas) list2.append(make("div", "off", "Corredor: " + team.presas + " criatura(s) não alcançam o inimigo. O cálculo está otimista."));
      if (team.casas && suggested?.teams === r.times) {
        const acts2 = make("div", "pickteam");
        acts2.append(make("button", "btn", "Usar este time", () => {
          if (useTeam(team, "manual") && small()) minimize("team", false);
        }), make("button", "btn", "Lutar com este", () => {
          if (useTeam(team, "autoplay")) {
            Object.assign(cfg, { huntRoom: "", huntTeam: "mapa" });
            goTab("cacar");
          }
        }));
        list2.append(acts2);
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
    answered = "";
    working(true);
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
    const asked = s.map + "|" + goal;
    const again = answered === asked;
    stopOptimizer();
    suggested = null;
    answered = "";
    enough = false;
    working(true);
    list2.replaceChildren();
    status.textContent = "Procurando o melhor time em " + s.map + "...";
    root.querySelectorAll(".calc").forEach((b) => {
      b.disabled = true;
    });
    let shown2 = -1;
    const ok = await runTask("Melhor time", async (mine) => {
      const learners = goal === "xp" ? learnerWorth() : null;
      if (learners && !learners.size) throw new Halt("Nenhuma criatura precisa de XP: todas estão no nível máximo do tier delas.");
      const r = await searchTeams(room.id, goal, (percent2) => {
        if (percent2 === shown2) return;
        shown2 = percent2;
        status.textContent = "Procurando o melhor time em " + s.map + "... " + percent2 + "%";
      }, mine, { learners, quick: "calma", again, enough: () => enough });
      if (learners) for (const t of r.teams) t.ganham = t.criaturas.filter((c) => learners.has(c.id)).length;
      suggested = { map: s.map, teams: r.teams };
      showTeams(list2, { nome: s.map, maxRank: r.maxRank, times: r.teams, foraDoCalculo: [], soPrimeiroAndar: room.type === "multi" });
      answered = asked;
      status.textContent = r.fights ? "Pronto: " + r.fights + " batalhas no motor do jogo." : "Já estava calculado. Mapa atual outra vez procura mais.";
      log("Melhor time, " + s.map + ": vence " + Math.round(r.teams[0].vitoria * 100) + "%.", r.teams[0].vitoria > 0 ? "good" : "warn");
    });
    if (!ok) status.textContent = "Cálculo interrompido.";
    working(false);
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
    if (restore("team")) return;
    if (estado.testing) return log("Aguarde o fim do teste no sandbox.", "warn");
    suggested = null;
    answered = "";
    openPanel("team", "Melhor time", (body) => {
      const row = make("label", "row", "Objetivo");
      const goal = make("select");
      for (const [value, label] of TEAM_GOALS) {
        const o = make("option", "", label);
        o.value = value;
        goal.append(o);
      }
      row.append(goal);
      if (typeof initialGoal === "string") goal.value = initialGoal;
      const status = make("p", "", "Com todas as suas criaturas e itens.");
      const list2 = make("div", "list teams");
      const end = make("div", "end");
      const tryIt = make("button", "btn calc try", "Testar no sandbox", () => trySandbox(list2, status));
      tryIt.disabled = true;
      const halt = () => {
        enough = true;
        if (worker) {
          stopOptimizer();
          status.textContent = "Cálculo parado.";
        }
      };
      onHalt = halt;
      end.append(
        make("button", "btn stop halt", "Parar e ver o melhor até aqui", halt),
        tryIt,
        make("button", "btn calc", "Todos os mapas", () => calculate(null, goal.value, list2, status)),
        make("button", "btn go calc", "Mapa atual", () => searchCurrent(goal.value, list2, status))
      );
      body.append(row, status, list2, make("p", "off", "Todos os mapas é só uma estimativa."), end);
    }, () => onHalt?.(), { calc: true });
  }
  var worker, suggested, enough, answered, working, unlock, describe2, onHalt;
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
      init_config();
      init_constantes();
      init_estado();
      init_jogo();
      init_registro();
      init_tarefas();
      init_escolhido();
      worker = null;
      suggested = null;
      enough = false;
      answered = "";
      working = (on) => windows.team?.classList.toggle("busy", on);
      unlock = () => root.querySelectorAll(".calc").forEach((b) => {
        b.disabled = estado.busy || b.classList.contains("try") && !suggested;
      });
      describe2 = (c) => c.nome + " nv " + c.nivel + " (" + c.genes + "%)" + (c.item ? " + " + c.item.nome + " T" + c.item.tier + " " + STAT_NAMES[c.item.atributo] : "");
      onHalt = null;
    }
  });

  // mod/src/janelas/estilo.js
  var CSS;
  var init_estilo = __esm({
    "mod/src/janelas/estilo.js"() {
      CSS = `
  :host { all: initial; --s: none; --sd: none; --sk: none; --sgreen: none; --sblue: none; --sred: none; --f1: none; --f4: none; --fp: none; --fgreen: none; --fblue: none; --fred: none; --pixel: 'Courier New';
    --bg: #464647; --deep: #272727; --raise: #383838; --high: #464647; --line: #1c1c1c; --text: #c0c0c0; --soft: #b2b2b2; --blue: #8fb6e0; --blueline: #1b3f5e; --green: #335b33; --greentext: #7fd47f; --red: #6a3939; --redtext: #f08a80; --amber: #e6c34a; }
  * { box-sizing: border-box; font: 16px/1.25 var(--pixel), system-ui, sans-serif; letter-spacing: 1px; word-spacing: -3px; color: var(--text); scrollbar-width: thin; scrollbar-color: #606060 #272727; }
  b { } p { margin: 0; } [hidden] { display: none !important; }
  img { image-rendering: pixelated; vertical-align: middle; flex: none; } .ico { width: 16px; height: 16px; object-fit: contain; }
  button { cursor: pointer; } button:disabled { cursor: default; }
  button:focus-visible, input:focus-visible, select:focus-visible, summary:focus-visible { outline: 2px solid var(--blue); outline-offset: 1px; }
  .win { position: fixed; z-index: 99990; display: flex; flex-direction: column; min-width: 260px; max-width: 100vw; background: var(--bg); border: 1px solid var(--line); box-shadow: 0 12px 40px #000b; overflow: hidden; }
  .win.main { width: var(--wide); max-height: 100dvh; } .view { display: flex; min-height: 120px; flex-direction: column; flex: 0 1 auto; min-height: 0; }
  .bar { display: flex; align-items: center; gap: 4px; flex: none; padding: 8px 8px 8px 14px; cursor: move; user-select: none; touch-action: none; border-bottom: 1px solid #2a2a2a; }
  .bar b { flex: 1; font-size: 16px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; } .bar button { flex: none; min-width: 28px; height: 28px; padding: 0 6px; border: 0; background: none; color: var(--soft); font-size: 16px; line-height: 1; } .bar button:hover, .bar .open { background: var(--high); color: #fff; }
 
  .rolled > :not(.bar):not(.keep), .rolled .now .sum { display: none; }

  .now { flex: none; padding: 12px 14px; background: transparent; border-bottom: 1px solid #2a2a2a; } .now .go2 { display: flex; gap: 8px; }
  .btn { display: inline-flex; align-items: center; justify-content: center; gap: 6px; min-height: 30px; padding: 5px 12px; background: var(--high); border: 1px solid #1c1c1c; } .btn:hover:not(:disabled) { background: var(--high); } .btn:disabled { opacity: .5; } .btn.wide { flex: 1; }
  .btn.go { background: var(--green); border-color: var(--green); color: #fff; } .btn.go:hover:not(:disabled) { background: var(--green); }
  .btn.stop { background: var(--red); border-color: var(--red); color: #fff; } .btn.stop:hover { background: var(--red); }
  .now .btn { min-height: 42px; font-size: 16px; }
  .now .say { margin-top: 8px; color: var(--soft); font-size: 14px; min-height: 17px; } .now .say.bad { color: var(--redtext); }
  .now .sum { margin: 8px 0 0; } .now .sum div { padding: 4px; }

  .page { flex: 0 1 auto; min-height: 0;  overflow: auto; padding-bottom: 8px; }
  .top { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 10px 14px 6px; } .link { padding: 2px 4px; border: 0; background: none; color: var(--blue); font-size: 14px; } .link:hover { text-decoration: underline; }
  .pc { position: relative; margin: 0 8px 6px; background: var(--raise); border: 1px solid #2a2a2a; overflow: hidden; } .pc.on { border-color: var(--green); } .pc.joined { border-color: var(--green); border-style: dashed; } .pc.open { border-color: var(--blueline); } .pc.drag { opacity: .5; border-style: dashed; }
  .pc .row1 { display: flex; align-items: center; gap: 9px; padding: 8px 6px 8px 4px; } .pc .grip { width: 22px; height: 34px; flex: none; padding: 0; border: 0; background: none; color: #808080; font-size: 16px; letter-spacing: -2px; cursor: grab; touch-action: none; } .pc .grip:hover { color: #fff; }
  .pc .main2 { flex: 1; min-width: 0; padding: 0; border: 0; background: none; text-align: left; } .pc .main2 b { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .pc .sub { display: block; color: var(--soft); font-size: 14px; } .pc .sub.bad { color: var(--amber); }
  .pc .mini { width: 28px; height: 28px; flex: none; padding: 0; border: 0; background: none; color: var(--soft); font-size: 16px; } .pc .mini:hover { background: var(--high); color: #fff; }
  .pc .track { height: 3px; background: #000; } .pc .track i { display: block; height: 100%; background: var(--blueline); } .pc.on .track i { background: var(--green); }
  .faces { display: flex; flex: none; min-width: 34px; justify-content: center; } .faces .face + .face { margin-left: -12px; } .faces .kind { display: grid; place-items: center; width: 34px; height: 34px; background: var(--deep); } .faces .kind .ico { width: 20px; height: 20px; } .faces .more2 { display: grid; place-items: center; min-width: 26px; height: 34px; margin-left: -6px; padding: 0 4px; background: var(--high); font-size: 14px; }
  .face { width: 34px; height: 34px; object-fit: contain; border: 2px solid #6b7285; background: var(--deep); } .face.r1 { border-color: #8b91a1; } .face.r2 { border-color: #43b35a; } .face.r3 { border-color: #4a8cf0; } .face.r4 { border-color: #a855e8; } .face.r5 { border-color: #e6b422; }
  .cycle { display: flex; align-items: center; gap: 4px; padding: 0 10px 9px 32px; } .cycle span { display: inline-flex; align-items: center; gap: 4px; padding: 3px 8px; background: #303030; color: var(--soft); font-size: 14px; white-space: nowrap; } .cycle .ok { color: var(--greentext); } .cycle .now2 { background: var(--blueline); color: #fff; box-shadow: inset 0 0 0 1px var(--blueline); } .cycle .ico { width: 12px; height: 12px; } .cycle em { color: #707070; font-style: normal; font-size: 14px; }
  .ed { padding: 12px; background: var(--raise); border-top: 1px solid var(--line); } .fr { display: grid; grid-template-columns: 76px 1fr; align-items: center; gap: 8px; margin-bottom: 9px; } .fr > span:first-child { color: var(--soft); } .fr select { width: 100%; max-width: none; } .ed .why { margin-bottom: 10px; color: var(--soft); font-size: 14px; } .ed .end { justify-content: flex-start; flex-wrap: wrap; } .ed .btn { font-size: 14px; }
  .who { display: flex; flex-wrap: wrap; gap: 6px; } .who button { position: relative; padding: 0; border: 0; background: none; } .who .x2 { position: absolute; top: -5px; right: -5px; width: 16px; height: 16px; background: var(--red); font-size: 14px; line-height: 15px; } .who .plus { width: 34px; height: 34px; border: 2px dashed #555; color: var(--soft); font-size: 16px; } .who .plus:hover { border-color: var(--blue); color: #fff; }
  .stepper { display: inline-flex; align-items: center; gap: 6px; } .stepper button { width: 30px; height: 30px; padding: 0; border: 1px solid #1c1c1c; background: var(--high); font-size: 16px; } .stepper input { width: 62px; text-align: center; } .stepper span { color: var(--soft); }
  .add { display: flex; align-items: center; justify-content: center; gap: 6px; width: calc(100% - 16px); margin: 2px 8px 0; padding: 9px; border: 1px dashed #555; background: none; color: #c0c0c0; } .add:hover { border-color: var(--blue); color: #fff; }
  .kinds { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; padding: 2px 8px 4px; } .kinds button { display: flex; align-items: flex-start; gap: 8px; padding: 9px; background: var(--raise); border: 1px solid #2a2a2a; text-align: left; } .kinds button:hover { border-color: var(--blueline); background: var(--blueline); } .kinds .ico { width: 20px; height: 20px; margin-top: 1px; } .kinds b { display: block; } .kinds small { display: block; color: var(--soft); font-size: 14px; line-height: 1.3; }
  .toast { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex: none; padding: 8px 14px; background: var(--blueline); font-size: 14px; }
  .empty { padding: 14px; color: var(--soft); text-align: center; }

  .pill { display: inline-flex; align-items: center; gap: 6px; padding: 5px 11px; border: 1px solid #1c1c1c; background: none; }
  .find { display: flex; gap: 8px; padding: 0 12px 8px; } .find input { flex: 1; width: auto; min-width: 0; } .find select { width: 150px; max-width: 45%; }
  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(74px, 1fr)); gap: 7px; padding: 0 12px 10px; } .cell { position: relative; padding: 8px 3px 6px; background: var(--raise); border: 1px solid #2a2a2a; text-align: center; } .cell:hover { border-color: var(--blueline); } .cell[aria-pressed=true] { border-color: var(--blue); background: var(--blueline); box-shadow: inset 0 0 0 1px var(--blue); } .cell .face { width: 42px; height: 42px; } .cell b { display: block; margin-top: 4px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 14px; } .cell small { display: block; color: var(--soft); font-size: 14px; white-space: nowrap; } .cell .tag { position: absolute; top: 4px; right: 4px; width: 14px; height: 14px; }
  .cell .mark { position: absolute; top: 3px; left: 5px; color: var(--amber); font-size: 14px; }
  .picker { margin: 0 0 9px; padding: 8px 0 0; background: var(--deep); border: 1px solid var(--line); } .picker .grid { max-height: 210px; overflow: auto; padding: 0 8px 8px; } .picker .find { padding: 0 8px 8px; }

  .list { width: 340px; height: 130px; overflow: auto; margin-bottom: 9px; padding: 6px 8px; background: var(--deep); border: 1px solid var(--line); line-height: 1.5; } .good { color: var(--greentext); } .bad { color: var(--redtext); } .warn { color: var(--amber); }
  .gauges { display: flex; flex: none; flex-wrap: wrap; gap: 4px 14px; padding: 8px 14px; border-top: 1px solid #2a2a2a; background: transparent; } .gauges span { display: inline-flex; align-items: center; gap: 5px; color: #c0c0c0; font-size: 14px; white-space: nowrap; } .gauges .ico { width: 14px; height: 14px; } .gauges .bad { color: var(--redtext); }

  .drop { position: fixed; z-index: 99995; width: 372px; max-width: 100vw; max-height: 90vh; overflow: auto; padding: 10px; background: var(--bg); border: 1px solid var(--line); box-shadow: 0 12px 40px #000c; } .drop .head { margin: 8px 6px 4px; color: var(--soft); font-size: 14px; } .drop .head:first-child { margin-top: 0; } .drop .duo { display: grid; grid-template-columns: 1fr 1fr; gap: 2px; } .drop button { display: flex; align-items: center; gap: 9px; padding: 7px 8px; border: 0; background: none; text-align: left; } .drop button:hover, .drop button:focus-visible { background: var(--high); }

  .body { max-width: 480px; max-height: calc(100vh - 60px); overflow: auto; padding: 14px; } .body > p { margin-bottom: 9px; max-width: 430px; color: #c0c0c0; } .off { color: var(--soft); } .on { color: var(--greentext); } .label { margin: 0 0 6px; color: var(--soft); }
  .row { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 8px; } .row span { flex: 1; }
  input, select { height: 30px; padding: 0 8px; background: var(--deep); border: 1px solid #1c1c1c; } input { width: 74px; } input.text { width: 170px; } select { max-width: 260px; } option { background: var(--deep); } input[type=checkbox], input[type=radio] { width: 17px; height: 17px; flex: none; accent-color: var(--green); } input[aria-invalid=true] { border-color: var(--red); background: #3a1d1d; }
  .end, .foot { display: flex; justify-content: flex-end; gap: 8px; align-items: center; } .foot { flex: none; padding: 6px 14px; border-top: 1px solid var(--line); font-size: 14px; } .foot span { font-size: 14px; } .grow { flex: 1; }
  .hero, .line { display: flex; align-items: center; gap: 9px; } .hero { flex-wrap: wrap; margin-bottom: 9px; } .hero p { flex: 1; } .hero .face { width: 42px; height: 42px; } .list .line { padding: 2px 0; gap: 7px; } .list .face { width: 26px; height: 26px; border-width: 2px; }
  .meter { display: block; height: 6px; margin: 4px 0; background: var(--deep); overflow: hidden; } .meter i { display: block; height: 100%; background: var(--blueline); }
  .sum { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; margin-bottom: 9px; } .sum div { padding: 7px 4px; text-align: center; background: var(--raise); color: var(--soft); font-size: 14px; } .sum b { display: block; font-size: 16px; }
  .tabs { display: flex; flex-wrap: wrap; gap: 5px; margin-bottom: 10px; } .tabs button { display: flex; align-items: center; gap: 6px; padding: 5px 11px; border: 1px solid #1c1c1c; background: none; color: #c0c0c0; font-size: 14px; } .tabs [aria-selected=true] { background: var(--blueline); border-color: var(--blueline); color: #fff; }
  .list:empty { display: none !important; } .list.steps { width: 450px; height: auto; max-height: 380px; padding: 0 10px; } .list.wide { width: 450px; height: 210px; } .list.teams { width: 100%; min-width: 380px; height: auto; max-height: 300px; user-select: text; } .teams .head { margin-top: 5px; } .head { } .teams .unit { padding-left: 14px; } .pickteam { display: flex; gap: 6px; padding: 5px 0; }
  .step { display: flex; align-items: center; gap: 10px; padding: 9px 0; border-bottom: 1px solid #2e2e2e; } .step:last-child { border: 0; } .step > div { flex: 1; min-width: 0; } .step p { margin-top: 2px; color: var(--soft); font-size: 14px; } .step > .ico { width: 20px; height: 20px; } .step .btn { flex: none; } .step .acts { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 7px; } .step .needs { margin: 4px 0 2px; } .account { margin-bottom: 9px; } .step .need { color: var(--amber); }
  .dot { width: 10px; height: 10px; flex: none; background: #808080; } .dot.good { background: var(--green); } .dot.bad { background: var(--red); }
  table { width: 100%; border-collapse: collapse; } th { position: sticky; top: -6px; padding: 5px 4px; background: var(--deep); color: var(--soft); font-size: 14px; text-align: right; } td { padding: 4px; text-align: right; border-top: 1px solid #2e2e2e; font-size: 14px; } th:first-child, td:first-child { text-align: left; }
  .bars div { display: grid; grid-template-columns: 62px 1fr 150px; align-items: center; gap: 6px; } .list .row { position: sticky; top: -6px; margin: -6px -8px 5px; padding: 7px 9px; background: var(--raise); }
  .switches { width: 400px; max-width: 100%; margin-bottom: 9px; background: var(--raise); } .switch { display: flex; align-items: center; gap: 10px; padding: 9px 11px; border-bottom: 1px solid #2a2a2a; } .switch:last-child { border: 0; } .switch > div { flex: 1; } .switch b { display: block; } .switch span, .switch em { display: block; color: var(--soft); font-size: 14px; font-style: normal; } .switch em:not(:empty) { color: var(--amber); } .switch > i { width: 30px; } .switch > .ico { width: 20px; height: 20px; }
  .icon { display: inline-grid; place-items: center; width: 30px; height: 28px; padding: 0; border: 0; background: none; } .icon:hover { background: var(--high); }
  .toggle { position: relative; width: 40px; height: 22px; flex: none; padding: 0; border: 0; background: #555; } .toggle::after { content: ''; position: absolute; top: 3px; left: 3px; width: 16px; height: 16px; background: #fff; transition: left .12s; } .toggle[aria-checked=true] { background: var(--green); } .toggle[aria-checked=true]::after { left: 21px; }
  .opts { display: flex; min-height: 300px; overflow: hidden; } .opts nav { display: flex; flex-direction: column; gap: 1px; flex: none; padding: 8px; overflow: auto; background: transparent; } .opts nav button { display: flex; align-items: center; gap: 8px; padding: 6px 12px 6px 8px; border: 0; background: none; color: #c0c0c0; text-align: left; white-space: nowrap; } .opts nav button:hover { background: var(--raise); } .opts nav [aria-selected=true] { background: var(--high); color: #fff; }
  .opts section { width: 400px; max-height: 62vh; padding: 14px; overflow: auto; } .opts section > b { display: flex; align-items: center; gap: 7px; margin-bottom: 9px; font-size: 16px; } .opts section > p { margin-bottom: 10px; font-size: 14px; }
  .here, .result { padding: 8px 11px; background: var(--raise); } .body > .here, .result { margin-bottom: 9px; max-width: none; } .result.good, .tested.good { background: #1d3527; color: var(--greentext); } .result.bad, .tested.bad { background: #3a2323; color: var(--redtext); } .ed .tested { margin-bottom: 9px; font-size: 14px; }
  .genes { width: 420px; margin-bottom: 9px; background: var(--deep); border: 1px solid var(--line); overflow: hidden; } .gene { display: grid; grid-template-columns: 18px 88px 1fr 24px 28px 66px; align-items: center; gap: 6px; width: 100%; padding: 7px 10px; border: 0; border-bottom: 1px solid #2e2e2e; background: none; text-align: left; } .gene:last-child { border: 0; } .gene:hover:not(:disabled) { background: var(--raise); } .gene b { text-align: right; } .gene .meter { margin: 0; } .gene[aria-pressed=true] { background: #4a4428; } .gene em { white-space: nowrap; color: var(--amber); font-style: normal; font-size: 14px; } .up { color: var(--greentext); } .down { color: var(--redtext); }
  .dice { display: grid; grid-template-columns: repeat(5, 1fr); gap: 5px; margin-bottom: 9px; width: 420px; } .dice button { padding: 6px 2px; background: var(--raise); border: 1px solid #2a2a2a; font-size: 14px; } .dice b { display: block; font-size: 14px; } .dice button:disabled { opacity: .45; } .dice [aria-pressed=true] { border-color: var(--blue); background: var(--blueline); } .result, .list.rolls { width: 420px; } .list.rolls { height: 84px; }

  .tabrow { display: flex; flex: none; gap: 2px; padding: 6px 8px 0; background: transparent; } .tab { display: flex; flex: 1; align-items: center; justify-content: center; gap: 6px; min-height: 38px; padding: 0 6px; border: 0; border-bottom: 3px solid transparent; background: none; color: var(--soft); white-space: nowrap; } .tab:hover { color: #fff; } .tab[aria-selected=true] { border-color: var(--green); color: #fff; }
  .grow { flex: 1; min-width: 0; } .hint { color: var(--soft); font-size: 14px; } .hint.bad { color: var(--redtext); } .hint.good { color: var(--greentext); } .hint.lead { padding: 12px 14px 4px; }
  .page.hunt { padding: 12px 14px 14px; } .mapbtn { display: flex; align-items: center; gap: 11px; width: 100%; padding: 11px 13px; border: 1px solid var(--blueline); background: var(--raise); text-align: left; } .mapbtn .ico { width: 24px; height: 24px; } .mapbtn b { display: block; font-size: 16px; } .mapbtn small { color: var(--soft); font-size: 14px; } .mapbtn .swap { color: var(--blue); }
  .block { margin-top: 15px; } h4 { margin: 0 0 7px; color: #c0c0c0; font-size: 16px; } .block .hint { margin-top: 7px; }
  .chips { display: flex; flex-wrap: wrap; gap: 7px; } .page > .chips { padding: 12px 14px 8px; } .chip { min-height: 38px; padding: 6px 13px; border: 1px solid #1c1c1c; background: var(--raise); } .chip:hover { border-color: var(--blue); } .chip[aria-checked=true] { border-color: var(--green); background: var(--blueline); color: #fff; } .chip small { display: block; color: var(--soft); font-size: 14px; } .chip .ico { margin-right: 6px; }
  .falls { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px; } .falls span { display: grid; grid-template-columns: auto 1fr; column-gap: 9px; align-items: center; padding: 6px 11px 6px 6px; background: var(--raise); } .falls .face { grid-row: span 2; } .falls b { line-height: 1.2; } .falls small { color: var(--soft); font-size: 14px; line-height: 1.2; } .falls .need small { color: var(--amber); }
  .fixed { display: flex; align-items: center; gap: 9px; margin-top: 8px; } .block .stepper { margin-top: 9px; } .block .stepper input { width: 90px; } .testrow { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; margin-top: 16px; } .tested { margin-top: 8px; }
  .rooms { margin-top: 9px; } .rooms .grid { display: block; max-height: none; } .rooms .cell { display: grid; grid-template-columns: auto 1fr; align-items: center; column-gap: 11px; width: 100%; margin-bottom: 5px; padding: 7px 10px; text-align: left; } .rooms .cell .faces { grid-row: span 2; min-width: 96px; justify-content: flex-start; } .rooms .cell b { margin: 0; font-size: 16px; } .rooms .cell small { font-size: 14px; } .rooms .cell .face { width: 34px; height: 34px; }
  .herd { padding: 0 8px 8px; } .hr { margin-bottom: 6px; border: 1px solid #2a2a2a; background: var(--raise); } .hr.open { border-color: var(--blueline); } .hr.ready { border-color: var(--green); } .hline { display: flex; align-items: center; gap: 11px; width: 100%; padding: 8px 11px; border: 0; background: none; text-align: left; } .hline .face { width: 44px; height: 44px; } .hline b { display: block; font-size: 16px; } .hline > small { color: var(--soft); font-size: 14px; text-align: right; white-space: pre; } .badge { margin-left: 8px; padding: 1px 7px; background: var(--blueline); font-size: 14px; font-style: normal; }
  .opts .back, .logicon { display: none !important; } .letter { min-width: 52px; text-align: center; } .needs { display: flex; flex-wrap: wrap; gap: 3px 13px; } .needs i { display: inline-flex; align-items: center; gap: 5px; color: #c0c0c0; font-size: 14px; font-style: normal; } .needs .ok { color: var(--greentext); } .needs .ico { width: 13px; height: 13px; } .more3 { padding: 2px 11px 11px; } .more3 .hint { margin-bottom: 9px; } .more3 .acts2 { display: flex; flex-wrap: wrap; gap: 7px; }
  .rule h4, .more4 { margin: 12px 0 4px; } .rule .hint { margin: 7px 0; } .bar .gear { font-size: 16px; } .bans { display: grid; grid-template-columns: 1fr 1fr; gap: 3px 12px; margin: 6px 0; } .ban { display: flex; align-items: center; gap: 8px; min-height: 30px; cursor: pointer; line-height: 1.25; } .ban span { min-width: 0; } .dye { flex: none; width: 12px; height: 12px; background: #8b91a1; } .dye.r2 { background: #43b35a; } .dye.r3 { background: #4a8cf0; } .dye.r4 { background: #a855e8; } .dye.r5 { background: #e6b422; } .names { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; } .names .face { width: 22px; height: 22px; border-width: 1px; } .x3 { color: var(--redtext); } .icon { border: 0; background: none; }

  .seats { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px; } .seat { position: relative; display: flex; flex-direction: column; align-items: center; gap: 3px; width: 74px; padding: 6px 4px; border: 1px solid #1c1c1c; background: var(--raise); } .seat:hover { border-color: var(--blue); } .seat small { max-width: 100%; overflow: hidden; color: var(--soft); font-size: 14px; text-overflow: ellipsis; white-space: nowrap; } .seat i { position: absolute; top: 1px; right: 6px; color: var(--redtext); font-style: normal; } .seat.plus { justify-content: center; border-style: dashed; } .seat.plus b { color: var(--blue); font-size: 22px; line-height: 1.2; }
  .twins { margin-top: 13px; padding-top: 10px; border-top: 1px solid #2a2a2a; } .twin { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 10px; margin-top: 8px; } .twin .face { width: 34px; height: 34px; } .twin .ban { flex: 1 0 100%; color: var(--soft); font-size: 14px; } .badge.warn { background: #4a3a12; color: var(--amber); }
  .nub { display: none; }

  /* A pele do jogo: painel de pedra, botão em relevo e campo afundado. */
  b, h4, .head { color: #fff; } .hint, .off, small { color: #b2b2b2; }
  .win { border: 4px solid #2c2c2c; border-image: var(--f4); background: var(--s) var(--bg); box-shadow: 0 6px 24px #000c; } .win, .bar, .btn, .tab, .chip, .ico { image-rendering: pixelated; }
  .bar { padding: 3px 3px 3px 8px; border: 0; background: var(--sd) var(--raise); } .bar b { color: #a8a8a8; } .bar button { border: 1px solid #222; border-image: var(--f1); background: var(--s) var(--bg); color: #c0c0c0; } .bar button:hover, .bar .open { background: var(--s) var(--bg); filter: brightness(1.25); }
  .tabrow { padding: 4px 4px 0; gap: 3px; background: none; } .tab { border: 1px solid #222; border-image: var(--f1); background: var(--sd) var(--raise); color: #a8a8a8; } .tab[aria-selected=true] { border: 1px solid #0e2a40; border-image: var(--fblue); background: var(--sblue) var(--blueline); color: #fff; }
  .now, .gauges, .foot { background: none; border-color: #2a2a2a; }
  .btn, .chip, .pill, .tabs button, .stepper button, .add, .kinds button, .mapbtn, .seat, .cell, .who .plus, .dice button, .opts nav button, .faces .more2 { border: 1px solid #222; border-image: var(--f1); background: var(--s) var(--bg); } .btn:hover:not(:disabled), .chip:hover, .pill:hover, .tabs button:hover, .stepper button:hover, .add:hover, .kinds button:hover, .mapbtn:hover, .seat:hover, .cell:hover, .opts nav button:hover, .drop button:hover { filter: brightness(1.15); } .btn:active:not(:disabled), .chip:active, .stepper button:active { border-image: var(--fp); }
  .btn.go, .btn.go:hover:not(:disabled) { border: 1px solid #1d3a1d; border-image: var(--fgreen); background: var(--sgreen) var(--green); color: #fff; } .btn.stop, .btn.stop:hover, .nub .nubstop { border: 1px solid #431f1f; border-image: var(--fred); background: var(--sred) var(--red); color: #fff; } .btn:disabled { filter: grayscale(.6); opacity: .65; }
  .chip[aria-checked=true], .tabs [aria-selected=true], .cell[aria-pressed=true], .dice [aria-pressed=true], .opts nav [aria-selected=true] { border: 1px solid #0e2a40; border-image: var(--fblue); background: var(--sblue) var(--blueline); color: #fff; box-shadow: none; } .chip[aria-checked=true] small { color: #c0c0c0; }
  .pc, .hr, .switches, .sum div, .result, .here, .falls span, .account { border: 1px solid #222; border-image: var(--f1); background: var(--sd) var(--raise); } .pc.on, .hr.ready, .pc.joined { border-image: var(--fgreen); } .pc.open, .hr.open { border-image: var(--fblue); }
  .list, .picker, .genes, input, select { border: 1px solid #1a1a1a; border-image: var(--fp); background: var(--sk) var(--deep); } .ed { background: var(--sk) var(--deep); } .account { padding: 6px 8px; } input[aria-invalid=true] { background: #5a2626; } option { background: #272727; } input::placeholder { color: #808080; }
  input[type=checkbox] { appearance: none; margin: 0; padding: 0; cursor: pointer; } input[type=checkbox]:checked { background: url(/assets/icons/yes.png) center / 78% no-repeat, var(--sk) var(--deep); image-rendering: pixelated; }
  .toggle { border: 1px solid #1a1a1a; border-image: var(--fp); background: var(--sk) var(--deep); } .toggle::after { top: 0; left: 0; width: 20px; height: 20px; border: 1px solid #222; border-image: var(--f1); background: var(--s) #707070; filter: brightness(1.5); } .toggle[aria-checked=true] { background: var(--sgreen) var(--green); } .toggle[aria-checked=true]::after { left: 18px; }
  .meter, .pc .track { background: #000; } .meter i, .pc .track i, .pc.on .track i { background: #eab308; } .meter.calc { height: 6px; margin: 5px 0 0; }
  .drop { padding: 6px; border: 4px solid #2c2c2c; border-image: var(--f4); background: var(--s) var(--bg); } .drop .head { color: #a8a8a8; } .drop button:hover { background: var(--sd) var(--raise); }
  .face { background: var(--sk) var(--deep); } .badge { background: var(--sblue) var(--blueline); } .badge.warn { background: #5b4c17; } .toast { background: var(--sblue) var(--blueline); } .result.good, .tested.good { background: var(--sgreen) var(--green); color: #fff; } .result.bad, .tested.bad { background: var(--sred) var(--red); color: #fff; } .tested { padding: 7px 10px; }
  .win.mini, .halt, .busy .calc { display: none !important; } .busy .halt { display: inline-flex !important; }
  /* Faixa no topo. O jogo desce a altura dela (registro.js), então ela não cobre nada. */
  .corner { position: fixed; top: 0; left: 0; right: 0; z-index: 99880; display: flex; align-items: center; justify-content: center; gap: 7px; height: 26px; padding: 0 9px; border: 0; border-bottom: 1px solid #000; background: #161616; text-align: left; } .corner .ico { width: 14px; height: 14px; } .corner span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 14px; color: #c0c0c0; } .corner b { font-size: 14px; } .corner b:empty { display: none; } .corner > i { position: absolute; bottom: 0; left: 0; height: 3px; background: #eab308; } .corner.good span { color: var(--greentext); } .corner.warn span { color: var(--amber); } .corner.bad span { color: var(--redtext); } .corner.calc span { color: #fff; }
  .logpage { width: 460px; max-width: 100%; } .logpage .chips { padding-bottom: 9px; } .diary { height: 380px; overflow: auto; border: 1px solid #1a1a1a; border-image: var(--fp); background: var(--sk) var(--deep); user-select: text; overscroll-behavior: contain; }
  .diary > div { display: flex; gap: 9px; padding: 7px 9px; border-bottom: 1px solid #353535; } .diary > div * { color: inherit; } .diary span { min-width: 0; overflow-wrap: anywhere; } .diary > div > time { flex: none; color: #808080; font-size: 14px; line-height: 20px; }
  @media (max-width: 640px), (max-height: 500px) {
    .win, .win.main { top: auto !important; bottom: 0; left: 0 !important; width: 100% !important; min-width: 0; height: var(--tall); max-height: 100dvh; border-width: 1px 0 0; } .win.ask, .win.fit { height: auto; max-height: var(--tall); }
    /* Uma janela por vez: com outra aberta, a principal espera escondida. */
    .win.main.rolled, .win.main:has(~ .win:not(.mini)) { display: none; } .win .bar { cursor: default; }
    .win.main .bar { position: absolute; top: 0; right: 0; z-index: 1; gap: 0; padding: 5px 5px 0 0; border: 0; } .win.main .bar b { display: none; } .win.main .tabrow { padding: 4px 130px 0 4px; gap: 0; } .win.main .bar .roll { min-width: 46px; color: #fff; font-size: 0; } .win.main .bar .roll::after { content: '»'; font-size: 22px; }
    .win.main.rolled ~ .nub { position: fixed; z-index: 99890; right: 0; display: flex; flex-direction: column; width: 46px; border: 2px solid #1c1c1c; border-right: 0; background: var(--s) var(--bg); box-shadow: 0 4px 16px #000a; overflow: hidden; touch-action: none; user-select: none; } .nub.left { right: auto !important; left: 0; border-width: 1px 1px 1px 0 !important; border-right: 1px solid #1c1c1c !important; } .nub.on { border-color: var(--green) !important; } .nub.bad { border-color: var(--red) !important; }
    .nub button { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 3px; width: 100%; min-height: 52px; padding: 4px 0; border: 0; background: none; touch-action: none; } .nub .ico { width: 22px; height: 22px; } .nub b { color: var(--soft); font-size: 14px; line-height: 1; } .nub.on b { color: var(--greentext); } .nub.bad b { color: var(--redtext); font-size: 16px; } .nub .nubstop { min-height: 44px; background: var(--red); color: #fff; font-size: 16px; }
    .gauges { display: none; } .logicon { display: inline-flex !important; flex: none; width: 46px; } .now { padding: 8px 12px; } .now .btn { min-height: 42px; } .now .say { margin-top: 5px; } .now .sum { display: none; } .now.idle .say, .now.bare { display: none; }
    .view { flex: 1; } .page { flex: 1 1 auto; overscroll-behavior: contain; } .chip { min-height: 42px; }
    .bar button { min-width: 38px; height: 38px; } .tab { min-height: 42px; padding: 0 4px; } .tab .ico { display: none; } .bans { grid-template-columns: 1fr; } .ban { min-height: 42px; } .pc .mini { width: 36px; height: 40px; } .pc .grip { width: 30px; height: 44px; } .btn { min-height: 40px; } .kinds { grid-template-columns: 1fr; } .link { padding: 8px 4px; font-size: 16px; } .pill, .tabs button { padding: 8px 13px; } .who .plus, .who .face { width: 42px; height: 42px; } .stepper button { width: 42px; height: 42px; }
    .row select { flex: 1 1 50%; min-width: 0; } .row span { min-width: 0; } input, select, input.text { height: 40px; font-size: 16px; } input[type=checkbox], input[type=radio] { width: 22px; height: 22px; } .toggle { width: 50px; height: 28px; } .toggle::after { width: 22px; height: 22px; } .toggle[aria-checked=true]::after { left: 25px; }
    .drop { top: auto !important; bottom: 0; left: 0 !important; width: 100vw; max-height: 80dvh; } .drop button { min-height: 44px; padding: 8px; } .cycle { flex-wrap: wrap; padding-left: 40px; } .cycle em { display: none; }
    /* Uma rolagem só por janela, e o botão sempre à vista no pé. */
    .body { flex: 1; max-width: none; max-height: none; min-height: 0; overscroll-behavior: contain; } .body > p { max-width: none; } .list, .list.wide, .list.steps, .list.teams, .list.rolls, .genes, .dice, .result, .switches { width: 100%; min-width: 0; height: auto; max-height: none; } .list .row, th { position: static; }
    .body > .end { position: sticky; bottom: -14px; margin: 0 -14px -14px; padding: 10px 14px; border-top: 1px solid var(--line); background: var(--s) var(--bg); } .body > .end .btn { flex: 1; padding: 5px 8px; } .end .grow { flex: 1 1 100%; }  .end { flex-wrap: wrap; } .ed .end { flex-wrap: wrap; }
    .opts { flex: 1; flex-direction: column; min-height: 0; } .opts nav { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; padding: 12px; background: none; } .opts nav button, .opts nav [aria-selected=true] { min-height: 46px; padding: 6px 10px; background: var(--raise); color: var(--text); font-size: 16px; white-space: normal; line-height: 1.2; } .opts section { width: 100%; max-height: none; flex: 1; min-height: 0; overscroll-behavior: contain; } .opts:not(.inside) section, .opts.inside nav, .opts:not(.inside) + .foot { display: none; }
    .opts section > b { position: sticky; top: -14px; z-index: 1; margin: -14px -14px 8px; padding: 6px 14px 6px 6px; background: var(--raise); font-size: 16px; } .opts .back { display: inline-block !important; width: 42px; height: 40px; border: 0; background: none; font-size: 26px; line-height: 1; }
    .gene { grid-template-columns: 16px minmax(0, 84px) minmax(20px, 1fr) 20px 20px auto; gap: 5px; padding: 10px 6px; } .gene span { min-width: 0; overflow-wrap: anywhere; } .dice { grid-template-columns: repeat(auto-fit, minmax(92px, 1fr)); } .sum { grid-template-columns: 1fr 1fr; } .bars div { grid-template-columns: 62px 1fr; } .bars div > span:last-child { grid-column: 1 / -1; }
    .logpage { display: flex; flex-direction: column; width: 100%; padding: 8px 6px 6px !important; } .logpage .chips { flex: none; } .logpage .diary { flex: 1; height: auto; min-height: 0; }
    .corner { justify-content: flex-start; }
  }
  /* Deitado: o painel fica na direita, na altura toda, e o jogo à esquerda. */
  @media (max-height: 500px) and (min-width: 560px) {
    .win, .win.main, .win.ask, .win.fit { top: 0 !important; left: auto !important; right: 0; width: var(--side) !important; min-width: 330px; max-height: none; height: 100dvh; border-width: 0 0 0 1px; } .drop { left: auto !important; right: 0; width: max(330px, var(--side)); max-height: 100dvh; }
    .win.main:not(.rolled) ~ .corner { right: max(330px, var(--side)); } .win.main .tab { min-height: 38px; } .now { padding: 6px 10px; } .now .btn { min-height: 38px; }
  }`;
    }
  });

  // mod/src/janelas/tamanho.js
  function applySize() {
    const k = scale();
    style.textContent = CSS.replace(/(\d*\.?\d+)px/g, (all, n) => ["640", "500", "560"].includes(n) ? all : Math.round(n * k * 100) / 100 + "px");
    const size = PANELS[cfg.panel] ? cfg.panel : 1;
    for (const [name, value] of [["--tall", TALL[size]], ["--side", SIDE[size]], ["--wide", Math.round(WIDE[size] * k) + "px"]]) host.style.setProperty(name, value);
    if (!style.isConnected) root.prepend(style);
  }
  function resize(by) {
    const next = auto2() + (cfg.textSize + by) * STEP;
    if (next > 2.01 || next < 0.79) return;
    cfg.textSize += by;
    saveConfig();
    applySize();
  }
  function setPanel(size) {
    cfg.panel = size;
    saveConfig();
    applySize();
  }
  var STEP, auto2, scale, PANELS, TALL, SIDE, WIDE, style, letter;
  var init_tamanho = __esm({
    "mod/src/janelas/tamanho.js"() {
      init_base();
      init_estilo();
      init_config();
      STEP = 0.1;
      auto2 = () => small() ? 1 : innerWidth >= 3400 ? 1.5 : innerWidth >= 2400 ? 1.25 : 1;
      scale = () => Math.min(2, Math.max(0.8, auto2() + cfg.textSize * STEP));
      PANELS = ["Pequeno", "Médio", "Grande"];
      TALL = ["50dvh", "68dvh", "90dvh"];
      SIDE = ["38vw", "46vw", "60vw"];
      WIDE = [400, 480, 600];
      style = document.createElement("style");
      letter = () => Math.round(scale() / auto2() * 100);
    }
  });

  // mod/src/janelas/escolher.js
  function cellOf({ node, name, small: small2, tag, mark: mark2, on, key }, onPick) {
    const cell = make("button", "cell", null, () => onPick(key));
    cell.setAttribute("aria-pressed", String(!!on));
    cell.title = name;
    cell.append(node, make("b", "", name), make("small", "", small2 || ""));
    if (tag) {
      tag.classList.add("tag");
      cell.append(tag);
    }
    if (mark2) cell.append(make("span", "mark", mark2));
    return cell;
  }
  function picker(cells, onPick, hint = "Procurar") {
    const box = make("div", "picker");
    const row = make("div", "find");
    const find2 = make("input");
    Object.assign(find2, { type: "search", placeholder: hint });
    find2.setAttribute("aria-label", hint);
    const grid = make("div", "grid");
    const draw = () => {
      const words3 = find2.value.trim().toLowerCase();
      const list2 = cells.filter((c) => (c.name + " " + (c.words ?? "")).toLowerCase().includes(words3));
      grid.replaceChildren(...list2.length ? list2.map((c) => cellOf(c, onPick)) : [make("p", "off", cells.length ? "Nada com esse nome." : "Nada para escolher agora.")]);
    };
    find2.addEventListener("input", draw);
    row.append(find2);
    box.append(row, grid);
    draw();
    return box;
  }
  var init_escolher = __esm({
    "mod/src/janelas/escolher.js"() {
      init_base();
    }
  });

  // mod/src/janelas/regras.js
  function names(list2, drop, add, label) {
    const box = make("div", "names");
    for (const [key, node, text] of list2) {
      const b = make("button", "pill", null, () => drop(key));
      b.ariaLabel = "Tirar " + text;
      b.append(...node ? [node] : [], text, make("span", "x3", "×"));
      box.append(b);
    }
    box.append(make("button", "link", label, add));
    return box;
  }
  function ruleBlock(action, saved2) {
    const rule = BANS[action];
    const box = make("div", "rule");
    const now2 = () => ({ on: !rule.allow || !!cfg[rule.allow], marks: new Map(rule.list.map(([key]) => [key, banned(action, key)])), species: splitNames(cfg.sellNever), rooms: [...offRooms()] });
    const draft = now2();
    let picking3 = false;
    const commit = () => {
      save();
      draw();
      saved2();
    };
    const toggle = () => {
      picking3 = !picking3;
      draw();
    };
    function speciesList() {
      const own = [...new Map((player()?.monsters ?? []).map((m) => [m.gameId, speciesName(m)])).entries()].sort((a, b) => a[1].localeCompare(b[1]));
      const set = (list2) => {
        draft.species = list2;
        picking3 = false;
        commit();
      };
      const nodes = [names(draft.species.map((n) => {
        const x = own.find(([, name]) => name.toLowerCase() === n);
        return [n, x && face(x[0], 0), x?.[1] ?? n];
      }), (n) => set(draft.species.filter((y) => y !== n)), toggle, "+ Nunca vender uma espécie")];
      if (picking3) nodes.push(picker(own.filter(([, n]) => !draft.species.includes(n.toLowerCase())).map(([id, name]) => ({ key: name, node: face(id, 0), name })), (name) => set([...draft.species, name.toLowerCase()]), "Procurar criatura"));
      return nodes;
    }
    function roomList() {
      const set = (list2) => {
        draft.rooms = list2;
        picking3 = false;
        commit();
      };
      const nodes = [names(draft.rooms.map((id) => [id, null, roomName(id)]), (id) => set(draft.rooms.filter((y) => y !== id)), toggle, "+ Nunca ir a um mapa")];
      if (picking3) nodes.push(picker(openRooms().filter((r) => !draft.rooms.includes(r.id)).map((r) => ({ key: r.id, node: ico("map"), name: roomName(r.id), small: r.staminaCost + " stamina" })), (id) => set([...draft.rooms, id]), "Procurar mapa"));
      return nodes;
    }
    function draw() {
      const nodes = [];
      if (rule.allow) {
        const row = make("div", "row");
        const t = make("button", "toggle", null, () => {
          draft.on = !draft.on;
          commit();
        });
        t.setAttribute("role", "switch");
        t.setAttribute("aria-checked", String(draft.on));
        t.ariaLabel = "Deixar o bot: " + rule.name;
        row.append(make("span", "", "O bot pode fazer isto sozinho"), t);
        nodes.push(row);
      }
      if (draft.on) {
        const list2 = make("div", "bans");
        for (const [key, text, , color] of rule.list) {
          const label = make("label", "ban");
          const check = make("input");
          Object.assign(check, { type: "checkbox", checked: draft.marks.get(key), name: action + "-" + key });
          check.addEventListener("change", () => {
            draft.marks.set(key, check.checked);
            save();
            saved2();
          });
          label.append(check, ...color ? [make("i", "dye r" + color)] : [], make("span", "", text));
          list2.append(label);
        }
        nodes.push(make("h4", "", rule.ban + ":"), list2, ...rule.species ? speciesList() : [], ...rule.rooms ? roomList() : []);
        if (rule.always) nodes.push(make("p", "hint", rule.always));
      }
      box.replaceChildren(...nodes);
    }
    function save() {
      if (rule.allow) {
        cfg[rule.allow] = Number(draft.on);
        if (!draft.on && auto[action]) setAuto(action, false, "Você proibiu nas Configurações.");
      }
      for (const [key, on] of draft.marks) if (on !== banned(action, key)) setBan(action, key, on);
      if (rule.species) cfg.sellNever = draft.species.join(", ");
      if (rule.rooms) cfg.noRooms = draft.rooms.join(",");
      saveConfig();
    }
    draw();
    return { node: box, reset() {
      draft.on = action !== "squeeze";
      draft.marks = new Map(rule.list.map(([key, , on]) => [key, !!on]));
      commit();
    } };
  }
  var init_regras2 = __esm({
    "mod/src/janelas/regras.js"() {
      init_base();
      init_escolher();
      init_automaticos();
      init_config();
      init_estado();
      init_jogo();
      init_proibicoes();
    }
  });

  // mod/src/janelas/configuracoes.js
  function screenBlock() {
    const box = make("div");
    const draw = () => {
      const sizes = make("div", "chips");
      for (const [i, name] of PANELS.entries()) {
        const b = make("button", "chip", name, () => {
          setPanel(i);
          draw();
        });
        b.setAttribute("role", "radio");
        b.setAttribute("aria-checked", String(cfg.panel === i));
        sizes.append(b);
      }
      const text = make("div", "stepper");
      const step = (sign, label, by) => {
        const b = make("button", "", sign, () => {
          resize(by);
          draw();
        });
        b.setAttribute("aria-label", label);
        return b;
      };
      text.append(step("–", "Letra menor", -1), make("b", "letter", letter() + "%"), step("+", "Letra maior", 1));
      box.replaceChildren(make("h4", "", "Painel"), sizes, make("h4", "more4", "Letra"), text);
    };
    draw();
    return { node: box, reset() {
      setPanel(1);
      resize(-cfg.textSize);
      draw();
    } };
  }
  function openSettings(first = "") {
    closeWindow("settings");
    const win = openWindow("settings", "Configurações");
    const area = make("div", "opts");
    const nav = make("nav");
    const state = make("span", "grow off", "Salva sozinho.");
    const saved2 = () => {
      state.textContent = "✓ Salvo";
      state.className = "grow on";
      notify("mudou");
    };
    const pages = {};
    let shown2 = "";
    const show = (key) => {
      shown2 = key || "sell";
      area.classList.toggle("inside", !!key);
      for (const [k, page4] of Object.entries(pages)) {
        page4.section.hidden = k !== shown2;
        page4.tab.setAttribute("aria-selected", String(k === shown2));
      }
    };
    area.append(nav);
    for (const [key, icon, name, note, textField, autoKey, rule] of SECTIONS) {
      const section = make("section");
      const resets = [];
      const head = make("b");
      const back = make("button", "back", "‹", () => show(""));
      back.setAttribute("aria-label", "Todas as configurações");
      head.append(back, ico(icon), name);
      section.append(head);
      if (note) section.append(make("p", "off", note));
      if (key === "screen") {
        const r = screenBlock();
        resets.push(r.reset);
        section.append(r.node);
      }
      if (rule) {
        const r = ruleBlock(rule, saved2);
        resets.push(r.reset);
        section.append(r.node);
      }
      if (rule && (autoKey || FIELDS[key])) section.append(make("h4", "more4", "Ajustes"));
      if (autoKey) {
        const row = make("label", "row");
        const box = make("input");
        Object.assign(box, { type: "checkbox", checked: auto[autoKey], name: "auto-" + autoKey });
        box.addEventListener("change", () => {
          setAuto(autoKey, box.checked);
          box.checked = auto[autoKey];
          saved2();
        });
        row.append(make("span", "", "Deixar ligado mesmo sem caçar"), box);
        section.append(row);
      }
      for (const [field2, label, fallback, min, max] of FIELDS[key] ?? []) {
        const row = make("label", "row");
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
        const put = (n) => {
          cfg[field2] = n;
          saveConfig();
          saved2();
        };
        input.addEventListener("change", () => {
          const n = Number(input.value);
          const ok = input.value !== "" && Number.isInteger(n) && n >= min && n <= max;
          input.setAttribute("aria-invalid", String(!ok));
          if (ok) return put(n);
          state.textContent = "Não salvei: use de " + min + " a " + max + ".";
          state.className = "grow bad";
        });
        resets.push(() => {
          input.value = fallback;
          input.removeAttribute("aria-invalid");
          put(fallback);
        });
        row.append(make("span", "", label), input);
        section.append(row);
      }
      if (textField) {
        const row = make("label", "row");
        const text = make("input", "text");
        Object.assign(text, { value: cfg[textField[0]], placeholder: "ex.: Dragon, Rat", name: textField[0] });
        text.addEventListener("change", () => {
          cfg[textField[0]] = text.value;
          saveConfig();
          saved2();
        });
        row.append(make("span", "", textField[1]), text);
        section.append(row);
      }
      if (key === "team") section.append(button("btn", "autosetup", "Esquecer os times calculados", () => {
        forgetAll();
        log("Esqueci os times guardados. Na próxima vez, procuro tudo de novo.");
        saved2();
      }));
      const tab = button("", icon, name, () => show(key));
      nav.append(tab);
      area.append(section);
      pages[key] = { section, tab, reset: () => resets.forEach((r) => r()) };
    }
    const foot = make("div", "foot");
    foot.append(state, make("button", "link", "Voltar ao padrão", () => {
      pages[shown2].reset();
      saved2();
    }));
    win.append(area, foot);
    show(first);
    beside(win);
  }
  var SECTIONS;
  var init_configuracoes = __esm({
    "mod/src/janelas/configuracoes.js"() {
      init_automaticos();
      init_memoria();
      init_regras2();
      init_base();
      init_tamanho();
      init_config();
      init_constantes();
      init_estado();
      init_avisos();
      init_registro();
      SECTIONS = [
        ["sell", "goldpile", "Venda", "Sai sempre da pior cor para a melhor, e só quando o bestiário enche.", null, "sell", "sell"],
        ["squeeze", "dust", "Espremer", "Transforma amarela que sobra em poeira.", null, null, "squeeze"],
        ["master", "star-tier-4", "Masterizar", "Consome cópias para subir o tier de quem chegou ao nível máximo. Não usa dados sozinho.", null, "evolve", "evolve"],
        ["dice", "mini-dicemanipulator", "Dados", "Rolam os genes. O jogo sempre fica com o resultado novo, mesmo pior.", null, null, "dice"],
        ["care", "daycare", "Creche", "Confirma cada nível para a creche não travar.", null, "care", "care"],
        ["potion", "stamina3", "Poções", "Usa primeiro as menores.", null, "potion", "potion"],
        ["fuse", "summonscroll3", "Juntar pergaminhos", "O Exceptional dá criatura amarela e é o único com chance de shiny (1%).", null, "fuse", "fuse"],
        ["scroll", "summonscroll1", "Abrir pergaminhos", "Começa pelos melhores e espera se o bestiário encher.", ["scrollWanted", "Parar se sair"], "open", "open"],
        ["battle", "autoplay", "Batalha", null, null, null, "hunt"],
        ["clear", "map", "Zerar e subir mapas", null],
        ["account", "quest", "Fila", null],
        ["shiny", "shiny-star", "Caça a shiny", "Usa só pergaminho Exceptional, o único que pode dar shiny, e para no primeiro."],
        ["team", "autosetup", "Melhor time", "Mais tempo acha times melhores."],
        ["screen", "upgrades", "Tamanho da tela", null]
      ];
    }
  });

  // mod/src/janelas/automaticos.js
  function openAutos() {
    openPanel("autos", "Automáticos", (body) => {
      const box = make("div", "switches");
      for (const [key, icon, section, why] of AUTOS) {
        const row = make("div", "switch");
        const text = make("div");
        text.append(make("b", "", AUTO_NAMES[key]), make("span", "", why()), make("em"));
        const toggle = make("button", "toggle", null, () => {
          setAuto(key, !auto[key]);
        });
        toggle.dataset.auto = key;
        toggle.setAttribute("role", "switch");
        toggle.setAttribute("aria-label", AUTO_NAMES[key]);
        const adjust = key === "quest" ? make("i") : button("icon", "upgrades", "", () => openSettings(section));
        if (key !== "quest") adjust.setAttribute("aria-label", "Ajustar " + AUTO_NAMES[key]);
        row.append(ico(icon), text, adjust, toggle);
        box.append(row);
      }
      body.append(make("p", "off", "Caçando, o bot liga sozinho o que precisa. Aqui você deixa ligado sempre."), box);
    });
    showAutos();
  }
  function showAutos() {
    for (const node of windows.autos?.querySelectorAll("[data-auto]") ?? []) {
      const key = node.dataset.auto;
      node.setAttribute("aria-checked", String(auto[key]));
      node.parentNode.querySelector("em").textContent = ACTIONS[key] && !can(key) ? "Você não deixou o bot " + ACTIONS[key] + "." : "";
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
      init_proibicoes();
      init_regras();
      AUTOS = [
        ["potion", "stamina3", "potion", () => "Bebe com a stamina abaixo de " + cfg.potionBelow + "."],
        ["sell", "goldpile", "sell", () => "Quando enche, vende as piores até ter " + cfg.freeSlots + " vagas."],
        ["evolve", "up", "master", () => "Sobe o tier de quem está pronta."],
        ["care", "daycare", "care", () => "Confirma os níveis para a creche não travar."],
        ["fuse", "summonscroll3", "fuse", () => "Junta os pergaminhos iguais."],
        ["open", "summonscroll5", "scroll", () => "Abre: " + ([1, 2, 3, 4, 5].filter((t) => !banned("open", "tipo" + t)).map((t) => SCROLL_NAMES[t]).join(", ") || "nenhum") + "."],
        ["quest", "quest", "potion", () => "Pega as recompensas e troca a task."]
      ];
    }
  });

  // mod/src/janelas/confirmacoes.js
  function askSell() {
    let list2;
    try {
      list2 = roomPlan(true, false);
    } catch (_) {
      return log("O jogo ainda está carregando. Tente de novo em alguns segundos.", "warn");
    }
    const found = list2.filter((x) => x.action === "vender" && !x.use).map((x) => x.m).slice(0, cfg.sellLimit);
    if (!found.length) return log("Nada para vender: suas regras guardam tudo. Elas ficam nas Configurações.", "warn");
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
    const plan3 = planFusions();
    if (!plan3.length) return log("Não há pergaminhos suficientes para juntar.", "warn");
    const total = plan3.reduce((sum, f) => sum + f.amount, 0);
    const seconds = Math.ceil(total * API_GAP_MS / 1e3);
    const pace = hasGenie() ? "" : " São " + total + " fusões, uma por vez: cerca de " + (seconds < 60 ? seconds + " segundos." : Math.ceil(seconds / 60) + " minutos.");
    confirmAction(
      "Juntar pergaminhos",
      "A fusão não pode ser desfeita." + pace,
      plan3.map((f) => f.uses + " " + SCROLL_NAMES[f.tier] + " viram " + f.amount + " " + SCROLL_NAMES[f.tier + 1]),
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
      init_espaco();
      init_venda();
      init_base();
      init_config();
      init_constantes();
      init_jogo();
      init_registro();
      init_tarefas();
    }
  });

  // mod/src/janelas/cacar.js
  function goHunt(force = false) {
    const x = pickOf();
    picking = "";
    drawn = "";
    if (x) startHunt({ ...x, force });
  }
  function setHunt({ room = "", species = 0, creature = "" }) {
    const [spot] = species ? dropSpots(species).filter((x) => x.open) : [];
    cfg.huntRoom = room || spot?.room.id || cfg.huntRoom;
    cfg.huntWho = String(creature);
    cfg.huntOnly = 0;
    if (creature) cfg.huntTeam = "xp";
    saveConfig();
    picking = "";
  }
  function mapPicker() {
    const xp = (r) => (xpOf(r.id) || 0) / (r.staminaCost || 1);
    const cells = openRooms().sort((a, b) => Number(b.id === boostedId()) - Number(a.id === boostedId()) || xp(b) - xp(a)).map((r) => {
      const foes = [...speciesIn(r.id)];
      const faces2 = make("span", "faces");
      faces2.append(...foes.slice(0, 4).map((id) => face(id, 0)));
      return { key: r.id, node: faces2, name: roomName(r.id), words: foes.map((gameId) => speciesName({ gameId })).join(" "), on: huntRoom()?.id === r.id, tag: r.id === boostedId() ? Object.assign(ico("boosted-map"), { title: "Boosted de hoje" }) : null, small: [r.staminaCost + " stamina", "~" + big(xpOf(r.id) || 0) + " XP", reached(r.id) < 0 ? "não zerado" : hasFloors() && "até " + percent(reached(r.id))].filter(Boolean).join(" · ") };
    });
    const box = picker(cells, (id) => {
      picking = "";
      change({ huntRoom: id, huntAt: BEST });
    }, "Procurar mapa ou criatura");
    box.classList.add("rooms");
    return box;
  }
  function teamPicker(room) {
    const team = chosen();
    const level2 = (m) => globalThis.state.utils.expToCurrentLevel(m.exp);
    const all = player().monsters.filter((m) => genesOf(m) !== null).sort((a, b) => Number(!!b.shiny) - Number(!!a.shiny) || level2(b) - level2(a) || genesOf(b) - genesOf(a));
    return picker(all.map((m) => ({ key: m.id, node: face(m.gameId, genesOf(m), m.shiny), name: speciesName(m), small: "nv " + level2(m) + " · " + genesOf(m) + "%" + (inDaycareNow(m.id) ? " · creche" : ""), on: team.some((x) => x.id === m.id) })), (id) => {
      const m = all.find((x) => x.id === id);
      const rest = team.filter((x) => x.gameId !== m.gameId);
      const next = team.some((x) => x.id === id) ? rest : [...rest, m].slice(-roomSize(room));
      if (next.length >= roomSize(room)) picking = "";
      setChosen(next);
    }, "Procurar criatura");
  }
  function drops(room) {
    const box = make("div", "falls");
    const wanted = new Map(plans({ shinies: true }).map((x) => [x.m.gameId, x]));
    const task2 = safe(taskState, null);
    for (const gameId of speciesIn(room.id)) {
      const x = wanted.get(gameId);
      const own = player().monsters.some((m) => m.gameId === gameId);
      const need = !own ? "você não tem" : !x ? "tier 4 ✓" : x.missing ? "faltam " + x.missing + " " + RARITY_MANY[x.rarity] : x.expLeft ? "nv " + x.level + "/" + x.cap : x.ready ? "pode subir" : "em dia";
      const cell = make("span", x?.missing || !own ? "need" : "");
      const hunted = task2?.gameId === gameId && !task2.done;
      if (hunted) cell.classList.add("need");
      cell.append(face(gameId, x ? genesOf(x.m) : 0), make("b", "", speciesName({ gameId })), make("small", "", need + (hunted ? " · task " + task2.kills + "/" + task2.need : "")));
      box.append(cell);
    }
    return box;
  }
  function chips(name, options, value, onPick) {
    const box = make("div", "chips");
    box.setAttribute("role", "radiogroup");
    box.ariaLabel = name;
    for (const [key, text, small2, title2] of options) {
      const b = make("button", "chip", text, () => onPick(key));
      b.dataset.key = key;
      b.setAttribute("role", "radio");
      b.setAttribute("aria-checked", String(key === value));
      if (small2) b.append(make("small", "", small2));
      if (title2) b.title = title2;
      box.append(b);
    }
    return box;
  }
  async function runTest() {
    const x = pickOf();
    const sign = signOf(x);
    test = { sign, text: "Calculando...", busy: true, tries: [] };
    notify("mudou");
    await runTask("Testar a caçada", async (mine) => {
      try {
        const r = await tryFloors(x, (text) => {
          test.text = text;
          notify("mudou");
        }, mine);
        const win = r.tries.find((t) => t.floor === r.best)?.win ?? 0;
        test = { sign, tries: r.tries, best: r.best, low: win < cfg.copyChance, text: "Em " + percent(r.best) + " vence " + win + "% com " + r.team.criaturas.map((c) => c.nome + " " + c.nivel).join(", ") + "." };
      } catch (error) {
        if (!(error instanceof Halt)) throw error;
        test = { sign, tries: [], text: error.message };
      }
    });
    if (test.busy) test = null;
    notify("mudou");
  }
  function floorBlock(room, x) {
    const list2 = floorsOf(room);
    const now2 = test?.sign === signOf(x) || test?.sign === signOf({ ...x, at: BEST }) ? test : null;
    const win = (f) => {
      const t = now2?.tries.find((y) => y.floor === f);
      return t ? "vence " + t.win + "%" : "";
    };
    const top = list2.at(-1);
    const tip = !hasFloors() ? "Para passar de 100%, compre a melhoria Andares em ⋯ > Loja de melhorias." : room.id === boostedId() ? "Boosted hoje: o jogo não deixa abrir andar novo nele." : reached(room.id) < 0 ? "Vença este mapa uma vez para abrir os 120%." : top < 15 ? percent(Math.min(15, top + 1)) + " abre quando você vencer " + percent(top) + "." : "";
    return block("Dificuldade", chips("Dificuldade", [[BEST, x.team === "mapa" ? "A que está no jogo" : "A que mais rende", now2?.best >= 0 ? percent(now2.best) : ""], ...list2.map((f) => [f, percent(f), win(f)])], x.at, (at2) => change({ huntAt: at2 })), ...tip ? [make("p", "hint", tip)] : []);
  }
  function teamBlock(x) {
    const mapa = roomNow()?.id === x.room && boardSetup().length;
    const nodes = [chips("Time", [["xp", "Mais XP"], ["rapido", "Mais rápido"], ["mapa", "O que pus no mapa", mapa ? mapa + " criatura(s)" : ""]], x.team, (team) => change({ huntTeam: team }))];
    if (x.team !== "mapa") {
      const room = huntRoom();
      const team = chosen();
      const size = roomSize(room);
      const row = make("div", "seats");
      for (const m of team) {
        const seat2 = make("button", "seat", null, () => setChosen(team.filter((y) => y.id !== m.id)));
        seat2.ariaLabel = "Tirar " + speciesName(m);
        seat2.append(face(m.gameId, genesOf(m), m.shiny), make("small", "", speciesName(m)), make("i", "", "×"));
        row.append(seat2);
      }
      if (team.length < size) {
        const add = make("button", "seat plus", null, () => {
          picking = picking === "time" ? "" : "time";
          notify("mudou");
          if (picking) setTimeout(() => page.querySelector(".picker")?.scrollIntoView({ block: "nearest" }));
        });
        add.setAttribute("aria-expanded", String(picking === "time"));
        add.append(make("b", "", picking === "time" ? "✓" : "+"), make("small", "", picking === "time" ? "Pronto" : team.length ? "Pôr outra" : "Pôr"));
        row.append(add);
      }
      nodes.push(row);
      if (picking === "time") nodes.push(teamPicker(room));
      if (team.length) {
        const label = make("label", "ban");
        const box = make("input");
        Object.assign(box, { type: "checkbox", name: "huntOnly", checked: !!cfg.huntOnly });
        box.addEventListener("change", () => change({ huntOnly: Number(box.checked) }));
        label.append(box, make("span", "", "Só estas, sem completar o time"));
        nodes.push(label);
        if (team.length > size) nodes.push(make("p", "hint bad", "Neste mapa cabem " + size + ". Tire " + (team.length - size) + "."));
      }
      nodes.push(make("p", "hint", team.length ? "O bot acha a posição e os itens" + (cfg.huntOnly ? "." : " e completa as vagas que sobram.") : "Ponha quem você quiser, até as fracas. Sem escolher, o bot monta sozinho."));
    }
    return block("Time", ...nodes);
  }
  function amountBlock(x) {
    const nodes = [chips("Parar", [[0, "Sem parar"], [1, "Depois de…"]], Number(x.amount > 0), (on) => change({ huntAmount: on ? x.amount || 50 : 0 }))];
    if (x.amount > 0) {
      const box = make("label", "stepper");
      const input = make("input");
      Object.assign(input, { type: "number", name: "huntAmount", min: 1, max: 9999, value: x.amount });
      input.addEventListener("change", () => change({ huntAmount: Math.max(1, Math.min(9999, Math.round(Number(input.value)) || 1)) }));
      box.append(input, make("span", "", "batalhas"));
      nodes.push(box);
    }
    return block("Parar", ...nodes);
  }
  function skipBlock(cost = 0) {
    const nodes = [chips("Ritmo", [[0, "Assistir"], [1, "Pular", "+2 de stamina"]], cfg.skip, (on) => change({ skip: on }))];
    if (cfg.skip) {
      const box = make("label", "stepper");
      const input = make("input");
      Object.assign(input, { type: "number", name: "skipPotions", min: 0, max: 999, value: cfg.skipPotions });
      input.addEventListener("change", () => change({ skipPotions: Math.max(0, Math.min(999, Math.round(Number(input.value)) || 0)) }));
      box.append(input, make("span", "", "poções no máximo"));
      const left = potionsLeft();
      nodes.push(box, make("p", "hint" + (left ? "" : " bad"), (cost ? "Aqui cada vitória sai " + skipExtra(cost) + "% mais cara em stamina, com o mesmo prêmio. " : "O prêmio é o mesmo. Pesa menos nos mapas mais caros. ") + (can("potion") ? "Você tem " + left + " liberada(s) para beber. Acabou o limite, ele segue assistindo." : "Você não deixou o bot beber poção, nas Configurações.")));
    }
    return block("Ritmo", ...nodes);
  }
  function huntPage() {
    page = make("div", "page hunt");
    drawn = "";
    return page;
  }
  function drawHunt() {
    if (!page?.isConnected) return;
    if (!player()) {
      page.replaceChildren(make("p", "empty", "Aguardando o jogo carregar..."));
      drawn = "";
      return;
    }
    const room = huntRoom();
    const x = pickOf();
    const sign = JSON.stringify([x, skipSign(), picking, test, estado.busy, room && [reached(room.id), hasFloors(), boostedId()], safe(() => learnersNow(true).length, 0), player().monsters.length, x?.team === "mapa" && boardSetup().length]);
    if (sign === drawn) return;
    const sought = picking === "time" ? page.querySelector(".picker input")?.value : "";
    const typing = page.contains(page.getRootNode().activeElement) && page.getRootNode().activeElement?.matches("input:not([type=checkbox])");
    if (typing && drawn && !estado.busy) return;
    drawn = sign;
    const at2 = page.scrollTop;
    const pick = make("button", "mapbtn", null, () => {
      picking = picking === "mapa" ? "" : "mapa";
      notify("mudou");
    });
    pick.setAttribute("aria-expanded", String(picking === "mapa"));
    const text = make("span", "grow");
    text.append(make("b", "", room ? roomName(room.id) : "Escolher o mapa"), make("small", "", room ? [room.staminaCost + " de stamina", "~" + big(xpOf(room.id) || 0) + " de XP cada", room.id === boostedId() && "boosted hoje"].filter(Boolean).join(" · ") : "Ou abra um mapa no jogo"));
    pick.append(ico("map"), text, make("span", "swap", picking === "mapa" ? "Fechar" : "Trocar"));
    const nodes = [pick];
    if (picking === "mapa" || !room) nodes.push(mapPicker());
    if (room && picking !== "mapa") {
      nodes.push(drops(room), floorBlock(room, x), teamBlock(x), amountBlock(x), skipBlock(room.staminaCost));
      const now2 = test && test.sign === signOf(x) ? test : null;
      const row = make("div", "testrow");
      const go = button("btn", "fight", "Ver a chance antes", runTest);
      go.disabled = estado.busy;
      row.append(go, make("span", "hint", "Não gasta stamina."));
      if (now2?.low) row.append(button("btn", null, "Caçar mesmo assim", () => goHunt(true)));
      nodes.push(row);
      if (now2) nodes.push(make("p", "hint tested" + (now2.busy ? "" : now2.low || !now2.tries.length ? " bad" : " good"), now2.text));
    }
    page.replaceChildren(...nodes);
    if (sought) {
      const find2 = page.querySelector(".picker input");
      if (find2) {
        find2.value = sought;
        find2.dispatchEvent(new Event("input"));
      }
    }
    page.scrollTop = at2;
  }
  var page, drawn, picking, test, safe, plans, boostedId, percent, chosen, setChosen, roomSize, huntRoom, pickOf, signOf, huntLabel, canHunt, change, block, skipSign;
  var init_cacar = __esm({
    "mod/src/janelas/cacar.js"() {
      init_base();
      init_caca();
      init_escolher();
      init_pular();
      init_pocoes();
      init_regras();
      init_cacada();
      init_formacoes();
      init_andares();
      init_chances();
      init_avisos();
      init_config();
      init_constantes();
      init_erros();
      init_estado();
      init_formato();
      init_jogo();
      init_tarefas();
      init_grupo();
      init_maestria();
      init_xp();
      page = null;
      drawn = "";
      picking = "";
      test = null;
      safe = (read2, or) => {
        try {
          return read2();
        } catch (_) {
          return or;
        }
      };
      plans = (opts) => safe(() => masteryList(opts), []);
      boostedId = () => contextOf("daily")?.boostedMap?.roomId;
      percent = (floor) => 100 + 20 * floor + "%";
      chosen = () => cfg.huntWho.split(",").map((id) => id && player()?.monsters.find((m) => String(m.id) === id)).filter(Boolean);
      setChosen = (list2) => {
        cfg.huntWho = list2.map((m) => m.id).join(",");
        if (!list2.length) cfg.huntOnly = 0;
        saveConfig();
        notify("mudou");
      };
      roomSize = (room) => room?.maxTeamSize || 5;
      huntRoom = () => !player() ? null : roomOf(cfg.huntRoom) ?? roomOf(roomNow()?.id) ?? null;
      pickOf = () => {
        const room = huntRoom();
        const at2 = room && floorsOf(room).includes(cfg.huntAt) ? cfg.huntAt : BEST;
        return room && { room: room.id, at: at2, team: cfg.huntTeam, who: cfg.huntTeam === "mapa" ? [] : chosen().map((m) => m.id), only: cfg.huntTeam !== "mapa" && !!cfg.huntOnly && chosen().length > 0, amount: cfg.huntAmount };
      };
      signOf = (x) => JSON.stringify([x.room, x.at, x.team, x.who, x.only]);
      huntLabel = () => {
        const x = pickOf();
        return !x ? "Escolha um mapa" : "Caçar em " + roomName(x.room) + (x.at >= 0 ? " " + percent(x.at) : "");
      };
      canHunt = () => !!pickOf();
      change = (set) => {
        Object.assign(cfg, set);
        saveConfig();
        notify("mudou");
      };
      block = (title2, ...nodes) => {
        const box = make("div", "block");
        box.append(make("h4", "", title2), ...nodes);
        return box;
      };
      skipSign = () => [cfg.skip, cfg.skipPotions, cfg.skip && potionsLeft()];
    }
  });

  // mod/src/plano/plano.js
  function protect() {
    const all = player()?.monsters ?? [];
    const species = (list2) => new Set(list2.filter((s) => s.do === "masterizar").flatMap((s) => s.who).map((id) => all.find((m) => m.id === id)?.gameId).filter(Boolean));
    estado.species = species(plan2.steps);
    estado.withDice = species(plan2.steps.filter((s) => s.dice));
  }
  function savePlan() {
    try {
      localStorage.setItem(KEY2, JSON.stringify(plan2));
    } catch (_) {
    }
    protect();
    if (estado.dice && !findStep(estado.step)?.dice) estado.dice = false;
    notify("plano");
  }
  function addSteps(list2, { top = false } = {}) {
    const steps = list2.map(newStep);
    if (top) plan2.steps.unshift(...steps);
    else plan2.steps.push(...steps);
    plan2.made = true;
    savePlan();
    return steps;
  }
  function dropStep(id, { forget = false } = {}) {
    const at2 = plan2.steps.findIndex((s) => s.id === id);
    if (at2 < 0) return null;
    const [step] = plan2.steps.splice(at2, 1);
    const key = kindKey(step);
    if (forget && !plan2.gone.includes(key)) plan2.gone.push(key);
    savePlan();
    return { step, at: at2, key };
  }
  function putBack({ step, at: at2, key }) {
    plan2.steps.splice(Math.min(at2, plan2.steps.length), 0, step);
    plan2.gone = plan2.gone.filter((k) => k !== key);
    savePlan();
  }
  function moveStep(id, to) {
    const at2 = plan2.steps.findIndex((s) => s.id === id);
    if (at2 < 0 || to < 0 || to >= plan2.steps.length || at2 === to) return;
    plan2.steps.splice(to, 0, ...plan2.steps.splice(at2, 1));
    savePlan();
  }
  function editStep(id, change2) {
    const step = findStep(id);
    if (!step) return;
    Object.assign(step, change2, { mine: 1 });
    savePlan();
  }
  var KEY2, DEFAULTS, plan2, last2, newStep, kindKey, signOf2, findStep;
  var init_plano = __esm({
    "mod/src/plano/plano.js"() {
      init_avisos();
      init_estado();
      init_jogo();
      KEY2 = "bestiarybot-ng-plano";
      DEFAULTS = { who: [], game: 0, room: "", until: 0, at: -1, team: "xp", amount: 0, dice: 0, got: 0, why: "", mine: 0 };
      plan2 = (() => {
        try {
          const saved2 = JSON.parse(localStorage.getItem(KEY2)) || {};
          if (Array.isArray(saved2.steps)) return { own: 1, steps: saved2.steps.filter((s) => saved2.own || s?.mine).filter((s) => s?.id && s.do && Array.isArray(s.who)).map((s) => ({ ...DEFAULTS, ...s })), gone: Array.isArray(saved2.gone) ? saved2.gone : [], made: !!saved2.made };
        } catch (_) {
        }
        return { own: 1, steps: [], gone: [], made: true };
      })();
      last2 = Date.now();
      newStep = (step) => ({ ...DEFAULTS, ...step, id: "p" + (++last2).toString(36) });
      kindKey = (s) => s.do + ":" + (["masterizar", "cacar", "selada", "item"].includes(s.do) ? s.who.join("+") || s.game : s.do === "mapa" ? s.room : "");
      signOf2 = (s) => JSON.stringify([s.do, s.who, s.game, s.room, s.until, s.at, s.team, s.amount, s.dice]);
      findStep = (id) => plan2.steps.find((s) => s.id === id);
    }
  });

  // mod/src/treino/treino.js
  function trainingRooms(plan3) {
    const forExp = plan3.expLeft > 0;
    const drops2 = new Map(plan3.missing ? dropSpots(plan3.m.gameId, copyTiers().length ? null : plan3.rarity).map((x) => [x.room.id, x.perStamina]) : []);
    const rooms = huntRooms().map((room) => ({ room, same: drops2.get(room.id) || 0 }));
    if (!forExp) return rooms.filter((x) => x.same > 0).sort((a, b) => b.same - a.same).slice(0, 15);
    const need = copyTiers().length ? bodiesMissing(plan3) : plan3.missing;
    const best = Math.max(...rooms.map((x) => x.same));
    for (const x of rooms) {
      const training = plan3.expLeft / (xpOf(x.room.id) / x.room.staminaCost);
      x.total = training + (best ? Math.max(0, need - training * x.same) / best : 0);
    }
    return rooms.filter((x) => Number.isFinite(x.total)).sort((a, b) => a.total - b.total || b.same - a.same).slice(0, 15);
  }
  async function lastTraining(plan3, mine) {
    const forExp = plan3.expLeft > 0;
    if (forExp ? inDaycareNow(plan3.m.id) : bestiary()?.full) return null;
    const old = await recall(keyOf3(plan3), forExp ? cfg.masterChance : cfg.copyChance, mine);
    if (!old || !mayHunt(old.room.id) || old.sign !== signOf3(plan3) || Date.now() - (old.info.since ?? 0) > DAY3 || forExp && !old.team.criaturas.some((c) => c.id === plan3.m.id)) return null;
    const needy = new Set(masteryList({ shinies: true }).filter((x) => x.expLeft).map((x) => x.m.id));
    log("Time guardado para " + speciesName(plan3.m) + " em " + roomName(old.room.id) + ", sem recalcular.", "", true);
    return { room: old.room, team: old.team, forExp, same: old.info.same, along: old.team.criaturas.filter((c) => c.id !== plan3.m.id && needy.has(c.id)).map((c) => c.nome) };
  }
  async function chosenTraining(room, plan3, status, mine) {
    const spot = await pickedTeam({ room, id: plan3.m.id }, status, mine);
    if (!spot.good) throw new Stuck(tooWeak(spot));
    const learners = learnerWorth();
    const along = spot.team.criaturas.filter((c) => c.id !== plan3.m.id && learners.has(c.id));
    if (spot.known) log("Time guardado para " + speciesName(plan3.m) + " em " + roomName(room.id) + ", sem recalcular.", "", true);
    return { room, team: spot.team, forExp: true, same: dropSpots(plan3.m.gameId).some((x) => x.room.id === room.id), along: along.map((c) => c.nome), alongIds: along.map((c) => c.id) };
  }
  async function pickTraining(plan3, status, mine, where2) {
    const room = roomFor(where2);
    if (room && plan3.expLeft > 0) return chosenTraining(room, plan3, status, mine);
    if (room && !bestiary()?.full) {
      if (trainingRooms(plan3).some((x) => x.room.id === room.id)) {
        const spot2 = await pickedTeam({ room, min: cfg.copyChance }, status, mine).catch((error) => {
          if (error instanceof Stuck) return null;
          throw error;
        });
        const { team } = spot2?.good ? spot2 : (await searchTeams(room.id, "velocidade", () => {
        }, mine, { quick: true })).teams.map((x) => ({ team: x }))[0] ?? {};
        if (team && percentOf(team) >= cfg.copyChance) return { room, team, forExp: false, same: 1, along: [] };
        log("Nenhum time vence " + cfg.copyChance + "% em " + roomName(room.id) + ". Para as cópias, procuro outro mapa.", "warn");
      } else log(roomName(room.id) + " não dá as cópias de " + speciesName(plan3.m) + " que faltam. Só para elas, vou a outro mapa.", "warn");
    }
    const old = await lastTraining(plan3, mine);
    if (old) return old;
    const spot = await findTraining(plan3, status, mine);
    remember(keyOf3(plan3), spot.room.id, spot.team, signOf3(plan3), { same: spot.same, since: Date.now() });
    return spot;
  }
  async function readyFor(room, m, learners, mine) {
    const base = await readyTeam(room.id, mine, { min: m ? cfg.masterChance : cfg.copyChance });
    const team = base && (m ? await seat(room, base, m, mine) : base);
    return team && percentOf(team) >= cfg.masterChance ? fillGaps(room, team, /* @__PURE__ */ new Set([...learners.keys(), m?.id]), mine) : team;
  }
  async function findTraining(plan3, status, mine) {
    const { m } = plan3;
    const forExp = plan3.expLeft > 0;
    const name = speciesName(m);
    if (inDaycareNow(m.id) && forExp) throw new Stuck(name + " está na creche. Tire de lá para treinar em batalha.");
    const rooms = trainingRooms(plan3);
    if (!forExp && bestiary()?.full) throw new Stuck("Bestiário cheio: as cópias de " + name + " se perderiam. Venda as sobras antes.");
    if (!rooms.length) throw new Stuck("Nenhum mapa aberto dá " + name + "." + lockedText(plan3));
    const learners = learnerWorth();
    let closest = null;
    for (const [i, { room, same: same2 }] of inSeries(rooms)) {
      estado.doing = "treino: testando " + roomName(room.id);
      status("Testando " + roomName(room.id) + " (" + (i + 1) + " de " + rooms.length + ")...");
      const ready = await readyFor(room, forExp ? m : null, learners, mine);
      if (ready) return { room, team: ready, forExp, same: same2, along: ready.criaturas.filter((c) => c.id !== m.id && learners.has(c.id)).map((c) => c.nome) };
      if (hopeless(room.id, forExp ? cfg.masterChance : cfg.copyChance)) continue;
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
  async function beginTraining(id, { room, team: base, forExp, same: same2, along, alongIds = [] }, status, mine, max, enough2 = () => false) {
    const latest = planOf(id);
    if (!latest || (forExp ? !latest.expLeft : !latest.missing)) return false;
    const name = speciesName(latest.m);
    const at2 = await floorFor(room, base, mine, { min: forExp ? cfg.masterChance : cfg.copyChance, swap: !forExp });
    const { team } = at2;
    if (percentOf(team) < Math.min(cfg.masterChance, cfg.copyChance)) throw new Stuck("Em " + (100 + 20 * at2.goal) + "% de " + roomName(room.id) + " o time vence só " + percentOf(team) + "%. Não gastei stamina.");
    await quiet(mine);
    if (team.criaturas.some((c) => !player().monsters.some((m) => m.id === c.id) || inDaycareNow(c.id))) return false;
    const where2 = roomName(room.id) + (at2.floor ? " em " + (100 + 20 * at2.floor) + "%" : "");
    const others = along.length ? " As outras vagas treinam " + along.join(", ") + "." : "";
    const text = (forExp ? "Treinando " + name : "Caçando cópias de " + name) + " em " + where2 + " (vence " + percentOf(team) + "%)" + (forExp && same2 ? ", onde ela também cai" : "") + "." + (forExp && latest.missing && copyTiers().length ? " Dados só depois do nível " + latest.cap + ", para fechar as " + latest.missing + " cópia(s) " + RARITY_NAMES[latest.rarity] + " que faltarem." : "") + (forExp ? "" : " Ela já está no nível " + latest.cap + ", o máximo do tier, e não ganharia XP agora.") + others;
    if (text !== told3 || !skipping()) log(text, "good");
    told3 = text;
    status("Treinando em " + where2 + ". STOP pausa.");
    estado.doing = "treino de " + name + ": " + where2;
    if (await skipOne({ room, team, floor: at2.floor }, mine)) return { ...at2, over: true };
    if (cfg.skip) await ensureStamina(room.staminaCost, mine, true);
    gotoRoom(room.id, at2.floor);
    placeTeam(team, "autoplay", at2.floor);
    await readyToFight(room.id, team, mine, at2.floor);
    await startBattle(() => {
      if (skipping() || enough2() || at2.floor < at2.goal && reached(room.id) >= at2.floor) return true;
      const now2 = planOf(id);
      if (alongIds.some((x) => !(planOf(x)?.expLeft > 0))) return true;
      return !now2 || (forExp ? now2.expLeft === 0 : bodiesMissing(now2) === 0 || bestiary()?.full);
    }, max);
    return at2;
  }
  async function masterFully(id, status, mine, where2 = "", { enough: enough2 = () => false, max = battleCap() } = {}) {
    try {
      await masterLoop(id, status, mine, where2, enough2, max);
    } finally {
      estado.farming = null;
      estado.diceOver = false;
    }
  }
  function nextInLine(skipped) {
    const list2 = masteryList({ shinies: true }).filter((x) => !skipped.has(x.m.id));
    return list2.find((x) => x.ready) ?? sequence().find((x) => x.plan && !x.blocked && !skipped.has(x.plan.m.id))?.plan ?? list2[0];
  }
  async function masterLoop(id, status, mine, where2, enough2, max) {
    estado.farming = id;
    if (id !== null && planOf(id)?.expLeft) await takeOut(id, mine);
    const skipped = /* @__PURE__ */ new Set();
    let diceLeft = cfg.diceMax;
    let battles2 = 0;
    let failed = 0;
    let spot = null;
    for (; ; ) {
      checkEpoch(mine);
      if (enough2()) return;
      const plan3 = id === null ? nextInLine(skipped) : planOf(id);
      if (!plan3) throw new Halt(id === null ? "Nenhuma outra criatura tem como avançar agora." : "Criatura não encontrada.");
      const name = speciesName(plan3.m);
      estado.farming = plan3.m.id;
      if (plan3.done) return log(name + " MASTERIZADA: nível " + plan3.level + ", tier " + plan3.tier + "!", "good");
      if (plan3.ready) {
        await exclusive(mine, async () => {
          const x = planOf(plan3.m.id);
          if (x?.ready) await upgradeTier(x.m.id, x.copies.map((c) => c.id), mine);
        });
        spot = null;
        continue;
      }
      estado.diceOver = false;
      const noDice = !can("dice") || plan3.missing > 0 && !plan3.expLeft && !diceFits(plan3, diceLeft);
      if (spot && spot.noDice !== noDice) spot = null;
      estado.diceOver = noDice;
      if (plan3.missing && !plan3.expLeft && diceCloses(plan3, diceLeft)) {
        const spent2 = await exclusive(mine, () => rollCopies(plan3.m.id, diceLeft, mine));
        diceLeft -= spent2;
        if (diceLeft <= 0) {
          log("Limite de " + cfg.diceMax + " dados atingido. Daqui em diante só conto cópia que cair na cor certa.", "warn");
        }
        if (spent2) continue;
      }
      if (battles2 >= max && max < battleCap()) return;
      if (battles2 >= battleCap()) throw new Halt("Limite de " + battleCap() + " batalhas atingido. Ainda " + missingText(plan3) + ".");
      if (spot?.alongIds?.some((x) => !(planOf(x)?.expLeft > 0))) spot = null;
      if (spot?.id !== plan3.m.id || spot.forExp !== plan3.expLeft > 0) {
        try {
          spot = { ...await pickTraining(plan3, status, mine, where2), id: plan3.m.id, noDice };
        } catch (error) {
          if (id !== null || !(error instanceof Stuck)) throw error;
          skipped.add(plan3.m.id);
          log("Pulei " + name + ": " + error.message, "warn");
          continue;
        }
      }
      if (!skipping()) await ensureStamina(spot.room.staminaCost, mine, true);
      if (spot.team.criaturas.some((c) => !player().monsters.some((m) => m.id === c.id) || inDaycareNow(c.id))) {
        spot = null;
        continue;
      }
      const before = { ...tally };
      const at2 = await beginTraining(plan3.m.id, spot, status, mine, max - battles2, enough2);
      if (!at2) {
        spot = null;
        continue;
      }
      if (!at2.over && run.phase === "idle") throw new Halt("O treino não começou.");
      if (!at2.over) await sessionEnd(spot.room.staminaCost, mine);
      const fought = tally.fights - before.fights || run.runs;
      const won = tally.fights > before.fights ? tally.wins - before.wins : run.runs;
      battles2 += Math.max(1, fought);
      failed = won ? 0 : failed + Math.max(1, fought);
      if (at2.floor && estado.floorPick === null && failed >= 3) {
        lower(spot.room.id, at2.floor);
        log("Perdi " + failed + " seguidas em " + (100 + 20 * at2.floor) + "%. Desço um andar.", "warn");
        failed = 0;
      }
      if (failed >= 5) throw new Halt("Foram 5 batalhas sem vencer. Parei para não gastar mais stamina.");
    }
  }
  var DAY3, keyOf3, signOf3, told3;
  var init_treino = __esm({
    "mod/src/treino/treino.js"() {
      init_conta();
      init_erros();
      init_autoplay();
      init_preparo();
      init_memoria();
      init_andares();
      init_pular();
      init_melhor_andar();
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
      init_grupo();
      init_escolhido();
      init_ranking();
      init_xp();
      init_proibicoes();
      DAY3 = 864e5;
      keyOf3 = (plan3) => "criatura:" + plan3.m.id + (plan3.expLeft ? ":xp" : ":copias");
      signOf3 = (plan3) => "3/" + (plan3.expLeft ? "" : plan3.rarity + "/" + (copyTiers().length > 0));
      told3 = "";
    }
  });

  // mod/src/plano/tipos.js
  async function collect(step, own, enough2, run2, seen = () => 0) {
    const base = step.got;
    const start = own();
    const since = Date.now();
    const done = () => {
      const n = base + Math.max(0, own() - start, seen(since));
      if (n !== step.got) {
        step.got = n;
        savePlan();
      }
      return n >= step.amount || enough2();
    };
    try {
      await run2(done);
    } finally {
      done();
    }
  }
  function viewOf(step) {
    try {
      return { text: "", ...TYPES[step.do].view(step) };
    } catch (_) {
      return { text: "", wait: "não consegui ler agora" };
    }
  }
  var find, levelOf, names2, real, where, join, gone, goalOf, growing, kept, farm, battles, TYPES, knownLevel;
  var init_tipos = __esm({
    "mod/src/plano/tipos.js"() {
      init_andares();
      init_farmar();
      init_cacada();
      init_fases();
      init_batalhas();
      init_config();
      init_constantes();
      init_estado();
      init_formato();
      init_jogo();
      init_estamina();
      init_objetivos();
      init_seladas();
      init_subir();
      init_task();
      init_caca();
      init_escolhido();
      init_da_sala();
      init_grupo();
      init_maestria();
      init_treino();
      init_plano();
      find = (id) => player().monsters.find((m) => m.id === id);
      levelOf = (m) => globalThis.state.utils.expToCurrentLevel(m.exp);
      names2 = (step) => {
        const list2 = step.who.map(find).filter(Boolean).map((m) => speciesName(m) + (m.shiny ? " shiny" : ""));
        return list2.length > 3 ? list2.slice(0, 2).join(", ") + " e mais " + (list2.length - 2) : list2.join(list2.length === 2 ? " e " : ", ").replace(/, ([^,]*)$/, " e $1");
      };
      real = (room) => room === BOOSTED ? boostedRoom()?.id ?? "" : room;
      where = (step) => step.room === BOOSTED ? "no boosted do dia" : step.room ? "em " + roomName(step.room) : "";
      join = (...parts) => parts.filter(Boolean).join(" · ");
      gone = { wait: "a criatura não está mais no bestiário" };
      goalOf = (step, x) => Math.min(step.until || x.cap, x.cap);
      growing = (step) => step.who.map(planOf).filter((x) => x && x.expLeft > 0 && x.level < goalOf(step, x));
      kept = (step) => ({ text: Math.min(step.got, step.amount) + " de " + step.amount, part: step.got / step.amount, done: step.got >= step.amount });
      farm = (what, name) => (step, { status, mine, enough: enough2 }) => collect(step, () => estado.battles, enough2, (done) => farmBest({ spots: spotsFor({ what }), done, what: name, status, mine, max: Infinity }));
      battles = (step) => ({ ...kept(step), text: Math.min(step.got, step.amount) + " de " + step.amount + " batalhas" });
      TYPES = {
        masterizar: {
          icon: "star-tier-4",
          name: "Masterizar",
          why: "Caça, sobe o tier e upa, em ciclo, até o tier 4 nível 50.",
          fields: ["who", "room", "at", "tier", "dice"],
          one: true,
          title: (s) => "Masterizar " + (names2(s) || "criatura"),
          view(s) {
            const x = planOf(s.who[0]);
            if (!x) return gone;
            const end = s.until ? "até o tier " + s.until : "até o tier 4 nível 50";
            if (x.done || s.until && x.tier >= s.until) return { text: "pronta: tier " + x.tier + ", nível " + x.level, done: true, part: 1 };
            const need = x.need - x.missing;
            const now2 = x.ready ? "tier" : x.expLeft ? "xp" : "copias";
            return {
              text: join(now2 === "xp" ? "falta " + shortExp(x.expLeft) + " de XP" : now2 === "copias" ? "falta" + (x.missing > 1 ? "m " : " ") + x.missing + " cópia" + (x.missing > 1 ? "s " : " ") + RARITY_NAMES[x.rarity] + (x.missing > 1 ? "s" : "") : "pronta para subir", end, where(s), s.at >= 0 && "em " + (100 + 20 * s.at) + "%", s.dice && "usa dados"),
              part: (x.tier * 10 + Math.min(10, 10 * x.level / x.cap)) / 50,
              // O ciclo deste tier: as cópias caem enquanto ela upa; com os dois prontos, sobe e recomeça.
              cycle: [
                { key: "copias", icon: "creature", name: x.tier < 4 ? "Caçar " + need + "/" + x.need + " " + RARITY_NAMES[x.rarity] + "s" : "Cópias", ok: !x.missing, now: now2 === "copias" },
                { key: "xp", icon: "up", name: "Upar " + x.level + "/" + x.cap, ok: !x.expLeft, now: now2 === "xp" },
                { key: "tier", icon: "star-tier-" + Math.max(1, Math.min(4, x.tier + 1)), name: x.tier < 4 ? "Subir ao tier " + (x.tier + 1) : "Tier 4", ok: x.tier >= 4, now: now2 === "tier" }
              ]
            };
          },
          async run(s, { status, mine, enough: enough2 }) {
            estado.dice = !!s.dice;
            try {
              await masterFully(s.who[0], status, mine, s.room, { enough: enough2, max: Infinity });
            } finally {
              estado.dice = false;
            }
          }
        },
        upar: {
          icon: "up",
          name: "Upar",
          why: "Só XP: não consome cópias. Leva o máximo de criaturas juntas.",
          fields: ["who", "room", "at", "level"],
          title: (s) => "Upar " + (names2(s) || "criaturas"),
          view(s) {
            const list2 = s.who.map(planOf).filter(Boolean);
            if (!s.who.some(find)) return { ...gone, wait: "escolha uma criatura" };
            const left = growing(s);
            const over = s.until && list2.some((x) => x.cap < s.until);
            const [near] = [...left].sort((a, b) => a.expLeft - b.expLeft);
            const part = list2.length ? list2.reduce((sum, x) => sum + Math.min(1, x.level / goalOf(s, x)), 0) / list2.length : 1;
            return { text: join(near ? speciesName(near.m) + " " + near.level + "/" + goalOf(s, near) : "todas no nível", s.until ? "até o nível " + s.until + (over ? " ou o máximo do tier" : "") : "até o máximo do tier", where(s)), done: !left.length, part };
          },
          async run(s, { status, mine, enough: enough2 }) {
            const only2 = new Set(growing(s).map((x) => x.m.id));
            const reached2 = () => !!s.until && [...only2].map(planOf).some((x) => x?.expLeft > 0 && x.level >= goalOf(s, x));
            const over = new Set(s.who.filter((id) => !only2.has(id)));
            await trainGroup(status, mine, () => enough2() || reached2(), { only: only2, over, room: roomFor(s.room), key: "passo:" + [...s.who].sort().join("+") + ":" + s.room });
          }
        },
        mapa: {
          icon: "map",
          name: "Caçar num mapa",
          why: "Você escolhe o mapa, a porcentagem e quantas batalhas.",
          fields: ["room", "at", "team", "amount"],
          amount: 50,
          unit: "batalhas",
          title: (s) => "Caçar em " + (s.room ? roomName(s.room) : "...") + (s.at > 0 ? " " + (100 + 20 * s.at) + "%" : "") + (s.who.length ? " com " + names2(s) : ""),
          view: (s) => !s.room ? { wait: "escolha o mapa" } : !roomOf(s.room) ? { wait: "este mapa não está aberto" } : battles(s),
          run: (s, { status, mine, enough: enough2 }) => collect(s, () => estado.battles, enough2, (done) => huntMap({ room: s.room, at: s.at, team: s.team, who: s.who }, status, mine, done))
        },
        cacar: {
          icon: "creature",
          name: "Caçar criatura",
          why: "Junta cópias de uma espécie, sua ou que você ainda não tem.",
          fields: ["game", "room", "at", "amount"],
          amount: 5,
          unit: "caírem",
          title: (s) => "Caçar " + (s.game ? speciesName({ gameId: s.game }) : "criatura"),
          view(s) {
            if (!s.game) return { wait: "escolha a espécie" };
            const [spot] = spotsFor({ what: "criatura", id: s.game, room: real(s.room) });
            return { ...kept(s), ...!spot && { wait: "nenhum mapa aberto dá" }, text: join(Math.min(s.got, s.amount) + " de " + s.amount, spot && "em " + roomName(spot.room.id)) };
          },
          async run(s, { status, mine, enough: enough2 }) {
            const id = s.game;
            estado.hunting = id;
            const own = () => player().monsters.filter((m) => m.gameId === id).length;
            try {
              await collect(s, own, enough2, (done) => farmBest({ spots: spotsFor({ what: "criatura", id, room: real(s.room) }), picker: localPicker(status, mine), done, what: "caçar " + speciesName({ gameId: id }), status, mine, max: Infinity }), (since) => data.batalhas.filter((b) => b.t >= since && b.d?.g === id).length);
            } finally {
              estado.hunting = null;
            }
          }
        },
        selada: {
          icon: "star-tier-sealed",
          name: "Caçar selada",
          why: "Para despertar. Só cai do andar 11 para cima.",
          fields: ["game", "amount"],
          amount: 1,
          unit: "caírem",
          title: (s) => "Selada de " + (s.game ? speciesName({ gameId: s.game }) : "criatura"),
          view: (s) => !s.game ? { wait: "escolha a espécie" } : !hasFloors() ? { wait: "falta comprar a melhoria Andares" } : !spotsFor({ what: "selada", id: s.game }).length ? { wait: "nenhum mapa aberto dá" } : kept(s),
          run: (s, { status, mine, enough: enough2 }) => collect(s, () => sealedOf(s.game).length, enough2, (done) => farmSealed({ gameId: s.game, amount: s.amount - s.got, status, mine, enough: done }))
        },
        item: {
          icon: "equips",
          name: "Farmar item",
          why: "Um equipamento que cai em mapa aberto.",
          fields: ["game", "room", "amount"],
          amount: 1,
          unit: "caírem",
          title: (s) => "Farmar " + (s.game ? itemTitle(s.game) : "item"),
          view: (s) => !s.game ? { wait: "escolha o item" } : { ...kept(s), ...!spotsFor({ what: "item", id: s.game }).length && { wait: "nenhum mapa aberto dá hoje" } },
          run: (s, { status, mine, enough: enough2 }) => collect(s, () => player().equips.filter((e) => e.gameId === s.game).length, enough2, (done) => farmBest({ spots: spotsFor({ what: "item", id: s.game, room: real(s.room) }), done, what: "farmar " + itemTitle(s.game), status, mine, max: Infinity }))
        },
        task: {
          icon: "quest",
          name: "Task de caça",
          why: "Faz a task, entrega e pega a próxima. Fica na fila e só entra quando há task.",
          fields: [],
          title: () => {
            const t = taskState();
            return t?.gameId ? "Task: caçar " + t.name : "Task de caça";
          },
          view() {
            const t = taskState();
            if (!t) return { wait: "falta liberar as tasks na loja" };
            if (!t.gameId || t.done) return { wait: "esperando a próxima task" };
            const spot = huntSpot(t.gameId);
            return { text: join(t.kills + " de " + t.need, spot && "em " + roomName(spot.room.id)), part: t.kills / t.need, ...!spot && { wait: "nenhum mapa aberto tem " + t.name } };
          },
          run: (s, { status, mine, enough: enough2 }) => huntAndClimb(status, mine, enough2)
        },
        zerar: {
          icon: "map",
          name: "Zerar mapas",
          why: "Vence os mapas que faltam. Cada um abre outros.",
          fields: [],
          title: () => "Zerar mapas",
          view() {
            const list2 = pendingRooms();
            const [next] = list2;
            return next ? { text: list2.length + " por zerar · próximo: " + roomName(next.id), ...list2.every((r) => tooHard.has(r.id)) && { wait: "falta força para " + roomName(next.id) } } : { text: "nenhum por zerar", done: true };
          },
          run: (s, { mine, enough: enough2 }) => clearRooms(mine, enough2)
        },
        subir: {
          icon: "floors",
          name: "Subir a porcentagem",
          why: "Um andar por vez, de sala em sala. Mais alto, mais chance de shiny e de selada.",
          fields: ["room", "floor"],
          title: (s) => s.room && s.room !== BOOSTED ? "Subir " + roomName(s.room) : "Subir as salas",
          view(s) {
            if (!hasFloors()) return { wait: "falta comprar a melhoria Andares" };
            const top = s.until || Math.min(TOP, cfg.climbTo);
            const all = openRooms().filter((r) => (!s.room || r.id === s.room) && reached(r.id) >= 0);
            const left = all.filter((r) => reached(r.id) < top);
            if (!left.length) return { text: "até o " + floorName(top), done: true, part: 1 };
            const [next] = climbable({ room: s.room, top });
            return { text: next ? join(roomName(next.id) + " no " + floorName(reached(next.id) + 1), "até o " + top) : "", part: all.reduce((sum, r) => sum + Math.min(top, reached(r.id)), 0) / (all.length * top), ...!next && { wait: "nenhum time aguenta o próximo andar" } };
          },
          run: (s, { status, mine, enough: enough2 }) => climbRooms(status, mine, enough2, { room: s.room, top: s.until || void 0 })
        },
        pocoes: { icon: "stamina3", name: "Farmar poções", why: "Alterna task de caça e treino, que é o que mais devolve stamina.", fields: ["amount"], amount: 50, unit: "batalhas", title: () => "Farmar poções", view: (s) => ({ ...battles(s), text: join(battles(s).text, potionLeft()?.text) }), run: (s, { status, mine, enough: enough2 }) => collect(s, () => estado.battles, enough2, (done) => farmPotions(status, mine, done)) },
        gold: { icon: "goldpile", name: "Farmar gold", why: "No mapa que mais rende para você, contando a venda do que cai.", fields: ["amount"], amount: 50, unit: "batalhas", title: () => "Farmar gold", view: battles, run: farm("gold", "farmar gold") },
        poeira: { icon: "dust", name: "Farmar poeira", why: "Para melhorar os itens.", fields: ["amount"], amount: 50, unit: "batalhas", title: () => "Farmar poeira", view: battles, run: farm("poeira", "farmar poeira") },
        boosted: { icon: "boosted-map", name: "Mapa boosted", why: "O boosted do dia dá genes melhores.", fields: ["amount"], amount: 30, unit: "batalhas", title: () => "Mapa boosted do dia", view: (s) => ({ ...battles(s), ...!spotsFor({ what: "boosted" }).length && { wait: "o boosted de hoje não está aberto" } }), run: farm("boosted", "mapa boosted") }
      };
      knownLevel = (id) => {
        const m = find(id);
        return m ? levelOf(m) : 0;
      };
    }
  });

  // mod/src/plano/combinar.js
  function wantsOf(step) {
    const m = step.do === "masterizar" ? planOf(step.who[0]) : null;
    if (step.do === "task") {
      const t = taskState();
      return !t?.gameId || t.done ? [] : [{ rate: new Map(openRooms().map((r) => [r.id, foesOf(r.id, t.gameId) / r.staminaCost])), w: 1, text: "a task de " + t.name }];
    }
    if (step.do === "cacar") return step.game ? [{ rate: perStamina(dropSpots(step.game)), w: 1, drop: true, text: "a caça de " + speciesName({ gameId: step.game }) }] : [];
    if (step.do === "item") return step.game ? [{ rate: new Map(itemSpots(step.game).map((x) => [x.room.id, x.perStamina ?? x.chance / x.room.staminaCost])), w: 1, text: "o item do plano" }] : [];
    if (step.do === "upar") return [{ ids: growing(step).map((x) => x.m.id) }];
    if (!m || m.ready || m.done) return [];
    const later = !m.missing && copiesToTop(m) > 0;
    return [
      ...m.missing || later ? [{ rate: perStamina(dropSpots(m.m.gameId, m.missing ? m.rarity : null)), w: later ? LATER : 1, drop: true, text: "as cópias de " + speciesName(m.m) }] : [],
      ...m.expLeft ? [{ ids: [m.m.id] }] : []
    ];
  }
  async function teamIn(room, must, ids, mine, search2, min) {
    const learners = new Set([...ids].filter((id) => !inDaycareNow(id)));
    const base = await readyTeam(room.id, mine, { min });
    const seated = base && (must ? await seat(room, base, must, mine) : base);
    if (seated) return learners.size && percentOf(seated) >= cfg.masterChance ? fillGaps(room, seated, learners, mine, learners) : seated;
    const key = "junto:" + room.id + ":" + (must?.id ?? "");
    if (!search2 || hopeless(room.id, min) || gaveUp(key, "")) return null;
    const { teams } = await searchTeams(room.id, "velocidade", () => {
    }, mine, { seconds: Math.max(1, Math.round(cfg.teamSeconds / 5)), quick: true, must, learners: learners.size ? new Map([...learners].map((id) => [id, 1])) : null });
    const [best] = teams.filter((t) => percentOf(t) >= min);
    if (!best) giveUp(key, room.id, "");
    return best ?? null;
  }
  async function combine(main, others, status, mine) {
    if (!JOINS.includes(main.do) || !others.length) return null;
    const steps = [main, ...others];
    const wants = steps.flatMap((step) => wantsOf(step).map((x) => ({ ...x, step })));
    const first = wants.filter((x) => x.step === main);
    if (!first.length || main.dice && !planOf(main.who[0])?.expLeft) return null;
    const only2 = main.room ? roomFor(main.room) : null;
    const fits2 = (step, room) => step === main || !step.room || roomFor(step.room)?.id === room.id;
    const rooms = (only2 ? [only2] : huntRooms()).filter((r) => !banned2.has(r.id));
    const ids = new Set(wants.flatMap((x) => x.ids ?? []));
    const mine1 = first.find((x) => x.ids);
    const must = main.do === "masterizar" && mine1 ? planOf(main.who[0]).m : null;
    const xpRate = new Map(openRooms().map((r) => [r.id, xpOf(r.id) / r.staminaCost]));
    const topOf = (rate) => Math.max(0, ...rooms.map((r) => rate.get(r.id) || 0));
    const xpTop = topOf(xpRate);
    const seats = (r) => Math.min(r.maxTeamSize || 4, ids.size);
    const manyTop = Math.max(0, ...rooms.map((r) => (xpRate.get(r.id) || 0) * seats(r)));
    const tops = new Map(wants.filter((x) => x.rate).map((x) => [x, topOf(x.rate)]));
    const share = (x, r) => tops.get(x) && fits2(x.step, r) ? (x.rate.get(r.id) || 0) / tops.get(x) : 0;
    const worth = (r, learning) => wants.reduce((sum, x) => sum + (x.rate ? x.w * share(x, r) : 0), 0) + (ids.size && manyTop ? xpRate.get(r.id) * learning / manyTop : 0);
    const mainPart = (r) => Math.max(...first.map((x) => x.rate ? share(x, r) : xpTop ? xpRate.get(r.id) / xpTop : 0));
    const key = "junta:" + main.id;
    const sign = stageOf(steps) + ids.size;
    const force = sign + "/" + forceNow();
    if (gaveUp(key, force)) return null;
    const min = mine1 ? cfg.masterChance : cfg.copyChance;
    const look = (room, team) => {
      const inTeam = new Set(team.criaturas.map((c) => c.id));
      const learning = [...ids].filter((id) => inTeam.has(id)).length;
      const served = wants.filter((x) => x.rate ? share(x, room) > 0 : x.ids.some((id) => inTeam.has(id)));
      return served.some((x) => x.step === main) && (!must || inTeam.has(must.id)) ? { room, team, served, learning, gain: team.vitoria * worth(room, learning) * (last3 === room.id ? STAY : 1), floor: 0 } : null;
    };
    const old = await recall(key, min, mine);
    const again = old && old.sign === sign && rooms.some((r) => r.id === old.room.id) ? look(old.room, old.team) : null;
    const list2 = again ? [] : rooms.map((room) => ({ room, top: worth(room, seats(room)) * (last3 === room.id ? STAY : 1), part: mainPart(room) })).filter((x) => x.part >= MAIN_LEAST).sort((a, b) => b.top - a.top).slice(0, ROOMS_TRIED2);
    let best = again;
    for (const [i, { room, top }] of inSeries(list2)) {
      if (best && best.gain >= top) break;
      status("Vendo o que dá para juntar em " + roomName(room.id) + "...");
      const team = await teamIn(room, must, ids, mine, i < 2 || !best, min);
      const next = team && look(room, team);
      if (next && (!best || next.gain > best.gain)) best = next;
    }
    if (!best) {
      giveUp(key, main.room || (rooms[0]?.id ?? ""), force);
      return null;
    }
    if (!again) remember(key, best.room.id, best.team, sign);
    const climb = climbTo(steps, best.room);
    if (climb && (climb.next < RED || !best.served.some((x) => x.drop))) {
      const higher = await rateTeam(best.room.id, best.team.pecas, mine, void 0, climb.next, cfg.masterChance);
      if (percentOf(higher) >= cfg.masterChance) Object.assign(best, { floor: climb.next, team: higher, climbing: climb.step });
    }
    const ends = /* @__PURE__ */ new Set([...best.served.map((x) => x.step), ...best.climbing ? [best.climbing] : []]);
    return ends.size < 2 ? null : { ...best, main, steps, ends };
  }
  function textOf({ served, learning, climbing, floor }) {
    return list([...new Set(served.filter((x) => x.text).map((x) => x.text)), ...learning ? ["a XP de " + learning + (learning > 1 ? " criaturas" : " criatura")] : [], ...climbing ? ["o " + floorName(floor)] : []]);
  }
  async function runCombined(x, status, mine, enough2) {
    const { room, floor, team, main, steps, ends } = x;
    const text = textOf(x);
    const stage = stageOf(steps);
    const began = Date.now();
    const counted = [...ends].filter((s) => s.do === "cacar" || s.do === "item").map((s) => ({ s, base: s.got }));
    const count2 = () => {
      let changed2 = false;
      for (const { s, base } of counted) {
        const n = base + data.batalhas.filter((b) => b.t >= began && (s.do === "cacar" ? b.d?.g === s.game : b.e?.[0] === s.game)).length;
        if (n !== s.got) {
          s.got = n;
          changed2 = true;
        }
      }
      if (changed2) savePlan();
    };
    let asked = 0;
    let over = false;
    const done = () => {
      if (!over && Date.now() - asked > 1e3) {
        asked = Date.now();
        count2();
        over = stageOf(steps) !== stage || floor > 0 && reached(room.id) >= floor && !!x.climbing;
      }
      return over || enough2();
    };
    last3 = room.id;
    log("Caçada combinada em " + roomName(room.id) + (floor ? " no " + floorName(floor) : "") + " (vence " + percentOf(team) + "%): adianta " + text + ". Time: " + team.criaturas.map((c) => c.nome).join(", ") + ".", "good");
    estado.combo = { room: room.id, steps: new Set([...ends].map((s) => s.id)), text };
    const hunted = counted.find(({ s }) => s.do === "cacar")?.s.game ?? null;
    if (main.do === "masterizar") estado.farming = main.who[0];
    if (hunted) estado.hunting = hunted;
    for (const c of team.criaturas) estado.chosen.add(c.id);
    try {
      await fightUntil({ room, team, floor: floor || null, swap: !x.learning, done, what: "caçada combinada", status: (say2) => status(say2.startsWith("Lutando") ? "Em " + roomName(room.id) + ", de uma vez: " + text + "." : say2), mine, min: Math.min(cfg.copyChance, cfg.masterChance) });
    } catch (error) {
      banned2.add(room.id);
      last3 = null;
      throw error;
    } finally {
      count2();
      Object.assign(estado, { combo: null, farming: null, hunting: null });
      estado.chosen.clear();
    }
  }
  async function freeForMain(main, mine) {
    if (!["masterizar", "upar"].includes(main.do)) return;
    for (const id of main.who) if (inDaycareNow(id) && planOf(id)?.expLeft && player().monsters.some((m) => m.id === id)) await takeOut(id, mine);
  }
  var JOINS, ROOMS_TRIED2, MAIN_LEAST, LATER, STAY, boostedId2, perStamina, foesOf, stageOf, climbTo, banned2, last3, list, forgetBanned;
  var init_combinar = __esm({
    "mod/src/plano/combinar.js"() {
      init_conta();
      init_andares();
      init_farmar();
      init_memoria();
      init_times();
      init_batalhas();
      init_chances();
      init_itens();
      init_vaga_creche();
      init_config();
      init_estado();
      init_jogo();
      init_registro();
      init_caca();
      init_escolhido();
      init_grupo();
      init_maestria();
      init_xp();
      init_plano();
      init_tipos();
      init_proibicoes();
      JOINS = ["task", "masterizar", "upar", "cacar", "item"];
      ROOMS_TRIED2 = 8;
      MAIN_LEAST = 0.5;
      LATER = 0.5;
      STAY = 1.1;
      boostedId2 = () => contextOf("daily")?.boostedMap?.roomId ?? null;
      perStamina = (spots) => new Map(spots.filter((x) => x.open !== false).map((x) => [x.room.id, x.perStamina]));
      foesOf = (roomId, gameId) => {
        try {
          return globalThis.state.utils.getBoardMonstersFromRoomId(roomId).filter((v) => v.villain !== false && v.gameId === gameId).length;
        } catch (_) {
          return 0;
        }
      };
      stageOf = (steps) => JSON.stringify([boostedId2(), ...steps.map((s) => {
        const m = s.do === "masterizar" ? planOf(s.who[0]) : null;
        const t = s.do === "task" ? taskState() : null;
        return [s.id, s.room, m && [m.tier, m.missing > 0, m.expLeft > 0], t && [t.gameId, t.done], s.do === "upar" && growing(s).map((x) => x.m.id).sort(), s.amount && s.got >= s.amount];
      })]);
      climbTo = (steps, room) => {
        const s = hasFloors() && room.id !== boostedId2() && reached(room.id) >= 0 && steps.find((x) => x.do === "subir" && (!x.room || x.room === room.id));
        const next = reached(room.id) + 1;
        return s && next <= (s.until || Math.min(TOP, cfg.climbTo)) ? { step: s, next } : null;
      };
      banned2 = /* @__PURE__ */ new Set();
      last3 = null;
      list = (parts) => parts.join(", ").replace(/, ([^,]*)$/, " e $1");
      forgetBanned = () => banned2.clear();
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
    const plan3 = planOf(id);
    if (!plan3?.expLeft) return null;
    for (const tier of [5, 4, 3, 2, 1]) {
      const amount = Math.min(stock("insightStone" + tier), Math.round(plan3.expLeft / STONES[tier]));
      if (amount) return { tier, amount, full: amount * STONES[tier] >= plan3.expLeft };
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
    const plan3 = planOf(id);
    act("runa", first.amount + " pedra(s) do saber em " + speciesName(plan3.m) + ": nível " + plan3.level + " de " + plan3.cap + ".", { m: plan3.m });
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
      init_conta2();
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

  // mod/src/plano/sugerir.js
  function worthList() {
    const row = sequence().filter((x) => x.plan);
    const at2 = new Map(row.map((x, i) => [x.plan.m.id, { place: i, rank: x.place, blocked: x.blocked }]));
    const all = masteryList({ shinies: true }).map((x) => ({ x, ...at2.get(x.m.id) ?? { place: 999, rank: 0, blocked: false } })).sort((a, b) => Number(!!b.x.m.shiny) - Number(!!a.x.m.shiny) || a.place - b.place);
    const good = all.filter(({ x }) => invest(x.m));
    return good.length ? good : all.slice(0, MASTER);
  }
  function nextSealed() {
    const x = awakenList().find((y) => y.tier === 4 && !y.xp && !sealedFor(y.m.gameId).length && sealedSpots(y.m.gameId).length);
    return x ? { do: "selada", game: x.m.gameId, amount: 1, why: speciesName(x.m) + " já está no tier 4 nível 50. A selada da mesma espécie é o que falta para despertar e passar do nível 50" + (x.runesNeeded ? ", junto com " + x.runesNeeded + " ponto(s) de gene." : ".") } : null;
  }
  function suggest() {
    const steps = [];
    if (taskState()) steps.push({ do: "task", why: "Dá poção, XP e marcas de caça. Vem primeiro sempre que há uma." });
    if (pendingRooms().some((r) => !tooHard.has(r.id))) steps.push({ do: "zerar", why: "É barato e abre mapas com mais XP e criaturas novas." });
    const list2 = worthList();
    const master = [...list2.filter((y) => y.x.ready), ...list2.filter((y) => !y.x.ready && !y.blocked)].slice(0, Math.max(MASTER, list2.filter((y) => y.x.ready).length));
    const sealed = nextSealed();
    const ready = master.filter((y) => y.x.ready).length;
    for (const [i, { x, rank }] of master.entries()) {
      if (sealed && i === ready) steps.push(sealed);
      steps.push({ do: "masterizar", who: [x.m.id], why: x.ready ? "Já tem nível e cópias para subir de tier." : x.m.shiny ? "É shiny: vem antes das outras." : rank ? "É das que mais rendem para esta conta: nº " + rank + " do ranking, contando o que falta." : "Vale investir pelos genes." });
    }
    if (sealed && !steps.includes(sealed)) steps.push(sealed);
    const used = new Set(master.map((y) => y.x.m.id));
    const rest = list2.filter((y) => !used.has(y.x.m.id) && y.x.expLeft && !inDaycareNow(y.x.m.id)).slice(0, 8);
    if (rest.length) steps.push({ do: "upar", who: rest.map((y) => y.x.m.id), why: "As outras em que vale investir, várias por batalha." });
    if (hasFloors() && climbable().length) steps.push({ do: "subir", why: "Andar mais alto dá mais chance de shiny e, do 11 em diante, seladas." });
    return steps;
  }
  function refill(skip = () => false) {
    const have2 = /* @__PURE__ */ new Set([...plan2.steps.map(kindKey), ...plan2.gone]);
    const list2 = suggest().filter((s) => {
      const step = { who: [], ...s };
      return !have2.has(kindKey(step)) && !viewOf({ room: "", until: 0, got: 0, amount: 0, ...step }).done && !skip(step);
    });
    if (list2.length) addSteps(list2);
    return list2.length;
  }
  function suggestOne() {
    const have2 = /* @__PURE__ */ new Set([...plan2.steps.map(kindKey), ...plan2.gone]);
    const next = suggest().find((s) => {
      const step = { room: "", until: 0, got: 0, amount: 0, who: [], ...s };
      return !have2.has(kindKey(step)) && !viewOf(step).done && !viewOf(step).wait;
    });
    return next ? addSteps([{ ...next, mine: 1 }])[0] : null;
  }
  var MASTER;
  var init_sugerir = __esm({
    "mod/src/plano/sugerir.js"() {
      init_andares();
      init_fases();
      init_jogo();
      init_seladas();
      init_subir();
      init_caca();
      init_despertar();
      init_maestria();
      init_ranking();
      init_plano();
      init_tipos();
      MASTER = 4;
    }
  });

  // mod/src/plano/rodar.js
  function stuckWhy(step) {
    const x = stuck.get(step.id);
    if (x && (x.sign !== signOf2(step) || estado.battles - x.at >= RETRY)) stuck.delete(step.id);
    return stuck.get(step.id)?.why ?? "";
  }
  function clean() {
    for (const s of plan2.steps.filter((x) => viewOf(x).done)) {
      log("Passo pronto: " + TYPES[s.do].title(s) + ".", "good");
      dropStep(s.id);
    }
  }
  async function together(step, status, mine, enough2) {
    if (planOf(step.who[0])?.ready && step.do === "masterizar") return false;
    const others = plan2.steps.filter((s) => s !== step && runnable(s));
    if (!others.length) return false;
    await joined("passo:" + step.id);
    await freeForMain(step, mine);
    const hunt = await combine(step, others, status, mine);
    if (!hunt || enough2()) return !!hunt;
    const from = estado.battles;
    try {
      await runCombined(hunt, status, mine, enough2);
    } catch (error) {
      checkEpoch(mine);
      if (!(error instanceof Halt)) throw error;
      log("A caçada combinada parou: " + dot(error.message) + " Faço os passos de outro jeito.", "warn");
      return estado.battles > from;
    }
    return true;
  }
  async function walk(status, mine) {
    const from = estado.battles;
    const over = () => estado.battles - from >= cfg.accountBattles;
    const grew2 = growthWatch();
    let claim = true;
    const failed = /* @__PURE__ */ new Set();
    stuck.clear();
    forgetBanned();
    if (!plan2.steps.length && !cfg.queueRefill) throw new Halt("A fila está vazia. Ponha um passo, ou use a aba Caçar.");
    while (!over()) {
      checkEpoch(mine);
      if (claim && readyRewards().length) try {
        await claimAll(mine);
      } catch (error) {
        checkEpoch(mine);
        if (!(error instanceof Halt)) throw error;
        claim = false;
        log("Recompensas: " + error.message, "warn");
      }
      if (grew2()) {
        stuck.clear();
        tooHard.clear();
        forgetBanned();
      }
      clean();
      estado.focus = new Set(plan2.steps.flatMap((s) => s.who));
      const step = nextStep();
      if (!step) {
        if (cfg.queueRefill && refill((s) => failed.has(kindKey(s)))) {
          log("Terminei a fila. Coloquei no fim o que mais rende agora, como você pediu nas Configurações.", "good");
          continue;
        }
        break;
      }
      const type = TYPES[step.do];
      const sign = signOf2(step);
      const start = estado.battles;
      const before = mark(step);
      estado.step = step.id;
      log("Fila: " + type.title(step) + ".", "good");
      status(type.title(step));
      let asked = 0;
      let stop = false;
      let later = false;
      const enough2 = () => {
        if (stop || Date.now() - asked < PAUSE) return stop;
        asked = Date.now();
        later = longHunt(step, start);
        return stop = later || over() || claim && readyRewards().length > 0 || findStep(step.id) !== step || signOf2(step) !== sign || nextStep()?.id !== step.id;
      };
      let why = "";
      const next = plan2.steps.find((s) => s !== step && !(s.at >= 0) && runnable(s));
      if (next) ahead("passo:" + next.id, async () => {
        await combine(next, plan2.steps.filter((s) => s !== next && runnable(s)), () => {
        }, mine);
      }, mine);
      try {
        estado.floorPick = step.at >= 0 ? step.at : null;
        if (step.at >= 0 || !await together(step, status, mine, enough2)) await type.run(step, { status, mine, enough: enough2 });
      } catch (error) {
        checkEpoch(mine);
        if (!(error instanceof Halt)) throw error;
        why = error.message;
      } finally {
        estado.step = null;
        estado.floorPick = null;
      }
      if (!why && !stop && estado.battles === start && mark(step) === before) why = "não havia o que fazer agora";
      const slow = step.do === "selada" ? "a selada demora" : "as cópias demoram";
      if (later && !why && findStep(step.id) === step) {
        stuck.set(step.id, { sign, why: "Volto já: " + slow + " a cair, então adianto os outros.", at: estado.battles });
        log(type.title(step) + ": " + slow + " a cair. Adianto os outros passos e volto.");
      } else if (why && findStep(step.id) === step && signOf2(step) === sign) {
        stuck.set(step.id, { sign, why, at: estado.battles });
        failed.add(kindKey(step));
        log(type.title(step) + ": " + dot(why) + " Passo para o próximo.", "warn");
      }
      await sleep(50);
    }
    if (over()) return log("Fiz " + (estado.battles - from) + " batalhas, o limite de cada vez. A fila continua de onde parou quando você começar de novo.", "good");
    const left = plan2.steps.filter((s) => !viewOf(s).done);
    if (left.length) throw new Halt("Nada da fila dá para fazer agora. " + left.slice(0, 3).map((s) => TYPES[s.do].title(s) + ": " + dot(stuckWhy(s) || viewOf(s).wait || "não consegui")).join(" "));
    log("Fila terminada em " + (estado.battles - from) + " batalha(s).", "good");
  }
  var RETRY, TURN, PAUSE, stuck, mark, dot, runnable, nextStep, longHunt, startPlan;
  var init_rodar = __esm({
    "mod/src/plano/rodar.js"() {
      init_adiantar();
      init_fases();
      init_config();
      init_erros();
      init_estado();
      init_registro();
      init_tarefas();
      init_objetivos();
      init_maestria();
      init_recompensas();
      init_combinar();
      init_plano();
      init_sugerir();
      init_tipos();
      RETRY = 30;
      TURN = 40;
      PAUSE = 1e3;
      stuck = /* @__PURE__ */ new Map();
      mark = (s) => {
        const v = viewOf(s);
        return v.text + "/" + v.part;
      };
      dot = (text) => /[.!?]$/.test(text) ? text : text + ".";
      runnable = (s) => {
        if (stuckWhy(s)) return false;
        const v = viewOf(s);
        return !v.wait && !v.done;
      };
      nextStep = () => plan2.steps.find((s) => s.do === "masterizar" && planOf(s.who[0])?.ready && runnable(s)) ?? plan2.steps.find(runnable);
      longHunt = (step, start) => !step.mine && estado.battles - start >= TURN && (step.do === "selada" || !!viewOf(step).cycle?.some((c) => c.key === "copias" && c.now)) && plan2.steps.some((s) => s !== step && runnable(s));
      startPlan = () => launch({
        name: "Fila",
        run: async (status, mine) => {
          try {
            await walk(status, mine);
          } finally {
            if (estado.task?.epoch === mine || !estado.busy) Object.assign(estado, { focus: null, step: null });
          }
        }
      }, { kind: "plano" });
    }
  });

  // mod/src/janelas/plano.js
  function swapMain(from, to) {
    const steps = plan2.steps.filter((s) => s.who.includes(from));
    const was = steps.map((s) => [s.id, s.who]);
    for (const s of steps) editStep(s.id, { who: [...new Set(s.who.map((id) => id === from ? to : id))] });
    return () => {
      for (const [id, who] of was) editStep(id, { who });
    };
  }
  function sendToPlan(steps) {
    const fresh = steps.filter((s) => !plan2.steps.some((x) => kindKey(x) === kindKey({ who: [], ...s }) && s.do !== "upar"));
    const added = addSteps(fresh.map((s) => ({ ...TYPES[s.do].amount && { amount: TYPES[s.do].amount }, ...s.do === "masterizar" && { dice: cfg.planDice }, ...s, mine: 1 })));
    open = null;
    adding = false;
    goTab("plano");
    say(!added.length ? "Já estava na fila." : added.length > 1 ? added.length + " passos entraram no fim da fila." : TYPES[added[0].do].title(added[0]) + " entrou no fim da fila.", added.length ? () => {
      for (const s of added) dropStep(s.id);
    } : null);
  }
  function faces(step) {
    const box = make("div", "faces");
    const who = step.who.map(mon).filter(Boolean);
    if (who.length) {
      box.append(...who.slice(0, FACES).map((m) => face(m.gameId, genesOf(m), m.shiny)));
      if (who.length > FACES) box.append(make("span", "more2", "+" + (who.length - FACES)));
    } else if (step.game && step.do !== "item") box.append(face(step.game, 0));
    else {
      const kind = make("span", "kind");
      kind.append(ico(TYPES[step.do].icon));
      box.append(kind);
    }
    return box;
  }
  function gripOf(step, card2) {
    const grip = make("button", "grip", "⋮⋮");
    grip.setAttribute("aria-label", "Mover " + TYPES[step.do].title(step));
    grip.title = "Arraste para mudar a ordem";
    grip.addEventListener("keydown", (e) => {
      const by = { ArrowUp: -1, ArrowDown: 1 }[e.key];
      if (!by) return;
      e.preventDefault();
      moveStep(step.id, plan2.steps.indexOf(step) + by);
    });
    grip.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      const list2 = card2.parentElement;
      grip.setPointerCapture(e.pointerId);
      card2.classList.add("drag");
      dragging = true;
      const move = (ev) => {
        const half = (c) => {
          const r = c.getBoundingClientRect();
          return r.top + r.height / 2;
        };
        for (let c; (c = card2.previousElementSibling) && ev.clientY < half(c); ) card2.after(c);
        for (let c; (c = card2.nextElementSibling) && ev.clientY > half(c); ) card2.before(c);
      };
      grip.addEventListener("pointermove", move);
      grip.addEventListener("lostpointercapture", () => {
        grip.removeEventListener("pointermove", move);
        card2.classList.remove("drag");
        dragging = false;
        moveStep(step.id, [...list2.querySelectorAll(".pc")].indexOf(card2));
        notify("plano");
      }, { once: true });
    });
    return grip;
  }
  function select(name, options, value, onPick) {
    const node = make("select");
    node.name = name;
    for (const [key, text] of options) {
      const o = make("option", "", text);
      o.value = key;
      node.append(o);
    }
    node.value = String(value);
    if (node.selectedIndex < 0) node.selectedIndex = 0;
    node.addEventListener("change", () => onPick(node.value));
    return node;
  }
  function whoField(step, type) {
    const box = make("div", "who");
    for (const m of step.who.map(mon).filter(Boolean)) {
      const b = make("button", "", null, () => {
        if (type.one) {
          picking2 = picking2 === step.id ? null : step.id;
          notify("plano");
        } else editStep(step.id, { who: step.who.filter((id) => id !== m.id) });
      });
      b.title = b.ariaLabel = (type.one ? "Trocar " : "Tirar ") + speciesName(m);
      b.append(face(m.gameId, genesOf(m), m.shiny));
      if (!type.one) b.append(make("span", "x2", "×"));
      box.append(b);
    }
    const plus2 = make("button", "plus", type.one && step.who.length ? "⇄" : "+", () => {
      picking2 = picking2 === step.id ? null : step.id;
      notify("plano");
    });
    plus2.setAttribute("aria-label", type.one ? "Escolher outra criatura" : "Incluir criatura");
    box.append(plus2);
    return box;
  }
  function whoPicker(step, type) {
    const all = masteryList({ shinies: true }).filter((x) => (type.one || x.expLeft) && !step.who.includes(x.m.id)).sort((a, b) => Number(!!b.m.shiny) - Number(!!a.m.shiny) || rarityOf(genesOf(b.m)) - rarityOf(genesOf(a.m)) || a.effort - b.effort);
    return picker(all.map((x) => ({ key: x.m.id, node: face(x.m.gameId, genesOf(x.m), x.m.shiny), name: speciesName(x.m), small: "nv " + x.level + " · " + genesOf(x.m) + "%" })), (id) => {
      if (type.one) picking2 = null;
      editStep(step.id, { who: type.one ? [id] : [...step.who, id] });
    }, "Procurar criatura");
  }
  function gamePicker(step) {
    const item = step.do === "item";
    const list2 = farmChoices(item ? "item" : "criatura");
    return picker(list2.map((x) => ({ key: x.id, node: item ? ico("equips") : face(x.id, 0), name: x.name })), (id) => {
      picking2 = null;
      editStep(step.id, { game: id, room: "", got: 0 });
    }, item ? "Procurar item" : "Procurar criatura");
  }
  function roomField(step) {
    const counted = step.do === "cacar" || step.do === "item";
    const spots = !step.game ? [] : step.do === "item" ? itemSpots(step.game) : counted ? dropSpots(step.game).filter((x) => x.open) : [];
    const xp = (r) => (xpOf(r.id) || 0) / (r.staminaCost || 1);
    const rooms = counted ? spots.map((x) => [x.room.id, roomName(x.room.id) + " · " + pct(x.chance) + " por vitória"]) : step.do === "subir" ? openRooms().filter((r) => reached(r.id) >= 0).map((r) => [r.id, roomName(r.id) + " · no " + reached(r.id)]) : openRooms().sort((a, b) => xp(b) - xp(a)).map((r) => [r.id, roomName(r.id) + " · " + r.staminaCost + " de stamina"]);
    const first = [["", step.do === "subir" ? "Todas, uma de cada vez" : step.do === "mapa" ? "Escolha o mapa" : "O bot escolhe o melhor"]];
    if (!counted && !["subir", "mapa"].includes(step.do)) first.push([BOOSTED, "O boosted do dia"]);
    return field("Mapa", select("room", [...first, ...rooms], step.room, (room) => editStep(step.id, { room })));
  }
  function testField(step) {
    if (step.do === "selada" ? viewOf(step).wait : !step.room || !["upar", "masterizar", "cacar"].includes(step.do) || step.do !== "cacar" && !step.who.length) return [];
    const sign = step.room + step.game + step.who.join();
    const old = tests.get(step.id);
    const text = make("p", "here tested" + (old?.sign === sign ? old.ok ? " good" : " bad" : ""), old?.sign === sign ? old.text : "");
    text.hidden = old?.sign !== sign;
    const go = button("btn", "fight", "Testar o time", async () => {
      go.disabled = true;
      text.hidden = false;
      text.className = "here tested";
      const tell2 = (s) => {
        text.textContent = s;
      };
      let result = { ok: false, text: "Não deu para testar agora." };
      await runTask("Testar o time", async (mine) => {
        try {
          const reply = step.do === "selada" ? await trySealed(step.game, tell2, mine) : step.do === "cacar" ? await tryLocal(roomFor(step.room), tell2, mine) : await tryPicked({ where: step.room, id: step.who[0] }, tell2, mine);
          result = { ok: !/abaixo do mínimo|o mínimo é/.test(reply), text: reply };
        } catch (error) {
          if (!(error instanceof Halt)) throw error;
          result = { ok: false, text: error.message };
        }
      });
      tests.set(step.id, { sign, ...result });
      drawn2 = "";
      notify("plano");
    });
    go.disabled = estado.busy;
    const row = make("div", "fr");
    row.append(make("span"), go);
    return [row, text];
  }
  function editor(step, type) {
    const box = make("div", "ed");
    if (step.why) box.append(make("p", "why", "Por que sugeri: " + step.why));
    for (const key of type.fields) {
      box.append(FIELDS2[key](step, type));
      if (picking2 === step.id && key === "who") box.append(whoPicker(step, type));
      if (picking2 === step.id && key === "game") box.append(gamePicker(step));
    }
    if (!type.fields.length) box.append(make("p", "why", type.why));
    const more2 = NOTES2[step.do]?.(step);
    if (more2) box.append(make("p", "why", more2));
    box.append(...testField(step));
    const at2 = plan2.steps.indexOf(step);
    const end = make("div", "end");
    const move = (text, to, off) => {
      const b = make("button", "btn", text, () => moveStep(step.id, to));
      b.disabled = off;
      return b;
    };
    end.append(move("Fazer primeiro", 0, at2 === 0), move("↑ Subir", at2 - 1, at2 === 0), move("↓ Descer", at2 + 1, at2 === plan2.steps.length - 1));
    box.append(end);
    return box;
  }
  function cycleOf(cycle) {
    const box = make("div", "cycle");
    cycle.forEach((c, i) => {
      const chip = make("span", c.now ? "now2" : c.ok ? "ok" : "");
      chip.append(ico(c.icon), (c.ok ? "✓ " : "") + c.name);
      if (i) box.append(make("em", "", "›"));
      box.append(chip);
    });
    return box;
  }
  function cardOf(step) {
    const type = TYPES[step.do];
    const card2 = make("div", "pc" + (open === step.id ? " open" : ""));
    card2.dataset.id = step.id;
    const row = make("div", "row1");
    const toggle = () => {
      open = open === step.id ? null : step.id;
      picking2 = null;
      notify("plano");
    };
    const text = make("button", "main2", null, toggle);
    text.setAttribute("aria-expanded", String(open === step.id));
    text.append(make("b", "", type.title(step)), make("span", "sub"));
    const more2 = make("button", "mini", open === step.id ? "▴" : "▾", toggle);
    more2.setAttribute("aria-label", "Ajustar " + type.title(step));
    const out = make("button", "mini", "✕", () => {
      const was = dropStep(step.id, { forget: true });
      if (open === step.id) open = null;
      say("Tirei: " + type.title(step) + ".", () => putBack(was));
    });
    out.setAttribute("aria-label", "Tirar " + type.title(step));
    row.append(gripOf(step, card2), faces(step), text, more2, out);
    const track = make("div", "track");
    track.append(make("i"));
    card2.append(row, make("div", "cyclebox"), track);
    if (open === step.id) card2.append(editor(step, type));
    return card2;
  }
  function freshen(card2, first) {
    const step = findStep(card2.dataset.id);
    if (!step) return;
    const v = viewOf(step);
    const why = estado.step === step.id ? "" : estado.focus && stuckWhy(step) || v.wait || "";
    const joined2 = estado.step !== step.id && !!estado.combo?.steps.has(step.id);
    card2.classList.toggle("on", estado.step === step.id);
    card2.classList.toggle("joined", joined2);
    card2.querySelector(".main2 b").textContent = TYPES[step.do].title(step);
    const sub = card2.querySelector(".sub");
    sub.textContent = why ? (why.startsWith("Volto") ? "" : "Por enquanto não dá: ") + why : (joined2 ? "Junto nesta caçada · " : "") + v.text;
    sub.classList.toggle("bad", !!why);
    const bar = card2.querySelector(".track");
    bar.hidden = !Number.isFinite(v.part);
    bar.firstChild.style.width = Math.round(100 * Math.min(1, Math.max(0, v.part || 0))) + "%";
    const text = v.cycle && (first || open === step.id || estado.step === step.id) ? JSON.stringify(v.cycle) : "";
    const box = card2.querySelector(".cyclebox");
    if (box.dataset.now !== text) {
      box.dataset.now = text;
      box.replaceChildren(...text ? [cycleOf(v.cycle)] : []);
    }
  }
  function kinds() {
    const box = make("div", "kinds");
    for (const [key, type] of Object.entries(TYPES).filter(([k]) => more || MAIN.includes(k)).sort(([a], [b]) => MAIN.indexOf(b) < 0 ? -1 : MAIN.indexOf(a) < 0 ? 1 : MAIN.indexOf(a) - MAIN.indexOf(b))) {
      const b = make("button", "", null, () => {
        adding = false;
        const [step] = addSteps([{ do: key, amount: type.amount ?? 0, mine: 1, ...key === "masterizar" && { dice: cfg.planDice } }]);
        open = type.fields.length ? step.id : null;
        picking2 = ["who", "game"].includes(type.fields[0]) ? step.id : null;
        drawn2 = "";
        notify("plano");
        reveal(".pc:last-child");
      });
      const text = make("span");
      text.append(make("b", "", type.name), make("small", "", type.why));
      b.append(ico(type.icon), text);
      box.append(b);
    }
    if (!more) box.append(make("button", "link", "Mais tipos…", () => {
      more = true;
      drawn2 = "";
      notify("plano");
    }));
    return box;
  }
  function reveal(selector) {
    const node = page2?.querySelector(selector);
    if (!node) return;
    const [box, view] = [node.getBoundingClientRect(), page2.getBoundingClientRect()];
    if (box.bottom > view.bottom) page2.scrollTop += Math.min(box.bottom - view.bottom + 8, box.top - view.top);
    else if (box.top < view.top) page2.scrollTop -= view.top - box.top;
  }
  function planPage() {
    page2 = make("div", "page");
    drawn2 = "";
    return page2;
  }
  function drawPlan() {
    if (!page2?.isConnected || dragging) return;
    if (!player()) {
      page2.replaceChildren(make("p", "empty", "Aguardando o jogo carregar..."));
      drawn2 = "";
      return;
    }
    const sign = JSON.stringify([plan2.steps.map((s) => ({ ...s, got: 0 })), open, picking2, adding, estado.busy, skipSign()]);
    if (sign !== drawn2) {
      drawn2 = sign;
      const at2 = page2.scrollTop;
      const top = make("div", "top");
      top.append(make("b", "", "Sua fila"), make("button", "link", "Sugerir um passo", () => {
        let step = null;
        try {
          step = suggestOne();
        } catch (_) {
        }
        open = null;
        say(step ? TYPES[step.do].title(step) + ": " + step.why : "Não tenho o que sugerir agora.", step && (() => dropStep(step.id, { forget: true })));
      }));
      const list2 = make("div", "steps2");
      list2.append(...plan2.steps.map(cardOf));
      const add = button("add", null, adding ? "Cancelar" : "+ Pôr na fila", () => {
        adding = !adding;
        more = false;
        notify("plano");
      });
      page2.replaceChildren(top, list2, ...plan2.steps.length ? [] : [make("p", "empty", "A fila está vazia, e o bot não põe nada sozinho. Serve para deixar várias coisas em ordem. Para só caçar num mapa, use a aba Caçar.")], add, ...adding ? [kinds()] : [], ...plan2.steps.length && !adding ? [skipBlock()] : []);
      page2.scrollTop = at2;
      if (adding) reveal(".kinds");
      else if (open !== shown) reveal(".pc.open");
      shown = open;
    }
    const master = page2.querySelectorAll(".pc");
    const first = plan2.steps.find((s) => s.do === "masterizar")?.id;
    for (const card2 of master) freshen(card2, card2.dataset.id === first);
    if (estado.step !== running) {
      running = estado.step;
      if (running && !open && !adding) reveal(".pc.on");
    }
  }
  function toastBar() {
    if (!toast || Date.now() > toast.until) return null;
    const { text, undo } = toast;
    const bar = make("div", "toast", text);
    bar.setAttribute("role", "status");
    if (undo) bar.append(make("button", "link", "Desfazer", () => {
      undo();
      toast = null;
      notify("plano");
    }));
    return bar;
  }
  var UNDO_MS, FACES, open, picking2, adding, toast, tests, clearToast, say, mon, dragging, field, FIELDS2, NOTES2, MAIN, more, page2, drawn2, running, shown, tidyPlan;
  var init_plano2 = __esm({
    "mod/src/janelas/plano.js"() {
      init_cacada();
      init_andares();
      init_base();
      init_escolher();
      init_chances();
      init_itens();
      init_config();
      init_erros();
      init_estado();
      init_formato();
      init_jogo();
      init_avisos();
      init_tarefas();
      init_estamina();
      init_seladas();
      init_objetivos();
      init_plano();
      init_rodar();
      init_sugerir();
      init_tipos();
      init_escolhido();
      init_cacar();
      init_copias();
      init_maestria();
      init_da_sala();
      init_xp();
      UNDO_MS = 8e3;
      FACES = 4;
      open = null;
      picking2 = null;
      adding = false;
      toast = null;
      tests = /* @__PURE__ */ new Map();
      clearToast = () => {
        toast = null;
      };
      say = (text, undo) => {
        toast = { text, undo, until: Date.now() + UNDO_MS };
        notify("plano");
      };
      mon = (id) => player()?.monsters.find((m) => m.id === id);
      dragging = false;
      field = (label, ...nodes) => {
        const row = make("div", "fr");
        const cell = make("div");
        cell.append(...nodes);
        row.append(make("span", "", label), cell);
        return row;
      };
      FIELDS2 = {
        who: (step, type) => field(type.one ? "Criatura" : "Criaturas", whoField(step, type)),
        game: (step) => {
          const label = !step.game ? "Escolher..." : step.do === "item" ? TYPES.item.title(step).replace("Farmar ", "") : speciesName({ gameId: step.game });
          const b = button("btn", step.game && step.do !== "item" ? null : TYPES[step.do].icon, label, () => {
            picking2 = picking2 === step.id ? null : step.id;
            notify("plano");
          });
          return field(step.do === "item" ? "Item" : "Criatura", b);
        },
        room: roomField,
        level: (step) => {
          const top = Math.max(30, ...step.who.map((id) => planOf(id)?.cap ?? 0));
          const from = Math.min(...step.who.map(knownLevel), 50);
          const levels = [10, 15, 20, 25, 30, 35, 40, 45, 50].filter((n) => n <= top && n > from);
          return field("Parar no", select("until", [[0, "Máximo do tier de cada uma"], ...levels.map((n) => [n, "Nível " + n])], step.until, (n) => editStep(step.id, { until: Number(n) })));
        },
        tier: (step) => {
          const now2 = planOf(step.who[0])?.tier ?? 0;
          return field("Parar no", select("until", [[0, "Completa: tier 4, nível 50"], ...[1, 2, 3, 4].filter((t) => t > now2).map((t) => [t, "Tier " + t])], step.until, (t) => editStep(step.id, { until: Number(t) })));
        },
        floor: (step) => field("Parar no", select("until", [[0, "Até onde vencer (" + cfg.climbTo + ")"], ...Array.from({ length: TOP }, (_, i) => [i + 1, floorName(i + 1).replace("andar", "Andar")])], step.until, (n) => editStep(step.id, { until: Number(n) }))),
        at: (step) => {
          const room = step.room && roomFor(step.room);
          const list2 = room ? floorsOf(room) : Array.from({ length: hasFloors() ? 11 : 1 }, (_, i) => i);
          return field("Dificuldade", select("at", [[-1, "A que mais rende"], ...list2.map((f) => [f, 100 + 20 * f + "%"])], step.at, (n) => editStep(step.id, { at: Number(n) })));
        },
        team: (step) => field("Time", select("team", [["xp", "Mais XP"], ["rapido", "Mais rápido"]], step.team, (team) => editStep(step.id, { team }))),
        amount: (step, type) => {
          const box = make("div", "stepper");
          const by = type.unit === "batalhas" ? 10 : 1;
          const set = (n) => editStep(step.id, { amount: Math.max(1, Math.min(9999, Math.round(n) || 1)), ...n <= step.got && { got: 0 } });
          const input = make("input");
          Object.assign(input, { type: "number", name: "amount", min: 1, max: 9999, value: step.amount });
          input.addEventListener("change", () => set(Number(input.value)));
          const less = make("button", "", "−", () => set(step.amount - by));
          const more2 = make("button", "", "+", () => set(step.amount + by));
          less.ariaLabel = "Menos";
          more2.ariaLabel = "Mais";
          box.append(less, input, more2, make("span", "", type.unit));
          return field("Parar em", box);
        },
        dice: (step) => {
          const have2 = stock("diceManipulator1");
          const box = select("dice", [[0, "Não usar"], [1, "Usar nas repetidas"]], step.dice, (n) => {
            cfg.planDice = Number(n);
            saveConfig();
            editStep(step.id, { dice: Number(n) });
          });
          return field("Dados", box, make("small", "off", step.dice ? "Só quando o nível já está no máximo e as repetidas bastam. Você tem " + have2 + "." : "Espera a cópia cair na cor certa."));
        }
      };
      NOTES2 = {
        masterizar(step) {
          const x = planOf(step.who[0]);
          if (!x || x.done) return "";
          const xp = pathOf(x).reduce((sum, t) => sum + t.xp, 0);
          const [plain, dice] = [pathCost(x, false), pathCost(x, true)];
          const head = "Até o fim: " + shortExp(xp) + " de XP" + (plain.missing ? " e " + plain.missing + (plain.missing > 1 ? " cópias. " : " cópia. ") : ". ");
          if (!plain.missing) return head;
          if (!plain.room) return head + "Nenhum mapa aberto dá as cópias." + closedText(x.m.gameId);
          return head + "Sem dados, ~" + big(plain.wins) + " vitórias em " + roomName(plain.room.id) + " (~" + big(plain.stamina) + " de stamina)." + (dice.dice ? " Com dados, ~" + big(dice.wins) + " vitórias e ~" + big(dice.dice) + " dados." : "");
        },
        selada: (step) => step.game ? sealedText({ id: step.game, amount: step.amount }) : "",
        pocoes: potionText
      };
      MAIN = ["masterizar", "upar", "mapa", "task", "zerar", "subir"];
      more = false;
      page2 = null;
      drawn2 = "";
      running = null;
      shown = null;
      tidyPlan = () => {
        adding = false;
        picking2 = null;
      };
    }
  });

  // mod/src/janelas/cartao.js
  function card(icon, title2, why, action) {
    const row = make("div", "step");
    const text = make("div");
    text.append(make("b", "", title2), make("p", "", why));
    row.append(ico(icon), text);
    if (action) row.append(action);
    return row;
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
      init_conta2();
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
  function pieces(list2) {
    const box = make("div", "needs");
    for (const [ok, text, detail] of list2) {
      const i = make("i", ok ? "ok" : "", (ok ? "✓ " : "") + text);
      if (detail) i.title = detail;
      box.append(i);
    }
    return box;
  }
  function target(x) {
    const { m } = x;
    const runes = usableRunes(x);
    const has = sealedFor(m.gameId).length > 0;
    const ready = !x.runes.length && !x.xp && x.tier === 4;
    const acts2 = make("div", "acts");
    if (runes.length) acts2.append(button("btn", null, "Usar runas", () => confirmAction("Usar runas", "As runas são gastas nesta criatura. Não dá para desfazer.", runes.map((r) => r.amount + " runa(s) de " + GENE_NAMES[r.gene]), "Usar", () => {
      closeWindow("awaken");
      runQuick("Runas", (mine) => useRunes(m.id, mine)).then(openAwaken);
    })));
    if (x.xp || x.tier < 4) acts2.append(button("btn", null, "Masterizar", () => toPlan({ do: "masterizar", who: [m.id] })));
    if (!has && sealedSpots(m.gameId).length) acts2.append(button("btn", null, "Farmar selada", () => toPlan({ do: "selada", game: m.gameId })));
    const row = withFace(card("star-tier-awaken", speciesName(m) + " " + genesOf(m) + "%" + (ready && has ? ": PRONTA para despertar" : ""), sealedLine(m.gameId)[0].toUpperCase() + sealedLine(m.gameId).slice(1) + "."), m);
    const text = row.children[1];
    text.children[0].after(pieces([
      [x.tier === 4, "tier " + x.tier + "/4"],
      [!x.xp, x.xp ? big(x.xp) + " XP" : "nível 50"],
      ...x.runes.length ? x.runes.map((r) => [false, GENE_NAMES[r.gene] + " " + r.have + "/" + r.need, "Runas de " + GENE_NAMES[r.gene]]) : [[true, "genes"]]
    ]));
    if (acts2.children.length) text.append(acts2);
    return row;
  }
  function awakened2({ m, missing: missing2, options }) {
    const [best] = options;
    const acts2 = !best && sealedSpots(m.gameId).length ? button("btn", null, "Farmar selada", () => toPlan({ do: "selada", game: m.gameId })) : null;
    return withFace(card("star-tier-awaken", speciesName(m) + " despertada, " + genesOf(m) + "%", "Falta " + missing2.map((x) => GENE_NAMES[x.gene] + " " + x.need).join(", ") + ". " + (best ? "Injete " + (isGazer(best.s) ? "o " + speciesName(best.s) : "a selada de " + genesOf(best.s) + "%") + " no Dr. Mefistófeles: +" + best.gain + " pontos por " + big(best.gain * POINT_GOLD) + " de gold." : "Nenhuma selada sua melhora os genes dela."), acts2), m);
  }
  function openAwaken() {
    const all = reading("Despertar", () => ({ list: awakenList(), done: injections() }));
    if (!all) return;
    openPanel("awaken", "Despertar e seladas", (body) => {
      const account2 = pieces(NEEDED.map(([id, text]) => {
        const u = UPGRADES.find((x) => x.id === id);
        return [u.have(), text + (u.have() ? "" : ": " + big(u.price) + " de gold")];
      }));
      account2.classList.add("account");
      const box = make("div", "list steps");
      box.append(...all.done.map(awakened2), ...all.list.slice(0, 12).map(target));
      body.append(make("p", "", "Passa do nível 50 quem tem tier 4, genes completos e uma selada da espécie ou um Gazer. O bot só mostra: quem desperta é você."), account2, box);
    });
  }
  var NEEDED, toPlan, withFace;
  var init_despertar2 = __esm({
    "mod/src/janelas/despertar.js"() {
      init_andares();
      init_base();
      init_plano2();
      init_cartao();
      init_constantes();
      init_formato();
      init_jogo();
      init_tarefas();
      init_seladas();
      init_despertar();
      init_loja();
      NEEDED = [["floors", "Andares"], ["mountainFortress", "Forte da Montanha"], ["mountainFortressB", "Despertar"], ["doctor", "Dr. Mefistófeles"]];
      toPlan = (step) => {
        closeWindow("awaken");
        sendToPlan([step]);
      };
      withFace = (row, m) => {
        row.replaceChild(face(m.gameId, genesOf(m), m.shiny), row.firstChild);
        return row;
      };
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
    let chosen2 = [];
    let manual = false;
    let delta = null;
    let rolling = false;
    let stopping = false;
    let number = 0;
    let agreed = false;
    const current = () => player().monsters.find((m) => String(m.id) === pick.value);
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
      const m = current();
      for (const x of [dice, genes, result, info, goal.parentNode, one, many, stop, rolls]) x.hidden = !m;
      if (!m) {
        hero.replaceChildren(make("p", "", "Nenhuma criatura para rolar agora. Travadas, shinies, despertadas, na creche ou já em 100% ficam de fora."));
        return;
      }
      if (!manual) chosen2 = weakest(m);
      const total = genesOf(m);
      const text = make("div");
      text.append(make("b", "", speciesName(m)), make("p", "", "Genes: " + total + "%"));
      hero.replaceChildren(face(m.gameId, total, m.shiny), text);
      dice.replaceChildren(...[1, 2, 3, 4, 5].map((t) => {
        const b = make("button", "", null, () => {
          tier = last4.tier = t;
          manual = false;
          draw();
        });
        b.append(make("b", "", DICE_NAMES[t]), "roda " + dicePower(t) + (t < 5 ? " genes" : " gene"), make("br"), "tem " + have(t));
        b.setAttribute("aria-pressed", String(t === tier));
        b.disabled = rolling || !have(t);
        return b;
      }));
      genes.replaceChildren(...GENES.map((g) => {
        const on = chosen2.includes(g);
        const row = make("button", "gene", null, () => toggle(g));
        row.setAttribute("aria-pressed", String(on));
        row.disabled = rolling;
        row.dataset.gene = g;
        const meter = make("div", "meter");
        const fill = make("i");
        fill.style.width = m[g] * 5 + "%";
        meter.append(fill);
        const change2 = delta && g in delta ? delta[g] : null;
        row.append(ico(GENE_ICONS[g]), GENE_NAMES[g], meter, make("b", "", m[g]), make("span", tone(change2), change2 === null ? "" : signed(change2)), make("em", "", on ? "vai rodar" : ""));
        return row;
      }));
      const missing2 = dicePower(tier) - chosen2.length;
      const step = missing2 ? null : bestRoll(m, total + 1, 100, [tier], chosen2);
      const want = Number(goal.value);
      const reach = missing2 ? null : bestRoll(m, want, 100, [tier], chosen2);
      info.textContent = missing2 ? "O dado " + DICE_NAMES[tier] + " roda " + dicePower(tier) + " gene(s). " + (missing2 > 0 ? "Marque mais " + missing2 + "." : "Desmarque " + -missing2 + ".") : !have(tier) ? "Acabaram os dados " + DICE_NAMES[tier] + ". Escolha outro." : "Neste dado: " + pct(step?.better ?? 0) + " de melhorar" + (total >= want ? ". A meta de " + want + "% já foi alcançada." : reach ? ", " + pct(reach.chance) + " de chegar em " + want + "%." : ". Com estes genes não dá para chegar em " + want + "%.") + " O resultado novo sempre fica, mesmo pior.";
      pick.disabled = goal.disabled = rolling;
      one.disabled = rolling || !!missing2 || !have(tier);
      many.disabled = one.disabled || !reach || total >= want;
      stop.hidden = !rolling;
      one.hidden = many.hidden = rolling;
    }
    function toggle(g) {
      const m = current();
      if (!m) return restart();
      manual = true;
      if (chosen2.includes(g)) chosen2 = chosen2.filter((x) => x !== g);
      else {
        if (chosen2.length >= dicePower(tier)) chosen2 = [...chosen2].sort((a, b) => m[a] - m[b]).slice(0, dicePower(tier) - 1);
        chosen2 = [...chosen2, g];
      }
      draw();
    }
    function restart() {
      if (!current()) fillPick(pick.value);
      const m = current();
      last4.id = m?.id ?? null;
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
      const m = current();
      if (!m) return restart();
      const want = Number(goal.value);
      if (until && (!Number.isInteger(want) || want > 100)) return log("Escolha uma meta de genes de 1 a 100.", "warn");
      if (!until && agreed) return roll(m.id, false);
      const which = chosen2.map((g) => GENE_NAMES[g]).join(", ");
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
      const from = genesOf(current());
      let used = 0;
      const got = (x) => {
        used++;
        showRoll(x);
      };
      const ok = await runQuick("Dados", async (mine) => {
        if (!until) {
          got(await rollSingle(id, dado, [...chosen2], mine));
          return log(speciesName(current()) + ": " + result.textContent + " com 1 dado " + DICE_NAMES[dado] + ".", genesOf(current()) > from ? "good" : "warn");
        }
        const r = await rollUntil(id, Number(goal.value), 100, [dado], cfg.diceMax, mine, { chosen: manual ? [...chosen2] : void 0, allowed: () => !stopping && stop.isConnected, onRoll: got });
        const why = r.done ? "Meta alcançada" : r.kept ? "Parado por você" : r.why.replace(/\.$/, "");
        log(speciesName(current()) + " foi de " + from + "% para " + r.genes + "% com " + r.used + " dado(s)." + (r.done ? "" : " " + why + "."), r.done ? "good" : "warn");
        result.className = "result " + (r.genes > from ? "good" : r.genes < from ? "bad" : "");
        result.textContent = why + ". De " + from + "% para " + r.genes + "% com " + r.used + " dado(s).";
      });
      rolling = false;
      if (!ok) {
        result.className = "result bad";
        result.textContent = "Parou depois de " + used + " dado(s). O motivo está no registro da janela principal.";
      }
      const m = current();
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
    if ([1, 2, 3, 4, 5].includes(last4.tier)) tier = last4.tier;
    fillPick(selected ?? last4.id);
    const who = make("label", "row", "Criatura");
    who.append(pick);
    const aim = make("label", "row", "Meta de genes (%)");
    aim.append(goal);
    const end = make("div", "end");
    end.append(stop, many, one);
    restart();
    return [who, hero, dice, genes, result, info, aim, end, make("p"), rolls];
  }
  var have, signed, tone, last4;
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
      last4 = { id: null, tier: null };
    }
  });

  // mod/src/janelas/dados-stats.js
  function copies(refreshStock) {
    const list2 = make("div", "list teams");
    const now2 = make("div", "result", "O resultado de cada cópia aparece aqui.");
    const done = make("div", "list rolls");
    done.hidden = true;
    let rolling = false;
    const draw = () => {
      list2.replaceChildren();
      let plans2 = [];
      try {
        plans2 = masteryList().filter((x) => x.missing && rollable(x, true).length);
      } catch (error) {
        log("Dados: " + (error instanceof Halt ? error.message : "erro ao ler as criaturas."), "bad");
      }
      if (!plans2.length) list2.append(make("div", "off", "Nenhuma repetida para rolar agora."));
      for (const x of plans2) {
        const spare = rollable(x, true);
        const uses = Math.min(spare.length, x.missing);
        const roll = bestRoll(spare[0], RARITY_FROM[x.rarity], rarityTop(x.rarity), copyTiers(true));
        const row = make("button", "near", null, () => {
          if (!roll) return log("Você não tem dados do tipo permitido em Configurações > Dados.", "warn");
          confirmAction(
            "Rodar cópias",
            "Vou rolar " + speciesName(x.m) + " até " + uses + " ficar(em) " + RARITY_NAMES[x.rarity] + ". Gasta em média " + big(Math.ceil(uses / roll.chance)) + " dados, no máximo " + cfg.diceMax + ". Os genes antigos se perdem. A principal (" + genesOf(x.m) + "%) não é rolada.",
            spare.slice(0, uses).map((c) => creatureLine(c, speciesName(c) + " - " + genesOf(c) + "% de genes")),
            "Rodar",
            () => start(x)
          );
        });
        row.disabled = rolling;
        row.append(face(x.m.gameId, genesOf(x.m), x.m.shiny), title(x) + ": " + uses + " de " + x.missing + " " + RARITY_NAMES[x.rarity] + "(s) que faltam, " + (roll ? pct(roll.chance) + " por dado" : "sem dados"));
        list2.append(row);
      }
    };
    async function start(x) {
      if (rolling) return;
      rolling = true;
      let used = 0;
      done.replaceChildren();
      now2.className = "result";
      now2.textContent = "Começando...";
      draw();
      const ok = await runQuick("Dados", (mine) => rollCopies(x.m.id, cfg.diceMax, mine, {
        onRoll: ({ before, after }) => {
          used++;
          refreshStock();
          now2.textContent = "Dado " + used + ": " + speciesName(after) + " de " + genesOf(before) + "% para " + genesOf(after) + "%";
        },
        onCopy: (c) => {
          done.hidden = false;
          done.prepend(creatureLine(c.m, speciesName(c.m) + ": " + c.from + "% para " + c.to + "% com " + c.used + " dado(s), " + ENDS[c.how]));
        }
      }));
      rolling = false;
      now2.className = "result " + (ok ? "good" : "bad");
      now2.textContent = (ok ? "Terminou. " : "Parou. ") + used + " dado(s) usado(s).";
      draw();
    }
    draw();
    return [make("p", "", "Rola as repetidas fracas até ficarem na cor que a principal pede para subir de tier. Assim quase toda cópia que cai serve."), now2, done, list2];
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

  // mod/src/janelas/criaturas.js
  function rows() {
    const find2 = (m) => (speciesName(m) + (m.shiny ? " shiny" : "")).toLowerCase().includes(words2.trim().toLowerCase());
    const plans2 = masteryList({ shinies: true });
    const seen = new Set(plans2.map((x) => x.m.id));
    try {
      task = taskState();
    } catch (_) {
      task = null;
    }
    if (task && (!task.gameId || task.done)) task = null;
    const list2 = cfg.herdShow === "prontas" ? player().monsters.filter((m) => !seen.has(m.id) && (m.tier ?? 0) >= 4 && genesOf(m) !== null).map((m) => ({ m, x: null })) : plans2.map((x) => ({ m: x.m, x }));
    return list2.filter(({ m }) => find2(m)).sort(order);
  }
  function acts({ m, x }) {
    const box = make("div", "acts2");
    const spots = dropSpots(m.gameId).filter((s) => s.open);
    const queue = (icon, label, step) => button("btn", icon, label, () => {
      open2 = "";
      sendToPlan([step]);
    });
    if (x?.expLeft) box.append(button("btn go", "fight", "Upar agora", () => {
      setHunt({ room: x.missing ? spots[0]?.room.id : "", creature: m.id });
      goTab("cacar");
    }));
    if (spots.length && (!x || x.missing)) box.append(button("btn" + (x?.expLeft ? "" : " go"), "fight", "Caçar cópias", () => {
      setHunt({ species: m.gameId });
      goTab("cacar");
    }));
    if (x) box.append(queue("star-tier-4", "Masterizar (fila)", { do: "masterizar", who: [m.id] }));
    if (x?.expLeft) box.append(queue("up", "Upar (fila)", { do: "upar", who: [m.id] }));
    if (!x && (m.tier ?? 0) === 4) box.append(button("btn", "star-tier-awaken", "Despertar", openAwaken));
    box.append(button("btn", "mini-dicemanipulator", "Stats", () => openDice(m.id)));
    const where2 = make("p", "hint", spots.length ? "Cai em " + spots.slice(0, 3).map((s) => roomName(s.room.id)).join(", ") + "." : "Nenhum mapa aberto dá mais dela." + closedText(m.gameId));
    const more2 = make("div", "more3");
    more2.append(where2, box, ...siblings(m, x));
    return more2;
  }
  function pickMain(m) {
    const was = mainsNow();
    const old = masteryList().find((x) => x.m.gameId === m.gameId)?.m ?? player().monsters.filter((x) => x.gameId === m.gameId && x.id !== m.id).sort((a, b) => (b.tier ?? 0) - (a.tier ?? 0) || b.exp - a.exp)[0];
    setMain(m);
    const undoQueue = old ? swapMain(old.id, m.id) : () => {
    };
    open2 = m.id;
    cfg.herdShow = "evoluindo";
    saveConfig();
    say(speciesName(m) + " de " + genesOf(m) + "% agora é a principal. O bot evolui ela.", () => {
      backTo(was);
      undoQueue();
      notify("mudou");
    });
    notify("mudou");
  }
  function siblings(m, x) {
    const others = player().monsters.filter((y) => y.gameId === m.gameId && y.id !== m.id && !((y.tier ?? 0) > 4) && genesOf(y) !== null).sort((a, b) => genesOf(b) - genesOf(a) || b.exp - a.exp);
    if (!others.length) return [];
    const box = make("div", "twins");
    box.append(make("h4", "", "Outras " + others.length + " desta espécie"));
    const better = betterOf(m);
    if (better) {
      const y = planOf(better.id);
      box.append(make("p", "hint good", "A de " + genesOf(better) + "% é melhor para o longo prazo: faltam " + (100 - genesOf(better)) + " ponto(s) de gene para despertar, contra " + (100 - genesOf(m)) + " desta. Em troca, " + (y ? "faltam " + shortExp(Math.max(0, globalThis.state.utils.expAtLevel(50) - better.exp)) + " de XP e " + copiesToTop(y) + " cópia(s) até o tier 4 nível 50." : "ela recomeça de trás.")));
    }
    const fits2 = (y) => x && x.tier <= rarityOf(genesOf(y)) - 2;
    for (const y of others.slice(0, MOST3)) {
      const row = make("div", "twin");
      const text = make("span", "grow", genesOf(y) + "% · nível " + levelOf2(y) + " · tier " + (y.tier ?? 0) + (y.shiny ? " · shiny" : "") + (y.locked ? " · trancada" : ""));
      row.append(face(y.gameId, genesOf(y), y.shiny), text, button("btn" + (better?.id === y.id ? " go" : ""), null, "Tornar principal", () => pickMain(y)));
      const free = copiesOf(m, rarityOf(genesOf(y))).some((c) => c.id === y.id);
      if (fits2(y) && !y.shiny && !y.locked && !y.equipId && (isSpare(y) || !free)) {
        const label = make("label", "ban");
        const check = make("input");
        Object.assign(check, { type: "checkbox", checked: isSpare(y), name: "gastar" });
        check.addEventListener("change", () => {
          setSpare(y.id, check.checked);
          notify("mudou");
        });
        const at2 = rarityOf(genesOf(y)) - 2;
        label.append(check, make("span", "", "Pode gastar como cópia na subida do tier " + at2 + " para o " + (at2 + 1) + ". Ela some, com nível e tudo."));
        row.append(label);
      }
      box.append(row);
    }
    if (others.length > MOST3) box.append(make("p", "hint", "Mais " + (others.length - MOST3) + " com genes menores."));
    if (chosenMain(m.gameId)) box.append(make("button", "link", "Deixar o bot escolher a principal", () => {
      const was = mainsNow();
      backTo({ ...was, mains: was.mains.split(",").filter((z) => z.split("=")[0] !== String(m.gameId)).join(",") });
      notify("mudou");
    }));
    return [box];
  }
  function rowOf({ m, x }) {
    const card2 = make("div", "hr" + (open2 === m.id ? " open" : ""));
    const line = make("button", "hline", null, () => {
      open2 = open2 === m.id ? "" : m.id;
      notify("mudou");
    });
    line.setAttribute("aria-expanded", String(open2 === m.id));
    const text = make("span", "grow");
    const name = make("b", "", speciesName(m) + (m.shiny ? " shiny" : ""));
    const inPlan = plan2.steps.some((s) => s.who.includes(m.id));
    if (inPlan) name.append(make("em", "badge", "na fila"));
    if (inDaycareNow(m.id)) name.append(make("em", "badge", "na creche"));
    if (betterOf(m)) name.append(make("em", "badge warn", "há uma melhor: " + genesOf(betterOf(m)) + "%"));
    if (isMain(m)) name.append(make("em", "badge", "você escolheu"));
    if (task?.gameId === m.gameId) name.append(make("em", "badge", "task " + task.kills + "/" + task.need));
    const chips2 = make("span", "needs");
    const chip = (icon, label, ok) => {
      const c = make("i", ok ? "ok" : "");
      c.append(ico(icon), (ok ? "✓ " : "") + label);
      chips2.append(c);
    };
    if (x) {
      chip("up", x.expLeft ? "nível " + x.level + " de " + x.cap + " (" + shortExp(x.expLeft) + " XP)" : "nível " + x.cap, !x.expLeft);
      if (x.need) chip("creature", x.need - x.missing + " de " + x.need + " " + RARITY_NAMES[x.rarity] + (x.need > 1 ? "s" : ""), !x.missing);
    } else chip("star-tier-4", (m.tier ?? 0) >= 5 ? "despertada" : "completa, nível " + levelOf2(m), true);
    text.append(name, chips2);
    line.append(face(m.gameId, genesOf(m), m.shiny), text, make("small", "", genesOf(m) + "%\ntier " + (m.tier ?? 0)));
    card2.append(line);
    if (x?.ready) card2.classList.add("ready");
    if (open2 === m.id) card2.append(acts({ m, x: x && planOf(m.id) }));
    return card2;
  }
  function herdPage() {
    page3 = make("div", "page");
    const row = make("div", "find");
    const pills = make("div", "chips");
    for (const [key, icon, name] of SHOW) {
      const b = button("chip", icon, name, () => {
        cfg.herdShow = key;
        saveConfig();
        open2 = "";
        notify("mudou");
      });
      b.dataset.key = key;
      pills.append(b);
    }
    const find2 = make("input");
    Object.assign(find2, { type: "search", placeholder: "Procurar", value: words2, ariaLabel: "Procurar criatura" });
    find2.addEventListener("input", () => {
      words2 = find2.value;
      drawHerd();
    });
    row.append(find2);
    page3.append(pills, row, make("div", "herd"));
    drawn3 = "";
    return page3;
  }
  function drawHerd() {
    if (!page3?.isConnected || !player()) return;
    const box = page3.querySelector(".herd");
    let list2;
    try {
      list2 = rows();
    } catch (_) {
      return box.replaceChildren(make("p", "empty", "Não consegui ler as suas criaturas agora."));
    }
    const sign = JSON.stringify([list2.map(({ m, x }) => [m.id, m.exp, m.tier, x?.missing, inDaycareNow(m.id)]), plan2.steps.flatMap((s) => s.who), open2, cfg.herdShow, words2, cfg.mains, cfg.spares, task?.kills, player().monsters.length]);
    if (sign === drawn3) return;
    drawn3 = sign;
    for (const b of page3.querySelectorAll(".chips .chip")) b.setAttribute("aria-checked", String(b.dataset.key === cfg.herdShow));
    box.replaceChildren(...list2.length ? list2.map(rowOf) : [make("p", "empty", words2 ? "Nada com esse nome." : "Nenhuma aqui ainda.")]);
  }
  var SHOW, open2, words2, page3, drawn3, task, order, levelOf2, MOST3;
  var init_criaturas = __esm({
    "mod/src/janelas/criaturas.js"() {
      init_base();
      init_cacar();
      init_despertar2();
      init_dados_stats2();
      init_plano2();
      init_chances();
      init_config();
      init_constantes();
      init_formato();
      init_avisos();
      init_jogo();
      init_plano();
      init_copias();
      init_caca();
      init_principais();
      init_maestria();
      SHOW = [["evoluindo", "up", "Evoluindo"], ["prontas", "star-tier-4", "Tier 4 completo"]];
      open2 = "";
      words2 = "";
      page3 = null;
      drawn3 = "";
      task = null;
      order = (a, b) => Number(!!b.m.shiny) - Number(!!a.m.shiny) || rarityOf(genesOf(b.m)) - rarityOf(genesOf(a.m)) || Number(!!b.x?.ready) - Number(!!a.x?.ready) || (a.x?.effort ?? 0) - (b.x?.effort ?? 0) || genesOf(b.m) - genesOf(a.m);
      levelOf2 = (m) => globalThis.state.utils.expToCurrentLevel(m.exp);
      MOST3 = 8;
    }
  });

  // mod/src/janelas/historico.js
  function openData(first = "mapas") {
    let current = first;
    let kind = "";
    const win = openPanel("data", "Histórico", (body) => {
      const sum = make("div", "sum");
      const list2 = make("div", "list wide");
      const note = make("p", "off");
      const draw = () => {
        const all = data.batalhas;
        const drops2 = all.filter((b) => b.d && b.d.q !== null);
        const box = (value, label) => {
          const d = make("div");
          d.append(make("b", "", value), label);
          return d;
        };
        const stamina = all.reduce((n, b) => n + b.c, 0);
        sum.replaceChildren(
          box(big(all.length), "batalhas"),
          box(all.length ? Math.round(100 * averages(all.map((b) => b.w))) + "%" : "-", "vitórias"),
          box(big(stamina), "de stamina"),
          box(drops2.length ? Math.round(averages(drops2.map((b) => b.d.q))) + "%" : "-", "genes, em média")
        );
        const top = list2.scrollTop;
        list2.replaceChildren(...all.length || current === "historico" ? views[current](drops2) : [make("div", "off", "Nada guardado ainda. Cada batalha que terminar com o bot aberto entra aqui, mesmo as que você jogar na mão.")]);
        list2.scrollTop = top;
        note.textContent = { mapas: "Ordenado por XP por stamina. A XP é por criatura do time.", genes: "O esperado vem da regra de genes do jogo para os mapas onde você lutou.", historico: "Tudo o que o bot gastou, vendeu, consumiu ou ganhou neste aparelho." }[current];
      };
      const views = {
        mapas: () => {
          const table = make("table");
          const row = (cells, tag) => {
            const tr = make("tr");
            tr.append(...cells.map((c) => make(tag, "", c)));
            return tr;
          };
          table.append(row(["Mapa", "Lutas", "Vitórias", "XP/st.", "Gold/st.", "Criaturas"], "th"));
          const per = (value, s) => s.stamina ? big(value / s.stamina) : "-";
          for (const s of [...roomStats().values()].sort((a, b) => b.xp / (b.stamina || 1) - a.xp / (a.stamina || 1))) {
            table.append(row([roomName(s.id) + (s.floor ? " andar " + s.floor : "") + (s.boosted ? " (boosted)" : ""), s.n, Math.round(100 * s.wins / s.n) + "%", per(s.xp, s), per(s.gold, s), s.drops], "td"));
          }
          return [table];
        },
        genes: (drops2) => {
          const got = [0, 0, 0, 0, 0, 0];
          const hoped = [0, 0, 0, 0, 0, 0];
          for (const b of drops2) {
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
          const most2 = Math.max(1, ...got, ...hoped);
          const box = make("div", "bars");
          ["abaixo de 40%", ...RARITY_NAMES.slice(1)].forEach((name, i) => {
            const line = make("div");
            const meter = make("span", "meter");
            const fill = make("i");
            fill.style.width = 100 * got[i] / most2 + "%";
            meter.append(fill);
            line.append(make("span", "", name), meter, make("span", "", got[i] + " (esperado: " + hoped[i].toLocaleString("pt-BR", { maximumFractionDigits: 1 }) + ")"));
            box.append(line);
          });
          const best = [...drops2].sort((a, b) => b.d.s - a.d.s || b.d.q - a.d.q).slice(0, 20);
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
          for (const [key, name] of [["", "Tudo"], ...KINDS]) {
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
            line.append(e.g ? face(e.g, e.q, e.s) : ico(KINDS.find(([k]) => k === e.tipo)?.[2] ?? "info"), when(e.t) + " " + eventText(e));
            return line;
          });
          return [head, ...lines.length ? lines : [make("div", "off", "Nada disso ainda.")]];
        }
      };
      const nav = tabs([["mapas", "map", "Mapas"], ["genes", "grade", "Genes"], ["historico", "hourglass", "Histórico"]], (key) => {
        current = key;
        draw();
      });
      const end = make("div", "end");
      end.append(button("btn", "graph", "Exportar CSV", exportData));
      body.append(nav.bar, sum, list2, note, end);
      nav.pick(first);
      body.draw = draw;
    });
    win.redraw = win.querySelector(".body").draw;
  }
  var KINDS, OLD_NAMES, eventText, averages;
  var init_historico = __esm({
    "mod/src/janelas/historico.js"() {
      init_batalhas();
      init_chances();
      init_exportar();
      init_base();
      init_constantes();
      init_formato();
      init_jogo();
      KINDS = [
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
    if (restore("items")) return;
    openPanel("items", "Melhorar itens", (body) => {
      const status = make("p", "", "Qual item, um tier acima, mais ajuda os seus times? Testo todos sem gastar nada.");
      const box = make("div", "list teams");
      const info = make("p");
      const say2 = (text) => {
        status.textContent = text;
      };
      let ranked = [];
      let current = null;
      const up = button("btn", "up", "Melhorar", () => {
        const { e } = current;
        const pair = forgePair(e);
        confirmAction(
          "Melhorar item",
          "Os dois itens somem e viram um T" + (e.tier + 1) + ", por " + forgeCost(e.tier) + " de poeira (você tem " + (player().dust || 0) + "). Não dá para desfazer." + (pair.stat !== e.stat ? " ATENÇÃO: os atributos são diferentes, então o jogo sorteia qual dos dois fica." : ""),
          [itemName(e), itemName(pair)],
          "Juntar os 2",
          () => runQuick("Melhorar item", (mine) => forge(e.id, pair.id, mine)).then((ok) => {
            if (ok) {
              closeWindow("items");
              openItems();
            }
          })
        );
      });
      const farm2 = button("btn", "fight", "Buscar o par", () => runTask("Buscar item", (mine) => farmItem(current.e.gameId, say2, mine), { mode: "farmar" }).then((ok) => say2(ok ? "Pronto. Analise de novo." : "Parou. Veja o log.")));
      const pick = (item) => {
        current = item;
        const { e } = item;
        const pair = forgePair(e);
        const cost = forgeCost(e.tier);
        const dust = player().dust || 0;
        const [spot] = itemSpots(e.gameId);
        const wins = spot && Math.ceil(1 / spot.chance);
        info.textContent = itemName(e) + " para T" + (e.tier + 1) + ": " + (pair ? "você já tem o par (" + itemName(pair) + ")" : "falta outro " + itemName({ ...e, stat: "" })) + ", e custa " + cost + " de poeira (você tem " + dust + ")." + (spot ? " Cai em " + roomName(spot.room.id) + (spot.boosted ? " (boosted" + (spot.stat ? ", sempre com " + (STAT_NAMES[spot.stat] ?? spot.stat) : "") + ")" : "") + ": " + pct(spot.chance) + " por vitória, em média " + big(wins) + " vitórias e " + big(wins * spot.room.staminaCost) + " de stamina, de qualquer tier." : " Nenhum mapa aberto dá este item hoje.");
        up.hidden = farm2.hidden = false;
        up.disabled = !pair || dust < cost || !hasFlag("forge");
        farm2.disabled = !spot;
        box.querySelectorAll(".near").forEach((n) => n.classList.toggle("on", n.dataset.id === String(e.id)));
      };
      const show = () => {
        box.replaceChildren(make("div", "head", "Do que mais ajuda para o que menos ajuda"), ...ranked.map((item) => {
          const { e, best } = item;
          const change2 = Math.round(best.from * 100) !== Math.round(best.to * 100) ? "vitória de " + Math.round(best.from * 100) + "% para " + Math.round(best.to * 100) + "% em " + roomName(best.roomId) : item.gain > 0.01 ? "vence um pouco mais rápido" : "quase não muda";
          const row = make("button", "near", null, () => pick(item));
          row.dataset.id = e.id;
          row.append(ico(forgePair(e) ? "yes" : "equips"), itemName(e) + ": " + change2 + " (em " + item.rooms + " mapa" + (item.rooms > 1 ? "s" : "") + ")");
          return row;
        }));
        if (ranked.length) pick(ranked[0]);
        else box.append(make("div", "off", "Seus times não usam itens que ainda possam subir."));
      };
      up.hidden = farm2.hidden = true;
      const go = button("btn go", "graph", "Analisar", async () => {
        const ok = await runQuick("Analisar itens", async (mine) => {
          ranked = await rankItems(say2, mine);
        });
        say2(ok ? "Pronto. Escolha um item para ver o que falta." : "Parou. Veja o log.");
        if (ok) show();
      });
      const end = make("div", "end");
      end.append(farm2, up, go);
      body.append(status, box, info, end);
    }, null, { calc: true });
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

  // mod/src/janelas/encolhido.js
  function settle() {
    const y = Math.max(0, Math.min(1, cfg.nubY / 1e3));
    nub.style.top = y * 100 + "%";
    nub.style.transform = "translateY(-" + y * 100 + "%)";
    nub.classList.toggle("left", !!cfg.nubLeft);
  }
  function dragging2(e) {
    const from = { x: e.clientX, y: e.clientY, top: nub.getBoundingClientRect().top };
    let moved = false;
    const move = (ev) => {
      if (!moved && Math.hypot(ev.clientX - from.x, ev.clientY - from.y) < SLOP) return;
      moved = true;
      cfg.nubLeft = Number(ev.clientX < innerWidth / 2);
      cfg.nubY = Math.round(1e3 * Math.max(0, Math.min(1, (from.top + ev.clientY - from.y) / Math.max(1, innerHeight - nub.offsetHeight))));
      settle();
    };
    const end = () => {
      removeEventListener("pointermove", move, true);
      removeEventListener("pointerup", end, true);
      removeEventListener("pointercancel", end, true);
      if (!moved) return;
      saveConfig();
      const eat = (ev) => {
        ev.stopPropagation();
        ev.preventDefault();
      };
      nub.addEventListener("click", eat, { capture: true, once: true });
      setTimeout(() => nub?.removeEventListener("click", eat, true), 50);
    };
    addEventListener("pointermove", move, true);
    addEventListener("pointerup", end, true);
    addEventListener("pointercancel", end, true);
  }
  function buildNub(onStop) {
    nub?.remove();
    nub = make("div", "nub");
    const open3 = make("button", "nubopen", null, () => windows.main?.setRolled(false));
    open3.append(ico("autoplay"), make("b"));
    const stop = make("button", "nubstop", "■", onStop);
    stop.setAttribute("aria-label", "STOP");
    nub.append(open3, stop);
    nub.addEventListener("pointerdown", dragging2);
    root.append(nub);
    settle();
  }
  function drawNub({ state, count: count2, text, stop, calc }) {
    if (!nub) return;
    nub.classList.toggle("on", state === "on");
    nub.classList.toggle("bad", state === "bad");
    const open3 = nub.firstChild;
    open3.setAttribute("aria-label", "Abrir o bot. " + text);
    open3.querySelector("b").textContent = state === "bad" ? "!" : calc ? calc.percent + "%" : state === "on" ? count2 : "BOT";
    nub.lastChild.hidden = !stop;
  }
  var SLOP, nub;
  var init_encolhido = __esm({
    "mod/src/janelas/encolhido.js"() {
      init_base();
      init_config();
      SLOP = 8;
      nub = null;
    }
  });

  // mod/src/janelas/registro.js
  function logLine({ level: level2, text, times }) {
    const [, time, rest] = /^(\d\d:\d\d:\d\d )?(.*)$/s.exec(text);
    const line = make("div", level2);
    line.append(make("time", "", (time || "").slice(0, 5)), make("span", "", rest + (times > 1 ? " (" + times + " vezes)" : "")));
    return line;
  }
  function openLog() {
    if (windows.log) return closeWindow("log");
    openPanel("log", "Registro", (body) => {
      body.classList.add("logpage");
      const chips2 = make("div", "chips");
      const pick = (on) => {
        only = on;
        for (const [i, c] of [...chips2.children].entries()) c.setAttribute("aria-checked", String(Boolean(i) === on));
        drawLog(true);
      };
      for (const [name, on] of [["Tudo", false], ["Só o importante", true]]) {
        const c = make("button", "chip", name, () => pick(on));
        c.setAttribute("role", "radio");
        chips2.append(c);
      }
      body.append(chips2, make("div", "diary"));
      setTimeout(() => pick(only));
    });
  }
  function drawLog(toTop = false) {
    drawCorner();
    const list2 = windows.log?.querySelector(".diary");
    if (!list2) return;
    const shown2 = visible2().filter((l) => !only || l.level).reverse();
    const before = list2.scrollHeight;
    const at2 = list2.scrollTop;
    list2.replaceChildren(...shown2.length ? shown2.map(logLine) : [make("p", "empty", "Nada ainda.")]);
    list2.scrollTop = toTop || at2 < 5 ? 0 : at2 + list2.scrollHeight - before;
  }
  function giveRoomBack() {
    fits.remove();
    document.body.style.paddingTop = "";
  }
  function makeRoom2() {
    if (!corner) return;
    corner.style.display = "";
    const height = corner.offsetHeight;
    document.body.style.paddingTop = height + "px";
    if (!fits.isConnected) document.head.append(fits);
    fits.textContent = ".min-h-screen { min-height: calc(100dvh - " + height + "px) !important; }";
    if ([...document.querySelectorAll('[role="dialog"] :is(button, a, input)')].some((d) => {
      const r = d.getBoundingClientRect();
      return r.height > 0 && r.top < height;
    })) corner.style.display = "none";
  }
  function buildCorner() {
    corner?.remove();
    corner = make("button", "corner", null, () => restore() || openLog());
    corner.setAttribute("aria-label", "Abrir o registro");
    corner.append(ico("monster-list"), make("span"), make("b"), make("i"));
    root.append(corner);
    drawCorner();
    makeRoom2();
  }
  function drawCorner() {
    if (!corner) return;
    const [, text, percent2, fill] = corner.children.length === 4 ? corner.children : [null, ...corner.children];
    const calc = calcNow();
    const last5 = visible2().at(-1);
    corner.className = "corner " + (calc ? "calc" : last5?.level ?? "");
    text.textContent = calc ? calc.what + (calc.step ? " (" + calc.step + ")" : "") : last5 ? last5.text.slice(9) : "";
    percent2.textContent = calc ? calc.percent + "%" : "";
    fill.style.width = (calc?.percent ?? 0) + "%";
  }
  var only, visible2, corner, fits;
  var init_registro2 = __esm({
    "mod/src/janelas/registro.js"() {
      init_base();
      init_conta();
      init_registro();
      only = false;
      visible2 = () => logLines.filter((l) => !l.quiet);
      corner = null;
      fits = document.createElement("style");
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
    cfg.huntRoom = "";
    closeWindow("maps");
    goTab("cacar");
  }
  function openMaps() {
    if (!player()) return log("Estado do jogo indisponível.", "bad");
    if (restore("maps")) return;
    openPanel("maps", "Meus mapas", (body) => {
      const maps = loadMaps();
      const order2 = (room) => {
        const v = known(room, maps);
        return v === null ? 1 : v < cfg.clearChance ? 0 : 2;
      };
      const rooms = openRooms().sort((a, b) => order2(a) - order2(b) || (known(a, maps) ?? 0) - (known(b, maps) ?? 0));
      const missing2 = rooms.filter((room) => known(room, maps) === null);
      const hard2 = rooms.filter((room) => order2(room) === 0).length;
      const status = make("p", "", rooms.length - missing2.length + " de " + rooms.length + " mapas calculados." + (hard2 ? " Em " + hard2 + " você ainda não vence " + cfg.clearChance + "%." : ""));
      const box = make("div", "list steps");
      const redraw = () => {
        if (!windows.maps) return;
        const away = windows.maps.classList.contains("mini");
        closeWindow("maps");
        if (!away) openMaps();
      };
      const analyse = (room) => runTask("O que falta em " + roomName(room.id), async (mine) => {
        const r = await whatIsMissing(room.id, (text) => {
          status.textContent = roomName(room.id) + ": " + text;
        }, mine);
        for (const line of resultText(r)) log(roomName(room.id) + ": " + line, r.falta?.length === 0 ? "good" : "warn");
      }).then(redraw);
      for (const room of rooms) {
        const info = maps[room.id];
        const row = make("div", "step");
        const text = make("div");
        const state = order2(room);
        text.append(
          make("b", "", roomName(room.id) + (player().rooms?.[room.id] ? "" : " (não zerado)")),
          make("p", "", info ? "Vence " + info.v + "%" + (info.t ? ", em " + info.t + " ticks" : "") + ". " + room.staminaCost + " de stamina. Calculado em " + new Date(info.em).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" }) + "." : "Ainda não calculado.")
        );
        if (info && "falta" in info && state === 0) for (const line of resultText({ agora: info.v, chance: info.com, falta: info.falta })) text.append(make("p", "need", line));
        row.append(make("i", "dot " + ["bad", "", "good"][state]), text, state === 0 ? button("btn", null, "O que falta", () => analyse(room)) : button("btn", "fight", "Lutar", () => goFight(room)));
        box.append(row);
      }
      const all = button("btn", "refresh", missing2.length ? "Calcular os " + missing2.length + " que faltam" : "Calcular todos de novo", () => {
        const list2 = missing2.length ? missing2 : rooms;
        quit = false;
        runTask("Calcular mapas", async (mine) => {
          for (const [i, room] of inSeries(list2)) {
            if (quit) return;
            await searchTeams(room.id, "seguranca", () => {
              status.textContent = i + 1 + " de " + list2.length + ", " + roomName(room.id) + ". STOP para, e o que já foi fica guardado.";
            }, mine, { seconds: EACH_SECONDS, enough: () => quit });
          }
          log(list2.length + " mapa(s) calculado(s).", "good");
        }).then(redraw);
      });
      const end = make("div", "end");
      end.append(make("span", "off grow", "Cerca de " + Math.max(1, Math.ceil((missing2.length || rooms.length) * (EACH_SECONDS + 1) / 60)) + " min. Não gasta stamina."), all);
      body.append(status, box, end);
      if (!rooms.length) box.append(ico("map"), "Nenhum mapa aberto.");
    }, () => {
      quit = true;
    }, { calc: true });
  }
  var EACH_SECONDS, known, quit;
  var init_mapas2 = __esm({
    "mod/src/janelas/mapas.js"() {
      init_conta();
      init_analise();
      init_times();
      init_base();
      init_config();
      init_erros();
      init_jogo();
      init_registro();
      init_tarefas();
      EACH_SECONDS = 8;
      known = (room, maps) => maps[room.id]?.v ?? null;
      quit = false;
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
    const plans2 = masteryList();
    for (const x of plans2.filter((y) => y.ready).slice(0, 3)) {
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
      const up = plans2.filter((x) => x.ready);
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
    const quick = plans2.filter((x) => x.tier < 4 && x.expLeft && !bodiesMissing(x)).map((x) => ({ x, s: stonesFor(x.m.id) })).filter((y) => y.s?.full).sort((a, b) => b.x.need / b.s.amount - a.x.need / a.s.amount)[0];
    if (quick) add(84, {
      id: "pedras",
      icon: "insightstone5",
      title: quick.s.amount + " pedra(s) do saber em " + speciesName(quick.x.m),
      why: "Chega ao nível " + quick.x.cap + " na hora. As " + quick.x.need + " cópias " + ["", "cinzas", "verdes", "azuis", "roxas", "amarelas"][quick.x.rarity] + " " + (quick.x.missing ? "saem com as repetidas e dados" : "você já tem") + ", e subir o tier abre " + quick.x.need + " vagas.",
      action: { label: "Usar", text: "As pedras são gastas. Não dá para desfazer.", lines: [title(quick.x) + ": " + quick.s.amount + " de " + stock("insightStone" + quick.s.tier) + " pedras"], run: (mine) => useStones(quick.x.m.id, mine) }
    });
    const open3 = openSpecies();
    const strong = strongest();
    const lost = [...new Map((Array.isArray(p.soldMonsters) ? p.soldMonsters : []).filter((m) => m?.gameId && genesOf(m) !== null && (strong.has(m.gameId) || open3.size && !open3.has(m.gameId)) && !p.monsters.some((x) => x.gameId === m.gameId)).sort((a, b) => genesOf(a) - genesOf(b)).map((m) => [m.gameId, m])).values()].slice(0, 3);
    if (lost.length) add(81, { id: "recomprar", icon: "creature", title: "Dá para recuperar " + lost.map((m) => speciesName(m) + " " + genesOf(m) + "%").join(", "), why: "Foi vendida e você não tem outra. No jogo, o Caldeirão Monstruoso devolve por 5 vezes o que ela rendeu" + (hasFlag("monsterSoup") ? "." : ", e custa 15 mil de gold na loja.") + " Ele guarda só as últimas 100." });
    const task2 = taskState();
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
    const shop = missingUpgrades();
    if (shop.length) {
      const [u] = shop;
      const can2 = gold >= u.price;
      add(can2 ? 78 : 55, { id: "loja", icon: "goldpile", title: (can2 ? "Comprar " : "Juntar gold para ") + u.name + " (" + big(u.price) + ")", why: "Serve para " + u.why + "." + (can2 ? "" : " Faltam " + big(u.price - gold) + ".") + " Faltam " + shop.length + " melhorias na loja.", open: "shop" });
    }
    const teamItems = new Set([...p.monsters.map((m) => m.equipId), ...Object.values(loadTeams()).flat(2).map((x) => x.equipId)].filter(Boolean).map(String));
    const pairs2 = p.equips.filter((e) => teamItems.has(String(e.id)) && e.tier < 5 && forgePair(e)).sort((a, b) => a.tier - b.tier);
    const spare = spareEquips();
    const gain = spare.reduce((sum, e) => sum + dustOf(e.tier), 0);
    const [pair] = pairs2;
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
    if (task2 && task2.points >= 2) add(48, { id: "marcas", icon: "quest", title: "Você tem " + task2.points + " marcas de caça para gastar", why: "No jogo, a runa em branco custa 2 marcas e o pergaminho Special custa 1. A partir de 29 tasks abre o baú de equipamento, por 3." });
    const { xmas } = quests();
    if (xmas && Date.now() < Date.parse("2027-01-04T02:59:59Z")) {
      const left = [!xmas.gotB && "matar goblins do Grynch (" + xmas.kills + " de 2500), que dá 10 vagas no bestiário", !xmas.gotI && "vencer reis (" + (xmas.defeatedReigns?.count || 0) + " de 10)"].filter(Boolean);
      if (left.length || xmas.tokens) add(66, { id: "natal", icon: "xmas-token", title: "Natal acaba em 3 de janeiro, à meia-noite", why: "Você tem " + big(xmas.tokens) + " tokens." + (left.length ? " Falta " + left.join(" e ") + "." : "") + " Na loja do Ruprecht, a runa em branco custa 2.500 e o baú de equipamento, 3.000." });
    }
    const rooms = pendingRooms();
    const maps = loadMaps();
    const stuck2 = rooms.filter((r) => maps[r.id]?.v < cfg.clearChance);
    if (stuck2.length) {
      const info = maps[stuck2[0].id];
      add(63, { id: "travou", icon: "map", title: roomName(stuck2[0].id) + " travou em " + info.v + "%", why: info.falta?.length ? "Falta: " + info.falta.join("; ") + "." : info.falta === null ? "Nem com tudo no máximo e as criaturas despertadas o bot achou um time. A posição decide; vale testar à mão." : "Em Meus mapas, o botão O que falta mostra o que melhorar.", open: "maps" });
    }
    const { boostedMap } = contextOf("daily") || {};
    if (boostedMap?.equipId && pairs2.length === 0) {
      const wanted = p.equips.find((e) => teamItems.has(String(e.id)) && e.gameId === boostedMap.equipId && e.tier < 5);
      const [spot] = wanted ? itemSpots(wanted.gameId) : [];
      if (spot?.boosted) add(68, { id: "boosted", icon: "boosted-map", title: "Boosted de hoje dá " + itemName(wanted), why: "Seu time usa esse item, e a chance hoje é maior em " + roomName(spot.room.id) + ".", open: "items" });
    }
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
      init_formacoes();
      init_times();
      init_config();
      init_formato();
      init_jogo();
      init_maestria();
      init_ranking();
      init_caca();
      init_conta2();
      init_despertar();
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
  function openTips() {
    if (!player()) return log("Estado do jogo indisponível.", "bad");
    const steps = reading("Dicas", nextSteps);
    if (!steps) return;
    openPanel("tips", "Dicas", (body) => {
      const box = make("div", "list steps");
      const again = () => {
        if (windows.tips) openTips();
      };
      for (const s of steps) {
        let act2 = null;
        if (s.open) act2 = button("btn", null, "Abrir", OPEN[s.open]);
        if (s.action) act2 = button("btn", null, s.action.label, () => {
          const { run: run2, text, lines } = s.action;
          const go = () => runQuick(s.title, (mine) => run2(mine)).then(again);
          if (text) confirmAction(s.title, text, lines, s.action.label, go);
          else go();
        });
        box.append(card(s.icon, s.title, s.why, act2));
      }
      if (!steps.length) box.append(make("div", "off", "Tudo em dia."));
      body.append(box);
    });
  }
  function openShop() {
    if (!player()) return log("Estado do jogo indisponível.", "bad");
    openPanel("shop", "Melhorias da loja", (body) => {
      const missing2 = missingUpgrades();
      const box = make("div", "list steps");
      for (const [i, u] of missing2.entries()) {
        const buy = button("btn", "goldpile", big(u.price), () => confirmAction("Comprar melhoria", "Gasta " + big(u.price) + " de gold. Você tem " + big(player().gold || 0) + ". Não dá para desfazer.", [u.name + ": " + u.why], "Comprar", () => runQuick("Loja", (mine) => buyUpgrade(u.id, mine)).then(() => {
          if (windows.shop) openShop();
        })));
        buy.disabled = (player().gold || 0) < u.price;
        box.append(card(u.map ? "map" : "upgrades", i + 1 + ". " + u.name, "Serve para " + u.why + ".", buy));
      }
      if (!missing2.length) box.append(make("div", "off", "Você já tem todas as melhorias que se compram com gold."));
      body.append(make("p", "", "Você tem " + big(player().gold || 0) + " de gold e " + UPGRADES.filter((u) => u.have()).length + " de " + UPGRADES.length + " melhorias. Nunca gasta Beast Coins."), box);
    });
  }
  var OPEN;
  var init_roteiro = __esm({
    "mod/src/janelas/roteiro.js"() {
      init_base();
      init_cartao();
      init_despertar2();
      init_itens2();
      init_mapas2();
      init_formato();
      init_jogo();
      init_registro();
      init_tarefas();
      init_loja();
      init_passos();
      OPEN = { maps: () => openMaps(), shop: () => openShop(), awaken: () => openAwaken(), items: openItems };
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
      have2.append(...mine.slice(0, 10).map((m) => face(m.gameId, genesOf(m), true)), mine.length ? "Você tem " + mine.length + " shiny." : "Você ainda não tem shiny.");
      const scrolls = shinyScrolls();
      const chance = 1 - (1 - SHINY.scroll) ** scrolls;
      const more2 = shinyAfterFusing();
      const best = make("p", "", "Pergaminho Exceptional: 1 em 100 de sair shiny. Você tem " + scrolls + (scrolls ? ": " + pct(chance) + " de sair pelo menos um." : ".") + (more2 > scrolls ? " Juntando os outros, daria " + more2 + "." : " Junte os outros até chegar nele."));
      const row = make("label", "row", "Procurar uma espécie");
      const pick = make("select", "pick");
      for (const [id, name] of [...species].sort((a, b) => a[1].localeCompare(b[1]))) {
        const o = make("option", "", name);
        o.value = id;
        pick.append(o);
      }
      row.append(pick);
      const hero = make("div", "hero");
      const show = () => {
        const id = Number(pick.value);
        const [spot] = dropSpots(id);
        if (!spot) return hero.replaceChildren();
        const wins = 1 / (spot.chance * SHINY.battle);
        hero.replaceChildren(face(id, 0, true), make("p", "", "Melhor mapa: " + roomName(spot.room.id) + ", " + pct(spot.chance) + " de cair por vitória. Shiny em batalha é sorte: em média " + big(wins) + " vitórias e " + big(wins * spot.room.staminaCost) + " de stamina."));
      };
      pick.addEventListener("change", show);
      const won = data.batalhas.filter((b) => b.d);
      const luck = make("p", "off", "Até agora: " + won.length + " drops e " + data.eventos.filter((e) => e.tipo === "pergaminho").length + " pergaminhos guardados, " + (won.filter((b) => b.d.s).length + data.eventos.filter((e) => e.tipo === "pergaminho" && e.s).length) + " shiny.");
      const go = button("btn go", "mini-summonscroll-shiny", "Usar Exceptional até sair", askShiny);
      go.disabled = !scrolls;
      const end = make("div", "end");
      end.append(button("btn", "summonscroll3", "Juntar", askFuse), go);
      body.append(have2, best, row, hero, luck, end);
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
      init_confirmacoes();
      init_config();
      init_formato();
      init_jogo();
      init_registro();
      init_tarefas();
    }
  });

  // mod/src/janelas/principal.js
  function toggleMenu(from) {
    const was = estado.openMenu;
    closeMenu();
    if (was) return;
    estado.openMenu = "menu";
    from.classList.add("open");
    const drop = make("div", "drop");
    drop.setAttribute("role", "menu");
    for (const [title2, ...items] of MENU) {
      const duo = make("div", "duo");
      for (const [name, icon, action] of items) {
        const entry = button("", icon, make("span", "", name), () => {
          closeMenu();
          action();
        });
        entry.setAttribute("role", "menuitem");
        duo.append(entry);
      }
      drop.append(make("p", "head", title2), duo);
    }
    root.append(drop);
    const r = from.getBoundingClientRect();
    place(drop, r.right - drop.offsetWidth, r.bottom + 6);
  }
  function showTab(key) {
    cfg.tab = key;
    saveConfig();
    clearToast();
    refresh();
  }
  function drawTab() {
    const win = windows.main;
    for (const t of win.querySelectorAll(".tab")) t.setAttribute("aria-selected", String(t.dataset.key === cfg.tab));
    if (shownTab === cfg.tab && win.querySelector(".view").children.length) return;
    shownTab = cfg.tab;
    win.querySelector(".view").replaceChildren(PAGES[cfg.tab][0]());
  }
  function buildMain() {
    if (!PAGES[cfg.tab]) cfg.tab = "cacar";
    applySize();
    const win = openWindow("main", "BestiaryBot NG", () => notify("sair"));
    win.classList.add("main");
    const bar = win.querySelector(".bar");
    const roll = bar.lastElementChild;
    const tabs2 = make("div", "tabrow");
    tabs2.setAttribute("role", "tablist");
    for (const [key, icon, name] of [["cacar", "fight", "Caçar"], ["criaturas", "creature", "Criaturas"], ["plano", "quest", "Fila"]]) {
      const tab = button("tab", icon, name, () => {
        closeMenu();
        showTab(key);
      });
      tab.dataset.key = key;
      tab.setAttribute("role", "tab");
      tabs2.append(tab);
    }
    const set = make("button", "gear", "⚙", () => {
      closeMenu();
      openSettings();
    });
    set.setAttribute("aria-label", "Configurações");
    set.title = "Configurações e o que o bot nunca faz";
    bar.insertBefore(set, roll);
    roll.classList.add("roll");
    const more2 = make("button", "dots", "⋯", () => toggleMenu(more2));
    more2.setAttribute("aria-label", "Menu");
    bar.insertBefore(more2, roll);
    const now2 = make("div", "now keep");
    const line = make("div", "go2");
    line.append(button("btn go wide", null, "Começar", () => {
      closeMenu();
      tidyPlan();
      if (cfg.tab === "plano") startPlan();
      else goHunt();
      tuck();
    }), button("btn stop wide", null, "STOP", () => stopAll(void 0, keepOnStop())));
    const log2 = make("button", "btn logicon", null, openLog);
    log2.setAttribute("aria-label", "Registro");
    log2.append(ico("monster-list"));
    line.append(log2);
    const calc = make("div", "meter calc");
    calc.append(make("i"));
    now2.append(line, make("p", "say"), calc, make("div", "sum"));
    const gauges = make("div", "gauges");
    for (const [key, icon, name] of [["stamina", "stamina", "Stamina"], ["bestiary", "creature", "Vagas usadas no bestiário"], ["gold", "goldpile", "Gold"], ["dust", "dust", "Poeira"], ["where", "map", "Mapa aberto"]]) {
      const g = make("span");
      g.title = name;
      g.append(ico(icon), make("span", key, "-"));
      gauges.append(g);
    }
    win.append(tabs2, now2, make("div", "view"), make("div", "toastbox"), gauges);
    buildCorner();
    buildNub(() => stopAll(void 0, keepOnStop()));
    drawTab();
    PAGES[cfg.tab][1]();
    place(win, cfg.left, cfg.top);
  }
  function drawCalc() {
    const win = windows.main;
    if (!win) return;
    const calc = calcNow();
    const bar = win.querySelector(".now .calc");
    bar.hidden = !calc;
    if (calc) {
      win.querySelector(".now .say").textContent = calc.what + (calc.step ? " (" + calc.step + ")" : "") + ": " + calc.percent + "%";
      win.querySelector(".now").classList.remove("idle", "bare");
      bar.firstChild.style.width = calc.percent + "%";
      drawNub({ calc, state: "on", text: "", stop: true });
    }
    drawCorner();
  }
  function drawNow() {
    const win = windows.main;
    const s = readState();
    const task2 = estado.task;
    const planning = estado.busy && !!task2?.goal;
    const active = [...Object.keys(auto).filter((key) => auto[key]).map((key) => SHORT[key])];
    const busy = estado.busy || !!estado.quick || run.phase !== "idle" || !!worker || !!(s && sessionActive(s));
    const go = win.querySelector(".now .go");
    go.hidden = busy || cfg.tab === "criaturas";
    go.textContent = cfg.tab === "plano" ? "Começar" : huntLabel();
    go.disabled = cfg.tab === "plano" ? !plan2.steps.length && !cfg.queueRefill : !canHunt();
    win.querySelector(".now .stop").hidden = !busy && !active.length;
    const doing = estado.testing ? "Testando no sandbox" : estado.busy ? estado.doing && estado.doing !== task2?.name ? estado.doing[0].toUpperCase() + estado.doing.slice(1) : task2?.say || task2?.name || "" : run.phase !== "idle" ? "Batalha em " + (s?.map ?? "andamento") : worker ? "Calculando times" : "";
    const ended = !busy && task2?.goal && task2.ended && !task2.ended.ok && task2.ended.why !== "Você parou.";
    const say2 = win.querySelector(".now .say");
    say2.textContent = doing || (ended ? "Parei: " + task2.ended.why : active.length ? "Ligados: " + active.join(", ") : cfg.tab === "plano" ? "Parado. Faço a fila de cima para baixo." : "Parado.");
    drawCalc();
    say2.classList.toggle("bad", !!ended && !doing);
    const idle = !calcNow() && !doing && !ended && !active.length;
    win.querySelector(".now").classList.toggle("idle", idle);
    win.querySelector(".now").classList.toggle("bare", idle && go.hidden && !busy);
    drawNub({ calc: calcNow(), state: ended ? "bad" : busy ? "on" : "", count: task2?.goal ? spent(task2).wins : "...", text: say2.textContent, stop: busy || active.length > 0 });
    const sum = win.querySelector(".now .sum");
    sum.hidden = !task2?.goal || !(planning || task2.ended);
    if (sum.hidden) return;
    const x = spent(task2);
    sum.replaceChildren(...[[x.wins + "/" + x.fights, "vitórias"], [big(x.stamina), "stamina"], [x.xp ? shortExp(x.xp) : "0", "XP cada"], [String(x.drops), "criaturas"]].map(([value, name]) => {
      const cell = make("div", "", name);
      cell.prepend(make("b", "", value));
      return cell;
    }));
  }
  function refresh() {
    const win = windows.main;
    if (!win) return;
    drawNow();
    drawTab();
    if (!win.classList.contains("rolled")) {
      PAGES[cfg.tab][1]();
    }
    const bar = toastBar();
    const box = win.querySelector(".toastbox");
    if (box.textContent !== (bar?.textContent ?? "")) box.replaceChildren(...bar ? [bar] : []);
    showAutos();
    const s = readState();
    const space = bestiary();
    const gauge = (key, text, bad) => {
      const g = win.querySelector(".gauges ." + key);
      g.textContent = text;
      g.classList.toggle("bad", !!bad);
    };
    gauge("stamina", s?.stamina ?? "?", false);
    gauge("bestiary", space ? space.have + "/" + space.size : "?", space?.full);
    gauge("gold", s?.gold == null ? "?" : s.gold.toLocaleString("pt-BR"), false);
    gauge("dust", big(globalThis.state?.player?.getSnapshot().context.dust || 0), false);
    gauge("where", s?.map ?? "-", false);
    if (win.offsetTop + win.offsetHeight > innerHeight) fit();
  }
  var SHORT, about, MENU, PAGES, shownTab, tuck, fit;
  var init_principal = __esm({
    "mod/src/janelas/principal.js"() {
      init_automaticos();
      init_automaticos2();
      init_exportar();
      init_avisos();
      init_pocoes();
      init_base();
      init_configuracoes();
      init_confirmacoes();
      init_cacar();
      init_criaturas();
      init_tamanho();
      init_dados_stats2();
      init_despertar2();
      init_historico();
      init_itens2();
      init_encolhido();
      init_registro2();
      init_mapas2();
      init_melhor_time();
      init_plano2();
      init_roteiro();
      init_shiny();
      init_config();
      init_constantes();
      init_estado();
      init_formato();
      init_jogo();
      init_conta();
      init_tarefas();
      init_objetivos();
      init_plano();
      init_rodar();
      SHORT = { potion: "poção", fuse: "juntar", open: "abrir", sell: "venda", care: "creche", evolve: "evolução", quest: "quests" };
      about = () => openPanel("about", "Sobre", (body) => {
        body.append(
          make("p", "", "BestiaryBot NG " + VERSION + ". Homenagem ao TibiaBot NG, sem ligação com ele nem com o jogo."),
          make("p", "", "Funções adaptadas do Bestiary Arena Mod Loader (TheMegafuji, MathiasBynens) e do SuperMod Loader (Muhamad), licença MIT. Ícones e retratos são os do próprio jogo."),
          make("p", "", "STOP para a caçada e deixa ligado o que você já tinha ligado. Outro STOP desliga tudo. Os automáticos voltam desligados quando a página recarrega.")
        );
      });
      MENU = [
        ["Batalha", ["Melhor time", "autosetup", () => openTeams()], ["Meus mapas", "map", openMaps]],
        ["Criaturas", ["Rodar stats", "mini-dicemanipulator", () => openDice()], ["Vender criaturas", "goldpile", askSell], ["Despertar e seladas", "star-tier-awaken", openAwaken], ["Caça a shiny", "shiny-star", openShiny]],
        ["Itens", ["Melhorar itens", "equips", openItems], ["Loja de melhorias", "upgrades", openShop], ["Beber uma poção", "stamina1", () => runQuick("Poção", drinkPotion)], ["Juntar pergaminhos", "summonscroll3", askFuse], ["Usar pergaminhos", "summonscroll1", askScrolls]],
        ["Bot", ["Tamanho da tela", "upgrades", () => openSettings("screen")], ["Registro", "monster-list", openLog], ["Dicas", "quest", openTips], ["Automáticos", "autoplay", openAutos], ["Histórico", "graph", () => openData()], ["Exportar deck", "bag", exportDeck], ["Sobre", "info", about], ["Sair", "no", () => notify("sair")]]
      ];
      PAGES = { cacar: [huntPage, drawHunt], criaturas: [herdPage, drawHerd], plano: [planPage, drawPlan] };
      shownTab = "";
      tuck = () => {
        if (small()) windows.main.setRolled(true);
      };
      fit = () => {
        const win = windows.main;
        if (!small()) place(win, win.offsetLeft, win.offsetTop);
      };
    }
  });

  // mod/src/janelas/pele.js
  function wearGame() {
    const found = /* @__PURE__ */ new Map();
    let font = "";
    const read2 = (rules, base) => {
      for (const rule of rules) {
        if (rule.type === 5) {
          const family = rule.style.getPropertyValue("font-family").replace(/["']/g, "");
          if (/fontFilled/i.test(family) && !/fallback/i.test(family)) font = family;
          continue;
        }
        if (!rule.style) {
          if (rule.cssRules) read2(rule.cssRules, base);
          continue;
        }
        const text = rule.style.getPropertyValue("border-image-source") || rule.style.getPropertyValue("border-image") || rule.style.getPropertyValue("background-image");
        const url = /url\(["']?([^"')]+)/.exec(text || "")?.[1];
        if (url) for (const name of rule.selectorText?.split(",") ?? []) {
          const key = name.trim().slice(1);
          if (!found.has(key)) found.set(key, new URL(url, base).href);
        }
      }
    };
    for (const sheet of document.styleSheets) try {
      read2(sheet.cssRules, sheet.href || location.href);
    } catch (_) {
    }
    const set = (name, value) => host.style.setProperty(name, value);
    for (const [name, key] of Object.entries(FILLS)) if (found.has(key)) set(name, 'url("' + found.get(key) + '")');
    for (const [name, [key, px]] of Object.entries(FRAMES)) if (found.has(key)) set(name, 'url("' + found.get(key) + '") ' + px + " / " + px + "px / 0 repeat");
    if (font) set("--pixel", '"' + font + '"');
  }
  var FILLS, FRAMES;
  var init_pele = __esm({
    "mod/src/janelas/pele.js"() {
      init_base();
      FILLS = { "--s": "surface-regular", "--sd": "surface-dark", "--sk": "surface-darker", "--sgreen": "surface-green", "--sblue": "surface-blue", "--sred": "surface-red" };
      FRAMES = { "--f1": ["frame-1", 1], "--f4": ["frame-4", 4], "--fp": ["frame-pressed-1", 1], "--fgreen": ["frame-1-green", 1], "--fblue": ["frame-1-blue", 1], "--fred": ["frame-1-red", 1] };
    }
  });

  // mod/src/janelas/nivel-no-slot.js
  function ownerOf(slot, byId, level2) {
    const key = Object.keys(slot).find((k) => k.startsWith("__reactFiber$"));
    let drawn4 = null;
    for (let f = slot[key], i = 0; f && i < 14; f = f.return, i++) {
      const p = f.memoizedProps ?? {};
      if (!drawn4 && p.gameId != null && "counter" in p) drawn4 = p;
      for (const id of [f.key, p.monsterId, p.databaseId, p.monster?.id ?? p.monster, p.id]) {
        const m = (typeof id === "string" || typeof id === "number") && byId.get(String(id));
        if (m && m.level === level2) return m;
      }
    }
    if (!drawn4) return null;
    const like = [...byId.values()].filter(({ m, level: l }) => m.gameId === drawn4.gameId && l === level2 && (m.tier ?? 0) === (drawn4.stars ?? 0) && !!m.shiny === !!drawn4.shiny);
    return like.length && like.every((x) => x.text === like[0].text) ? like[0] : null;
  }
  function drawLevels() {
    const monsters = cfg.slotPercent ? player()?.monsters : null;
    if (!monsters || !globalThis.state?.utils?.expAtLevel) return clearLevels();
    if (!style2.isConnected) document.head.append(style2);
    let byId = null;
    for (const slot of document.querySelectorAll(".container-slot")) {
      const place2 = slot.querySelector(":scope > .bottom-0.left-0");
      const level2 = Number(place2?.querySelector("span")?.firstChild?.textContent);
      if (!(level2 > 0)) {
        place2?.removeAttribute(NAME);
        continue;
      }
      byId ??= new Map(monsters.map((m) => [String(m.id), { m, ...percentOf2(m) }]));
      const text = ownerOf(slot, byId, level2)?.text;
      if (!text) place2.removeAttribute(NAME);
      else if (place2.getAttribute(NAME) !== text) place2.setAttribute(NAME, text);
    }
  }
  function clearLevels() {
    style2.remove();
    document.querySelectorAll("[" + NAME + "]").forEach((e) => e.removeAttribute(NAME));
  }
  var NAME, style2, percentOf2;
  var init_nivel_no_slot = __esm({
    "mod/src/janelas/nivel-no-slot.js"() {
      init_config();
      init_constantes();
      init_jogo();
      NAME = "data-bbng-xp";
      style2 = document.createElement("style");
      style2.textContent = `.container-slot [${NAME}]::after { content: attr(${NAME}); margin-bottom: 1px; font: bold 8px/1 Arial, sans-serif; letter-spacing: -0.4px; color: #ffd75e; text-shadow: 1px 0 #000, -1px 0 #000, 0 1px #000, 0 -1px #000; }`;
      percentOf2 = (m) => {
        const { expToCurrentLevel, expAtLevel } = globalThis.state.utils;
        const level2 = expToCurrentLevel(m.exp);
        const base = expAtLevel(level2);
        const size = expAtLevel(level2 + 1) - base;
        if (level2 >= (LEVEL_CAPS[m.tier ?? 0] ?? 50) || !(size > 0)) return { level: level2, text: "" };
        return { level: level2, text: Math.min(99, Math.max(0, Math.floor((m.exp - base) / size * 100))) + "%" };
      };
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
      init_cacada();
      init_melhor_time();
      init_tamanho();
      init_principal();
      init_pele();
      init_nivel_no_slot();
      init_registro2();
      init_avisos();
      init_constantes();
      init_estado();
      init_jogo();
      init_registro();
      init_plano();
      init_rodar();
      var onOutside = (e) => {
        if (estado.openMenu && !e.composedPath().some((n) => n.classList?.contains("drop") || n.classList?.contains("dots"))) closeMenu();
      };
      var onResize = () => {
        applySize();
        makeRoom2();
        for (const win of Object.values(windows)) place(win, win.offsetLeft, win.offsetTop);
      };
      var timer = null;
      var soon = null;
      var redraw = () => {
        soon ??= setTimeout(() => {
          soon = null;
          drawLevels();
        }, 120);
      };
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
        if (plan2.steps.length) protect();
        runCare();
        runAutos(s);
        refresh();
        makeRoom2();
        drawLevels();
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
        for (const type of ["scroll", "pointerup"]) document.removeEventListener(type, redraw, true);
        clearTimeout(soon);
        clearLevels();
        giveRoomBack();
        host.remove();
        if (window.__bestiaryBotNG === handle) delete window.__bestiaryBotNG;
      }
      listen("log", drawLog);
      listen("conta", drawCalc);
      listen("mudou", refresh);
      listen("plano", refresh);
      listen("sair", cleanup);
      listen("batalha", () => windows.data?.redraw?.());
      listen("parou", () => {
        stopOptimizer();
        closeWindow("confirm");
      });
      var now2 = () => {
        const goal = estado.busy ? estado.task?.goal ?? null : null;
        return { goal, autos: estado.busy && estado.task?.goal ? estado.task.keep : Object.keys(auto).filter((key) => auto[key]) };
      };
      var resume = ({ goal, autos }) => {
        for (const key of autos) setAuto(key, true);
        if (goal?.hunt) startHunt(goal.hunt);
        else if (goal) startPlan();
      };
      var handle = { cleanup, registro: logLines, testes: testResults, atual: now2, retomar: resume };
      window.__bestiaryBotNG = handle;
      document.body.append(host);
      document.addEventListener("pointerdown", onOutside, true);
      addEventListener("resize", onResize);
      for (const type of ["scroll", "pointerup"]) document.addEventListener(type, redraw, true);
      wearGame();
      buildMain();
      log("BestiaryBot NG " + VERSION + " pronto. Tudo começa desligado.");
      timer = setInterval(tick, TICK_MS);
      refresh();
      drawLevels();
      if (typeof context !== "undefined" && context) context.exports = { cleanup };
    }
  });
  require_inicio();
})();
}
