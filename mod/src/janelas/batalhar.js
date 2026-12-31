// "Batalhar para...": uma tela por objetivo, com pouca coisa para escolher e o resto em "Mais opções".
import { forgetAll, lastRoom } from '../batalha/memoria.js';
import { floorName, reached } from '../batalha/andares.js';
import { pendingRooms } from '../batalha/fases.js';
import { button, closeWindow, face, make, openPanel, tabs } from './base.js';
import { openSettings } from './configuracoes.js';
import { openStart } from './iniciar.js';
import { masterForm } from './maestria.js';
import { mapPicker } from './mapa.js';
import { CHOICES, FIELDS, cfg, saveConfig } from '../nucleo/config.js';
import { blocked } from '../nucleo/regras.js';
import { openRules, ruleChips } from './regras.js';
import { startOrSwap } from './trocar.js';
import { auto } from '../nucleo/estado.js';
import { RARITY_MANY, YES_NO } from '../nucleo/constantes.js';
import { Halt } from '../nucleo/erros.js';
import { genesOf, inDaycareNow, player, roomName, speciesName } from '../nucleo/jogo.js';
import { log } from '../nucleo/registro.js';
import { runTask } from '../nucleo/tarefas.js';
import { tryLocal } from '../treino/da-sala.js';
import { speciesIn } from '../historico/chances.js';
import { FARM, begin, farmChoices, farmText, spotsFor } from '../objetivos/objetivos.js';
import { accountSteps } from '../objetivos/conta.js';
import { climbText, climbable } from '../objetivos/subir.js';
import { trySealed } from '../objetivos/seladas.js';
import { awakenList } from '../roteiro/despertar.js';
import { groupOrder } from '../treino/grupo.js';
import { masteryList, title } from '../treino/maestria.js';

export const GOALS = [
  ['conta', 'up', 'Evoluir a conta', 'Sigo a sequência sozinho, trocando de mapa'],
  ['upar', 'creature', 'Upar', 'Mais XP para várias'],
  ['masterizar', 'star-tier-4', 'Masterizar', 'Uma criatura até o máximo'],
  ['farmar', 'goldpile', 'Farmar', 'Criatura, item, gold ou poção'],
  ['zerar', 'map', 'Zerar mapas', 'Vencer as fases que faltam']
];
const MORE = {
  conta: ['accountRarity', 'accountBattles', 'masterChance', 'copyChance', 'supremeLeft'],
  upar: ['masterBattles', 'masterChance', 'supremeLeft'], masterizar: ['masterBattles', 'masterChance', 'copyChance', 'diceMax', 'diceCopyTier'],
  farmar: ['masterBattles', 'copyChance', 'supremeLeft'], zerar: ['clearBattles', 'clearChance', 'clearTries', 'climbTo']
};
const SETTINGS = { conta: 'account', upar: 'master', masterizar: 'master', farmar: 'battle', zerar: 'clear' };

// Farmar: quatro coisas para buscar, e dentro delas os tipos.
const GROUPS = [['criatura', 'creature', 'Criatura', ['criatura', 'selada']], ['item', 'equips', 'Item', ['item']], ['recurso', 'goldpile', 'Recurso', ['gold', 'poeira', 'pocoes']], ['dia', 'quest', 'Do dia', ['task', 'boosted']]];
const KINDS = { criatura: 'Comum', selada: 'Selada (andar 11 em diante)', gold: 'Gold', poeira: 'Poeira', pocoes: 'Poções de stamina', task: 'Task de caça', boosted: 'Mapa boosted' };

// Um campo de Configurações que vale na hora em que você muda.
function field(key) {
  const [, label, fallback, min, max] = Object.values(FIELDS).flat().find(([name]) => name === key);
  const row = make('label', 'row');
  const choices = CHOICES[key];
  const input = make(choices ? 'select' : 'input');
  if (choices) for (let n = min; n <= max; n++) { const o = make('option', '', choices === YES_NO ? choices[n] : n + ' - ' + choices[n]); o.value = n; input.append(o); }
  else Object.assign(input, { type: 'number', min, max });
  input.name = key;
  input.value = cfg[key];
  input.title = 'De ' + min + ' a ' + max + '. Padrão: ' + fallback + '.';
  input.addEventListener('change', () => {
    const n = Number(input.value);
    const ok = input.value !== '' && Number.isInteger(n) && n >= min && n <= max;
    input.setAttribute('aria-invalid', String(!ok));
    if (!ok) return log('Valor fora do permitido (de ' + min + ' a ' + max + ').', 'bad');
    cfg[key] = n;
    saveConfig();
  });
  row.append(make('span', '', label), input);
  return row;
}

