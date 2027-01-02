// Tira os prints do tutorial (docs/tutorial/). Uso: npm run prints
// Abre a página pública do jogo sem entrar em conta nenhuma, põe criaturas inventadas e fotografa o bot.
// Depois de abrir a página, nenhum pedido sai para o servidor do jogo: só as imagens.
import { mkdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium, devices } from 'playwright';

const root = fileURLToPath(new URL('../', import.meta.url));
const out = root + 'docs/tutorial/';
mkdirSync(out, { recursive: true });
const source = readFileSync(root + 'mod/bestiarybot-ng.js', 'utf8');
const NAMES = ['Dragon', 'Bear', 'Wolf', 'Slime', 'Witch', 'Elf Scout', 'Orc Spearman', 'Minotaur', 'Goblin', 'Cyclops', 'Rat', 'Wasp', 'Skeleton', 'Ghost', 'Bug', 'Polar Bear', 'Deer'];

// Monta window.state com os módulos do jogo quando ele ainda não existe (visitante sem conta).
function fakeAccount(names) {
  if (!window.state) {
    let load;
    window.webpackChunk_N_E.push([['prints' + Math.random()], {}, (x) => { load = x; }]);
    // Números dos módulos nesta versão do jogo; se ele atualizar, precisam ser achados de novo.
    const [g, h, f, j, y, k, S, x] = [53221, 38602, 27354, 22648, 99202, 57845, 13686, 88057].map((id) => load(id));
    window.state = {
      player: S.pV, board: y.uD, daily: k.D, gameTimer: load(67438).AD, GAME_VERSION: x.veS,
      utils: { getMonster: g.Pj, getEquipment: h.getEquipment, ROOM_ID: f.I9, ROOM_NAME: f.jV, ROOMS: f.WS, REGIONS: f.Up, getBoardMonstersFromRoomId: y.Dn, Flags: j.vU, expToCurrentLevel: x.Uej, expAtLevel: x.her }
    };
  }
  const { state } = window;
  // Visitante não vê a stamina: põe uma, fora da tela, onde o bot lê.
  const bar = document.createElement('div');
  bar.title = 'Stamina';
  bar.style.cssText = 'position:absolute;left:-999px';
  bar.innerHTML = '<span><span>148</span></span>';
  document.body.append(bar);
  const ids = {};
  for (let i = 1; i < 150; i++) try { ids[state.utils.getMonster(i).metadata.name] = i; } catch { /* número sem criatura */ }
  const mon = (id, name, gene, tier, exp) => ({ id, gameId: ids[name], hp: gene, ad: gene, ap: gene, armor: gene, magicResist: gene, tier, exp, locked: false, shiny: false, createdAt: 0 });
  const have = names.filter((n) => ids[n]);
  const list = have.map((n, i) => mon('m' + i, n, 14 + i % 6, i % 3, state.utils.expAtLevel(30 + (i % 3) * 5) - (n === 'Wolf' ? 3 : i % 4) * 9000));
  for (let i = 0; i < 9; i++) list.push(mon('c' + i, have[i % have.length], 9 + i % 6, 0, Math.floor(state.utils.expAtLevel(5) + (state.utils.expAtLevel(6) - state.utils.expAtLevel(5)) * (i * 11 + 4) / 100)));
  list.push(mon('w2', 'Wolf', 19, 0, state.utils.expAtLevel(20))); // a de genes melhores, para mostrar a escolha da principal
  Object.assign(list[2], { shiny: true });
  for (const m of list) if (['m0', 'm9', 'm7'].includes(m.id)) Object.assign(m, { tier: 4, exp: state.utils.expAtLevel(50) }); // três fortes, já masterizadas
  const rooms = Object.fromEntries(state.utils.ROOMS.slice(0, 45).map((r, i) => [r.id, { count: 1, floor: i % 6 }]));
  state.player.send({ type: 'setState', fn: (p) => ({ ...p, loaded: true, name: 'Teste', flagsB: 1 << 5, gold: 43210, questLog: { ...p.questLog, task: { rank: 17, points: 4, gameId: ids.Wolf, killCount: 18, resetAt: 0 }, seashell: { streak: 3, readyAt: Date.now() + 9e7 } }, monsters: list, rooms, equips: [], inventory: { ...p.inventory, stamina1: 5, stamina2: 9, diceManipulator1: 300, diceManipulator2: 20, summonScroll1: 3 } }) });
  // Nada a juntar, vender ou confirmar: assim nenhum automático precisa do servidor durante os prints.
  // Batalhas inventadas, para o quadro de andamento não aparecer zerado.
  const sewers = state.utils.ROOMS[0].id;
  localStorage.setItem('bestiarybot-ng', JSON.stringify({ bans: '' }));
  localStorage.setItem('bestiarybot-ng-dados', JSON.stringify({ batalhas: Array.from({ length: 14 }, (_, i) => ({ t: Date.now() + 30000 + i, m: sewers, c: 6, w: 1, x: 31000, o: 45, r: 4, k: 90, d: i % 3 ? { g: ids.Wolf, q: 55 } : null })), eventos: [] }));
}

