// Roteiro: olha a conta inteira e diz o que vale mais a pena fazer agora, em ordem.
import { GENE_NAMES, RARITY_NAMES } from '../nucleo/constantes.js';
import { itemSpots, disenchant, dustOf, forge, forgeCost, forgePair, spareEquips } from '../inventario/itens.js';
import { bodiesMissing, copyTiers } from '../inventario/dados-stats.js';
import { makeRoom, roomPlan, slotsFree } from '../inventario/espaco.js';
import { pendingRooms } from '../batalha/fases.js';
import { loadMaps, loadTeams } from '../batalha/times.js';
import { cfg } from '../nucleo/config.js';
import { big, pct } from '../nucleo/formato.js';
import { contextOf, genesOf, hasFlag, hasFlagB, itemName, player, roomName, speciesName, stock } from '../nucleo/jogo.js';
import { learnersNow } from '../treino/grupo.js';
import { complete, copiesToTop, masteryList, title, upgradeTier } from '../treino/maestria.js';
import { copyCost, lockedText, masterFully } from '../treino/treino.js';
import { huntSpot, huntTask, taskState } from './caca.js';
import { quests } from './conta.js';
import { BLANK_GOLD, awakenList, sealedFor, stonesFor, usableRunes, useAvarice, useBlank, useRunes, useStones } from './despertar.js';
import { missingUpgrades } from './loja.js';
import { claimAll, readyRewards } from './recompensas.js';

// Etapas da quest principal que o jogo pede, das que ainda dão para ajudar.
const STORY = {
  11: 'derrotar 50 criaturas', 12: 'liberar as tasks de caça', 13: 'liberar a autoconfiguração', 14: 'liberar os mapas boostados', 15: 'assinar o contrato do Yasir',
  16: 'espremer uma criatura', 17: 'liberar a forja', 18: 'liberar as invasões', 19: 'ganhar 10.000 de gold com Runas Avarentas (caem em Rookgaard)',
  20: 'recuperar uma criatura no Caldeirão Monstruoso', 21: 'levar um Bear ao nível 50', 22: 'deixar um Bear com 100% de genes', 23: 'chegar aos andares vermelhos da Honeyflower Tower',
  24: 'despertar um Bear', 25: 'injetar uma selada no Bear com o Dr. Mefistófeles', 26: 'injetar um Gazer em qualquer criatura'
};

function farmStep(x) {
  const name = speciesName(x.m);
  const top = copiesToTop(x);
  const about = (complete(x.m) ? 'Já está com 100% de genes' : 'É a que a trilha do despertar pede') + ' e no nível ' + x.level + (x.expLeft ? '' : ', o máximo do tier ' + x.tier) + '. ';
  const cost = x.missing ? copyCost(x) : null;
  const where = !cost ? '' : cost.spare >= x.missing ? 'Os dados resolvem as cópias com as repetidas que você já tem. '
    : cost.best ? 'As cópias caem em ' + roomName(cost.best.room.id) + ': ' + pct(cost.best.chance) + ' por vitória, em média ' + big(cost.wins) + ' vitórias e ' + big(cost.stamina) + ' de stamina. '
    : 'Nenhum mapa aberto dá ' + name + '.' + lockedText(x) + ' ';
  const go = !x.missing || x.expLeft || cost.best || cost.spare >= x.missing;
  return {
    id: 'farmar', icon: 'creature', title: x.expLeft ? 'Treinar ' + name + ' até o nível ' + x.cap + ' e subir de tier' : 'Farmar ' + name + ': falta(m) ' + x.missing + ' cópia(s) ' + RARITY_NAMES[x.rarity] + '(s) para o tier ' + (x.tier + 1),
    why: about + where + (top > 0 ? 'Até o tier 4, o que libera o nível 50, são ' + top + ' cópias.' : ''),
    ...(go ? { action: { label: x.expLeft ? 'Treinar' : 'Farmar', long: true, text: 'Vou farmar e treinar ' + name + ' em sequência, até o tier 4 no nível 50. Gasta stamina' + (cfg.diceCopies ? ', dados (até ' + cfg.diceMax + ') nas repetidas' : '') + ' e CONSOME cópias de ' + name + ' sem perguntar de novo. Não entram: travadas, shiny, equipadas, treinadas, em time salvo, na creche ou com ' + cfg.protectGenes + '% de genes ou mais.', lines: [title(x), 'Limite: ' + cfg.masterBattles + ' batalhas'], run: (mine, status) => masterFully(x.m.id, status, mine) } } : {})
  };
}

