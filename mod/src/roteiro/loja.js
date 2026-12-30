// Melhorias da loja compradas com gold. Beast Coins (dinheiro de verdade) nunca são usadas aqui.
import { Halt } from '../nucleo/erros.js';
import { act, data } from '../historico/batalhas.js';
import { hasFlag, hasFlagB, player, updatePlayer, withFlag, withFlagB, stock } from '../nucleo/jogo.js';
import { api } from '../nucleo/servidor.js';
import { quests } from './conta.js';

const flag = (name) => ({ have: () => hasFlag(name), gain: (next) => ({ ...next, flags: withFlag(next.flags, name) }) });
const flagB = (name) => ({ have: () => hasFlagB(name), gain: (next) => ({ ...next, flagsB: withFlagB(next.flagsB, name) }) });
const quest = (name) => ({ have: () => !!quests()[name], gain: (next) => next });

// Stamina máxima: +1 por compra, cada uma 100 de gold mais cara, até +120. Cada Supreme passa a render +1.
const EXTRA_CAP = 120;
const extra = () => Number(player()?.extraStaminaPoints) || 0;
const SELL_GOLD = 5; // gold por stamina que vem de vender as criaturas que caem, em média
function capWhy() {
  const spent = data.batalhas.reduce((n, b) => n + (b.c || 0), 0);
  const each = SELL_GOLD + (spent ? data.batalhas.reduce((n, b) => n + (b.o || 0), 0) / spent : 8);
  const uses = Math.ceil(100 * (extra() + 1) / each);
  const have = stock('stamina5');
  return 'cada Supreme render +1 e a barra demorar mais a encher parada. Com as ' + have + ' que você tem, são +' + have + ' de stamina. O gold volta depois de umas ' + uses + ' Supreme usadas' + (have >= uses ? ': já compensa' : ', então deixe para quando sobrar');
}

