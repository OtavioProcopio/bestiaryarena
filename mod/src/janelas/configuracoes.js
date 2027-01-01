// Janela de configurações.
import { setAuto } from '../automaticos.js';
import { forgetAll } from '../batalha/memoria.js';
import { ruleBlock } from './regras.js';
import { beside, button, closeWindow, ico, make, openWindow } from './base.js';
import { PANELS, letter, resize, setPanel } from './tamanho.js';
import { CHOICES, FIELDS, cfg, saveConfig } from '../nucleo/config.js';
import { YES_NO } from '../nucleo/constantes.js';
import { auto } from '../nucleo/estado.js';
import { notify } from '../nucleo/avisos.js';
import { log } from '../nucleo/registro.js';

// Uma janela só para tudo: cada parte do bot é uma aba, com o que ele nunca faz e os números. Cada mudança já vale na hora.
// [chave, ícone, nome, nota, campo de texto, automático, regra]
const SECTIONS = [
  ['sell', 'goldpile', 'Venda', 'Sai sempre da pior cor para a melhor, e só quando o bestiário enche.', null, 'sell', 'sell'],
  ['squeeze', 'dust', 'Espremer', 'Transforma amarela que sobra em poeira.', null, null, 'squeeze'],
  ['master', 'star-tier-4', 'Masterizar', 'Consome cópias para subir o tier de quem chegou ao nível máximo. Não usa dados sozinho.', null, 'evolve', 'evolve'],
  ['dice', 'mini-dicemanipulator', 'Dados', 'Rolam os genes. O jogo sempre fica com o resultado novo, mesmo pior.', null, null, 'dice'],
  ['care', 'daycare', 'Creche', 'Confirma cada nível para a creche não travar.', null, 'care', 'care'],
  ['potion', 'stamina3', 'Poções', 'Usa primeiro as menores.', null, 'potion', 'potion'],
  ['fuse', 'summonscroll3', 'Juntar pergaminhos', 'O Exceptional dá criatura amarela e é o único com chance de shiny (1%).', null, 'fuse', 'fuse'],
  ['scroll', 'summonscroll1', 'Abrir pergaminhos', 'Começa pelos melhores e espera se o bestiário encher.', ['scrollWanted', 'Parar se sair'], 'open', 'open'],
  ['battle', 'autoplay', 'Batalha', null, null, null, 'hunt'],
  ['clear', 'map', 'Zerar e subir mapas', null],
  ['account', 'quest', 'Fila', null],
  ['shiny', 'shiny-star', 'Caça a shiny', 'Usa só pergaminho Exceptional, o único que pode dar shiny, e para no primeiro.'],
  ['team', 'autosetup', 'Melhor time', 'Mais tempo acha times melhores.'],
  ['screen', 'upgrades', 'Tamanho da tela', null]
];

// O painel e a letra: muda na hora, para você ver enquanto escolhe.
function screenBlock() {
  const box = make('div');
  const draw = () => {
    const sizes = make('div', 'chips');
    for (const [i, name] of PANELS.entries()) {
      const b = make('button', 'chip', name, () => { setPanel(i); draw(); });
      b.setAttribute('role', 'radio');
      b.setAttribute('aria-checked', String(cfg.panel === i));
      sizes.append(b);
    }
    const text = make('div', 'stepper');
    const step = (sign, label, by) => { const b = make('button', '', sign, () => { resize(by); draw(); }); b.setAttribute('aria-label', label); return b; };
    text.append(step('–', 'Letra menor', -1), make('b', 'letter', letter() + '%'), step('+', 'Letra maior', 1));
    box.replaceChildren(make('h4', '', 'Painel'), sizes, make('h4', 'more4', 'Letra'), text);
  };
  draw();
  return { node: box, reset() { setPanel(1); resize(-cfg.textSize); draw(); } };
}

