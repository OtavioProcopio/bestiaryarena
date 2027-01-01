// Leitura do estado do jogo. SUPOSIÇÃO nos comentários = vem da comunidade, não confirmado por nós.
import { Halt } from './erros.js';
import { DICE_NAMES, GENES, POTION_NAMES, RARITY_NAMES, RUNE_NAMES, SCROLL_NAMES, STAT_NAMES, STOCK_NAMES } from './constantes.js';
import { estado, run } from './estado.js';

export const contextOf = (name) => {
  try { return globalThis.state?.[name]?.getSnapshot?.()?.context ?? null; } catch (_) { return null; }
};
export const player = () => contextOf('player');
const visible = (el) => !!el && el.getClientRects().length > 0;

// O cabeçalho é o valor que libera o Start; o cálculo serve de reserva.
export function readStamina() {
  const el = document.querySelector('[title="Stamina"]');
  const text = el?.querySelector('span span')?.textContent?.trim();
  if (/^\d+$/.test(text || '')) return Number(text);
  const p = player();
  const max = Number(/\/(\d+)/.exec(el?.textContent || '')?.[1]);
  if (!p || p.staminaWillBeFullAt == null || !max) return null;
  const missing = Math.ceil((p.staminaWillBeFullAt - Date.now()) / 60000);
  return Math.floor(Math.min(max, Math.max(0, max - missing)) + Math.max(0, Number(p.staminaExcessMs) || 0) / 60000);
}

