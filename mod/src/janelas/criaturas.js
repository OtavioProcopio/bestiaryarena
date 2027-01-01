// Aba Criaturas: uma linha por criatura, com o que falta para ela evoluir e o que dá para fazer agora.
import { button, face, goTab, ico, make } from './base.js';
import { setHunt } from './cacar.js';
import { openAwaken } from './despertar.js';
import { openDice } from './dados-stats.js';
import { say, sendToPlan, swapMain } from './plano.js';
import { dropSpots } from '../historico/chances.js';
import { cfg, saveConfig } from '../nucleo/config.js';
import { RARITY_NAMES } from '../nucleo/constantes.js';
import { shortExp } from '../nucleo/formato.js';
import { notify } from '../nucleo/avisos.js';
import { genesOf, inDaycareNow, player, rarityOf, roomName, speciesName } from '../nucleo/jogo.js';
import { plan } from '../plano/plano.js';
import { closedText } from '../treino/copias.js';
import { taskState } from '../roteiro/caca.js';
import { backTo, chosenMain, isMain, isSpare, mainsNow, setMain, setSpare } from '../nucleo/principais.js';
import { betterOf, copiesOf, copiesToTop, masteryList, planOf } from '../treino/maestria.js';

const SHOW = [['evoluindo', 'up', 'Evoluindo'], ['prontas', 'star-tier-4', 'Tier 4 completo']];
let open = ''; // criatura aberta
let words = '';
let page = null;
let drawn = '';
let task = null; // a task de caça de agora

// Shiny primeiro, depois a cor, depois quem falta menos.
const order = (a, b) => Number(!!b.m.shiny) - Number(!!a.m.shiny) || rarityOf(genesOf(b.m)) - rarityOf(genesOf(a.m)) || Number(!!b.x?.ready) - Number(!!a.x?.ready) || (a.x?.effort ?? 0) - (b.x?.effort ?? 0) || genesOf(b.m) - genesOf(a.m);
function rows() {
  const find = (m) => (speciesName(m) + (m.shiny ? ' shiny' : '')).toLowerCase().includes(words.trim().toLowerCase());
  const plans = masteryList({ shinies: true });
  const seen = new Set(plans.map((x) => x.m.id));
  try { task = taskState(); } catch (_) { task = null; }
  if (task && (!task.gameId || task.done)) task = null;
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
  more.append(where, box, ...siblings(m, x));
  return more;
}
// As outras da mesma espécie: qual é a principal é escolha sua, e a treinada só vira cópia se você deixar.
function pickMain(m) {
  const was = mainsNow();
  const old = masteryList().find((x) => x.m.gameId === m.gameId)?.m ?? player().monsters.filter((x) => x.gameId === m.gameId && x.id !== m.id).sort((a, b) => (b.tier ?? 0) - (a.tier ?? 0) || b.exp - a.exp)[0];
  setMain(m);
  const undoQueue = old ? swapMain(old.id, m.id) : () => {};
  open = m.id;
  cfg.herdShow = 'evoluindo';
  saveConfig();
  say(speciesName(m) + ' de ' + genesOf(m) + '% agora é a principal. O bot evolui ela.', () => { backTo(was); undoQueue(); notify('mudou'); });
  notify('mudou');
}
const MOST = 8;
function siblings(m, x) {
  const others = player().monsters.filter((y) => y.gameId === m.gameId && y.id !== m.id && !((y.tier ?? 0) > 4) && genesOf(y) !== null).sort((a, b) => genesOf(b) - genesOf(a) || b.exp - a.exp);
  if (!others.length) return [];
  const box = make('div', 'twins');
  box.append(make('h4', '', 'Outras ' + others.length + ' desta espécie'));
  const better = betterOf(m);
  if (better) {
    const y = planOf(better.id);
    box.append(make('p', 'hint good', 'A de ' + genesOf(better) + '% é melhor para o longo prazo: faltam ' + (100 - genesOf(better)) + ' ponto(s) de gene para despertar, contra ' + (100 - genesOf(m)) + ' desta. Em troca, ' + (y ? 'faltam ' + shortExp(Math.max(0, globalThis.state.utils.expAtLevel(50) - better.exp)) + ' de XP e ' + copiesToTop(y) + ' cópia(s) até o tier 4 nível 50.' : 'ela recomeça de trás.')));
  }
  const fits = (y) => x && x.tier <= rarityOf(genesOf(y)) - 2; // a cor diz em que subida ela serve
  for (const y of others.slice(0, MOST)) {
    const row = make('div', 'twin');
    const text = make('span', 'grow', genesOf(y) + '% · nível ' + levelOf(y) + ' · tier ' + (y.tier ?? 0) + (y.shiny ? ' · shiny' : '') + (y.locked ? ' · trancada' : ''));
    row.append(face(y.gameId, genesOf(y), y.shiny), text, button('btn' + (better?.id === y.id ? ' go' : ''), null, 'Tornar principal', () => pickMain(y)));
    const free = copiesOf(m, rarityOf(genesOf(y))).some((c) => c.id === y.id);
    if (fits(y) && !y.shiny && !y.locked && !y.equipId && (isSpare(y) || !free)) {
      const label = make('label', 'ban');
      const check = make('input');
      Object.assign(check, { type: 'checkbox', checked: isSpare(y), name: 'gastar' });
      check.addEventListener('change', () => { setSpare(y.id, check.checked); notify('mudou'); });
      const at = rarityOf(genesOf(y)) - 2;
      label.append(check, make('span', '', 'Pode gastar como cópia na subida do tier ' + at + ' para o ' + (at + 1) + '. Ela some, com nível e tudo.'));
      row.append(label);
    }
    box.append(row);
  }
  if (others.length > MOST) box.append(make('p', 'hint', 'Mais ' + (others.length - MOST) + ' com genes menores.'));
  if (chosenMain(m.gameId)) box.append(make('button', 'link', 'Deixar o bot escolher a principal', () => { const was = mainsNow(); backTo({ ...was, mains: was.mains.split(',').filter((z) => z.split('=')[0] !== String(m.gameId)).join(',') }); notify('mudou'); }));
  return [box];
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
  if (betterOf(m)) name.append(make('em', 'badge warn', 'há uma melhor: ' + genesOf(betterOf(m)) + '%'));
  if (isMain(m)) name.append(make('em', 'badge', 'você escolheu'));
  if (task?.gameId === m.gameId) name.append(make('em', 'badge', 'task ' + task.kills + '/' + task.need));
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
  const sign = JSON.stringify([list.map(({ m, x }) => [m.id, m.exp, m.tier, x?.missing, inDaycareNow(m.id)]), plan.steps.flatMap((s) => s.who), open, cfg.herdShow, words, cfg.mains, cfg.spares, task?.kills, player().monsters.length]);
  if (sign === drawn) return;
  drawn = sign;
  for (const b of page.querySelectorAll('.chips .chip')) b.setAttribute('aria-checked', String(b.dataset.key === cfg.herdShow));
  box.replaceChildren(...(list.length ? list.map(rowOf) : [make('p', 'empty', words ? 'Nada com esse nome.' : 'Nenhuma aqui ainda.')]));
}
