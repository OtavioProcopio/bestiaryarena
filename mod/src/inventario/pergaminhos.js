// Juntar e abrir pergaminhos, e caça a shiny.
import { Halt } from '../nucleo/erros.js';
import { act } from '../historico/batalhas.js';
import { cfg, splitNames } from '../nucleo/config.js';
import { FUSE_RATIO, SCROLL_NAMES } from '../nucleo/constantes.js';
import { count } from '../nucleo/estado.js';
import { applyInventory, bestiary, creatureText, hasFlag, speciesName, stock, updatePlayer } from '../nucleo/jogo.js';
import { banned } from '../nucleo/proibicoes.js';
import { log } from '../nucleo/registro.js';
import { api } from '../nucleo/servidor.js';

const SCROLL_TOP = 5;
// Devolve as fusões possíveis agora, do tier menor para o maior, contando o que cada uma gera.
export function planFusions() {
  const plan = [];
  let made = 0;
  for (let tier = 1; tier < SCROLL_TOP; tier++) {
    if (banned('fuse', 'tipo' + tier)) { made = 0; continue; }
    const amount = Math.floor(Math.max(0, stock('summonScroll' + tier) + made - cfg.fuseKeep) / FUSE_RATIO[tier]);
    if (amount > 0) plan.push({ tier, amount, uses: amount * FUSE_RATIO[tier] });
    made = amount;
  }
  return plan;
}

// O Hy'genie só acelera: junta várias de uma vez. Sem ele, é uma fusão por pedido, como no inventário.
export const hasGenie = () => hasFlag('genie');

export async function fuseScrolls(mine) {
  const genie = hasGenie();
  for (let tier = 1; tier < SCROLL_TOP; tier++) {
    if (banned('fuse', 'tipo' + tier)) continue;
    const amount = Math.floor(Math.max(0, stock('summonScroll' + tier) - cfg.fuseKeep) / FUSE_RATIO[tier]);
    if (!amount) continue;
    let done = 0;
    try {
      while (done < amount) {
        // Confere o estoque de novo: você pode ter usado pergaminhos enquanto isso.
        if (stock('summonScroll' + tier) - cfg.fuseKeep < FUSE_RATIO[tier]) break;
        const data = genie
          ? await api('inventory.useGenie', { type: 'summonScroll', rarityLevel: tier, fusedAmount: amount }, mine)
          : await api('inventory.fuseSummonScrolls', { rarity: tier }, mine);
        if (!data.inventoryDiff) throw new Halt('Resposta inesperada na fusão. Recarregue o jogo.');
        updatePlayer((prev) => applyInventory(prev, data.inventoryDiff));
        done += genie ? amount : 1;
      }
    } finally {
      count.fused += done;
      if (done) act('juntou', 'Juntou ' + done * FUSE_RATIO[tier] + ' pergaminhos ' + SCROLL_NAMES[tier] + ' em ' + done + ' ' + SCROLL_NAMES[tier + 1] + '. Agora tem ' + stock('summonScroll' + (tier + 1)) + '.');
    }
  }
}

// Usa um pergaminho e devolve a criatura que saiu.
export async function summon(tier, label, mine) {
  if (bestiary()?.full) throw new Halt('Bestiário cheio. Libere espaço antes de usar pergaminhos.');
  const reply = await api('inventory.summonScroll', { rarity: tier }, mine);
  const monster = reply.summonedMonster;
  updatePlayer((prev) => {
    const next = applyInventory(prev, reply.inventoryDiff, reply.questLogDiff);
    if (monster) next.monsters = [...prev.monsters, monster];
    return next;
  });
  count.scrolls++;
  if (!monster) throw new Halt('Resposta inesperada do pergaminho. Recarregue o jogo.');
  act('pergaminho', label + ' virou ' + creatureText(monster) + '.', { m: monster, level: monster.shiny ? 'good' : '' });
  return monster;
}

export async function useScrolls(mine) {
  const tier = cfg.scrollTier;
  const wanted = splitNames(cfg.scrollWanted);
  for (let i = 0; i < cfg.scrollCount; i++) {
    if (!stock('summonScroll' + tier)) { log('Acabaram os pergaminhos ' + SCROLL_NAMES[tier] + '.', 'warn'); return; }
    const monster = await summon(tier, 'Pergaminho ' + SCROLL_NAMES[tier] + ' ' + (i + 1) + '/' + cfg.scrollCount, mine);
    if (monster.shiny) { log('Shiny encontrado. Parei de usar pergaminhos.', 'good'); return; }
    if (wanted.includes(speciesName(monster).toLowerCase())) { log('Saiu ' + speciesName(monster) + ', que você procurava. Parei.', 'good'); return; }
  }
}

// Só o Exceptional pode dar shiny: é o único em que o próprio jogo mostra "1% de chance de ser shiny".
export const SHINY_TIER = 5;
export const shinyScrolls = () => stock('summonScroll' + SHINY_TIER);
// Quantos Exceptional daria para ter juntando todo o resto.
export function shinyAfterFusing() {
  let made = 0;
  for (let tier = 1; tier < SHINY_TIER; tier++) made = Math.floor((stock('summonScroll' + tier) + made) / FUSE_RATIO[tier]);
  return shinyScrolls() + made;
}
export async function huntShiny(mine) {
  let used = 0;
  while (shinyScrolls()) {
    if (used >= cfg.shinyMax) return log('Limite de ' + cfg.shinyMax + ' pergaminhos atingido, sem shiny.', 'warn');
    used++;
    const monster = await summon(SHINY_TIER, 'Pergaminho ' + SCROLL_NAMES[SHINY_TIER] + ' (' + used + 'º)', mine);
    if (monster.shiny) return log('SHINY ENCONTRADO: ' + speciesName(monster) + ', no ' + used + 'º pergaminho!', 'good');
  }
  log('Acabaram os Exceptional: ' + used + ' usado(s), sem shiny desta vez.', 'warn');
}
