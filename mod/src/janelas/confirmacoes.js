// Confirmações de venda, pergaminhos e fases.
import { clearRooms, pendingRooms } from '../batalha/fases.js';
import { fuseScrolls, hasGenie, planFusions, useScrolls } from '../inventario/pergaminhos.js';
import { herdNeeds, sellCreatures, sellable } from '../inventario/venda.js';
import { confirmAction, creatureLine } from './base.js';
import { cfg, splitNames } from '../nucleo/config.js';
import { API_GAP_MS, SCROLL_NAMES } from '../nucleo/constantes.js';
import { daycareKnown, genesOf, player, roomName, speciesName, stock } from '../nucleo/jogo.js';
import { log } from '../nucleo/registro.js';
import { runQuick, runTask } from '../nucleo/tarefas.js';

export function askSell() {
  const { keep, mastered } = herdNeeds();
  const found = [...new Set([...sellable().filter((m) => !keep.has(String(m.id))), ...(cfg.sellMastered ? sellable(null, 101).filter((m) => mastered.has(m.gameId) && !keep.has(String(m.id))) : [])])]
    .sort((a, b) => genesOf(a) - genesOf(b)).slice(0, cfg.sellLimit);
  if (!found.length) return log('Nenhuma criatura se encaixa nas regras de venda.', 'warn');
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

export function askClear() {
  if (!player()) return log('Estado do jogo indisponível.', 'bad');
  const rooms = pendingRooms();
  if (!rooms.length) return log('Nenhuma fase aberta por zerar. Raids e mapas de vários andares ficam de fora.', 'warn');
  confirmAction('Zerar fases', 'Para cada fase, acho um time no motor do jogo e luto de verdade se a chance for de ' + cfg.clearChance + '% ou mais. Gasta stamina. As próximas vão abrindo.',
    rooms.map((x) => roomName(x.id) + ' - ' + x.staminaCost + ' de stamina'), 'Começar', () => runTask('Zerar fases', clearRooms));
}
