// Confirmações de venda e pergaminhos.
import { fuseScrolls, hasGenie, planFusions, useScrolls } from '../inventario/pergaminhos.js';
import { roomPlan } from '../inventario/espaco.js';
import { sellCreatures } from '../inventario/venda.js';
import { confirmAction, creatureLine } from './base.js';
import { cfg, splitNames } from '../nucleo/config.js';
import { API_GAP_MS, SCROLL_NAMES } from '../nucleo/constantes.js';
import { daycareKnown, genesOf, speciesName, stock } from '../nucleo/jogo.js';
import { log } from '../nucleo/registro.js';
import { runQuick } from '../nucleo/tarefas.js';

export function askSell() {
  let list;
  try { list = roomPlan(true, false); } catch (_) { return log('O jogo ainda está carregando. Tente de novo em alguns segundos.', 'warn'); }
  const found = list.filter((x) => x.action === 'vender' && !x.use).map((x) => x.m).slice(0, cfg.sellLimit);
  if (!found.length) return log('Nada para vender: suas regras guardam tudo. Elas ficam nas Configurações.', 'warn');
  const ids = found.map((m) => String(m.id));
  confirmAction(
    'Vender criaturas',
    'Confira a lista. Só estas serão vendidas.' + (daycareKnown() ? '' : ' ATENÇÃO: não consegui conferir quais estão na creche.'),
    found.map((m) => creatureLine(m, speciesName(m) + ' - ' + genesOf(m) + '% de genes')),
    'Vender ' + ids.length,
    () => runQuick('Venda', (mine) => sellCreatures(ids, ids.length, mine, 101))
  );
}

export function askFuse() {
  const plan = planFusions();
  if (!plan.length) return log('Não há pergaminhos suficientes para juntar.', 'warn');
  const total = plan.reduce((sum, f) => sum + f.amount, 0);
  const seconds = Math.ceil((total * API_GAP_MS) / 1000);
  const pace = hasGenie() ? '' : ' São ' + total + ' fusões, uma por vez: cerca de ' + (seconds < 60 ? seconds + ' segundos.' : Math.ceil(seconds / 60) + ' minutos.');
  confirmAction('Juntar pergaminhos', 'A fusão não pode ser desfeita.' + pace,
    plan.map((f) => f.uses + ' ' + SCROLL_NAMES[f.tier] + ' viram ' + f.amount + ' ' + SCROLL_NAMES[f.tier + 1]),
    'Juntar', () => runQuick('Fusão', fuseScrolls));
}

export function askScrolls() {
  const amount = Math.min(cfg.scrollCount, stock('summonScroll' + cfg.scrollTier));
  if (!amount) return log('Você não tem pergaminhos ' + SCROLL_NAMES[cfg.scrollTier] + '.', 'warn');
  confirmAction('Usar pergaminhos',
    'Usar até ' + amount + ' ' + SCROLL_NAMES[cfg.scrollTier] + '? Para antes se sair um shiny' + (splitNames(cfg.scrollWanted).length ? ' ou uma criatura procurada' : '') + '.',
    [], 'Usar', () => runQuick('Pergaminhos', useScrolls));
}
