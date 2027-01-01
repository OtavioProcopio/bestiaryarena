// Contas adiantadas: enquanto uma batalha roda, o bot já calcula a próxima. O resultado fica nas notas (notas.js),
// então quem precisar dele depois encontra pronto. Uma por vez, e nada aqui gasta ou muda coisa sua.
import { Halt } from '../nucleo/erros.js';
import { run } from '../nucleo/estado.js';
import { checkEpoch, sleep } from '../nucleo/tarefas.js';

let going = null; // { key, over }
export function ahead(key, fn, mine) {
  if (going) return;
  const me = going = { key, over: null };
  me.over = (async () => {
    try {
      while (run.phase !== 'watching') { await sleep(300); checkEpoch(mine); }
      await fn();
    } catch (error) { if (!(error instanceof Halt)) console.error('[BestiaryBot NG]', error); } finally { if (going === me) going = null; }
  })();
}
// A mesma conta já está no meio? Espera por ela em vez de começar outra.
export const joined = async (key) => { if (going?.key === key) await going.over; };
