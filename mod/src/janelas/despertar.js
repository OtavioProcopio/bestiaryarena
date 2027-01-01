// Janela Despertar: o que falta na conta, em cada criatura, e as seladas que você já tem. O bot só recomenda, nunca desperta nem injeta.
import { floorName, reached } from '../batalha/andares.js';
import { button, closeWindow, confirmAction, face, make, openPanel } from './base.js';
import { sendToPlan } from './plano.js';
import { card, reading } from './cartao.js';
import { GENE_NAMES } from '../nucleo/constantes.js';
import { big } from '../nucleo/formato.js';
import { genesOf, isGazer, roomName, speciesName } from '../nucleo/jogo.js';
import { runQuick } from '../nucleo/tarefas.js';
import { sealedSpots } from '../objetivos/seladas.js';
import { POINT_GOLD, awakenList, injections, sealedFor, usableRunes, useRunes } from '../roteiro/despertar.js';
import { UPGRADES } from '../roteiro/loja.js';

const NEEDED = [['floors', 'Andares'], ['mountainFortress', 'Forte da Montanha'], ['mountainFortressB', 'Despertar'], ['doctor', 'Dr. Mefistófeles']];
const toPlan = (step) => { closeWindow('awaken'); sendToPlan([step]); };
const withFace = (row, m) => { row.replaceChild(face(m.gameId, genesOf(m), m.shiny), row.firstChild); return row; };

function sealedLine(gameId) {
  const mine = sealedFor(gameId);
  if (mine.length) {
    const own = mine.filter((s) => !isGazer(s));
    const best = own.sort((a, b) => genesOf(b) - genesOf(a))[0];
    return best ? 'você tem ' + own.length + ' selada(s), a melhor com ' + genesOf(best) + '%, e usar essa custa ' + big(genesOf(best) * POINT_GOLD) + ' de gold' : 'você não tem selada dela, mas tem Gazer, que serve';
  }
  const [spot] = sealedSpots(gameId);
  return 'falta uma selada' + (spot ? ', que cai em ' + roomName(spot.room.id) + (reached(spot.room.id) >= 0 ? ' (você já venceu até o ' + floorName(reached(spot.room.id)) + ')' : '') : '');
}

// O que falta em pedaços curtos: verde é o que já tem. O detalhe aparece ao tocar ou passar o mouse.
function pieces(list) {
  const box = make('div', 'needs');
  for (const [ok, text, detail] of list) { const i = make('i', ok ? 'ok' : '', (ok ? '✓ ' : '') + text); if (detail) i.title = detail; box.append(i); }
  return box;
}

function target(x) {
  const { m } = x;
  const runes = usableRunes(x);
  const has = sealedFor(m.gameId).length > 0;
  const ready = !x.runes.length && !x.xp && x.tier === 4;
  const acts = make('div', 'acts');
  if (runes.length) acts.append(button('btn', null, 'Usar runas', () => confirmAction('Usar runas', 'As runas são gastas nesta criatura. Não dá para desfazer.', runes.map((r) => r.amount + ' runa(s) de ' + GENE_NAMES[r.gene]), 'Usar', () => { closeWindow('awaken'); runQuick('Runas', (mine) => useRunes(m.id, mine)).then(openAwaken); })));
  if (x.xp || x.tier < 4) acts.append(button('btn', null, 'Masterizar', () => toPlan({ do: 'masterizar', who: [m.id] })));
  if (!has && sealedSpots(m.gameId).length) acts.append(button('btn', null, 'Farmar selada', () => toPlan({ do: 'selada', game: m.gameId })));
  const row = withFace(card('star-tier-awaken', speciesName(m) + ' ' + genesOf(m) + '%' + (ready && has ? ': PRONTA para despertar' : ''), sealedLine(m.gameId)[0].toUpperCase() + sealedLine(m.gameId).slice(1) + '.'), m);
  const text = row.children[1];
  text.children[0].after(pieces([
    [x.tier === 4, 'tier ' + x.tier + '/4'],
    [!x.xp, x.xp ? big(x.xp) + ' XP' : 'nível 50'],
    ...(x.runes.length ? x.runes.map((r) => [false, GENE_NAMES[r.gene] + ' ' + r.have + '/' + r.need, 'Runas de ' + GENE_NAMES[r.gene]]) : [[true, 'genes']])
  ]));
  if (acts.children.length) text.append(acts);
  return row;
}

function awakened({ m, missing, options }) {
  const [best] = options;
  const acts = !best && sealedSpots(m.gameId).length ? button('btn', null, 'Farmar selada', () => toPlan({ do: 'selada', game: m.gameId })) : null;
  return withFace(card('star-tier-awaken', speciesName(m) + ' despertada, ' + genesOf(m) + '%', 'Falta ' + missing.map((x) => GENE_NAMES[x.gene] + ' ' + x.need).join(', ') + '. ' +
    (best ? 'Injete ' + (isGazer(best.s) ? 'o ' + speciesName(best.s) : 'a selada de ' + genesOf(best.s) + '%') + ' no Dr. Mefistófeles: +' + best.gain + ' pontos por ' + big(best.gain * POINT_GOLD) + ' de gold.' : 'Nenhuma selada sua melhora os genes dela.'), acts), m);
}

export function openAwaken() {
  const all = reading('Despertar', () => ({ list: awakenList(), done: injections() }));
  if (!all) return;
  openPanel('awaken', 'Despertar e seladas', (body) => {
    const account = pieces(NEEDED.map(([id, text]) => { const u = UPGRADES.find((x) => x.id === id); return [u.have(), text + (u.have() ? '' : ': ' + big(u.price) + ' de gold')]; }));
    account.classList.add('account');
    const box = make('div', 'list steps');
    box.append(...all.done.map(awakened), ...all.list.slice(0, 12).map(target));
    body.append(make('p', '', 'Passa do nível 50 quem tem tier 4, genes completos e uma selada da espécie ou um Gazer. O bot só mostra: quem desperta é você.'), account, box);
  });
}
