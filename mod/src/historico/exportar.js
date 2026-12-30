// Exportação do deck e dos dados.
import { data } from './batalhas.js';
import { GENES } from '../nucleo/constantes.js';
import { player, roomName, speciesName } from '../nucleo/jogo.js';
import { log } from '../nucleo/registro.js';

// Só leitura: baixa um arquivo para o otimizador de times. Sem nome de jogador nem dados da conta.
export function buildDeck() {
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

export function exportDeck() {
  const deck = buildDeck();
  if (!deck) return log('Não consegui ler suas criaturas e equipamentos.', 'bad');
  saveFile('bestiary-deck.json', 'application/json', JSON.stringify(deck));
  log('Deck exportado: ' + deck.criaturas.length + ' criaturas, ' + deck.equipamentos.length + ' equipamentos, ' + deck.mapas.length + ' mapas.', 'good');
}

function saveFile(name, type, text) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([text], { type }));
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10000);
}
export function exportData() {
  if (!data.batalhas.length) return log('Ainda não há batalhas guardadas.', 'warn');
  const quote = (v) => '"' + String(v ?? '').replace(/"/g, '""') + '"';
  const rows = data.batalhas.map((b) => [new Date(b.t).toISOString(), roomName(b.m), b.b ? 'sim' : 'não', b.w ? 'vitória' : 'derrota', b.tk, b.c, b.x, b.o,
    b.d ? speciesName({ gameId: b.d.g }) : '', b.d?.q ?? '', b.d?.s ? 'sim' : '', (b.i || []).map(([k, n, a]) => a + 'x ' + k + ' ' + n).join('; ')]);
  saveFile('bestiary-dados.csv', 'text/csv', '\ufeff' + [['data', 'mapa', 'boosted', 'resultado', 'ticks', 'stamina', 'xp', 'gold', 'criatura', 'genes', 'shiny', 'itens'], ...rows].map((x) => x.map(quote).join(',')).join('\n'));
  log('Dados exportados: ' + rows.length + ' batalhas.', 'good');
}
