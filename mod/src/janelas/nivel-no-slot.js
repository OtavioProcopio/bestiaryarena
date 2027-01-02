// Ao lado do nível, no slot do próprio jogo, quanto falta para o próximo: a porcentagem já feita.
// Só escreve um atributo no slot, e o estilo mostra o texto. Nada do jogo é trocado de lugar.
import { cfg } from '../nucleo/config.js';
import { LEVEL_CAPS } from '../nucleo/constantes.js';
import { player } from '../nucleo/jogo.js';

const NAME = 'data-bbng-xp';
const style = document.createElement('style');
style.textContent = `.container-slot [${NAME}]::after { content: attr(${NAME}); margin-bottom: 1px; font: bold 8px/1 Arial, sans-serif; letter-spacing: -0.4px; color: #ffd75e; text-shadow: 1px 0 #000, -1px 0 #000, 0 1px #000, 0 -1px #000; }`;

const percentOf = (m) => {
  const { expToCurrentLevel, expAtLevel } = globalThis.state.utils;
  const level = expToCurrentLevel(m.exp);
  const base = expAtLevel(level);
  const size = expAtLevel(level + 1) - base;
  // No máximo do tier não há próximo nível.
  if (level >= (LEVEL_CAPS[m.tier ?? 0] ?? 50) || !(size > 0)) return { level, text: '' };
  return { level, text: Math.min(99, Math.max(0, Math.floor((m.exp - base) / size * 100))) + '%' };
};

// O slot não diz de quem é. O componente que o desenhou diz: pela chave da lista ou pelo que recebeu.
function ownerOf(slot, byId, level) {
  const key = Object.keys(slot).find((k) => k.startsWith('__reactFiber$'));
  let drawn = null;
  for (let f = slot[key], i = 0; f && i < 14; f = f.return, i++) {
    const p = f.memoizedProps ?? {};
    if (!drawn && p.gameId != null && 'counter' in p) drawn = p;
    for (const id of [f.key, p.monsterId, p.databaseId, p.monster?.id ?? p.monster, p.id]) {
      const m = (typeof id === 'string' || typeof id === 'number') && byId.get(String(id));
      if (m && m.level === level) return m;
    }
  }
  if (!drawn) return null;
  // Sem a identidade, só vale se todas as parecidas derem a mesma porcentagem. Na dúvida, não mostra.
  const like = [...byId.values()].filter(({ m, level: l }) => m.gameId === drawn.gameId && l === level && (m.tier ?? 0) === (drawn.stars ?? 0) && !!m.shiny === !!drawn.shiny);
  return like.length && like.every((x) => x.text === like[0].text) ? like[0] : null;
}

export function drawLevels() {
  const monsters = cfg.slotPercent ? player()?.monsters : null;
  if (!monsters || !globalThis.state?.utils?.expAtLevel) return clearLevels();
  if (!style.isConnected) document.head.append(style);
  let byId = null;
  for (const slot of document.querySelectorAll('.container-slot')) {
    const place = slot.querySelector(':scope > .bottom-0.left-0');
    const level = Number(place?.querySelector('span')?.firstChild?.textContent);
    if (!(level > 0)) { place?.removeAttribute(NAME); continue; }
    byId ??= new Map(monsters.map((m) => [String(m.id), { m, ...percentOf(m) }]));
    const text = ownerOf(slot, byId, level)?.text;
    if (!text) place.removeAttribute(NAME);
    else if (place.getAttribute(NAME) !== text) place.setAttribute(NAME, text);
  }
}
export function clearLevels() {
  style.remove();
  document.querySelectorAll('[' + NAME + ']').forEach((e) => e.removeAttribute(NAME));
}
