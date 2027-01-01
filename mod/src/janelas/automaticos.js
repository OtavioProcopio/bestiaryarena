// Janela Automáticos: o que o bot faz sozinho, com ou sem objetivo rodando.
import { setAuto } from '../automaticos.js';
import { button, ico, make, openPanel, windows } from './base.js';
import { openSettings } from './configuracoes.js';
import { cfg } from '../nucleo/config.js';
import { AUTO_NAMES, SCROLL_NAMES } from '../nucleo/constantes.js';
import { auto } from '../nucleo/estado.js';
import { banned } from '../nucleo/proibicoes.js';
import { ACTIONS, can } from '../nucleo/regras.js';

export const AUTOS = [
  ['potion', 'stamina3', 'potion', () => 'Bebe quando a stamina fica abaixo de ' + cfg.potionBelow + ', até ' + cfg.potionLimit + ' por vez.'],
  ['sell', 'goldpile', 'sell', () => 'Quando enche, vende da pior cor para a melhor até ter ' + cfg.freeSlots + ' vagas. Respeita as suas regras.'],
  ['evolve', 'up', 'master', () => 'Sobe o tier de quem está pronta, consumindo as cópias.'],
  ['care', 'daycare', 'care', () => 'Confirma os níveis para a creche não travar.'],
  ['fuse', 'summonscroll3', 'fuse', () => 'Junta os pergaminhos iguais.'],
  ['open', 'summonscroll5', 'scroll', () => 'Abre: ' + ([1, 2, 3, 4, 5].filter((t) => !banned('open', 'tipo' + t)).map((t) => SCROLL_NAMES[t]).join(', ') || 'nenhum') + '.'],
  ['quest', 'quest', 'potion', () => 'Pega as recompensas prontas e troca a task de caça.']
];

export function openAutos() {
  openPanel('autos', 'Automáticos', (body) => {
    const box = make('div', 'switches');
    for (const [key, icon, section, why] of AUTOS) {
      const row = make('div', 'switch');
      const text = make('div');
      text.append(make('b', '', AUTO_NAMES[key]), make('span', '', why()), make('em', 'ban'));
      const toggle = make('button', 'toggle', null, () => { setAuto(key, !auto[key]); });
      toggle.dataset.auto = key;
      toggle.setAttribute('role', 'switch');
      toggle.setAttribute('aria-label', AUTO_NAMES[key]);
      const adjust = key === 'quest' ? make('i') : button('icon', 'upgrades', '', () => openSettings(section));
      if (key !== 'quest') adjust.setAttribute('aria-label', 'Ajustar ' + AUTO_NAMES[key]);
      row.append(ico(icon), text, adjust, toggle);
      box.append(row);
    }
    body.append(make('p', 'off', 'Caçando ou com a fila, o bot liga sozinho o que precisa. Aqui você deixa ligado por conta própria.'), box, button('btn', 'yes', 'O que o bot nunca faz', () => openSettings()));
  });
  showAutos();
}
export function showAutos() {
  for (const node of windows.autos?.querySelectorAll('[data-auto]') ?? []) {
    const key = node.dataset.auto;
    node.setAttribute('aria-checked', String(auto[key]));
    node.parentNode.querySelector('em').textContent = ACTIONS[key] && !can(key) ? 'Você não deixou o bot ' + ACTIONS[key] + '.' : '';
  }
}
