// Notas de times e respostas de procuras, guardadas no navegador: o que já foi calculado não é calculado de novo.
import { STORE_KEY } from '../nucleo/constantes.js';

const NOTES = STORE_KEY + '-notas';
const SEARCHES = STORE_KEY + '-buscas';
const MOST_NOTES = 600;
const MOST_SEARCHES = 80;
const SURE = 0.9; // um time com esta nota só melhora quando sobe de nível: a nota continua valendo
const GROWN = 3; // com nota menor, só vale lutar de novo quando o time somar estes níveis a mais
const AGAIN = 2 * 3600000; // procura que não achou time bom: depois disto vale tentar mais

// Chave curta (cyrb53): as inteiras encheriam o armazenamento.
function short(text) {
  let [a, b] = [0xdeadbeef, 0x41c6ce57];
  for (let i = 0; i < text.length; i++) { const c = text.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
}

// Tudo vale para uma versão do jogo: atualizou, as contas recomeçam.
function shelf(name, most) {
  let map = null;
  let timer = null;
  const version = () => String(globalThis.state?.GAME_VERSION ?? '');
  const open = () => {
    if (map) return map;
    try { const x = JSON.parse(localStorage.getItem(name)); map = new Map(x?.v === version() ? x.list : []); } catch (_) { map = new Map(); }
    return map;
  };
  const save = () => { timer = null; try { localStorage.setItem(name, JSON.stringify({ v: version(), list: [...map] })); } catch (_) { /* sem espaço: só não lembra */ } };
  return {
    get: (key) => open().get(short(key)),
    set(key, value) {
      const id = short(key);
      open().delete(id); // o mais novo fica no fim
      map.set(id, value);
      for (const old of map.keys()) { if (map.size <= most) break; map.delete(old); }
      timer ??= setTimeout(save, 400);
    },
    clear() { clearTimeout(timer); timer = null; map = new Map(); try { localStorage.removeItem(name); } catch (_) { /* sem acesso */ } }
  };
}
const notes = shelf(NOTES, MOST_NOTES);
const searches = shelf(SEARCHES, MOST_SEARCHES);

// A nota deste time, se ainda vale. now: [nível, tier, genes] de cada um. min: nota que parou no meio só serve para dizer que não chega nele.
export function noteOf(key, { now, fights, min }) {
  const x = notes.get(key);
  if (!x || x.at.length !== now.length) return null;
  if (x.min === undefined ? x.n < fights : min < x.min) return null;
  const pairs = now.map((n, i) => [n, x.at[i]]);
  if (pairs.some(([n, o]) => n.some((v, j) => v < o[j]))) return null;
  if (x.min === undefined && x.won >= SURE) return x;
  return pairs.every(([n, o]) => n[1] === o[1] && n[2] === o[2]) && pairs.reduce((sum, [n, o]) => sum + n[0] - o[0], 0) < GROWN ? x : null;
}
export const keepNote = (key, note) => notes.set(key, note);

// As formações de uma procura já feita: { teams, fresh }. fresh: foi há pouco e a conta não cresceu (weakest: força mínima na época), nem vale tentar melhorar.
export function searchOf(key, weakest) { const x = searches.get(key); return x ? { teams: x.teams, fresh: Date.now() - x.em < AGAIN && x.p > weakest } : null; }
export const keepSearch = (key, teams, p) => { if (teams.length) searches.set(key, { teams, p, em: Date.now() }); };
export function forgetNotes() { notes.clear(); searches.clear(); }
