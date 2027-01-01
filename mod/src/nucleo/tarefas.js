// Fila de tarefas: uma longa por vez, ações curtas junto, e STOP cancelando tudo.
import { calculating } from './conta.js';
import { Halt } from './erros.js';
import { notify } from './avisos.js';
import { count, estado, run } from './estado.js';
import { player } from './jogo.js';
import { log } from './registro.js';

// Sem plano, cada tarefa solta para neste número de batalhas. No plano, quem conta é o plano.
export const battleCap = () => (estado.focus ? Infinity : 60);
export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// mine: o número da vez em que a ação começou. Nas que você manda clicando é { epoch, byHand: true }.
export const checkEpoch = (mine) => { if ((mine?.epoch ?? mine) !== estado.epoch) throw new Halt('Parado.'); };

// Ações curtas que você confirmou na janela não esperam o treino nem a procura de time: rodam junto.
// Cada uma confere de novo as criaturas antes de pedir ao jogo, e os pedidos continuam um por vez.
// auto: quem chama é um automático, então vale o que você deixou o bot fazer (regras.js).
export async function runQuick(name, fn, { auto = false } = {}) {
  const mine = estado.epoch;
  while (estado.quick) { await sleep(200); if (mine !== estado.epoch) return false; } // uma por vez, na ordem dos cliques
  estado.quick = true;
  try {
    if (!player()) throw new Halt('Estado do jogo indisponível.');
    await fn(auto ? mine : { epoch: mine, byHand: true });
    return true;
  } catch (error) {
    if (!(error instanceof Halt)) console.error('[BestiaryBot NG]', error);
    if (mine === estado.epoch) log(name + ': ' + (error instanceof Halt ? error.message : 'erro inesperado, veja o console.'), 'bad');
    return false;
  } finally {
    estado.quick = false;
    notify('mudou');
  }
}

// Dentro de uma tarefa longa: espera a vez para não mexer nas criaturas junto com um automático.
export async function exclusive(mine, fn) {
  await quiet(mine);
  estado.quick = true;
  try { return await fn(); } finally { estado.quick = false; }
}

// Espera a ação curta que já saiu terminar, para o time não perder ninguém entre a conferência e o Start.
export async function quiet(mine) { while (estado.quick) { await sleep(200); checkEpoch(mine); } }

// Entre procurar o time e começar a luta, os automáticos não mexem nas criaturas. Com a batalha rodando, o time
// já está no mapa e fica protegido, então o resto do inventário pode ser cuidado.
export const herdFree = () => !estado.busy || run.phase !== 'idle';
// Vender sobra, consumir cópia e abrir pergaminho também podem durante uma conta: ela só escolhe a melhor de cada espécie, nunca as sobras,
// e o time é conferido de novo antes de lutar. A creche leva as melhores, então ela espera a conta.
export const sparesFree = () => herdFree() || calculating();

// extra: { goal, keep, left } quando é o plano ou outra tarefa que luta (veja objetivos/objetivos.js).
export async function runTask(name, fn, extra = {}) {
  if (estado.busy) { log('Aguarde: ' + (estado.doing || 'outra tarefa') + ' em andamento. STOP cancela.', 'warn'); return false; }
  estado.busy = true;
  estado.doing = name;
  const mine = estado.epoch;
  const task = estado.task = { name, epoch: mine, began: Date.now(), count: { ...count }, say: '', ...extra };
  const end = (ok, why) => { task.ended = { ok, why, at: Date.now(), count: { ...count } }; };
  notify('mudou');
  try {
    if (!player()) throw new Halt('Estado do jogo indisponível.');
    await fn(mine);
    end(true, '');
    return true;
  } catch (error) {
    if (!(error instanceof Halt)) console.error('[BestiaryBot NG]', error);
    const why = error instanceof Halt ? error.message : 'erro inesperado, veja o console.';
    end(false, mine === estado.epoch ? why : 'Você parou.');
    if (mine === estado.epoch) log(name + ': ' + why, 'bad');
    return false;
  } finally {
    estado.busy = false;
    notify('mudou');
  }
}

export const pause = () => new Promise((resolve) => {
  const channel = new MessageChannel(); // não sofre o atraso dos timers quando a aba está escondida
  channel.port1.onmessage = () => { channel.port1.close(); resolve(); };
  channel.port2.postMessage(0);
});

export async function waitFor(test, ms, mine) {
  for (const end = Date.now() + ms; Date.now() < end;) {
    checkEpoch(mine);
    if (test()) return true;
    await sleep(100);
  }
  return false;
}
