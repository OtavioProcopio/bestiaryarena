// Começar um objetivo com outro já rodando: pergunta, para o atual, espera a batalha terminar e começa o novo.
import { stopAll } from '../automaticos.js';
import { confirmAction } from './base.js';
import { estado, run } from '../nucleo/estado.js';
import { readState, sessionActive } from '../nucleo/jogo.js';
import { log } from '../nucleo/registro.js';
import { sleep } from '../nucleo/tarefas.js';
import { keepOnStop } from '../objetivos/objetivos.js';

const LONGEST = 300000;

// name: o que vai começar. start: quem começa.
export function startOrSwap(name, start) {
  const s = readState();
  if (!estado.busy && !(run.phase !== 'idle' || (s && (s.fighting || sessionActive(s))))) return start();
  confirmAction('Trocar de objetivo', (estado.task && estado.busy ? '"' + estado.task.name + '" está rodando.' : 'Há uma batalha rodando.') + ' Paro, espero a batalha atual terminar e começo "' + name + '".', [], 'Trocar', async () => {
    stopAll('Trocando para: ' + name + '.', keepOnStop());
    const mine = estado.epoch;
    for (const end = Date.now() + LONGEST; Date.now() < end;) {
      const now = readState();
      if (mine !== estado.epoch) return; // você apertou STOP
      if (!estado.busy && run.phase === 'idle' && now && !now.fighting && !sessionActive(now)) { await sleep(1500); if (mine === estado.epoch && !estado.busy) start(); return; }
      await sleep(300);
    }
    log('A batalha atual não terminou. Não comecei "' + name + '".', 'warn');
  });
}
