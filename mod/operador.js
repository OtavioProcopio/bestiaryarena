// Operador (protótipo) - mod para o Bestiary Arena
// Lê o estado do jogo e aperta o botão Start/Iniciar do próprio jogo, com botão PARAR.
// Não chama a API do servidor, não altera o estado do jogo, não usa poções, não vende
// nada e não interage com a verificação "Verify you are human".
// SUPOSIÇÃO = vem da documentação da comunidade, não foi confirmado no jogo real.
(function () {
  'use strict';

  const PANEL_ID = 'ba-operador';
  const OWNER = 'Operador';
  const COUNTDOWN_S = 3;
  const REFRESH_MS = 500;
  const WAIT_MS = 5000;

  // Recarregar o mod remove a cópia anterior.
  if (window.__baOperador) window.__baOperador.cleanup();

  // phase: idle | countdown | starting | watching | stopping
  const run = { phase: 'idle', token: 0, mode: null, ownsControl: false, max: 0, reserve: 0, seenRunning: false };
  let message = 'Pronto. Teste primeiro no modo sandbox.';
  let messageColor = '#ddd';
  let timer = null;

  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const contextOf = (name) => {
    try { return globalThis.state?.[name]?.getSnapshot?.()?.context ?? null; } catch (_) { return null; }
  };
  const visible = (el) => !!el && el.getClientRects().length > 0;
  const outsidePanel = (el) => !el.closest('#' + PANEL_ID);

  // ---------- leitura ----------

  // SUPOSIÇÃO: o cabeçalho do jogo tem um elemento com title="Stamina".
  function readStamina() {
    const text = document.querySelector('[title="Stamina"] span span')?.textContent?.trim();
    return /^\d+$/.test(text || '') ? Number(text) : null;
  }

  function readState() {
    const board = contextOf('board');
    const player = contextOf('player');
    if (!board || !player) return null;
    const room = board.selectedMap?.selectedRoom;
    // Mapas com vários andares têm um custo por andar.
    const cost = Number(room?.floorRules?.[board.floor ?? 0]?.staminaCost ?? room?.staminaCost);
    return {
      name: player.name ?? '?',
      gold: player.gold ?? null,
      dust: player.dust ?? null,
      stamina: readStamina(),
      cost: cost > 0 ? cost : null,
      map: globalThis.state.utils?.ROOM_NAME?.[room?.id] ?? room?.id ?? null,
      floor: board.floor ?? 0,
      mode: board.mode ?? null,
      fighting: board.gameStarted === true,
      allies: (board.boardConfig || []).filter((p) => p.type === 'player' || (p.type === 'custom' && !p.villain)).length,
      session: board.autoplay?.state ?? 'initial',
      runs: board.autoplay?.session?.completedRuns ?? 0,
      result: contextOf('gameTimer')?.state ?? null,
      grade: contextOf('gameTimer')?.readableGrade ?? null
    };
  }

  const sessionActive = (s) => s.mode === 'autoplay' && ['running', 'refilling'].includes(s.session);

  // Só detecta para parar. Nunca clica nem responde à verificação.
  function humanCheckVisible() {
    return [...document.querySelectorAll('iframe[src*="challenges.cloudflare.com"], .cf-turnstile')].some(visible);
  }

  function findStart() {
    return [...document.querySelectorAll('button')].find(
      (b) => outsidePanel(b) && !b.disabled && visible(b) && ['Start', 'Iniciar'].includes(b.textContent.trim())
    ) || null;
  }

  function findPause() {
    return [...document.querySelectorAll('button')].find(
      (b) => outsidePanel(b) && !b.disabled && visible(b) && b.querySelector('svg.lucide-pause')
    ) || null;
  }

  // Devolve o motivo para não iniciar, ou null se estiver tudo certo.
  function blocker(s, reserve) {
    if (humanCheckVisible()) return 'Há uma verificação humana na tela. Resolva você mesmo.';
    if (!s) return 'Estado do jogo indisponível. Entre no jogo e aguarde carregar.';
    if (!['sandbox', 'manual', 'autoplay'].includes(s.mode)) return 'Modo de jogo desconhecido: ' + s.mode;
    if (s.fighting || sessionActive(s)) return 'Já existe uma batalha ou sessão em andamento.';
    if (s.allies === 0) return 'Coloque suas criaturas no mapa antes.';
    if (s.mode !== 'sandbox') {
      if (s.stamina !== null && s.cost !== null && s.stamina - s.cost < reserve) return 'A stamina ficaria abaixo da reserva.';
      if (reserve > 0 && (s.stamina === null || s.cost === null)) return 'Não consegui ler a stamina, então não garanto a reserva.';
    }
    if (s.mode === 'autoplay' && window.AutoplayManager?.isControlledByOther?.(OWNER)) return 'Outro mod está controlando o autoplay.';
    if (!findStart()) return 'Botão Start/Iniciar não encontrado ou desativado.';
    return null;
  }

  // ---------- ação ----------

  function say(text, color) {
    message = text;
    messageColor = color || '#ddd';
    render();
  }

  function finish(text, color) {
    if (run.ownsControl) window.AutoplayManager?.releaseControl?.(OWNER);
    Object.assign(run, { phase: 'idle', mode: null, ownsControl: false, seenRunning: false });
    run.token++;
    say(text, color);
  }

  async function start() {
    if (run.phase !== 'idle') return;
    const max = Number(ui.max.value);
    const reserve = Number(ui.reserve.value);
    if (!Number.isInteger(max) || max < 1 || max > 100) return say('Máximo de batalhas deve ser de 1 a 100.', '#f99');
    if (!Number.isInteger(reserve) || reserve < 0) return say('Reserva de stamina inválida.', '#f99');
    let problem = blocker(readState(), reserve);
    if (problem) return say(problem, '#f99');

    const token = ++run.token;
    const chosenMode = readState().mode;
    Object.assign(run, { phase: 'countdown', max, reserve, mode: chosenMode });
    for (let i = COUNTDOWN_S; i > 0; i--) {
      say('Iniciando em ' + i + '... (modo ' + chosenMode + ')', '#fd8');
      await sleep(1000);
      if (token !== run.token) return; // PARAR foi apertado
    }
    // O estado pode ter mudado durante a contagem.
    const s = readState();
    problem = blocker(s, reserve);
    if (!problem && s.mode !== chosenMode) problem = 'O modo de jogo mudou durante a contagem.';
    if (problem) return finish(problem, '#f99');
    if (s.mode === 'autoplay' && window.AutoplayManager?.requestControl) {
      if (!window.AutoplayManager.requestControl(OWNER)) return finish('Outro mod está controlando o autoplay.', '#f99');
      run.ownsControl = true;
    }
    run.phase = 'starting';
    findStart().click(); // único clique de início; nunca é repetido
    const deadline = Date.now() + WAIT_MS;
    while (Date.now() < deadline) {
      await sleep(100);
      if (token !== run.token) return;
      const now = readState();
      if (now && (now.fighting || sessionActive(now))) {
        run.phase = 'watching';
        run.seenRunning = true;
        return say('Em andamento.', '#9f9');
      }
    }
    finish('Cliquei em Start, mas o jogo não iniciou. Não vou tentar de novo.', '#f99');
  }

  async function stop(reason) {
    if (run.phase === 'stopping') return;
    if (run.phase === 'countdown') return finish('Cancelado antes de iniciar.', '#fd8');
    const token = ++run.token;
    run.phase = 'stopping';
    say((reason || 'Parando') + '...', '#fd8');
    const deadline = Date.now() + WAIT_MS;
    let clicked = false;
    // Cobre também o PARAR apertado logo após o clique, antes de a sessão aparecer.
    const graceUntil = Date.now() + 1500;
    while (Date.now() < deadline) {
      const s = readState();
      if (s && s.mode !== 'autoplay') {
        return finish(s.fighting ? 'Nada mais será iniciado. A batalha atual termina sozinha.' : 'Parado.', '#9f9');
      }
      if (s && !sessionActive(s) && (clicked || Date.now() > graceUntil)) {
        return finish((reason || 'Parado') + '. A batalha atual pode terminar.', '#9f9');
      }
      if (s && sessionActive(s) && !clicked) {
        const pause = findPause();
        if (pause) { pause.click(); clicked = true; } // uma vez só: outro clique poderia retomar
      }
      await sleep(100);
      if (token !== run.token) return;
    }
    finish('NÃO CONSEGUI PARAR o autoplay. Pause pelo botão do próprio jogo.', '#f55');
  }

  function watch(s) {
    if (run.phase !== 'watching') return;
    if (humanCheckVisible()) return stop('Verificação humana na tela');
    if (!s) return stop('Estado do jogo sumiu');
    if (s.mode !== run.mode) return finish('Você trocou o modo de jogo. Parei de acompanhar.', '#fd8');
    if (s.mode !== 'autoplay') {
      if (!s.fighting || ['victory', 'defeat'].includes(s.result)) {
        const label = { victory: 'vitória', defeat: 'derrota' }[s.result];
        finish('Batalha encerrada' + (label ? ': ' + label + (s.grade ? ' (nota ' + s.grade + ')' : '') : '') + '.', '#9f9');
      }
      return;
    }
    if (!sessionActive(s)) return finish('Sessão encerrada pelo jogo após ' + s.runs + ' batalha(s).', '#9f9');
    // SUPOSIÇÃO: pausar deixa a batalha atual terminar. Por isso a pausa é pedida durante a última.
    if (s.runs >= run.max - 1) return stop('Limite de ' + run.max + ' batalha(s)');
    if (run.reserve > 0 && (s.stamina === null || s.cost === null)) return stop('Leitura de stamina perdida');
    if (s.stamina !== null && s.cost !== null && s.stamina - s.cost < run.reserve) return stop('Reserva de stamina');
  }

  // ---------- painel ----------

  const ui = {};
  function make(tag, css, text) {
    const el = document.createElement(tag);
    el.style.cssText = css || '';
    if (text) el.textContent = text;
    return el;
  }

  function numberField(label, value, min, max) {
    const row = make('label', 'display:flex;justify-content:space-between;gap:8px;margin:4px 0', label);
    const input = make('input', 'width:56px;background:#111;color:#eee;border:1px solid #666');
    Object.assign(input, { type: 'number', value, min });
    if (max) input.max = max;
    row.appendChild(input);
    ui.panel.appendChild(row);
    return input;
  }

  function buildPanel() {
    ui.panel = make('div', 'position:fixed;left:8px;bottom:8px;z-index:9999;width:240px;padding:8px;background:#222;color:#eee;border:2px solid #777;font:12px/1.4 sans-serif');
    ui.panel.id = PANEL_ID;
    ui.panel.appendChild(make('strong', '', 'Operador (protótipo)'));
    ui.info = make('div', 'white-space:pre-line;margin:6px 0');
    ui.panel.appendChild(ui.info);
    ui.max = numberField('Máx. de batalhas (autoplay)', 3, 1, 100);
    ui.reserve = numberField('Reserva de stamina', 0, 0);
    ui.message = make('div', 'margin:6px 0;min-height:32px');
    ui.message.setAttribute('role', 'status');
    ui.panel.appendChild(ui.message);
    const row = make('div', 'display:flex;gap:6px');
    ui.start = make('button', 'flex:1;padding:6px;background:#274;color:#fff', 'Executar');
    ui.stop = make('button', 'flex:1;padding:6px;background:#a22;color:#fff;font-weight:bold', 'PARAR');
    ui.start.addEventListener('click', start);
    ui.stop.addEventListener('click', () => stop());
    row.append(ui.start, ui.stop);
    ui.panel.appendChild(row);
    document.body.appendChild(ui.panel);
  }

  function render(s = readState()) {
    const show = (v) => (v === null || v === undefined ? '?' : v);
    ui.info.textContent = !s
      ? 'Aguardando o estado do jogo...'
      : [
          'Jogador: ' + s.name,
          'Gold: ' + show(s.gold) + ' | Dust: ' + show(s.dust),
          'Stamina: ' + show(s.stamina) + ' | Custo: ' + show(s.cost),
          'Mapa: ' + show(s.map) + ' | Andar: ' + s.floor,
          'Modo: ' + show(s.mode) + ' | Aliados: ' + s.allies,
          s.mode === 'autoplay' ? 'Autoplay: ' + s.session + ' | Batalhas: ' + s.runs : 'Em batalha: ' + (s.fighting ? 'sim' : 'não')
        ].join('\n');
    ui.message.textContent = message;
    ui.message.style.color = messageColor;
    ui.start.disabled = run.phase !== 'idle';
    ui.start.style.opacity = ui.start.disabled ? '0.5' : '1';
  }

  function tick() {
    const s = readState();
    watch(s);
    render(s);
  }

  function cleanup() {
    if (timer) clearInterval(timer);
    timer = null;
    // Desativar o mod não pode deixar rodando uma sessão que ele começou.
    const s = readState();
    if (['starting', 'watching'].includes(run.phase) && run.mode === 'autoplay' && s && sessionActive(s)) findPause()?.click();
    if (run.ownsControl) window.AutoplayManager?.releaseControl?.(OWNER);
    run.ownsControl = false;
    run.token++;
    run.phase = 'idle';
    ui.panel?.remove();
    if (window.__baOperador === handle) delete window.__baOperador;
  }

  const handle = { cleanup };
  window.__baOperador = handle;
  buildPanel();
  timer = setInterval(tick, REFRESH_MS);
  tick();
  // O mod loader chama cleanup() ao desativar; colado no console, "context" não existe.
  if (typeof context !== 'undefined' && context) context.exports = { cleanup };
})();
