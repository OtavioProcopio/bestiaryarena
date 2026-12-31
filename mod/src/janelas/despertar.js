// Janela Despertar: o que falta na conta, em cada criatura, e as seladas que você já tem. O bot só recomenda, nunca desperta nem injeta.
import { RED, floorName, reached } from '../batalha/andares.js';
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

const NEEDED = [['floors', 'Andares, para as seladas caírem (do ' + floorName(RED) + ' para cima)'], ['mountainFortress', 'Forte da Montanha'], ['mountainFortressB', 'Despertar'], ['doctor', 'Dr. Mefistófeles, para completar os genes depois']];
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

function target(x) {
  const { m } = x;
  const runes = usableRunes(x);
  const has = sealedFor(m.gameId).length > 0;
  const ready = !x.runes.length && !x.xp && x.tier === 4;
  const acts = make('div', 'acts');
  if (runes.length) acts.append(button('btn', null, 'Usar runas', () => confirmAction('Usar runas', 'As runas são gastas nesta criatura. Não dá para desfazer.', runes.map((r) => r.amount + ' runa(s) de ' + GENE_NAMES[r.gene]), 'Usar', () => { closeWindow('awaken'); runQuick('Runas', (mine) => useRunes(m.id, mine)).then(openAwaken); })));
  if (x.xp || x.tier < 4) acts.append(button('btn', null, 'Masterizar', () => toPlan({ do: 'masterizar', who: [m.id] })));
  if (!has && sealedSpots(m.gameId).length) acts.append(button('btn', null, 'Farmar selada', () => toPlan({ do: 'selada', game: m.gameId })));
  return withFace(card('star-tier-awaken', speciesName(m) + ' ' + genesOf(m) + '%, tier ' + x.tier + (ready && has ? ': PRONTA para despertar' : ''), [
    x.runes.length ? 'Runas: ' + x.runes.map((r) => GENE_NAMES[r.gene] + ' ' + r.need + ' (tem ' + r.have + ')').join(', ') : 'Genes completos',
    x.xp ? big(x.xp) + ' de XP até o nível 50' : 'nível 50',
    sealedLine(m.gameId)
  ].join('. ') + '.', acts.children.length ? acts : null), m);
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
    const account = make('div', 'list');
    account.append(make('div', 'head', 'Na conta'), ...NEEDED.map(([id, text]) => {
      const u = UPGRADES.find((x) => x.id === id);
      return make('div', '', u.have() ? '✓ ' + text : '○ ' + text + ': falta comprar, ' + big(u.price) + ' de gold');
    }));
    const box = make('div', 'list steps');
    box.append(...all.done.map(awakened), ...all.list.slice(0, 12).map(target));
    body.append(make('p', '', 'Para passar do nível 50: tier 4 no nível 50, os 5 genes em 20 e uma criatura SELADA da mesma espécie, ou um Gazer. Shiny não entra nisso. Os genes caem para os da selada e voltam com outras seladas no Dr. Mefistófeles. O bot não desperta nem injeta sozinho, e nunca vende selada nem Gazer.'), account, box);
  });
}
