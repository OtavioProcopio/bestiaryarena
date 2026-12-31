// A lista do que cada função não pode fazer: a janela completa e os botões que aparecem na tela de cada objetivo.
import { button, ico, make, openPanel, tabs, windows } from './base.js';
import { cfg, defaults, saveConfig } from '../nucleo/config.js';
import { ACTIONS, MODES, blocked, modeNow, setBlocked } from '../nucleo/regras.js';
import { log } from '../nucleo/registro.js';

const ICONS = { livre: 'fight', upar: 'creature', masterizar: 'star-tier-4', farmar: 'goldpile', zerar: 'map', conta: 'up' };
const LOOK = {
  dice: ['mini-dicemanipulator', 'Os dados que rolam as repetidas até a cor que falta.'],
  evolve: ['up', 'Subir de tier come as repetidas.'],
  sell: ['goldpile', 'As fracas, para abrir vaga.'],
  squeeze: ['dust', 'As amarelas sem uso viram poeira.'],
  potion: ['stamina3', 'Sem poção, espera a stamina voltar ou para.'],
  open: ['summonscroll5', 'Pergaminhos viram criaturas.'],
  fuse: ['summonscroll3', 'Os iguais viram um melhor.'],
  care: ['daycare', 'Confirmar níveis, pôr e tirar criaturas.']
};
const SHORT = { dice: 'Dados', evolve: 'Consumir cópias', sell: 'Vender', squeeze: 'Espremer', potion: 'Poção', open: 'Abrir pergaminhos', fuse: 'Juntar pergaminhos', care: 'Creche' };
const label = (mode, action) => 'Não ' + (['masterizar', 'conta'].includes(mode) && action === 'evolve' ? 'consumir cópias para subir outras' : ACTIONS[action]);

function checkbox(mode, action) {
  const box = make('input');
  Object.assign(box, { type: 'checkbox', checked: blocked(mode, action), name: 'nao-' + action });
  box.addEventListener('change', () => {
    setBlocked(mode, action, box.checked);
    saveConfig();
    log(MODES[mode] + (box.checked ? ' agora não pode ' : ' agora pode ') + ACTIONS[action] + '.');
  });
  return box;
}

// Versão curta, para a tela do objetivo. skip: o que a tela já pergunta de outro jeito.
export function ruleChips(mode, skip = []) {
  const box = make('div');
  const chips = make('div', 'chips no');
  for (const action of Object.keys(ACTIONS)) {
    if (skip.includes(action)) continue;
    const chip = make('label', 'chip');
    chip.title = label(mode, action);
    chip.append(checkbox(mode, action), SHORT[action]);
    chips.append(chip);
  }
  box.append(make('p', 'label', 'Proibir em ' + MODES[mode]), chips);
  return box;
}

export function openRules(first = modeNow()) {
  openPanel('rules', 'O que não pode', (body) => {
    const area = make('div', 'switches');
    const note = make('p', 'off');
    let mode = first;
    const { bar, pick } = tabs(Object.entries(MODES).map(([key, name]) => [key, ICONS[key], name]), (key) => {
      mode = key;
      note.textContent = key === 'livre' ? 'Vale quando nenhum objetivo está rodando: batalha que você começou ou só os automáticos.' : key === 'masterizar' ? 'Os dados aqui são o mesmo que Com dados e Sem dados na tela de Masterizar.' : 'Vale enquanto ' + MODES[key] + ' está rodando.';
      area.replaceChildren(...Object.keys(ACTIONS).map((action) => {
        const row = make('label', 'switch ban');
        const text = make('div');
        text.append(make('b', '', label(key, action)), make('span', '', LOOK[action][1]));
        row.append(ico(LOOK[action][0]), text, checkbox(key, action));
        return row;
      }));
    });
    bar.classList.add('wrap');
    const end = make('div', 'end');
    end.append(button('btn', 'refresh', 'Voltar ao padrão', () => {
      cfg.blocked = defaults.blocked;
      cfg.diceCopies = defaults.diceCopies;
      saveConfig();
      log('Listas do que não pode: de volta ao padrão.');
      pick(mode);
    }));
    body.append(make('p', '', 'O que estiver marcado o bot não faz enquanto aquela função roda, nem com o automático ligado. O que você mesmo manda, clicando, continua funcionando.'), bar, note, area, end);
    pick(first);
  });
  return windows.rules;
}
