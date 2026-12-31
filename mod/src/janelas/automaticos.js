// Janela Automáticos: o que o bot faz sozinho, com ou sem objetivo rodando.
import { setAuto } from '../automaticos.js';
import { button, ico, make, openPanel, windows } from './base.js';
import { openSettings } from './configuracoes.js';
import { cfg } from '../nucleo/config.js';
import { AUTO_NAMES, SCROLL_NAMES } from '../nucleo/constantes.js';
import { auto } from '../nucleo/estado.js';
import { ACTIONS, MODES, can, modeNow } from '../nucleo/regras.js';
import { openRules } from './regras.js';

export const AUTOS = [
  ['potion', 'stamina3', 'potion', () => 'Bebe quando a stamina fica abaixo de ' + cfg.potionBelow + ', até ' + cfg.potionLimit + ' por vez.'],
  ['sell', 'goldpile', 'sell', () => 'Vende as novas com genes abaixo de ' + cfg.sellBelow + '% e mantém ' + cfg.freeSlots + ' vagas livres.'],
  ['evolve', 'up', 'master', () => 'Sobe o tier de quem está pronta, consumindo as cópias.'],
  ['care', 'daycare', 'care', () => 'Confirma os níveis para a creche não travar.'],
  ['fuse', 'summonscroll3', 'fuse', () => 'Junta os pergaminhos iguais até ' + SCROLL_NAMES[cfg.fuseMaxTier] + '.'],
  ['open', 'summonscroll5', 'scroll', () => 'Abre a partir de ' + SCROLL_NAMES[cfg.openTier] + '.'],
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
    body.append(make('p', 'off', 'Os objetivos ligam sozinhos o que precisam. Aqui você liga por conta própria.'), box, button('btn', 'no', 'O que cada função não pode', () => openRules()));
  });
  showAutos();
}
export function showAutos() {
  for (const node of windows.autos?.querySelectorAll('[data-auto]') ?? []) {
    const key = node.dataset.auto;
    node.setAttribute('aria-checked', String(auto[key]));
    node.parentNode.querySelector('em').textContent = ACTIONS[key] && !can(key) ? 'Proibido agora por ' + MODES[modeNow()] + '.' : key === 'evolve' && !can('dice') ? 'Sem dados: proibido por ' + MODES[modeNow()] + '.' : '';
  }
}
