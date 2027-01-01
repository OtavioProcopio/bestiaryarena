// O que o bot NUNCA faz em cada função. São regras suas, com checkbox, e valem mesmo com o inventário cheio.
// Cada função tem a chave que liga e desliga tudo (allow) e uma lista: [chave, texto, marcada de fábrica].
import { cfg, saveConfig } from './config.js';
import { POTION_NAMES, SCROLL_NAMES } from './constantes.js';
import { contextOf, genesOf, openRooms, rarityOf } from './jogo.js';

const COLORS = ['cinza', 'verde', 'azul', 'roxa', 'amarela'];
const colors = (on) => COLORS.map((c, i) => [c, c === 'azul' ? 'Azuis' : c[0].toUpperCase() + c.slice(1) + 's', Number(on.includes(c)), i + 1]);
const SCROLLS = (on) => [1, 2, 3, 4].map((t) => ['tipo' + t, SCROLL_NAMES[t], on]);

export const BANS = {
  sell: {
    allow: 'allowSell', icon: 'goldpile', name: 'Vender', ban: 'Nunca vender',
    list: [...colors(['roxa', 'amarela']),
      ['fechado', 'As que nenhum mapa aberto dá', 1],
      ['copia', 'Cópias que servem para as amarelas, as shiny e as da fila', 1],
      ['copiaOutras', 'Cópias que servem para as outras', 0],
      ['treinada', 'As que passaram do nível 10', 1],
      ['forte', 'As das 20 espécies mais fortes', 0]],
    species: 'sellNever',
    always: 'Shiny, trancada, selada, equipada, em time, na creche e a melhor de cada espécie também nunca saem.'
  },
  squeeze: {
    allow: 'squeezeAuto', icon: 'dust', name: 'Espremer amarelas', ban: 'Nunca espremer',
    list: [['tier', 'De espécie que ainda não chegou ao tier 4', 1], ['fechado', 'As que nenhum mapa aberto dá', 1], ['forte', 'As das 20 espécies mais fortes', 0]],
    always: 'Só quando falta vaga, e nunca a melhor da espécie.'
  },
  evolve: {
    allow: 'allowEvolve', icon: 'up', name: 'Consumir cópias para subir o tier', ban: 'Nunca consumir',
    list: [...colors([]).slice(1), ['fechado', 'As que nenhum mapa aberto dá', 0], ['treinada', 'As que passaram do nível 10', 0]],
    always: 'Shiny, trancada, equipada, em time ou na creche nunca são consumidas.'
  },
  dice: {
    icon: 'mini-dicemanipulator', name: 'Usar dados', ban: 'Nunca rolar',
    list: colors(['roxa', 'amarela']),
    always: 'Só saem num passo de masterizar em que você ligar os dados, e nunca na principal.'
  },
  potion: {
    allow: 'allowPotion', icon: 'stamina3', name: 'Beber poção', ban: 'Nunca beber',
    list: [1, 2, 3, 4].map((t) => ['tipo' + t, POTION_NAMES[t], Number(t > 3)]),
    always: 'Supreme só sai se você liberar a quantidade nos ajustes.'
  },
  fuse: { allow: 'allowFuse', icon: 'summonscroll3', name: 'Juntar pergaminhos', ban: 'Nunca juntar', list: SCROLLS(0) },
  open: { allow: 'allowOpen', icon: 'summonscroll5', name: 'Abrir pergaminhos', ban: 'Nunca abrir', list: [...SCROLLS(1), ['tipo5', SCROLL_NAMES[5], 0]] },
  care: { allow: 'allowCare', icon: 'daycare', name: 'Cuidar da creche', ban: 'Nunca colocar', list: colors([]) },
  hunt: { icon: 'fight', name: 'Escolher onde caçar', ban: 'Nunca ir sozinho a', list: [['boosted', 'O mapa boosted', 0], ['alto', 'Andares acima do que você já venceu', 0]], rooms: 'noRooms', always: 'Vale quando o bot escolhe. O mapa que você escolher ele sempre usa.' }
};

const saved = () => new Map(cfg.bans.split(',').filter(Boolean).map((x) => x.split('=')));
export function banned(action, key) {
  const value = saved().get(action + ':' + key);
  return value === undefined ? !!BANS[action].list.find((x) => x[0] === key)?.[2] : value === '1';
}
export function setBan(action, key, on) {
  const all = saved().set(action + ':' + key, on ? '1' : '0');
  cfg.bans = [...all].map((x) => x.join('=')).join(',');
  saveConfig();
}
// Cor proibida nesta função. Sem genes legíveis, na dúvida, está proibida.
export function colorBanned(action, m) {
  const genes = m ? genesOf(m) : null;
  if (action === 'care' && m?.shiny) return false;
  if (genes === null) return true;
  const color = COLORS[Math.max(1, rarityOf(genes)) - 1];
  return BANS[action].list.some((x) => x[0] === color) && banned(action, color);
}
export const OLD = 10; // acima deste nível a criatura já foi treinada
export const trained = (m) => globalThis.state.utils.expToCurrentLevel(m.exp) > OLD;

// Mapas em que o bot pode ir quando é ele quem escolhe.
export const offRooms = () => new Set(cfg.noRooms.split(',').filter(Boolean));
export const mayHunt = (roomId) => !offRooms().has(roomId) && !(banned('hunt', 'boosted') && contextOf('daily')?.boostedMap?.roomId === roomId);
export const huntRooms = () => openRooms().filter((r) => mayHunt(r.id));
