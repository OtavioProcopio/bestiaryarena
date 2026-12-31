// Aba Criaturas: a sua coleção em grade. Escolher mostra o que falta e manda para o plano; nada começa daqui.
import { button, face, ico, make } from './base.js';
import { openDice } from './dados-stats.js';
import { cellOf } from './escolher.js';
import { sendToPlan } from './plano.js';
import { dropSpots } from '../historico/chances.js';
import { cfg, saveConfig } from '../nucleo/config.js';
import { pct } from '../nucleo/formato.js';
import { notify } from '../nucleo/avisos.js';
import { genesOf, inDaycareNow, player, roomName, speciesName } from '../nucleo/jogo.js';
import { plan } from '../plano/plano.js';
import { closedText } from '../treino/copias.js';
import { invest, masteryList, missingText, planOf } from '../treino/maestria.js';
import { ranking } from '../treino/ranking.js';

const SHOW = [['vale', 'star-tier-4', 'Vale investir'], ['todas', 'monster-list', 'Todas'], ['faltam', 'creature', 'Que faltam']];
const SORT = [['forca', 'Mais fortes'], ['perto', 'Mais perto de subir'], ['nivel', 'Maior nível'], ['genes', 'Melhores genes'], ['nome', 'Nome']];
let chosen = new Set(); // ids das suas, ou espécies em "Que faltam"
let words = '';
let page = null;
let sheet = null;
let drawn = '';

const levelOf = (m) => globalThis.state.utils.expToCurrentLevel(m.exp);
// A principal de cada espécie, as shiny e as que já estão completas.
function mine() {
  const plans = masteryList({ shinies: true });
  const seen = new Set(plans.map((x) => x.m.id));
  const done = player().monsters.filter((m) => !seen.has(m.id) && (m.tier ?? 0) >= 4 && m.tier !== 5 && genesOf(m) !== null);
  return [...plans.map((x) => ({ m: x.m, x })), ...done.map((m) => ({ m, x: null }))];
}
const text = (m) => 'nv ' + levelOf(m) + ' · T' + (m.tier ?? 0);

function rows() {
  const strong = new Map(ranking().map((x) => [x.gameId, x]));
  const find = (name) => name.toLowerCase().includes(words.trim().toLowerCase());
  if (cfg.herdShow === 'faltam') {
    const have = new Set(player().monsters.map((m) => m.gameId));
    return [...strong.values()].filter((x) => !have.has(x.gameId) && find(x.name)).map((x) => ({ key: x.gameId, node: face(x.gameId, 0), name: x.name, small: 'nº ' + x.place }));
  }
  const inPlan = new Set(plan.steps.flatMap((s) => s.who));
  const power = (m) => strong.get(m.gameId)?.place ?? 999;
  const by = {
    forca: (a, b) => power(a.m) - power(b.m) || b.m.exp - a.m.exp, perto: (a, b) => Number(!a.x) - Number(!b.x) || (a.x?.effort ?? 0) - (b.x?.effort ?? 0),
    nivel: (a, b) => b.m.exp - a.m.exp, genes: (a, b) => genesOf(b.m) - genesOf(a.m), nome: (a, b) => speciesName(a.m).localeCompare(speciesName(b.m))
  }[cfg.herdSort] ?? (() => 0);
  return mine().filter(({ m }) => (cfg.herdShow === 'todas' || invest(m)) && find(speciesName(m))).sort(by)
    .map(({ m, x }) => ({ key: m.id, node: face(m.gameId, genesOf(m), m.shiny), name: speciesName(m), small: text(m), tag: inPlan.has(m.id) ? Object.assign(ico('yes'), { title: 'Está no plano' }) : null, mark: x?.ready ? '▲' : '' }));
}

const clear = () => { chosen = new Set(); };
const act = (icon, label, steps) => button('btn', icon, label, () => { clear(); sendToPlan(steps); });