async function open(browser, options) {
  const context = await browser.newContext({ locale: 'pt-BR', ...options });
  const page = await context.newPage();
  page.on('pageerror', (e) => console.log('erro na página:', e.message.slice(0, 120)));
  await page.goto('https://bestiaryarena.com/pt/game', { waitUntil: 'load', timeout: 60000 });
  await page.waitForFunction(() => window.webpackChunk_N_E?.push);
  await page.waitForTimeout(4000);
  await page.route('**/*', (r) => (r.request().url().includes('/assets/') ? r.continue() : r.abort()));
  await page.evaluate(fakeAccount, NAMES);
  await page.addScriptTag({ content: source });
  const main = page.locator('.win.main');
  await main.waitFor({ state: 'attached' });
  if (await page.locator('.nub').isVisible()) await page.locator('.nubopen').click();
  return { page, main };
}

async function tour({ page, main }, prefix, shoot) {
  const wait = (ms) => page.waitForTimeout(ms);
  const close = (name) => page.getByRole('dialog', { name, exact: true }).getByRole('button', { name: 'Fechar' }).click();
  const menu = async (item) => { await main.locator('.dots').click(); await page.locator('.drop button', { hasText: item }).click(); await wait(700); };
  const tab = async (name) => { await main.locator('.tab', { hasText: name }).click(); await wait(600); };
  await wait(1500);
  // Caçar: um mapa com lobos, com a chance de cada porcentagem.
  await main.locator('.mapbtn').click();
  await main.getByRole('searchbox').fill('wolf');
  await wait(400);
  await shoot(prefix + 'mapas');
  await main.locator('.rooms .cell', { hasText: 'Cave Entrance' }).click();
  await wait(400);
  await main.locator('.seat.plus').click();
  await main.locator('.picker input').fill('rat');
  await wait(300);
  await shoot(prefix + 'escolher');
  await main.locator('.picker .cell').first().click();
  await wait(300);
  if (await main.locator('.picker').count()) await main.locator('.seat.plus').click();
  await wait(300);
  if (!prefix) {
    await main.locator('.btn', { hasText: 'Ver a chance antes' }).click();
    await main.locator('.tested.good, .tested.bad').waitFor({ timeout: 90000 }).catch(() => console.log('teste da caçada não terminou'));
    await wait(6000);
  }
  await shoot(prefix + 'cacar');
  if (!prefix) {
    await main.locator('.chip', { hasText: 'Pular' }).click();
    await main.locator('input[name=skipPotions]').scrollIntoViewIfNeeded();
    await wait(400);
    await shoot('pular');
    await main.locator('.chip', { hasText: 'Assistir' }).click();
  }
  await tab('Criaturas');
  await main.locator('.hline', { hasText: 'Wolf' }).first().click();
  await wait(300);
  await shoot(prefix + 'criaturas');
  await main.locator('.btn', { hasText: 'Masterizar (fila)' }).click();
  await wait(400);
  await main.locator('.link', { hasText: 'Sugerir um passo' }).click();
  await wait(400);
  await main.locator('.pc', { hasText: 'Masterizar Wolf' }).getByRole('button', { name: /Ajustar/ }).click();
  await wait(400);
  await shoot(prefix + 'fila');
  await main.locator('.pc', { hasText: 'Masterizar Wolf' }).getByRole('button', { name: /Ajustar/ }).click();
  await main.locator('.add').click();
  await wait(400);
  await shoot(prefix + 'adicionar');
  await main.locator('.add').click();
  await main.locator('.gear').click();
  await wait(400);
  await shoot(prefix + 'configuracoes', prefix ? undefined : 'Configurações');
  await close('Configurações');
  await tab('Caçar');
  if (!prefix) {
    await main.locator('.dots').click();
    await wait(300);
    await shoot('menu');
    await main.locator('.dots').click();
    for (const [file, item, name] of [['automaticos', 'Automáticos', 'Automáticos'], ['dicas', 'Dicas', 'Dicas'], ['despertar', 'Despertar e seladas', 'Despertar e seladas']]) {
      await menu(item);
      await shoot(file, name);
      await close(name);
    }
    await menu('Melhor time');
    await page.locator('.btn', { hasText: 'Mapa atual' }).click();
    await page.getByText('no motor do jogo').waitFor({ timeout: 90000 });
    await wait(400);
    await shoot('melhor-time', 'Melhor time');
    await close('Melhor time');
  }
  if (prefix) {
    await menu('Melhor time');
    const team = page.getByRole('dialog', { name: 'Melhor time', exact: true });
    await team.getByRole('button', { name: 'Mapa atual' }).click();
    await wait(4000);
    await shoot(prefix + 'melhor-time');
    await team.getByRole('button', { name: 'Minimizar' }).click();
    await wait(400);
    await shoot(prefix + 'minimizado');
    await page.locator('.corner').click();
    await team.getByRole('button', { name: /^Parar/ }).click();
    await page.getByText('no motor do jogo').waitFor({ timeout: 90000 });
    await wait(300);
    await shoot(prefix + 'achou');
    await team.getByRole('button', { name: 'Fechar' }).click();
    if (await page.locator('.nubopen').isVisible()) await page.locator('.nubopen').click();
  }
  await main.locator('.now .go').click();
  await page.waitForFunction(() => window.__bestiaryBotNG.registro.some((l) => l.text.includes('Autoplay iniciado')), null, { timeout: 30000 }).catch(() => {});
  await wait(1200);
  // No celular ele encolhe sozinho ao começar.
  const nub = page.locator('.nubopen');
  if (prefix) { await shoot(prefix + 'encolhido'); if (await nub.isVisible()) await nub.click(); await wait(250); }
  await shoot(prefix + 'rodando');
  if (!prefix) return;
  await page.locator('.corner').click();
  await wait(250);
  await shoot(prefix + 'registro');
  await close('Registro');
  await page.setViewportSize({ width: 839, height: 412 });
  await wait(350);
  await shoot(prefix + 'deitado');
}

