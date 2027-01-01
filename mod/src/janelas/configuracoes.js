// Janela de configurações.
import { setAuto } from '../automaticos.js';
import { forgetAll } from '../batalha/memoria.js';
import { ruleBlock } from './regras.js';
import { beside, button, closeWindow, ico, make, openWindow } from './base.js';
import { CHOICES, FIELDS, cfg, saveConfig } from '../nucleo/config.js';
import { YES_NO } from '../nucleo/constantes.js';
import { auto } from '../nucleo/estado.js';
import { notify } from '../nucleo/avisos.js';
import { log } from '../nucleo/registro.js';

// Uma janela só para tudo: cada parte do bot é uma aba, com o que ele nunca faz e os números. Nada muda antes de Salvar.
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
  ['team', 'autosetup', 'Melhor time', 'Mais tempo acha times melhores.']
];

export function openSettings(first = 'sell') {
  closeWindow('settings');
  const win = openWindow('settings', 'Configurações');
  const area = make('div', 'opts');
  const nav = make('nav');
  const inputs = [];
  const texts = [];
  const toggles = [];
  const rules = [];
  const pages = {};
  const show = (key) => {
    for (const [k, page] of Object.entries(pages)) page.section.hidden = k !== key;
    for (const [k, page] of Object.entries(pages)) page.tab.setAttribute('aria-selected', String(k === key));
  };
  area.append(nav);
  for (const [key, icon, name, note, textField, autoKey, rule] of SECTIONS) {
    const section = make('section');
    const head = make('b');
    head.append(ico(icon), name);
    section.append(head);
    if (note) section.append(make('p', 'off', note));
    if (rule) { const r = ruleBlock(rule); rules.push({ key, ...r }); section.append(r.node); }
    if (rule && (autoKey || FIELDS[key])) section.append(make('h4', 'more4', 'Ajustes'));
    if (autoKey) {
      const row = make('label', 'row');
      const box = make('input');
      Object.assign(box, { type: 'checkbox', checked: auto[autoKey], name: 'auto-' + autoKey });
      row.append(make('span', '', 'Deixar ligado mesmo sem caçar'), box);
      section.append(row);
      toggles.push({ key: autoKey, box, was: auto[autoKey] });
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
      row.append(make('span', '', label), input);
      section.append(row);
      inputs.push({ name: field, input, min, max, fallback, key });
    }
    if (textField) {
      const row = make('label', 'row');
      const text = make('input', 'text');
      Object.assign(text, { value: cfg[textField[0]], placeholder: 'ex.: Dragon, Rat', name: textField[0] });
      row.append(make('span', '', textField[1]), text);
      section.append(row);
      texts.push({ name: textField[0], text });
    }
    if (key === 'team') section.append(button('btn', 'autosetup', 'Esquecer os times calculados', () => { forgetAll(); log('Esqueci os times guardados. Na próxima vez, procuro tudo de novo.'); }));
    const tab = button('', icon, name, () => show(key));
    nav.append(tab);
    area.append(section);
    pages[key] = { section, tab };
  }
  const foot = make('div', 'foot');
  foot.append(
    make('button', 'btn', 'Padrão desta aba', () => { for (const x of inputs) if (!pages[x.key].section.hidden) { x.input.value = x.fallback; x.input.removeAttribute('aria-invalid'); } for (const r of rules) if (!pages[r.key].section.hidden) r.reset(); }),
    make('button', 'btn', 'Cancelar', () => closeWindow('settings')),
    button('btn', 'yes', 'Salvar', () => {
      let wrong = null;
      for (const x of inputs) {
        const n = Number(x.input.value);
        const ok = x.input.value !== '' && Number.isInteger(n) && n >= x.min && n <= x.max;
        x.input.setAttribute('aria-invalid', String(!ok));
        if (!ok && !wrong) wrong = x;
      }
      if (wrong) { show(wrong.key); return log('Valor fora do permitido (de ' + wrong.min + ' a ' + wrong.max + '), marcado em vermelho.', 'bad'); }
      for (const { name, input } of inputs) cfg[name] = Number(input.value);
      for (const { name, text } of texts) cfg[name] = text.value;
      for (const r of rules) r.save();
      saveConfig();
      closeWindow('settings');
      log('Configuração salva.');
      notify('mudou');
      for (const { key, box, was } of toggles) if (box.checked !== was) setAuto(key, box.checked);
    })
  );
  win.append(area, foot);
  show(first);
  beside(win);
}