export function readState() {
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

export const sessionActive = (s) => s.mode === 'autoplay' && ['running', 'refilling'].includes(s.session);
export const stock = (key) => Number(player()?.inventory?.[key]) || 0;

// Só detecta para parar. Nunca clica nem responde à verificação.
export const humanCheckVisible = () =>
  [...document.querySelectorAll('iframe[src*="challenges.cloudflare.com"], .cf-turnstile')].some(visible);

const findButton = (test) =>
  [...document.querySelectorAll('button')].find((b) => !b.disabled && visible(b) && test(b)) || null;
export const findStart = () => findButton((b) => ['Start', 'Iniciar'].includes(b.textContent.trim()));
// O texto é "Pular" seguido do custo entre parênteses. De graça, quando a batalha acabaria por tempo, vem sem custo.
export const findSkip = () => findButton((b) => /^(Skip|Pular)\s*(\(\s*\d+\s*\))?$/.test(b.textContent.trim()));
export const findPause = () => findButton((b) => b.querySelector('svg.lucide-pause'));

export function speciesName(monster) {
  try { return globalThis.state.utils.getMonster(monster.gameId).metadata.name || '#' + monster.gameId; } catch (_) { return '#' + monster.gameId; }
}
export const isGazer = (m) => /gazer/i.test(speciesName(m)); // serve de selada para qualquer espécie
export const genesOf = (m) => (GENES.every((g) => Number.isFinite(m[g])) ? GENES.reduce((sum, g) => sum + m[g], 0) : null);

export const rarityOf = (genes) => (genes >= 80 ? 5 : genes >= 70 ? 4 : genes >= 60 ? 3 : genes >= 50 ? 2 : genes >= 40 ? 1 : 0);
// Uma criatura por extenso, do jeito que o log e o histórico contam: "Wolf tier 0 nv 10, genes 51% (verde)".
export function creatureText(m) {
  const genes = genesOf(m);
  const color = RARITY_NAMES[rarityOf(genes)];
  const level = Number.isFinite(m.exp) ? globalThis.state.utils.expToCurrentLevel?.(m.exp) : null; // o que acabou de cair vem sem XP
  return speciesName(m) + (m.shiny ? ' SHINY' : '') + ' tier ' + (m.tier ?? 0) + (level ? ' nv ' + level : '') + ', genes ' + (genes ?? '?') + '%' + (color ? ' (' + color + ')' : '');
}
// "2 poção Mini". A chave é a do inventário ("stamina1") ou a do saque da batalha ("stamina", com o tipo à parte).
export function stockText(key, amount, type) {
  const [, name, number] = /^(.*?)(\d*)$/.exec(key);
  const n = Number(type ?? number) || 0;
  const kind = { stamina: POTION_NAMES, summonScroll: SCROLL_NAMES, diceManipulator: DICE_NAMES }[name]?.[n] ?? (n && STOCK_NAMES[name] ? 'tipo ' + n : '');
  return amount + ' ' + (STOCK_NAMES[name] ?? RUNE_NAMES[name] ?? name) + (kind ? ' ' + kind : '');
}

// Vagas do bestiário (conta do próprio jogo). null = não deu para saber.
export function bestiary() {
  const p = player();
  const size = 40 + 10 * (p?.monsterContainerTierGold + p?.monsterContainerTierCoin);
  return Array.isArray(p?.monsters) && Number.isFinite(size) ? { have: p.monsters.length, size, full: p.monsters.length >= size } : null;
}

export const updatePlayer = (fn) => globalThis.state.player.send({ type: 'setState', fn });

export function applyInventory(prev, diff, questLogDiff) {
  const inventory = { ...prev.inventory };
  for (const [key, change] of Object.entries(diff || {})) inventory[key] = Math.max(0, (inventory[key] || 0) + Number(change || 0));
  return { ...prev, inventory, ...(questLogDiff && { questLog: { ...prev.questLog, ...questLogDiff } }) };
}

export function hasFlag(name) {
  try { return new globalThis.state.utils.Flags(player().flags).isSet(name) === true; } catch (_) { return false; }
}

// O jogo só expõe a primeira lista de melhorias; as posições da segunda (flagsB) foram lidas do código dele.
const FLAGS_B = { raids: 1, floors: 5, doctor: 11, mountainFortressB: 12, ankDlc: 14, goto: 15, staminaRefiller: 16 };
export const hasFlagB = (name) => ((Number(player()?.flagsB) || 0) & (1 << FLAGS_B[name])) !== 0;
export const withFlagB = (flagsB, name) => (Number(flagsB) || 0) | (1 << FLAGS_B[name]);
export const withFlag = (flags, name) => globalThis.state.utils.Flags.getNextPlayerFlags(flags, true, name);

// Criaturas no mapa, em times salvos ou na creche.
export function inUseIds(p) {
  const inUse = new Set();
  for (const b of contextOf('board')?.boardConfig || []) for (const id of [b.databaseId, b.monsterId, b.id]) if (id != null) inUse.add(String(id));
  for (const setup of Object.values(p.boardConfigs || {})) for (const b of setup || []) if (b?.monsterId != null) inUse.add(String(b.monsterId));
  for (const slot of p.daycareSlots || []) if (slot?.monsterId != null) inUse.add(String(slot.monsterId));
  return inUse;
}

export const daycareKnown = () => Array.isArray(player()?.daycareSlots);

export const updateBoard = (fn) => globalThis.state.board.send({ type: 'setState', fn });
export const roomNow = () => contextOf('board')?.selectedMap?.selectedRoom;

export const openRooms = () => (globalThis.state.utils.ROOMS || []).filter((room) => {
  if (room.type !== 'single' || room.raid || !(room.staminaCost > 0)) return false;
  try { return !room.hidden?.(player()) && room.isUnlocked(player()) === true; } catch (_) { return false; }
});
export const roomName = (id) => globalThis.state.utils.ROOM_NAME?.[id] ?? id;

// Quem não diz o andar quer o primeiro: o jogo mantém o último usado no mapa.
export function gotoRoom(roomId, floor = 0) {
  const s = readState();
  if (!s || s.fighting || sessionActive(s) || run.phase !== 'idle' || estado.testing) throw new Halt('Termine a batalha atual antes.');
  if (roomNow()?.id !== roomId) globalThis.state.board.send({ type: 'selectRoomById', roomId });
  if (roomNow()?.id !== roomId) throw new Halt('O jogo não abriu o mapa ' + roomName(roomId) + '.');
  const onFloor = () => contextOf('board').floor ?? 0;
  if (onFloor() !== floor) globalThis.state.board.send({ type: 'setFloor', floor });
  if (onFloor() !== floor) throw new Halt('O jogo não abriu o andar ' + floor + ' de ' + roomName(roomId) + '.');
}
export const inDaycareNow = (id) => (player()?.daycareSlots || []).some((d) => String(d?.monsterId) === String(id));

export const itemName = (e) => {
  let name = '#' + e.gameId;
  try { name = globalThis.state.utils.getEquipment(e.gameId).metadata.name; } catch (_) { /* item desconhecido */ }
  return name + ' T' + e.tier + (e.stat ? ' ' + (STAT_NAMES[e.stat] ?? e.stat) : '');
};
