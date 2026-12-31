// Janela Iniciar batalha.
import { startHere } from '../batalha/iniciar.js';
import { button, ico, make, openPanel, windows } from './base.js';
import { openSettings } from './configuracoes.js';
import { ruleChips } from './regras.js';
import { cfg, saveConfig } from '../nucleo/config.js';
import { TEAM_GOALS } from '../nucleo/constantes.js';
import { readState } from '../nucleo/jogo.js';
import { log } from '../nucleo/registro.js';
import { runTask } from '../nucleo/tarefas.js';

// Escolha entre cartões: [valor, ícone, título, explicação].
function cards(name, options, value, onPick) {
  const box = make('div', 'cards');
  for (const [key, icon, title, why] of options) {
    const card = make('label', 'card');
    const radio = make('input');
    Object.assign(radio, { type: 'radio', name, value: key, checked: key === value });
    radio.addEventListener('change', () => onPick(key));
    card.append(radio, ico(icon), make('b', '', title), make('span', '', why));
    box.append(card);
  }
  return box;
}

// board: o time já está no mapa porque você acabou de escolher; a preferência guardada não muda.
export function openStart({ board = false } = {}) {
  let best = board ? 0 : cfg.startBest;
  if (!readState()) return log('Estado do jogo indisponível.', 'bad');
  const win = openPanel('start', 'Iniciar batalha', (body) => {
    const here = make('p', 'here');
    const status = make('p', 'off', 'As escolhas ficam guardadas para a próxima vez.');
    const meter = make('div', 'meter');
    const fill = make('i');
    meter.append(fill);
    meter.hidden = true;
    const goal = make('select');
    goal.name = 'startGoal';
    for (const [value, label] of TEAM_GOALS) { const o = make('option', '', label); o.value = value; goal.append(o); }
    goal.value = TEAM_GOALS.some(([value]) => value === cfg.startGoal) ? cfg.startGoal : 'velocidade';
    const max = make('input');
    Object.assign(max, { type: 'number', name: 'startMax', min: 1, max: 1000, value: cfg.battleMax });
    const goalRow = make('label', 'row');
    goalRow.append(make('span', '', 'Procurar o time que consegue'), goal);
    const maxRow = make('label', 'row');
    maxRow.append(make('span', '', 'Parar depois de quantas batalhas'), max);
    const adapt = () => { goalRow.hidden = !best; maxRow.hidden = !cfg.startAuto; };
    const go = button('btn go', 'fight', 'Começar', async () => {
      const limit = Number(max.value);
      max.setAttribute('aria-invalid', String(!(Number.isInteger(limit) && limit >= 1 && limit <= 1000)));
      if (max.getAttribute('aria-invalid') === 'true') return log('O número de batalhas vai de 1 a 1000.', 'bad');
      Object.assign(cfg, { battleMax: limit, startGoal: goal.value });
      saveConfig();
      go.disabled = true;
      const ok = await runTask('Iniciar batalha', (mine) => startHere({ best: !!best, goal: goal.value, mode: cfg.startAuto ? 'autoplay' : 'manual' }, (text, percent) => {
        status.textContent = text;
        meter.hidden = false;
        fill.style.width = percent + '%';
      }, mine));
      go.disabled = false;
      meter.hidden = true;
      status.textContent = ok ? 'Batalha em andamento. STOP para.' : 'Não começou. Veja o motivo no log.';
    });
    const end = make('div', 'end');
    end.append(button('btn', 'upgrades', 'Configurar', () => openSettings('battle')), go);
    body.append(
      here,
      cards('startTeam', [['1', 'autosetup', 'Melhor time', 'Procuro e coloco no mapa.'], ['0', 'creature', 'Time do mapa', 'Uso quem já está lá.']], String(best), (v) => { best = cfg.startBest = Number(v); saveConfig(); adapt(); }),
      cards('startMode', [['1', 'autoplay', 'Autoplay', 'Repete até o limite.'], ['0', 'fight', 'Uma batalha', 'Luta uma vez e para.']], String(cfg.startAuto), (v) => { cfg.startAuto = Number(v); saveConfig(); adapt(); }),
      goalRow, maxRow, ruleChips('livre'), status, meter, end
    );
    adapt();
    // O mapa e a stamina mudam com a janela aberta.
    body.redraw = () => {
      const s = readState();
      const fits = s?.cost && s.stamina !== null ? Math.max(0, Math.floor((s.stamina - cfg.battleReserve) / s.cost)) : null;
      here.textContent = !s?.map ? 'Escolha um mapa no jogo.' : s.map + (s.cost ? ': ' + s.cost + ' de stamina por batalha' : '') + (fits === null ? '.' : fits ? ', dá para ' + fits + ' agora.' : ', falta stamina agora.');
    };
    body.redraw();
  });
  win.redraw = win.querySelector('.body').redraw;
  return windows.start;
}