const browser = await chromium.launch();
async function desktop() {
  const it = await open(browser, { viewport: { width: 1180, height: 760 }, deviceScaleFactor: 2 });
  await tour(it, '', async (file, name) => {
    // Só as janelas do bot, com uma margem.
    const boxes = [await it.main.boundingBox(), name && await it.page.getByRole('dialog', { name, exact: true }).boundingBox()].filter(Boolean);
    const [x, y] = [Math.min(...boxes.map((b) => b.x)) - 8, Math.min(...boxes.map((b) => b.y)) - 8];
    const [r, b] = [Math.max(...boxes.map((q) => q.x + q.width)) + 8, Math.max(...boxes.map((q) => q.y + q.height)) + 8];
    await it.page.screenshot({ path: out + file + '.jpg', type: 'jpeg', quality: 82, clip: { x: Math.max(0, x), y: Math.max(0, y), width: Math.min(1180, r) - Math.max(0, x), height: Math.min(760, b) - Math.max(0, y) } });
  });
}
async function phone() {
  const it = await open(browser, devices['Pixel 7']);
  // Do celular bastam estas telas; as outras são iguais às do computador.
  await tour(it, 'celular-', (file) => /cacar|escolher|criaturas|configuracoes|rodando|registro|encolhido|deitado|melhor-time|minimizado|achou/.test(file) && it.page.screenshot({ path: out + file + '.jpg', type: 'jpeg', quality: 82 }));
}
await Promise.all([desktop(), phone()]);
await browser.close();
console.log('Prints em docs/tutorial/');