// Sem first, no celular aparece a lista das partes; no computador, a primeira já aberta.
export function openSettings(first = '') {
  closeWindow('settings');
  const win = openWindow('settings', 'Configurações');
  const area = make('div', 'opts');
  const nav = make('nav');
  const state = make('span', 'grow off', 'Salva sozinho.');
  const saved = () => { state.textContent = '✓ Salvo'; state.className = 'grow on'; notify('mudou'); };
  const pages = {};
  let shown = '';
  const show = (key) => {
    shown = key || 'sell';
    area.classList.toggle('inside', !!key);
    for (const [k, page] of Object.entries(pages)) { page.section.hidden = k !== shown; page.tab.setAttribute('aria-selected', String(k === shown)); }
  };
  area.append(nav);
  for (const [key, icon, name, note, textField, autoKey, rule] of SECTIONS) {
    const section = make('section');
    const resets = [];
    const head = make('b');
    const back = make('button', 'back', '‹', () => show(''));
    back.setAttribute('aria-label', 'Todas as configurações');
    head.append(back, ico(icon), name);
    section.append(head);
    if (note) section.append(make('p', 'off', note));
    if (key === 'screen') { const r = screenBlock(); resets.push(r.reset); section.append(r.node); }
    if (rule) { const r = ruleBlock(rule, saved); resets.push(r.reset); section.append(r.node); }
    if (rule && (autoKey || FIELDS[key])) section.append(make('h4', 'more4', 'Ajustes'));
    if (autoKey) {
      const row = make('label', 'row');
      const box = make('input');
      Object.assign(box, { type: 'checkbox', checked: auto[autoKey], name: 'auto-' + autoKey });
      box.addEventListener('change', () => { setAuto(autoKey, box.checked); box.checked = auto[autoKey]; saved(); });
      row.append(make('span', '', 'Deixar ligado mesmo sem caçar'), box);
      section.append(row);
    }
    for (const [field, label, fallback, min, max] of FIELDS[key] ?? []) {
      const row = make('label', 'row');
      const choices = CHOICES[field];
      const input = make(choices ? 'select' : 'input');
      if (choices) for (let n = min; n <= max; n++) { const o = make('option', '', choices === YES_NO ? choices[n] : n + ' - ' + choices[n]); o.value = n; input.append(o); }
      else Object.assign(input, { type: 'number', min, max });
      input.name = field;
      input.value = cfg[field];
      input.title = 'De ' + min + ' a ' + max + '. Padrão: ' + fallback + '.';
      const put = (n) => { cfg[field] = n; saveConfig(); saved(); };
      input.addEventListener('change', () => {
        const n = Number(input.value);
        const ok = input.value !== '' && Number.isInteger(n) && n >= min && n <= max;
        input.setAttribute('aria-invalid', String(!ok));
        if (ok) return put(n);
        state.textContent = 'Não salvei: use de ' + min + ' a ' + max + '.';
        state.className = 'grow bad';
      });
      resets.push(() => { input.value = fallback; input.removeAttribute('aria-invalid'); put(fallback); });
      row.append(make('span', '', label), input);
      section.append(row);
    }
    if (textField) {
      const row = make('label', 'row');
      const text = make('input', 'text');
      Object.assign(text, { value: cfg[textField[0]], placeholder: 'ex.: Dragon, Rat', name: textField[0] });
      text.addEventListener('change', () => { cfg[textField[0]] = text.value; saveConfig(); saved(); });
      row.append(make('span', '', textField[1]), text);
      section.append(row);
    }
    if (key === 'team') section.append(button('btn', 'autosetup', 'Esquecer os times calculados', () => { forgetAll(); log('Esqueci os times guardados. Na próxima vez, procuro tudo de novo.'); saved(); }));
    const tab = button('', icon, name, () => show(key));
    nav.append(tab);
    area.append(section);
    pages[key] = { section, tab, reset: () => resets.forEach((r) => r()) };
  }
  const foot = make('div', 'foot');
  foot.append(state, make('button', 'link', 'Voltar ao padrão', () => { pages[shown].reset(); saved(); }));
  win.append(area, foot);
  show(first);
  beside(win);
}
