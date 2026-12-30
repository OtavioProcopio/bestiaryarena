// Janela Treinar em grupo.
import { Halt } from '../nucleo/erros.js';
import { button, creatureLine, make, openPanel } from './base.js';
import { openSettings } from './configuracoes.js';
import { cfg } from '../nucleo/config.js';
import { shortExp } from '../nucleo/formato.js';
import { log } from '../nucleo/registro.js';
import { runTask } from '../nucleo/tarefas.js';
import { learnersNow, trainGroup } from '../treino/grupo.js';
import { title } from '../treino/maestria.js';

export function openGroup() {
  let list;
  try { list = learnersNow(); } catch (error) { return log('Treino em grupo: ' + (error instanceof Halt ? error.message : 'erro ao ler as criaturas.'), 'bad'); }
  if (!list.length) return log('Nenhuma criatura precisa de XP: todas estão no nível máximo do tier delas.', 'warn');
  openPanel('group', 'Treinar em grupo', (body) => {
    const status = make('p', 'off');
    const box = make('div', 'list teams');
    box.append(make('div', 'head', list.length + ' precisam de XP'), ...list.map((x) => creatureLine(x.m, title(x) + ': ' + shortExp(x.expLeft) + ' até o nível ' + x.cap)));
    const go = button('btn calc', 'fight', 'Começar', async () => {
      const ok = await runTask('Treino em grupo', (mine) => trainGroup((text) => { status.textContent = text; }, mine));
      if (!ok) status.textContent = 'Parou. Veja o log.';
    });
    const end = make('div', 'end');
    end.append(button('btn', 'upgrades', 'Configurar', () => openSettings('master')), go);
    body.append(make('p', '', 'Cada criatura do time ganha a XP inteira da batalha. Procuro o mapa e o time que vencem ' + cfg.masterChance + '% ou mais levando o máximo de criaturas que ainda sobem de nível, e troco quem chegar ao máximo. Gasta stamina, até ' + cfg.masterBattles + ' batalhas. Não consome criaturas.'), box, status, end);
  });
}