function drawSheet() {
  const acts = make('div', 'acts2');
  if (cfg.herdShow === 'faltam') {
    const ids = [...chosen];
    if (!ids.length) return [make('p', '', 'As que você ainda não tem, da mais forte para a mais fraca. Toque numa para ver onde cai.')];
    const [id] = ids.slice(-1);
    const spots = dropSpots(id).filter((x) => x.open).slice(0, 3);
    const line = make('div', 'line');
    const about = make('div');
    about.append(make('b', '', speciesName({ gameId: id })), make('p', '', spots.length ? 'Cai em ' + spots.map((x) => roomName(x.room.id) + ' (' + pct(x.chance) + ')').join(', ') + '.' : 'Nenhum mapa aberto dá.' + (closedText(id) || ' Só vem de pergaminho, invasão ou evento.')));
    line.append(face(id, 0), about);
    const hunt = ids.filter((x) => dropSpots(x).some((y) => y.open));
    if (hunt.length) acts.append(act('fight', hunt.length > 1 ? 'Caçar as ' + hunt.length : 'Caçar', hunt.map((game) => ({ do: 'cacar', game, amount: 1 }))));
    return [line, acts];
  }
  const list = [...chosen].map((id) => player().monsters.find((m) => m.id === id)).filter(Boolean);
  if (!list.length) return [make('p', '', 'Toque em uma ou mais. ▲ já pode subir de tier.')];
  const plans = list.map((m) => planOf(m.id)).filter(Boolean);
  const line = make('div', 'line');
  const about = make('div');
  if (list.length === 1) {
    const [m] = list;
    const place = ranking().find((x) => x.gameId === m.gameId)?.place;
    const spots = dropSpots(m.gameId).filter((x) => x.open);
    about.append(make('b', '', speciesName(m) + (m.shiny ? ' shiny' : '') + ' · ' + genesOf(m) + '% de genes'),
      make('p', '', [plans[0] ? missingText(plans[0])[0].toUpperCase() + missingText(plans[0]).slice(1) + '.' : (m.tier ?? 0) >= 5 ? 'Já despertou.' : 'Completa: tier 4, nível 50.', place && 'Nº ' + place + ' do ranking.', spots.length ? 'Cai em ' + spots.length + (spots.length > 1 ? ' mapas seus.' : ' mapa seu.') : 'Nenhum mapa aberto dá mais dela.', inDaycareNow(m.id) && 'Está na creche.'].filter(Boolean).join(' ')));
    line.append(face(m.gameId, genesOf(m), m.shiny), about);
  } else {
    about.append(make('b', '', list.length + ' escolhidas'), make('p', '', 'Upar leva todas num passo só. Masterizar e caçar viram um passo para cada.'));
    line.append(about, make('button', 'link', 'Limpar', () => { clear(); notify('plano'); }));
  }
  const grow = plans.filter((x) => x.expLeft);
  if (grow.length) acts.append(act('up', 'Upar', [{ do: 'upar', who: grow.map((x) => x.m.id) }]));
  if (plans.length) acts.append(act('star-tier-4', 'Masterizar', plans.map((x) => ({ do: 'masterizar', who: [x.m.id] }))));
  const hunt = [...new Set(list.map((m) => m.gameId))].filter((id) => dropSpots(id).some((x) => x.open));
  if (hunt.length) acts.append(act('fight', 'Caçar mais', hunt.map((game) => ({ do: 'cacar', game }))));
  if (list.length === 1) acts.append(button('btn', 'mini-dicemanipulator', 'Stats', () => openDice(list[0].id)));
  return [line, acts];
}

export function herdPage() {
  page = make('div', 'page');
  sheet = make('div', 'sheet');
  const pills = make('div', 'pills');
  for (const [key, icon, name] of SHOW) {
    const b = button('pill', icon, name, () => { cfg.herdShow = key; saveConfig(); clear(); notify('plano'); });
    b.dataset.key = key;
    pills.append(b);
  }
  const row = make('div', 'find');
  const find = make('input');
  Object.assign(find, { type: 'search', placeholder: 'Procurar', value: words, ariaLabel: 'Procurar criatura' });
  find.addEventListener('input', () => { words = find.value; drawHerd(); });
  const sort = make('select');
  sort.name = 'sort';
  for (const [key, name] of SORT) { const o = make('option', '', name); o.value = key; sort.append(o); }
  sort.value = cfg.herdSort;
  sort.addEventListener('change', () => { cfg.herdSort = sort.value; saveConfig(); drawHerd(); });
  row.append(find, sort);
  page.append(pills, row, make('div', 'grid'));
  drawn = '';
  return [page, sheet];
}
export function drawHerd() {
  if (!page?.isConnected || !player()) return;
  let list;
  try { list = rows(); } catch (_) { return page.querySelector('.grid').replaceChildren(make('p', 'off', 'Não consegui ler as suas criaturas agora.')); }
  const sign = JSON.stringify([list.map((c) => [c.key, c.small, !!c.tag, c.mark]), [...chosen], cfg.herdShow, words]);
  if (sign === drawn) return;
  drawn = sign;
  for (const b of page.querySelectorAll('.pill')) b.setAttribute('aria-pressed', String(b.dataset.key === cfg.herdShow));
  page.querySelector('select').hidden = cfg.herdShow === 'faltam';
  const pick = (key) => { if (!chosen.delete(key)) chosen.add(key); drawHerd(); };
  page.querySelector('.grid').replaceChildren(...(list.length ? list.map((c) => cellOf({ ...c, on: chosen.has(c.key) }, pick)) : [make('p', 'off', words ? 'Nada com esse nome.' : 'Nenhuma aqui. Veja em Todas.')]));
  sheet.replaceChildren(...drawSheet());
}