// Preços lidos do código do jogo; o servidor é quem cobra. A ordem é a sugerida: primeiro o que abre mais coisa.
export const UPGRADES = [
  { id: 'mountainFortress', name: 'Forte da Montanha', price: 1500, call: 'buyMountainFortress', why: 'subir o tier das criaturas', ...flag('mountainFortress') },
  { id: 'daycare', name: 'Creche', price: 1500, call: 'buyDaycareSlot', why: 'ganhar XP o dia todo sem gastar stamina', have: () => player().daycareSlots?.length >= 1, gain: (next, r) => ({ ...next, daycareSlots: [...next.daycareSlots, { id: r.nextDaycareSlotId }] }) },
  { id: 'daycare2', name: '2ª vaga da creche', price: 2000, call: 'buyDaycareSlot', why: 'dobrar o XP da creche', needs: () => player().daycareSlots?.length >= 1, have: () => player().daycareSlots?.length >= 2, gain: (next, r) => ({ ...next, daycareSlots: [...next.daycareSlots, { id: r.nextDaycareSlotId }] }) },
  { id: 'npcTask', name: 'Tasks de caça (Grizzly Adams)', price: 3000, call: 'buyNpcTask', why: 'ganhar uma recompensa a cada 6 horas', ...quest('task') },
  { id: 'containerSlot', name: 'Mais 10 vagas no bestiário', price: 4000, call: 'buyBestiaryContainerSlots', input: { currency: 'gold' }, why: 'não perder criaturas', have: () => hasFlag('storeBestiaryContainer'), gain: (next, r) => ({ ...next, flags: withFlag(next.flags, 'storeBestiaryContainer'), monsterContainerTierGold: next.monsterContainerTierGold + (Number(r.monsterContainerTierGoldDiff) || 0) }) },
  { id: 'sandbox', name: 'Sandbox', price: 3000, call: 'buySandbox', why: 'testar times sem gastar stamina', ...flag('sandbox') },
  { id: 'autosetup', name: 'Autoconfigurar', price: 5000, call: 'buyAutosetup', why: 'cumprir a quest principal', ...flag('autosetup') },
  { id: 'boostedMap', name: 'Mapas boostados', price: 10000, call: 'buyBoostedMap', why: 'ganhar mais XP e itens', ...flag('boostedMap') },
  { id: 'raids', name: 'Invasões', price: 20000, call: 'buyRaids', why: 'conseguir criaturas e itens exclusivos', ...flagB('raids') },
  { id: 'yasir', name: 'Contrato do Yasir', price: 25000, call: 'buyYasir', why: 'trocar gold e poeira', ...flag('yasir') },
  { id: 'monsterSqueezer', name: 'Espremedor', price: 30000, call: 'buyMonsterSqueezer', why: 'virar poeira as amarelas que sobram', ...flag('monsterSqueezer') },
  { id: 'forge', name: 'Forja', price: 50000, call: 'buyForge', why: 'melhorar itens', ...flag('forge') },
  { id: 'rookgaardDlc', name: 'Expansão Rookgaard', price: 30000, call: 'buyRookgaardDlc', why: 'abrir mapas novos', map: true, ...flag('rookgaardDlc') },
  { id: 'monsterSoup', name: 'Caldeirão Monstruoso', price: 15000, call: 'buyMonsterSoup', why: 'recuperar o que for vendido por engano, e é a etapa seguinte da quest principal', ...flag('monsterSoup') },
  { id: 'villainDlc', name: 'Covil dos Vilões', price: 40000, call: 'buyVillainDlc', why: 'abrir mapas novos', map: true, ...flag('villainDlc') },
  { id: 'carlinDlc', name: 'Maze of the Lost Souls', price: 50000, call: 'buyCarlinDlc', why: 'abrir mapas novos', map: true, ...flag('carlinDlc') },
  { id: 'floors', name: 'Andares', price: 60000, call: 'buyFloors', why: 'ganhar mais recompensa e criaturas seladas', ...flagB('floors') },
  { id: 'ankDlc', name: 'Ankrahmun', price: 100000, call: 'buyAnkDlc', why: 'abrir uma região inteira, que também é o caminho para Edron', map: true, ...flagB('ankDlc') },
  { id: 'mountainFortressB', name: 'Despertar', price: 65000, call: 'buyMountainFortressB', why: 'despertar criaturas', needs: () => hasFlag('mountainFortress'), ...flagB('mountainFortressB') },
  { id: 'doctor', name: 'Dr. Mefistófeles', price: 66666, call: 'buyDoctor', why: 'melhorar criaturas já despertadas; antes disso não adianta', ...flagB('doctor') },
  { id: 'genie', name: "Hy'genie", price: 15000, call: 'buyGenie', why: 'juntar tudo de uma vez; o bot já junta sozinho, só mais devagar', ...flag('genie') },
  { id: 'plant', name: 'Planta Dragão', price: 100000, call: 'buyPlant', why: 'vender sozinha durante o autoplay; o bot já faz isso', ...quest('plant') },
  { id: 'goto', name: 'Teleporte Gnômico', price: 20000, call: 'buyGoto', why: 'trocar de mapa mais rápido; o bot já faz isso', ...flagB('goto') },
  { id: 'staminaCap', name: 'Stamina máxima +1', get price() { return 100 * (extra() + 1); }, call: 'buyExtraStaminaPoints', get why() { return capWhy(); }, have: () => extra() >= EXTRA_CAP, gain: (next, r) => ({ ...next, extraStaminaPoints: extra() + (Number(r.extraStaminaPointsDiff) || 0) }) },
  { id: 'staminaRefiller', name: 'Refil de Stamina', price: 150000, call: 'buyStaminaRefiller', why: 'beber poções sozinho; o bot já faz isso', ...flagB('staminaRefiller') }
];

export const missingUpgrades = () => UPGRADES.filter((u) => !u.have() && (!u.needs || u.needs()));

export async function buyUpgrade(id, mine) {
  const item = UPGRADES.find((u) => u.id === id);
  if (!item || item.have()) throw new Halt('Você já tem essa melhoria.');
  if ((player().gold || 0) < item.price) throw new Halt('Falta gold: ' + (player().gold || 0) + ' de ' + item.price + '.');
  const reply = await api('store.' + item.call, item.input, mine);
  if (!(Number(reply.goldDiff) < 0)) throw new Halt('Resposta inesperada da loja. Recarregue o jogo para conferir.');
  updatePlayer((prev) => {
    const next = item.gain({ ...prev, gold: (prev.gold || 0) + Number(reply.goldDiff), questLog: { ...prev.questLog, ...reply.questLogDiff } }, reply);
    // Expansão de mapa também devolve stamina.
    return reply.nextStaminaWillBeFullAt ? { ...next, staminaWillBeFullAt: reply.nextStaminaWillBeFullAt, staminaExcessMs: (prev.staminaExcessMs || 0) + (Number(reply.staminaExcessMsDiff) || 0) } : next;
  });
  act('compra', 'Comprou ' + item.name + ' por ' + -reply.goldDiff + ' de gold.');
}
