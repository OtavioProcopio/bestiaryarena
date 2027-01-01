// Aba Criaturas: uma linha por criatura, com o que falta para ela evoluir e o que dá para fazer agora.
import { button, face, goTab, ico, make } from './base.js';
import { setHunt } from './cacar.js';
import { openAwaken } from './despertar.js';
import { openDice } from './dados-stats.js';
import { sendToPlan } from './plano.js';
import { dropSpots } from '../historico/chances.js';
import { cfg, saveConfig } from '../nucleo/config.js';
import { RARITY_NAMES } from '../nucleo/constantes.js';
import { shortExp } from '../nucleo/formato.js';
import { notify } from '../nucleo/avisos.js';
import { genesOf, inDaycareNow, player, rarityOf, roomName, speciesName } from '../nucleo/jogo.js';
import { plan } from '../plano/plano.js';
import { closedText } from '../treino/copias.js';
import { masteryList, planOf } from '../treino/maestria.js';

const SHOW = [['evoluindo', 'up', 'Evoluindo'], ['prontas', 'star-tier-4', 'Tier 4 completo']];
let open = ''; // criatura aberta
let words = '';
let page = null;
let drawn = '';

// Shiny primeiro, depois a cor, depois quem falta menos.
const order = (a, b) => Number(!!b.m.shiny) - Number(!!a.m.shiny) || rarityOf(genesOf(b.m)) - rarityOf(genesOf(a.m)) || Number(!!b.x?.ready) - Number(!!a.x?.ready) || (a.x?.effort ?? 0) - (b.x?.effort ?? 0) || genesOf(b.m) - genesOf(a.m);
function rows() {
  const find = (m) => (speciesName(m) + (m.shiny ? ' shiny' : '')).toLowerCase().includes(words.trim().toLowerCase());
  const plans = masteryList({ shinies: true });
  const seen = new Set(plans.map((x) => x.m.id));
  const list = cfg.herdShow === 'prontas'
    ? player().monsters.filter((m) => !seen.has(m.id) && (m.tier ?? 0) >= 4 && genesOf(m) !== null).map((m) => ({ m, x: null }))
    : plans.map((x) => ({ m: x.m, x }));
  return list.filter(({ m }) => find(m)).sort(order);
}
const levelOf = (m) => globalThis.state.utils.expToCurrentLevel(m.exp);

function acts({ m, x }) {
  const box = make('div', 'acts2');
  const spots = dropSpots(m.gameId).filter((s) => s.open);
  const queue = (icon, label, step) => button('btn', icon, label, () => { open = ''; sendToPlan([step]); });
  if (x?.expLeft) box.append(button('btn go', 'fight', 'Upar agora', () => { setHunt({ room: x.missing ? spots[0]?.room.id : '', creature: m.id }); goTab('cacar'); }));
  if (spots.length && (!x || x.missing)) box.append(button('btn' + (x?.expLeft ? '' : ' go'), 'fight', 'Caçar cópias', () => { setHunt({ species: m.gameId }); goTab('cacar'); }));
  if (x) box.append(queue('star-tier-4', 'Masterizar (fila)', { do: 'masterizar', who: [m.id] }));
  if (x?.expLeft) box.append(queue('up', 'Upar (fila)', { do: 'upar', who: [m.id] }));
  if (!x && (m.tier ?? 0) === 4) box.append(button('btn', 'star-tier-awaken', 'Despertar', openAwaken));
  box.append(button('btn', 'mini-dicemanipulator', 'Stats', () => openDice(m.id)));
  const where = make('p', 'hint', spots.length ? 'Cai em ' + spots.slice(0, 3).map((s) => roomName(s.room.id)).join(', ') + '.' : 'Nenhum mapa aberto dá mais dela.' + closedText(m.gameId));
  const more = make('div', 'more3');
  more.append(where, box);
  return more;
}
function rowOf({ m, x }) {
  const card = make('div', 'hr' + (open === m.id ? ' open' : ''));
  const line = make('button', 'hline', null, () => { open = open === m.id ? '' : m.id; notify('mudou'); });
  line.setAttribute('aria-expanded', String(open === m.id));
  const text = make('span', 'grow');
  const name = make('b', '', speciesName(m) + (m.shiny ? ' shiny' : ''));
  const inPlan = plan.steps.some((s) => s.who.includes(m.id));
  if (inPlan) name.append(make('em', 'badge', 'na fila'));
  if (inDaycareNow(m.id)) name.append(make('em', 'badge', 'na creche'));
  const chips = make('span', 'needs');
  const chip = (icon, label, ok) => { const c = make('i', ok ? 'ok' : ''); c.append(ico(icon), (ok ? '✓ ' : '') + label); chips.append(c); };
  if (x) {
    chip('up', x.expLeft ? 'nível ' + x.level + ' de ' + x.cap + ' (' + shortExp(x.expLeft) + ' XP)' : 'nível ' + x.cap, !x.expLeft);
    if (x.need) chip('creature', x.need - x.missing + ' de ' + x.need + ' ' + RARITY_NAMES[x.rarity] + (x.need > 1 ? 's' : ''), !x.missing);
  } else chip('star-tier-4', (m.tier ?? 0) >= 5 ? 'despertada' : 'completa, nível ' + levelOf(m), true);
  text.append(name, chips);
  line.append(face(m.gameId, genesOf(m), m.shiny), text, make('small', '', genesOf(m) + '%\ntier ' + (m.tier ?? 0)));
  card.append(line);
  if (x?.ready) card.classList.add('ready');
  if (open === m.id) card.append(acts({ m, x: x && planOf(m.id) }));
  return card;
}

export function herdPage() {
  page = make('div', 'page');
  const row = make('div', 'find');
  const pills = make('div', 'chips');
  for (const [key, icon, name] of SHOW) {
    const b = button('chip', icon, name, () => { cfg.herdShow = key; saveConfig(); open = ''; notify('mudou'); });
    b.dataset.key = key;
    pills.append(b);
  }
  const find = make('input');
  Object.assign(find, { type: 'search', placeholder: 'Procurar', value: words, ariaLabel: 'Procurar criatura' });
  find.addEventListener('input', () => { words = find.value; drawHerd(); });
  row.append(find);
  page.append(pills, row, make('div', 'herd'));
  drawn = '';
  return page;
}
export function drawHerd() {
  if (!page?.isConnected || !player()) return;
  const box = page.querySelector('.herd');
  let list;
  try { list = rows(); } catch (_) { return box.replaceChildren(make('p', 'empty', 'Não consegui ler as suas criaturas agora.')); }
  const sign = JSON.stringify([list.map(({ m, x }) => [m.id, m.exp, m.tier, x?.missing, inDaycareNow(m.id)]), plan.steps.flatMap((s) => s.who), open, cfg.herdShow, words]);
  if (sign === drawn) return;
  drawn = sign;
  for (const b of page.querySelectorAll('.chips .chip')) b.setAttribute('aria-checked', String(b.dataset.key === cfg.herdShow));
  box.replaceChildren(...(list.length ? list.map(rowOf) : [make('p', 'empty', words ? 'Nada com esse nome.' : 'Nenhuma aqui ainda.')]));
}
