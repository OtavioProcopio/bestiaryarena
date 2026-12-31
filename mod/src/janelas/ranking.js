// Janela Melhores criaturas: a sequência para esta conta e o ranking geral.
import { Halt } from '../nucleo/erros.js';
import { openLevel, openMastery } from './batalhar.js';
import { startOrSwap } from './trocar.js';
import { button, face, make, openPanel, tabs, windows } from './base.js';
import { genesOf, player } from '../nucleo/jogo.js';
import { log } from '../nucleo/registro.js';
import { launch } from '../objetivos/objetivos.js';
import { evolveStep } from '../roteiro/evoluir.js';
import { planOf } from '../treino/maestria.js';
import { accountStage, ranking, sequence } from '../treino/ranking.js';

const STAGES = [['Começo de conta (nível 30)', 0], ['Meio (nível 40)', 0.5], ['Fim (nível 50)', 1]];
const SHOWN = 20;

function power(x) {
  const meter = make('div', 'meter');
  const fill = make('i');
  fill.style.width = x.power + '%';
  meter.append(fill);
  meter.title = 'Força ' + x.power + ' de 100';
  return meter;
}
function row(x, genes, texts, action) {
  const line = make('div', 'step');
  const text = make('div');
  text.append(...texts, power(x));
  line.append(face(x.gameId, genes), text);
  if (action) line.append(action);
  return line;
}

// Upar e Masterizar abrem a tela do objetivo com ela já escolhida: lá dá para mudar o mapa antes de começar.
function actions(x, step) {
  const box = make('div', 'acts');
  const { plan } = x;
  if (plan?.expLeft) box.append(button('btn', 'creature', 'Upar', () => openLevel(plan.m.id)));
  if (plan) box.append(button('btn', 'star-tier-4', 'Masterizar', () => openMastery(plan.m.id)));
  else if (step?.action) box.append(button('btn', 'fight', step.action.label, () => startOrSwap(step.title, () => launch('farmar', { name: step.title, run: (say, epoch) => step.action.run(epoch, say) }).then((ok) => { if (ok && windows.ranking) openRanking(); }))));
  return box.children.length ? box : null;
}

export function openRanking() {
  if (!player()) return log('Estado do jogo indisponível.', 'bad');
  let list;
  try { list = sequence(); } catch (error) { return log('Melhores criaturas: ' + (error instanceof Halt ? error.message : 'não consegui ler as suas criaturas.'), 'bad'); }
  openPanel('ranking', 'Melhores criaturas', (body) => {
    const area = make('div');
    const status = make('p');
    const mine = () => {
      status.textContent = 'A ordem que mais rende nesta conta. Upar só dá XP e não consome cópias. Masterizar junta cópias e sobe de tier.';
      const box = make('div', 'list steps');
      for (const [i, x] of list.slice(0, SHOWN).entries()) {
        const step = evolveStep(x);
        box.append(row(x, x.plan ? genesOf(x.plan.m) : 0, [make('b', '', (i + 1) + '. ' + step.title), make('p', '', 'Força ' + x.power + ', nº ' + x.place + ' do ranking. ' + step.why)], actions(x, step)));
      }
      area.replaceChildren(box);
    };
    const all = () => {
      status.textContent = 'Força simulada no motor do jogo, com todas no mesmo nível e com bons itens, em mapas de verdade. É uma estimativa e não depende da sua conta.';
      const pick = make('select');
      for (const [name, value] of STAGES) { const o = make('option', '', name); o.value = value; pick.append(o); }
      pick.value = STAGES.reduce((a, b) => (Math.abs(b[1] - accountStage()) < Math.abs(a[1] - accountStage()) ? b : a))[1];
      const box = make('div', 'list steps');
      const draw = () => {
        const have = new Map();
        for (const m of player().monsters) if (!(have.get(m.gameId)?.exp >= m.exp)) have.set(m.gameId, m);
        const missing = new Map(list.filter((x) => !x.plan).map((x) => [x.gameId, x]));
        box.replaceChildren(...ranking(Number(pick.value)).map((x) => { const m = have.get(x.gameId); return row(x, m ? genesOf(m) : 0, [make('b', '', x.place + '. ' + x.name + ' (' + x.power + ')'), make('p', '', m ? 'Você tem: nível ' + globalThis.state.utils.expToCurrentLevel(m.exp) + ', tier ' + (m.tier ?? 0) + ', ' + genesOf(m) + '% de genes.' : 'Você ainda não tem.')], m ? actions({ plan: planOf(m.id) }) : missing.has(x.gameId) ? actions(missing.get(x.gameId), evolveStep(missing.get(x.gameId))) : null); }));
      };
      pick.addEventListener('change', draw);
      const label = make('label', 'row', 'Ponto da conta');
      label.append(pick);
      draw();
      area.replaceChildren(label, box);
    };
    const nav = tabs([['minha', 'up', 'Sequência desta conta'], ['geral', 'star-tier-4', 'Ranking geral']], (key) => (key === 'minha' ? mine() : all()));
    body.append(nav.bar, status, area);
    nav.pick('minha');
  });
}