// Cada tela devolve { nodes, more?, goal() }: goal devolve o objetivo pronto para começar, ou null se falta escolher.
const FORMS = {
  upar(selected) {
    const order = groupOrder();
    const away = masteryList({ shinies: true }).filter((x) => x.expLeft && inDaycareNow(x.m.id)).map((x) => ({ x, why: 'está na creche; se você escolher, eu tiro de lá' }));
    const all = [...order, ...away];
    if (!all.length) throw new Halt('Todas as criaturas estão no nível máximo do tier delas. Para ganharem mais XP, suba o tier em Masterizar.');
    const known = new Set(all.map(({ x }) => x.m.id));
    const chosen = new Set((selected ? [selected] : cfg.upOnly.split(',')).filter((id) => known.has(id)));
    const box = make('div', 'list teams');
    const head = make('div', 'head');
    const clear = button('btn', 'refresh', 'Limpar escolha', () => { chosen.clear(); for (const b of box.querySelectorAll('input')) b.checked = false; show(); });
    box.append(head);
    // As escolhidas primeiro, para você ver o que está valendo ao abrir.
    for (const { x, why } of [...all].sort((a, b) => Number(chosen.has(b.x.m.id)) - Number(chosen.has(a.x.m.id)))) {
      const row = make('label', 'line pickable');
      const input = make('input');
      Object.assign(input, { type: 'checkbox', checked: chosen.has(x.m.id), value: x.m.id });
      input.addEventListener('change', () => { if (input.checked) chosen.add(x.m.id); else chosen.delete(x.m.id); show(); });
      row.append(input, face(x.m.gameId, genesOf(x.m), x.m.shiny), title(x) + ': ' + why);
      box.append(row);
    }
    const last = lastRoom('grupo');
    const info = make('p');
    const show = () => {
      cfg.upOnly = [...chosen].join(',');
      saveConfig();
      map.refresh();
      clear.hidden = !chosen.size;
      head.textContent = chosen.size ? chosen.size + ' escolhida(s)' : all.length + ' precisam de XP';
      info.textContent = chosen.size ? 'Upo ' + (chosen.size > 1 ? 'as escolhidas' : 'a escolhida') + ' até o nível máximo do tier. As vagas que sobram vão para outras que também ganham XP.' + (cfg.upRoom ? ' Luto só neste mapa.' : '') + (auto.evolve && !blocked('upar', 'evolve') ? ' A evolução automática está ligada por você e continua consumindo cópias.' : ' Não consumo cópias nem dados.')
        : 'Marque quem você quer upar, ou deixe sem marcar que eu escolho. ' + (cfg.upRoom ? 'Luto só neste mapa, com o máximo de criaturas que ganham XP e ainda vencem.' : 'Escolho o mapa e o time que mais rendem e troco quem chega ao máximo.' + (last ? ' Começo na hora pelo último treino, em ' + roomName(last) + '.' : ''));
    };
    const map = mapPicker('upRoom', () => [...chosen][0] ?? null, () => show(), () => chosen.size < 2);
    show();
    return {
      nodes: [info, map.row, map.test, map.result, box, clear],
      goal: () => ({ kind: 'upar', where: cfg.upRoom, only: [...chosen] })
    };
  },
  masterizar: (selected) => masterForm(selected),
  farmar(first) {
    const area = make('div');
    const info = make('p', 'here');
    let what = FARM[first] ? first : FARM[cfg.farmWhat] ? cfg.farmWhat : 'criatura';
    const slot = () => ({ criatura: 'farmCreature', item: 'farmItem', selada: 'farmSealed' })[what];
    const picked = () => ({ kind: 'farmar', what, id: slot() ? cfg[slot()] : null, amount: cfg.farmCount, room: FARM[what].odds ? cfg.farmRoom : '', team: cfg.farmTeam });
    const result = make('p', 'here tested');
    const test = button('btn', 'sandbox', 'Testar sem gastar stamina', async () => {
      test.disabled = true;
      result.hidden = false;
      const say = (t) => { result.textContent = t; };
      const goal = picked();
      const ok = await runTask('Testar farm', async (mine) => {
        try { say(await (what === 'selada' ? trySealed(cfg.farmSealed, say, mine) : tryLocal(spotsFor(goal)[0].room, say, mine))); } catch (error) { if (!(error instanceof Halt) || error.message === 'Parado.') throw error; say(error.message); }
      });
      if (!ok) say('Não deu desta vez. O motivo está no log.');
      test.disabled = false;
    });
    const line = (text, node) => { const row = make('label', 'row'); row.append(make('span', '', text), node); return row; };
    const list = (name, options, value, onPick) => {
      const select = make('select', 'pick-map');
      select.name = name;
      for (const [key, text] of options) { const o = make('option', '', text); o.value = key; select.append(o); }
      select.value = value;
      select.addEventListener('change', () => onPick(select.value));
      return select;
    };
    // Com o mapa escolhido o bot fica nele. A lista diz quem mais cai em cada um.
    function mapRow() {
      const spots = FARM[what].spots(cfg[slot()]);
      if (!spots.some((x) => x.room.id === cfg.farmRoom)) cfg.farmRoom = '';
      const about = (x) => { const others = [...speciesIn(x.room.id)].filter((id) => what !== 'criatura' || id !== cfg.farmCreature).map((gameId) => speciesName({ gameId })); return roomName(x.room.id) + (others.length ? (what === 'criatura' ? ', com ' : ': ') + others.join(', ') : ''); };
      return line('Mapa', list('farmRoom', [['', 'O bot escolhe'], ...spots.map((x) => [x.room.id, about(x)])], cfg.farmRoom, (v) => { cfg.farmRoom = v; show(); }));
    }
    const teamed = () => !['selada', 'pocoes', 'task'].includes(what); // estes já têm o time certo deles
    function show() {
      info.textContent = farmText(picked());
      test.hidden = !(what === 'selada' || (teamed() && cfg.farmTeam === 'sala')) || !spotsFor(picked()).length;
      result.hidden = true;
      saveConfig();
    }
    function draw() {
      area.replaceChildren();
      const kinds = GROUPS.find(([, , , keys]) => keys.includes(what))[3];
      if (kinds.length > 1) area.append(line('Tipo', list('farmKind', kinds.map((key) => [key, KINDS[key]]), what, (v) => { what = cfg.farmWhat = v; draw(); })));
      if (slot()) {
        const all = farmChoices(what);
        if (!all.some((x) => x.id === cfg[slot()])) cfg[slot()] = (what === 'selada' && awakenList().find((x) => all.some((c) => c.id === x.m.gameId))?.m.gameId) || (what === 'criatura' && masteryList().find((x) => x.missing && all.some((c) => c.id === x.m.gameId))?.m.gameId) || all[0]?.id || 0;
        const who = list('farmWho', all.map((x) => [x.id, x.name]), cfg[slot()], (v) => { cfg[slot()] = Number(v); cfg.farmRoom = ''; draw(); });
        who.className = 'pick';
        const count = make('input');
        Object.assign(count, { type: 'number', min: 1, max: 99, value: cfg.farmCount, name: 'farmCount' });
        count.addEventListener('change', () => { cfg.farmCount = Math.max(1, Math.min(99, Math.round(Number(count.value)) || 1)); count.value = cfg.farmCount; show(); });
        area.append(line(what === 'item' ? 'Qual item' : 'Qual criatura', who), line('Quantas', count));
      }
      if (FARM[what].odds) area.append(mapRow());
      if (teamed()) area.append(line('Time', list('farmTeam', [['sala', 'Com quem cai no mapa, para upar junto'], ['forte', 'O mais forte']], cfg.farmTeam, (v) => { cfg.farmTeam = v; show(); })));
      show();
    }
    const { bar, pick } = tabs(GROUPS.map(([key, icon, name]) => [key, icon, name]), (key) => {
      const [, , , kinds] = GROUPS.find(([k]) => k === key);
      if (!kinds.includes(what)) what = cfg.farmWhat = kinds[0];
      draw();
    });
    pick(GROUPS.find(([, , , kinds]) => kinds.includes(what))[0]);
    return {
      nodes: [bar, area, info, test, result],
      more: [button('btn', 'fight', 'Lutar no mapa aberto no jogo', () => openStart())],
      goal: () => {
        const goal = picked();
        if (spotsFor(goal).length) return goal;
        log('Farmar: ' + farmText(goal), 'warn');
        return null;
      }
    };
  },
  conta() {
    const pick = make('select', 'pick-map');
    pick.name = 'accountColor';
    for (const n of [5, 4, 3, 2]) { const o = make('option', '', n === 5 ? 'Só amarelas' : RARITY_MANY[n][0].toUpperCase() + RARITY_MANY[n].slice(1) + ' ou melhores'); o.value = n; pick.append(o); }
    pick.value = cfg.accountRarity;
    const row = make('label', 'row');
    row.append(make('span', '', 'Investir em'), pick);
    const box = make('div', 'list path');
    const draw = () => {
      const steps = accountSteps();
      box.replaceChildren(make('div', 'head', steps.length ? 'A sequência de agora' : 'Nada a fazer com esta cor'), ...steps.slice(0, 7).map((x, i) => make('div', '', (i + 1) + '. ' + x.text)), ...(steps.length > 7 ? [make('div', 'off', 'e mais ' + (steps.length - 7))] : []));
    };
    pick.addEventListener('change', () => { cfg.accountRarity = Number(pick.value); saveConfig(); draw(); });
    draw();
    return { nodes: [make('p', '', 'Faço um passo de cada vez e troco de mapa sozinho. Olho a conta de novo a cada 40 batalhas, no máximo. As shiny entram sempre. Consome cópias para subir o tier de quem está na lista.'), row, box], goal: () => ({ kind: 'conta' }) };
  },
  zerar() {
    const rooms = pendingRooms();
    if (!rooms.length && !climbable().length) throw new Halt('Nenhuma fase aberta por zerar. ' + climbText());
    let what = rooms.length && !(cfg.clearWhat === 'subir' && climbable().length) ? 'zerar' : 'subir';
    const info = make('p');
    const box = make('div', 'list');
    const { bar, pick } = tabs([['zerar', 'map', 'Vencer os que faltam'], ['subir', 'up', 'Subir a porcentagem']], (key) => {
      what = cfg.clearWhat = key;
      saveConfig();
      const list = key === 'zerar' ? rooms.map((x) => roomName(x.id) + ': ' + x.staminaCost + ' de stamina') : climbable().map((x) => roomName(x.id) + ': ' + floorName(reached(x.id)));
      info.textContent = key === 'zerar' ? 'Acho um time para cada fase e luto se a chance for de ' + cfg.clearChance + '% ou mais. As próximas vão abrindo.' : climbText() + ' Subo um andar de cada mapa por vez, sempre levando quem ganha XP se ainda vencer.';
      box.replaceChildren(make('div', 'head', list.length + (key === 'zerar' ? ' por zerar' : ' para subir')), ...list.map((x) => make('div', '', x)));
    });
    pick(what);
    return { nodes: [bar, info, box], goal: () => { if (what === 'zerar' ? pendingRooms().length : climbable().length) return { kind: 'zerar', what }; log('Zerar mapas: ' + (what === 'subir' ? climbText() : 'nenhuma fase por zerar.'), 'warn'); return null; } };
  }
};

