// Janela de configurações.
import { setAuto } from '../automaticos.js';
import { forgetAll } from '../batalha/memoria.js';
import { beside, button, closeWindow, ico, make, openWindow } from './base.js';
import { CHOICES, FIELDS, cfg, saveConfig } from '../nucleo/config.js';
import { AUTO_NAMES, YES_NO } from '../nucleo/constantes.js';
import { auto } from '../nucleo/estado.js';
import { log } from '../nucleo/registro.js';

// Uma janela só para tudo: cada parte do bot é uma aba. Nada muda antes de Salvar.
const SECTIONS = [
  ['allow', 'yes', 'O bot pode', 'O que ele pode fazer sozinho com as suas coisas. Dados não entram aqui: só saem no passo de masterizar em que você escolher usar.'],
  ['account', 'quest', 'Plano', 'Vale para o plano inteiro.'],
  ['potion', 'stamina3', 'Poções', 'Usa primeiro as menores.', null, 'potion'],
  ['fuse', 'summonscroll3', 'Juntar pergaminhos', 'Vale a pena para tudo: o Exceptional dá criatura amarela e é o único com chance de shiny (1%).', null, 'fuse'],
  ['scroll', 'summonscroll1', 'Usar pergaminhos', 'Abrir sozinho começa pelos melhores e espera se o bestiário encher. Não abre abaixo do tipo escolhido.', ['scrollWanted', 'Parar se sair'], 'open'],
  ['sell', 'goldpile', 'Venda', 'Nunca vende: travada, shiny, selada, despertada, equipada, treinada, em time salvo ou na creche. A automática não vende com espaço sobrando: começa pelas piores quando o bestiário passa da ocupação escolhida, e guarda as cópias úteis.', ['sellNever', 'Nunca vender'], 'sell'],
  ['battle', 'autoplay', 'Batalha', null],
  ['clear', 'map', 'Zerar e subir mapas', null],
  ['master', 'star-tier-4', 'Masterizar', 'A evolução automática sobe o tier de quem já está no nível máximo, mesmo com batalha rodando. Nunca usa dados sozinha. Consome as cópias sem perguntar. Nunca usa travada, shiny, equipada, treinada, em time salvo ou com genes protegidos.', null, 'evolve'],
  ['dice', 'mini-dicemanipulator', 'Dados', 'Rolam os genes. O jogo sempre fica com o resultado novo, mesmo pior; por isso o bot só rola repetidas sozinho, nunca a principal.'],
  ['care', 'daycare', 'Creche', 'Confirma cada nível para a creche não travar. Funciona junto com as outras tarefas.', null, 'care'],
  ['shiny', 'shiny-star', 'Caça a shiny', 'Usa só pergaminho Exceptional, o único que pode dar shiny, e para no primeiro.'],
  ['team', 'autosetup', 'Melhor time', 'Mais tempo acha times melhores.']
];

export function openSettings(first = 'allow') {
  closeWindow('settings');
  const win = openWindow('settings', 'Configurações');
  const area = make('div', 'opts');
  const nav = make('nav');
  const inputs = [];
  const texts = [];
  const toggles = [];
  const pages = {};
  const show = (key) => {
    for (const [k, page] of Object.entries(pages)) page.section.hidden = k !== key;
    for (const [k, page] of Object.entries(pages)) page.tab.setAttribute('aria-selected', String(k === key));
  };
  area.append(nav);
  for (const [key, icon, name, note, textField, autoKey] of SECTIONS) {
    const section = make('section');
    const head = make('b');
    head.append(ico(icon), name);
    section.append(head);
    if (note) section.append(make('p', 'off', note));
    if (autoKey) {
      const row = make('label', 'row');
      const box = make('input');
      Object.assign(box, { type: 'checkbox', checked: auto[autoKey], name: 'auto-' + autoKey });
      row.append(make('span', '', AUTO_NAMES[autoKey] + ' ligada'), box);
      section.append(row);
      toggles.push({ key: autoKey, box, was: auto[autoKey] });
    }
    for (const [field, label, fallback, min, max] of FIELDS[key]) {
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
    make('button', 'btn', 'Padrão desta aba', () => { for (const x of inputs) if (!pages[x.key].section.hidden) { x.input.value = x.fallback; x.input.removeAttribute('aria-invalid'); } }),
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
      saveConfig();
      closeWindow('settings');
      log('Configuração salva.');
      for (const { key, box, was } of toggles) if (box.checked !== was) setAuto(key, box.checked);
    })
  );
  win.append(area, foot);
  show(first);
  beside(win);
}
