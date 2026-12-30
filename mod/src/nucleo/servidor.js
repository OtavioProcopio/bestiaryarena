// Único lugar que faz pedidos ao servidor do jogo.
import { Halt } from './erros.js';
import { API_GAP_MS } from './constantes.js';
import { estado } from './estado.js';
import { humanCheckVisible } from './jogo.js';
import { checkEpoch, sleep } from './tarefas.js';

// Mesmos pedidos que os mods da comunidade fazem, usando a sessão já aberta no navegador.
// Nunca repete um pedido: se a resposta se perde, a ação pode já ter acontecido.
// json undefined = pedido sem dados. vazio: aceita uma resposta sem conteúdo, para os poucos pedidos que não devolvem nada.
export async function api(procedure, json, mine, { vazio = false } = {}) {
  while (Date.now() < estado.nextCallAt) { await sleep(Math.min(200, estado.nextCallAt - Date.now())); checkEpoch(mine); }
  checkEpoch(mine);
  if (humanCheckVisible()) throw new Halt('Verificação humana na tela. Resolva você mesmo.');
  estado.nextCallAt = Date.now() + API_GAP_MS;
  let response;
  let body;
  try {
    response = await fetch('/api/trpc/' + procedure + '?batch=1', {
      method: 'POST',
      credentials: 'include',
      headers: { 'content-type': 'application/json', 'X-Game-Version': String(globalThis.state?.GAME_VERSION ?? '1') },
      body: JSON.stringify({ 0: json === undefined ? { json: null, meta: { values: ['undefined'] } } : { json } })
    });
    body = await response.json().catch(() => null);
  } catch (_) {
    throw new Halt('Falha de rede. Recarregue o jogo para conferir o que aconteceu.');
  }
  if (response.status === 429) {
    estado.nextCallAt = Date.now() + 60000;
    throw new Halt('O jogo pediu para ir mais devagar (429). Espere um minuto.');
  }
  const data = body?.[0]?.result?.data?.json;
  if (!response.ok || body?.[0]?.error || (data == null && !(vazio && body?.[0]?.result))) {
    const why = body?.[0]?.error?.json?.message;
    throw Object.assign(new Halt('O jogo recusou o pedido' + (why ? ': ' + String(why).slice(0, 80) : ' (' + response.status + ')') + '.'), { recusado: true });
  }
  return data ?? {};
}