export function openGoal(kind, choice) {
  if (!player()) return log('Estado do jogo indisponível.', 'bad');
  const [, , name] = GOALS.find(([key]) => key === kind);
  let form;
  try { form = FORMS[kind](choice); } catch (error) {
    if (!(error instanceof Halt)) console.error('[BestiaryBot NG]', error);
    return log(name + ': ' + (error instanceof Halt ? error.message : 'não consegui ler a sua conta.'), 'warn');
  }
  const win = openPanel('goal', name, (body) => {
    const more = make('details', 'more');
    const sum = make('summary', '', 'Mais opções');
    more.append(sum, ...(form.more ?? []), ...MORE[kind].map(field),
      button('btn', 'refresh', 'Recalcular os times do zero', () => { forgetAll(); log('Esqueci os times e mapas calculados. O próximo Começar procura tudo de novo.', 'warn'); }), button('btn', 'no', 'O que cada função não pode', () => openRules(kind)), button('btn', 'upgrades', 'Todas as configurações', () => openSettings(SETTINGS[kind])));
    const end = make('div', 'end stick');
    end.append(button('btn go wide', 'fight', 'Começar', () => { const goal = form.goal(); if (!goal) return; startOrSwap(name, () => { closeWindow('goal'); begin(goal); }); }));
    body.append(...form.nodes, ruleChips(kind, kind === 'masterizar' ? ['dice'] : []), more, end);
  });
  win.reopen = (id) => openGoal(kind, id);
}
export function openSealed(gameId) { cfg.farmSealed = gameId; openGoal('farmar', 'selada'); }
export const openLevel = (id) => openGoal('upar', id);
export const openMastery = (id) => openGoal('masterizar', id);