// Cada passo: { id, icon, title, why, action: { label, text, lines, long, run } } ou { open } para abrir uma janela do bot.
export function nextSteps() {
  const p = player();
  const steps = [];
  const add = (weight, step) => steps.push({ weight, ...step });
  const gold = p.gold || 0;

  const rewards = readyRewards();
  if (rewards.length) add(100, { id: 'premios', icon: 'yes', title: 'Pegar ' + rewards.length + ' recompensa' + (rewards.length > 1 ? 's' : '') + ' pronta' + (rewards.length > 1 ? 's' : ''), why: rewards.map((r) => r.name).join(', ') + '. De graça.', action: { label: 'Pegar', run: (mine) => claimAll(mine) } });

  const plans = masteryList();
  for (const x of plans.filter((y) => y.ready).slice(0, 3)) {
    add(95, { id: 'tier-' + x.m.id, icon: 'up', title: 'Subir ' + speciesName(x.m) + ' para o tier ' + (x.tier + 1), why: 'Já está pronta, e as ' + x.need + ' cópias saem do bestiário.',
      action: { label: 'Subir', text: 'Estas cópias somem. Não dá para desfazer.', lines: x.copies.map((c) => speciesName(c) + ' ' + genesOf(c) + '%'), run: (mine) => upgradeTier(x.m.id, x.copies.map((c) => c.id), mine) } });
  }

  const free = slotsFree();
  if (free !== null && free < cfg.freeSlots) {
    // Primeiro consome: quem está pronta sobe de tier e libera as vagas das cópias. Só o que faltar sai como sobra.
    const up = plans.filter((x) => x.ready);
    const eaten = up.reduce((sum, x) => sum + x.need, 0);
    const used = new Set(up.flatMap((x) => x.copies.map((c) => c.id)));
    const out = roomPlan().filter((x) => !used.has(x.m.id)).slice(0, Math.max(cfg.freeSlots - free - eaten, eaten ? 0 : 1));
    const opens = eaten + out.length;
    add(free ? 88 : 98, { id: 'vagas', icon: 'creature', title: free ? 'Só ' + free + ' vaga(s) no bestiário' : 'Bestiário cheio: o que cai se perde',
      why: opens ? 'Dá para abrir ' + opens + ' vaga(s)' + (eaten ? ', ' + eaten + ' delas consumindo cópias para subir de tier.' : ' com as sobras que menos fazem falta.') : 'Não há sobra segura para tirar. Suba tiers, ou venda à mão as criaturas que não quer.',
      ...(opens ? { action: { label: 'Abrir vagas', text: 'O que acontece com cada uma. Não dá para desfazer:', lines: [...up.map((x) => 'Subir ' + speciesName(x.m) + ' para o tier ' + (x.tier + 1) + ', consumindo ' + x.copies.map((c) => genesOf(c) + '%').join(', ')), ...out.map((x) => (x.action === 'espremer' ? 'Espremer (+10 de poeira): ' : 'Vender: ') + speciesName(x.m) + ' ' + genesOf(x.m) + '%, ' + x.why)], run: async (mine) => { for (const x of up) await upgradeTier(x.m.id, x.copies.map((c) => c.id), mine); if (out.length) await makeRoom(slotsFree() + out.length, mine, out.length); } } } : {}) });
  }

  // Pedra do saber em quem só espera XP: evolui na hora e libera as vagas das cópias.
  const quick = plans.filter((x) => x.tier < 4 && x.expLeft && !bodiesMissing(x)).map((x) => ({ x, s: stonesFor(x.m.id) })).filter((y) => y.s?.full).sort((a, b) => b.x.need / b.s.amount - a.x.need / a.s.amount)[0];
  if (quick) add(84, { id: 'pedras', icon: 'insightstone5', title: quick.s.amount + ' pedra(s) do saber em ' + speciesName(quick.x.m), why: 'Chega ao nível ' + quick.x.cap + ' na hora. As ' + quick.x.need + ' cópias ' + ['', 'cinzas', 'verdes', 'azuis', 'roxas', 'amarelas'][quick.x.rarity] + ' ' + (quick.x.missing ? 'saem com as repetidas e dados' : 'você já tem') + ', e subir o tier abre ' + quick.x.need + ' vagas.',
    action: { label: 'Usar', text: 'As pedras são gastas. Não dá para desfazer.', lines: [title(quick.x) + ': ' + quick.s.amount + ' de ' + stock('insightStone' + quick.s.tier) + ' pedras'], run: (mine) => useStones(quick.x.m.id, mine) } });

  const task = taskState();
  if (task?.gameId && !task.done) {
    const spot = huntSpot(task.gameId);
    const left = task.need - task.kills;
    add(80, { id: 'task', icon: 'quest', title: 'Task: ' + task.name + ' ' + task.kills + '/' + task.need, why: spot ? 'Melhor mapa: ' + roomName(spot.room.id) + ', cerca de ' + big(Math.ceil(left / spot.each) * spot.room.staminaCost) + ' de stamina. Dá marca de caça, XP e poção' + (quests().xmas ? ', e tokens de Natal' : '') + '.' : 'Nenhum mapa aberto tem essa criatura.',
      ...(spot ? { action: { label: 'Caçar', long: true, run: (mine, status) => huntTask(status, mine) } } : {}) });
  }

  const story = quests().tutorial;
  if (story && !story.ready && STORY[story.step]) {
    const runes = story.step === 19 && stock('runeAvarice');
    add(runes ? 82 : 60, { id: 'quest', icon: 'quest', title: 'Quest principal: ' + STORY[story.step], why: runes ? 'Você tem ' + runes + ' runa(s) Avarenta(s), que valem 2.000 de gold cada e contam para a quest.' : 'É a próxima etapa.',
      ...(runes ? { action: { label: 'Usar ' + runes, text: 'As runas viram gold. Não dá para desfazer.', lines: [], run: useAvarice } } : {}) });
  }

  // Despertar: a mais perto, contando genes, XP, cópias e runas.
  const [next] = awakenList();
  if (next) {
    const name = speciesName(next.m);
    const runes = usableRunes(next);
    const sealed = sealedFor(next.m.gameId).length;
    const pending = [next.runesNeeded && next.runesNeeded + ' ponto(s) de gene', next.xp && big(next.xp) + ' de XP até o nível 50', next.tier < 4 && 'subir do tier ' + next.tier + ' ao 4', !sealed && 'a criatura selada da mesma espécie (cai do andar 11 para cima) ou um Gazer', !hasFlagB('mountainFortressB') && 'a melhoria Despertar'].filter(Boolean);
    add(74, { id: 'despertar', icon: 'star-tier-awaken', title: 'Despertar: ' + name + ' é a mais perto', why: 'Está com ' + genesOf(next.m) + '%. Falta ' + pending.join(', ') + '.' + (next.path ? ' A trilha de quests do jogo pede justamente o Bear e devolve 50 mil de gold, runas, pedras e Gazers.' : ''), open: 'awaken' });
    if (runes.length && (next.path || next.tier >= 2) && next.runesMissing === 0) add(83, { id: 'runas', icon: 'rune-ar', title: 'Deixar ' + name + ' com 100% de genes', why: 'As runas que faltam você já tem: ' + runes.map((r) => r.amount + ' de ' + GENE_NAMES[r.gene]).join(' e ') + '.',
      action: { label: 'Usar runas', text: 'As runas são gastas nesta criatura. Não dá para desfazer.', lines: [title({ ...next, level: globalThis.state.utils.expToCurrentLevel(next.m.exp) }), ...runes.map((r) => r.amount + ' runa(s) de ' + GENE_NAMES[r.gene])], run: (mine) => useRunes(next.m.id, mine) } });
  }

  // Criatura em que você já investiu (100% de genes) ou a que a trilha do despertar pede: falta cópia, vai farmar; falta XP, vai treinar.
  const star = plans.filter((x) => x.tier < 4 && !x.ready && (complete(x.m) || (next?.path && next.m.id === x.m.id))).sort((a, b) => Number(b.m.id === next?.m.id) - Number(a.m.id === next?.m.id) || a.effort - b.effort)[0];
  if (star) add(86, farmStep(star));

  // Loja: só gold. A primeira da lista é a que mais ajuda agora.
  const shop = missingUpgrades();
  if (shop.length) {
    const [u] = shop;
    const can = gold >= u.price;
    add(can ? 78 : 55, { id: 'loja', icon: 'goldpile', title: (can ? 'Comprar ' : 'Juntar gold para ') + u.name + ' (' + big(u.price) + ')', why: 'Serve para ' + u.why + '.' + (can ? '' : ' Faltam ' + big(u.price - gold) + '.') + ' Faltam ' + shop.length + ' melhorias na loja.', open: 'shop' });
  }

  // Itens e poeira.
  const teamItems = new Set([...p.monsters.map((m) => m.equipId), ...Object.values(loadTeams()).flat(2).map((x) => x.equipId)].filter(Boolean).map(String));
  const pairs = p.equips.filter((e) => teamItems.has(String(e.id)) && e.tier < 5 && forgePair(e)).sort((a, b) => a.tier - b.tier);
  const spare = spareEquips();
  const gain = spare.reduce((sum, e) => sum + dustOf(e.tier), 0);
  const [pair] = pairs;
  if (pair && hasFlag('forge') && (p.dust || 0) >= forgeCost(pair.tier)) {
    const other = forgePair(pair);
    add(77, { id: 'forja', icon: 'equips', title: 'Melhorar ' + itemName(pair), why: 'Você tem o par e a poeira (' + forgeCost(pair.tier) + ').', action: { label: 'Melhorar', text: 'Os dois viram um T' + (pair.tier + 1) + '. Não dá para desfazer.' + (other.stat !== pair.stat ? ' ATENÇÃO: os atributos são diferentes, e o jogo sorteia qual fica.' : ''), lines: [itemName(pair), itemName(other)], run: (mine) => forge(pair.id, other.id, mine) } });
  } else if (spare.length) add(70, { id: 'poeira', icon: 'dust', title: 'Desencantar ' + spare.length + ' item(ns) parados: +' + gain + ' de poeira', why: 'Ninguém usa e você tem outro igual ou melhor.' + (pair ? ' Para melhorar ' + itemName(pair) + ' custa ' + forgeCost(pair.tier) + ', e você tem ' + (p.dust || 0) + '.' : ''),
    action: { label: 'Desencantar', text: 'Os itens somem e viram poeira. Não dá para desfazer.', lines: spare.map((e) => itemName(e) + ': +' + dustOf(e.tier)), run: (mine) => disenchant(spare.map((e) => e.id), mine) } });

  if (stock('runeBlank') && gold >= BLANK_GOLD) add(50, { id: 'branco', icon: 'rune-blank', title: 'Transformar runa em branco (' + stock('runeBlank') + ')', why: 'Vira uma runa sorteada por 3.000 de gold. Pouco mais da metade das vezes sai uma runa de gene.', action: { label: 'Transformar 1', text: 'Gasta a runa e 3.000 de gold. O resultado é sorteado.', lines: [], run: useBlank } });
  if (task && task.points >= 2) add(48, { id: 'marcas', icon: 'quest', title: 'Você tem ' + task.points + ' marcas de caça para gastar', why: 'No jogo, a runa em branco custa 2 marcas e o pergaminho Special custa 1. A partir de 29 tasks abre o baú de equipamento, por 3.' });

  const { xmas } = quests();
  if (xmas && Date.now() < Date.parse('2027-01-04T02:59:59Z')) {
    const left = [!xmas.gotB && 'matar goblins do Grynch (' + xmas.kills + ' de 2500), que dá 10 vagas no bestiário', !xmas.gotI && 'vencer reis (' + (xmas.defeatedReigns?.count || 0) + ' de 10)'].filter(Boolean);
    if (left.length || xmas.tokens) add(66, { id: 'natal', icon: 'xmas-token', title: 'Natal acaba em 3 de janeiro, à meia-noite', why: 'Você tem ' + big(xmas.tokens) + ' tokens.' + (left.length ? ' Falta ' + left.join(' e ') + '.' : '') + ' Na loja do Ruprecht, a runa em branco custa 2.500 e o baú de equipamento, 3.000.' });
  }

  const rooms = pendingRooms();
  const maps = loadMaps();
  const stuck = rooms.filter((r) => maps[r.id]?.v < cfg.clearChance);
  if (stuck.length) {
    const info = maps[stuck[0].id];
    add(63, { id: 'travou', icon: 'map', title: roomName(stuck[0].id) + ' travou em ' + info.v + '%', why: info.falta?.length ? 'Falta: ' + info.falta.join('; ') + '.' : info.falta === null ? 'Nem com tudo no máximo e as criaturas despertadas o bot achou um time. A posição decide; vale testar à mão.' : 'Em Meus mapas, o botão O que falta mostra o que melhorar.', open: 'maps' });
  }
  if (rooms.length > stuck.length) add(64, { id: 'fases', icon: 'map', title: (rooms.length - stuck.length) + ' fase(s) por zerar', why: 'Próxima: ' + roomName(rooms.find((r) => !stuck.includes(r)).id) + '. Zerar abre mapas novos.', open: 'clear' });
  const learners = learnersNow();
  if (learners.length) add(62, { id: 'treino', icon: 'creature', title: 'Treinar em grupo', why: learners.length + ' criaturas ainda ganham XP. É o melhor uso da stamina quando não há task.', open: 'group' });
  const { boostedMap } = contextOf('daily') || {};
  if (boostedMap?.equipId && pairs.length === 0) {
    const wanted = p.equips.find((e) => teamItems.has(String(e.id)) && e.gameId === boostedMap.equipId && e.tier < 5);
    const [spot] = wanted ? itemSpots(wanted.gameId) : [];
    if (spot?.boosted) add(68, { id: 'boosted', icon: 'boosted-map', title: 'Boosted de hoje dá ' + itemName(wanted), why: 'Seu time usa esse item, e a chance hoje é maior em ' + roomName(spot.room.id) + '.', open: 'items' });
  }
  if (copyTiers().length === 0 && plans.some((x) => !x.expLeft && x.missing)) add(40, { id: 'dados', icon: 'mini-dicemanipulator', title: 'Sem dados para acertar as cópias', why: 'Ligue o uso de dados nas cópias ou junte mais.', open: 'dice' });
  return steps.sort((a, b) => b.weight - a.weight);
}

