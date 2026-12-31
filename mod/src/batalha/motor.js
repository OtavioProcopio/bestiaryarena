// Acesso ao motor de batalha do próprio jogo, em memória. Adaptado do Better Board Analyzer, de Orw.
import { Halt } from '../nucleo/erros.js';
import { GENES } from '../nucleo/constantes.js';

// Roda batalhas inteiras em memória com as classes do jogo, sem tela, sem servidor e sem gastar nada.
// Os nomes minificados mudam entre versões; se algo não bater, lança erro e o mod usa a estimativa antiga.
const DAMAGE_EVERY = 8;
let engineCache = null;
export function engine() {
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

  // Em cada andar os inimigos são os mesmos, com 4 a mais em cada gene. Do 11 em diante, vêm despertados.
  const perFloor = Number.isFinite(rules.B$5) ? rules.B$5 : 4;
  function arena(roomId, floor = 0) {
    const room = maps.aD({ roomId, floor });
    const genes = Object.fromEntries(Object.entries(rules.Fc).map(([g, n]) => [g, n + perFloor * floor]));
    const villains = utils.getBoardMonstersFromRoomId(roomId).filter((v) => v.villain !== false).map((v) => ({
      ...v, tier: tiers.DG({ floor, level: v.level }), genes: { ...genes }, equip: v.equip ? { ...v.equip } : null
    })).map((v) => ({ ...v, awaken: isAwaken(v.tier) }));
    // No King of the Hill o mapa não tem criaturas fixas: elas são as do rei atual, e o jogo já as devolve acima.
    const file = room.file ?? room.terrain;
    if (!villains.length) throw new Halt('Este mapa está sem inimigos agora. Abra de novo quando houver um rei.');
    const { hitboxes, blocked } = file.data;
    const taken = new Set([...(blocked || []), ...villains.map((v) => v.tileIndex)]);
    return {
      roomId, floor, villains, file, maxTeam: room.maxTeamSize, maxTicks: room.maxGameDurationTicks,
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
    const world = new World({ seed, floor: place.floor, maxDurationTicks: place.maxTicks, perfMode: true, sandbox: true });
    let winner = null;
    let off;
    try {
      world.setupGameMap(place.roomId, place.file);
      for (const piece of pieces) world.spawnMonster({ ...piece, genes: { ...piece.genes } }).tags.add('playerMonster');
      const foes = [...world.grid.actors].filter((a) => a.villany.wasSpawnVillain && !a.ignoreForGameEndCondition); // cenário não precisa morrer
      off = world.onGameEnd.once((side) => { winner = side; });
      world.onGameStart.publish();
      // Dano somado aos poucos: um chefe que se cura no meio da luta não pode parecer intocado.
      const hpOf = () => foes.reduce((sum, a) => sum + (a.hp.isAlive ? a.hp.getPercent() * a.hp.max : 0), 0);
      let hp = hpOf();
      let damage = 0;
      const measure = () => { const now = hpOf(); if (now < hp) damage += hp - now; hp = now; };
      for (let i = 0; !winner; i++) {
        if (i > place.maxTicks + 1000) throw new Halt('A simulação não terminou.');
        world.tickEngine._advanceTick();
        if (i % DAMAGE_EVERY === 0) measure();
      }
      measure();
      let alive = 0;
      for (const a of world.grid.actors) if (!a.villany.wasSpawnVillain && a.hp.isAlive && a.tags.has('playerMonster')) alive++;
      const won = winner === 'nonVillains';
      return {
        won, alive, ticks: world.tickEngine.getCurrentTick(), foesLeft: hp + damage ? hp / (hp + damage) : 0,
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
