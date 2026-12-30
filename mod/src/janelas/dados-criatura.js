// Aba "Uma criatura" de Rodar stats: mostra os 5 genes, o que cada dado vai rolar e o que saiu,
// e continua na mesma criatura para rodar de novo.
import { bestRoll, canRoll, dicePower, rollSingle, rollUntil } from '../inventario/dados-stats.js';
import { button, confirmAction, creatureLine, face, ico, make } from './base.js';
import { cfg } from '../nucleo/config.js';
import { DICE_NAMES, GENES, GENE_ICONS, GENE_NAMES } from '../nucleo/constantes.js';
import { estado } from '../nucleo/estado.js';
import { pct } from '../nucleo/formato.js';
import { genesOf, player, speciesName, stock } from '../nucleo/jogo.js';
import { log } from '../nucleo/registro.js';
import { runQuick } from '../nucleo/tarefas.js';

const have = (tier) => stock('diceManipulator' + tier);
const signed = (n) => (n > 0 ? '+' + n : String(n));
const tone = (n) => (n > 0 ? 'up' : n < 0 ? 'down' : 'off');
const last = { id: null, tier: null }; // continua de onde parou ao reabrir a janela

export function oneCreature(selected) {
  const pick = make('select', 'pick');
  const hero = make('div', 'hero');
  const dice = make('div', 'dice');
  const genes = make('div', 'genes');
  const result = make('div', 'result');
  const info = make('p');
  const goal = make('input');
  Object.assign(goal, { type: 'number', min: 1, max: 100, name: 'diceGoal' });
  const rolls = make('div', 'list rolls');
  const one = button('btn go', 'mini-dicemanipulator', 'Rodar 1 dado', () => ask(false));
  const many = button('btn', 'autoplay', 'Rodar até chegar', () => ask(true));
  const stop = make('button', 'btn stop', 'Parar', () => { stopping = true; });

  let tier = 5;
  let chosen = []; // genes que este dado vai rolar
  let manual = false; // você trocou os genes à mão; senão, o dado sempre vai nos mais baixos do momento
  let delta = null; // o que mudou no último dado
  let rolling = false;
  let stopping = false;
  let number = 0;
  let agreed = false; // já aceitou, para esta criatura, que não dá para voltar

  const current = () => player().monsters.find((m) => String(m.id) === pick.value);
  const weakest = (m) => [...GENES].sort((a, b) => m[a] - m[b]).slice(0, dicePower(tier));

  function fillPick(wanted) {
    const inCare = new Set(player().daycareSlots?.map((d) => String(d?.monsterId)));
    const all = player().monsters.filter((m) => canRoll(m) && !inCare.has(String(m.id))).sort((a, b) => speciesName(a).localeCompare(speciesName(b)) || genesOf(b) - genesOf(a));
    pick.replaceChildren(...all.map((m) => { const o = make('option', '', speciesName(m) + ' nv ' + globalThis.state.utils.expToCurrentLevel(m.exp) + ' (' + genesOf(m) + '%)'); o.value = m.id; return o; }));
    if (all.some((m) => String(m.id) === String(wanted))) pick.value = wanted;
  }

  function draw() {
    const m = current();
    for (const x of [dice, genes, result, info, goal.parentNode, one, many, stop, rolls]) x.hidden = !m;
    if (!m) { hero.replaceChildren(make('p', '', 'Nenhuma criatura para rolar agora. Travadas, shinies, despertadas, na creche ou já em 100% ficam de fora.')); return; }
    if (!manual) chosen = weakest(m);
    const total = genesOf(m);
    const text = make('div');
    text.append(make('b', '', speciesName(m)), make('p', '', 'Genes: ' + total + '%'));
    hero.replaceChildren(face(m.gameId, total, m.shiny), text);

    dice.replaceChildren(...[1, 2, 3, 4, 5].map((t) => {
      const b = make('button', '', null, () => { tier = last.tier = t; manual = false; draw(); });
      b.append(make('b', '', DICE_NAMES[t]), 'roda ' + dicePower(t) + (t < 5 ? ' genes' : ' gene'), make('br'), 'tem ' + have(t));
      b.setAttribute('aria-pressed', String(t === tier));
      b.disabled = rolling || !have(t);
      return b;
    }));

    genes.replaceChildren(...GENES.map((g) => {
      const on = chosen.includes(g);
      const row = make('button', 'gene', null, () => toggle(g));
      row.setAttribute('aria-pressed', String(on));
      row.disabled = rolling;
      row.dataset.gene = g;
      const meter = make('div', 'meter');
      const fill = make('i');
      fill.style.width = m[g] * 5 + '%';
      meter.append(fill);
      const change = delta && g in delta ? delta[g] : null;
      row.append(ico(GENE_ICONS[g]), GENE_NAMES[g], meter, make('b', '', m[g]), make('span', tone(change), change === null ? '' : signed(change)), make('em', '', on ? 'vai rodar' : ''));
      return row;
    }));

    const missing = dicePower(tier) - chosen.length;
    const step = missing ? null : bestRoll(m, total + 1, 100, [tier], chosen);
    const want = Number(goal.value);
    const reach = missing ? null : bestRoll(m, want, 100, [tier], chosen);
    info.textContent = missing ? 'O dado ' + DICE_NAMES[tier] + ' roda ' + dicePower(tier) + ' gene(s). ' + (missing > 0 ? 'Marque mais ' + missing + '.' : 'Desmarque ' + -missing + '.')
      : !have(tier) ? 'Acabaram os dados ' + DICE_NAMES[tier] + '. Escolha outro.'
      : 'Neste dado: ' + pct(step?.better ?? 0) + ' de melhorar' + (total >= want ? '. A meta de ' + want + '% já foi alcançada.' : reach ? ', ' + pct(reach.chance) + ' de chegar em ' + want + '%.' : '. Com estes genes não dá para chegar em ' + want + '%.') + ' O resultado novo sempre fica, mesmo pior.';
    pick.disabled = goal.disabled = rolling;
    one.disabled = rolling || !!missing || !have(tier);
    many.disabled = one.disabled || !reach || total >= want;
    stop.hidden = !rolling;
    one.hidden = many.hidden = rolling;
  }

  // Marcar um gene a mais tira o mais alto dos que estavam marcados, para a conta do dado fechar.
  function toggle(g) {
    const m = current();
    if (!m) return restart();
    manual = true;
    if (chosen.includes(g)) chosen = chosen.filter((x) => x !== g);
    else {
      if (chosen.length >= dicePower(tier)) chosen = [...chosen].sort((a, b) => m[a] - m[b]).slice(0, dicePower(tier) - 1);
      chosen = [...chosen, g];
    }
    draw();
  }

  function restart() {
    if (!current()) fillPick(pick.value);
    const m = current();
    last.id = m?.id ?? null;
    delta = null;
    manual = agreed = false;
    number = 0;
    rolls.replaceChildren(make('div', 'off', 'Cada dado que você rodar aparece aqui.'));
    result.className = 'result';
    result.textContent = 'Clique num gene para trocar qual vai rodar.';
    if (m) {
      if (!have(tier)) tier = [5, 4, 3, 2, 1].find(have) ?? 5;
      goal.value = Math.min(100, genesOf(m) + 5);
    }
    draw();
  }

  function ask(until) {
    const m = current();
    if (!m) return restart();
    const want = Number(goal.value);
    if (until && (!Number.isInteger(want) || want > 100)) return log('Escolha uma meta de genes de 1 a 100.', 'warn');
    if (!until && agreed) return roll(m.id, false);
    const which = chosen.map((g) => GENE_NAMES[g]).join(', ');
    confirmAction('Rodar stats', until
      ? speciesName(m) + ' tem ' + genesOf(m) + '%. Vou rodar ' + (manual ? which : dicePower(tier) < 5 ? 'sempre os genes mais baixos' : 'todos os genes') + ' até ' + want + '% ou mais, só com dados ' + DICE_NAMES[tier] + ', no máximo ' + Math.min(cfg.diceMax, have(tier)) + '. ATENÇÃO: cada dado troca os genes na hora, e não dá para voltar. Se os dados acabarem antes, ela pode ficar pior do que está.'
      : 'Vou rodar ' + which + ' de ' + speciesName(m) + ' com 1 dado ' + DICE_NAMES[tier] + '. ATENÇÃO: o resultado novo sempre fica, mesmo pior, e não dá para voltar. Não pergunto de novo enquanto você estiver nesta criatura.',
    [creatureLine(m, GENES.map((g) => GENE_NAMES[g] + ' ' + m[g]).join(', '))], 'Rodar', () => { agreed = true; roll(m.id, until); });
  }

  function showRoll({ before, after, tier: used, stats }) {
    const from = genesOf(before);
    const to = genesOf(after);
    delta = Object.fromEntries(stats.map((g) => [g, after[g] - before[g]]));
    result.className = 'result ' + (to > from ? 'good' : to < from ? 'bad' : '');
    result.replaceChildren(make('b', tone(to - from), to > from ? 'Melhorou ' : to < from ? 'Piorou ' : 'Ficou igual '), from + '% para ' + to + '% (' + signed(to - from) + ')');
    if (!number) rolls.replaceChildren();
    const line = make('div', tone(to - from), ++number + '. ' + DICE_NAMES[used] + ': ' + from + '% para ' + to + '%. ' + stats.map((g) => GENE_NAMES[g] + ' ' + before[g] + ' para ' + after[g]).join(', '));
    rolls.prepend(line);
    draw();
  }

  async function roll(id, until) {
    if (rolling || String(id) !== pick.value) return;
    rolling = true;
    stopping = false;
    estado.handRolled.add(String(id));
    draw();
    const dado = tier;
    const from = genesOf(current());
    let used = 0;
    const got = (x) => { used++; showRoll(x); };
    const ok = await runQuick('Dados', async (mine) => {
      if (!until) {
        got(await rollSingle(id, dado, [...chosen], mine));
        return log(speciesName(current()) + ': ' + result.textContent + ' com 1 dado ' + DICE_NAMES[dado] + '.', genesOf(current()) > from ? 'good' : 'warn');
      }
      const r = await rollUntil(id, Number(goal.value), 100, [dado], cfg.diceMax, mine, { chosen: manual ? [...chosen] : undefined, allowed: () => !stopping && stop.isConnected, onRoll: got });
      const why = r.done ? 'Meta alcançada' : r.kept ? 'Parado por você' : r.why.replace(/\.$/, '');
      log(speciesName(current()) + ' foi de ' + from + '% para ' + r.genes + '% com ' + r.used + ' dado(s).' + (r.done ? '' : ' ' + why + '.'), r.done ? 'good' : 'warn');
      result.className = 'result ' + (r.genes > from ? 'good' : r.genes < from ? 'bad' : '');
      result.textContent = why + '. De ' + from + '% para ' + r.genes + '% com ' + r.used + ' dado(s).';
    });
    rolling = false;
    if (!ok) { result.className = 'result bad'; result.textContent = 'Parou depois de ' + used + ' dado(s). O motivo está no registro da janela principal.'; }
    const m = current();
    if (!m || !canRoll(m)) { // chegou em 100% ou saiu do inventário
      const why = result.textContent;
      fillPick();
      restart();
      result.textContent = why;
      return;
    }
    fillPick(id);
    draw();
  }

  pick.addEventListener('change', restart);
  goal.addEventListener('input', draw);
  if ([1, 2, 3, 4, 5].includes(last.tier)) tier = last.tier;
  fillPick(selected ?? last.id);
  const who = make('label', 'row', 'Criatura');
  who.append(pick);
  const aim = make('label', 'row', 'Meta de genes (%)');
  aim.append(goal);
  const end = make('div', 'end');
  end.append(stop, many, one);
  restart();
  return [who, hero, dice, genes, result, info, aim, end, make('p'), rolls];
}
