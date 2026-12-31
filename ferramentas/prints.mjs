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
  const ids = {};
  for (let i = 1; i < 150; i++) try { ids[state.utils.getMonster(i).metadata.name] = i; } catch { /* número sem criatura */ }
  const mon = (id, name, gene, tier, exp) => ({ id, gameId: ids[name], hp: gene, ad: gene, ap: gene, armor: gene, magicResist: gene, tier, exp, locked: false, shiny: false, createdAt: 0 });
  const have = names.filter((n) => ids[n]);
  const list = have.map((n, i) => mon('m' + i, n, 14 + i % 6, i % 3, state.utils.expAtLevel(30 + (i % 3) * 5) - (n === 'Wolf' ? 3 : i % 4) * 9000));
  for (let i = 0; i < 18; i++) list.push(mon('c' + i, have[i % have.length], 9 + i % 6, 0, state.utils.expAtLevel(5)));
  for (const m of list) if (['m0', 'm9', 'm7'].includes(m.id)) Object.assign(m, { tier: 4, exp: state.utils.expAtLevel(50) }); // três fortes, já masterizadas
  const rooms = Object.fromEntries(state.utils.ROOMS.slice(0, 45).map((r) => [r.id, { count: 1 }]));
  state.player.send({ type: 'setState', fn: (p) => ({ ...p, loaded: true, name: 'Teste', flagsB: 1 << 5, gold: 43210, questLog: { ...p.questLog, task: { rank: 17, points: 4, gameId: list.at(-1).gameId, killCount: 18, resetAt: 0 } }, monsters: list, rooms, equips: [], inventory: { ...p.inventory, stamina1: 5, stamina2: 9, diceManipulator1: 300, diceManipulator2: 20, summonScroll1: 3 } }) });
  // Nada a juntar, vender ou confirmar: assim nenhum automático precisa do servidor durante os prints.
  // Batalhas inventadas, para o quadro de andamento não aparecer zerado.
  const sewers = state.utils.ROOMS[0].id;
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
  const main = page.getByRole('dialog', { name: 'BestiaryBot NG' });
  await main.waitFor();
  if (await main.getByRole('button', { name: 'Abrir', exact: true }).count()) await main.getByRole('button', { name: 'Abrir', exact: true }).click();
  return { page, main };
}
const PANELS = [['conta', 'Evoluir a conta'], ['upar', 'Upar'], ['masterizar', 'Masterizar'], ['farmar', 'Farmar'], ['zerar', 'Zerar mapas']];

async function tour({ page, main }, prefix, shoot) {
  const close = (name) => page.getByRole('dialog', { name, exact: true }).getByRole('button', { name: 'Fechar' }).click();
  await page.waitForTimeout(600);
  await shoot(prefix + 'inicio');
  for (const [file, name] of PANELS) {
    await main.locator('.big', { hasText: name }).click();
    await page.waitForTimeout(700);
    if (file === 'masterizar') await page.locator('.near', { hasText: 'Skeleton' }).click();
    if (file === 'upar') await page.locator('.pickable input').nth(1).check();
    if (file === 'farmar') { // um mapa que o time inventado vence
      await page.locator('.tabs button', { hasText: 'Criatura' }).click();
      await page.locator('select.pick').selectOption({ label: 'Wolf' });
      await page.locator('select[name=farmRoom]').selectOption({ index: 1 });
      if (!prefix) { await page.locator('.btn', { hasText: 'Testar sem gastar' }).click(); await page.locator('.tested', { hasText: /vence|ou com/ }).last().waitFor({ timeout: 90000 }).catch(() => console.log('teste do farm não terminou')); await page.waitForTimeout(500); }
    }
    await shoot(prefix + file, name);
    if (file === 'upar') await page.locator('.pickable input:checked').uncheck();
    if (file === 'masterizar' && !prefix) { // com um mapa escolhido e o teste feito
      await page.locator('select[name=masterRoom]').selectOption({ index: 1 });
      await page.locator('.btn', { hasText: 'Testar sem gastar' }).click();
      await page.locator('.tested', { hasText: /vence \d+%|Não deu/ }).last().waitFor({ timeout: 60000 }).catch(() => console.log('teste do mapa não terminou'));
      await shoot('masterizar-mapa', name);
      await page.locator('select[name=masterRoom]').selectOption('');
    }
    if (file === 'masterizar') { await page.locator('.more summary').click(); await page.locator('.more').evaluate((n) => n.lastChild.scrollIntoView({ block: 'end' })); await page.locator('.body').last().evaluate((n) => { n.scrollTop += 200; }); await shoot(prefix + 'mais-opcoes', name); }
    if (file === 'zerar') { await page.locator('.tabs button', { hasText: 'Subir a porcentagem' }).click(); await page.waitForTimeout(300); await shoot(prefix + 'subir', name); }
    if (file === 'farmar') { await page.locator('select[name=farmKind]').selectOption('selada'); await page.locator('select.pick').selectOption({ label: 'Bear' }); await page.waitForTimeout(300); await shoot(prefix + 'selada', name); await page.locator('.tabs button', { hasText: 'Recurso' }).click(); await page.locator('select[name=farmKind]').selectOption('pocoes'); await page.waitForTimeout(300); await shoot(prefix + 'pocoes', name); }
    await close(name);
  }
  for (const [file, label, name] of [['automaticos', 'Automáticos', 'Automáticos'], ['melhores', 'Melhores', 'Melhores criaturas'], ['roteiro', 'Roteiro', 'Roteiro']]) {
    await main.locator('.side .btn', { hasText: label }).click();
    await page.waitForTimeout(700);
    await shoot(prefix + file, name);
    await close(name);
  }
  if (!prefix) {
    await main.locator('.menu button', { hasText: 'Bot' }).click();
    await page.locator('.drop button', { hasText: 'O que não pode' }).click();
    await page.locator('.tabs button', { hasText: 'Farmar' }).click();
    await page.waitForTimeout(400);
    await shoot('proibir', 'O que não pode');
    await close('O que não pode');
    await main.locator('.menu button', { hasText: 'Criaturas' }).click();
    await page.locator('.drop button', { hasText: 'Despertar e seladas' }).click();
    await page.waitForTimeout(700);
    await shoot('despertar', 'Despertar e seladas');
    await close('Despertar e seladas');
    await main.locator('.menu button', { hasText: 'Batalha' }).click();
    await page.locator('.drop button', { hasText: 'Melhor time' }).click();
    await page.locator('.btn', { hasText: 'Mapa atual' }).click();
    await page.getByText('no motor do jogo').waitFor({ timeout: 90000 });
    await page.waitForTimeout(400);
    await shoot('melhor-time', 'Melhor time');
    await close('Melhor time');
  }
  await main.locator('.big', { hasText: 'Upar' }).click();
  await page.locator('.btn.go', { hasText: 'Começar' }).click();
  await page.waitForTimeout(4500);
  await shoot(prefix + 'rodando');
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
  // Do celular bastam três telas; as outras são iguais às do computador.
  await tour(it, 'celular-', (file) => /inicio|masterizar|rodando/.test(file) && it.page.screenshot({ path: out + file + '.jpg', type: 'jpeg', quality: 82 }));
}
await Promise.all([desktop(), phone()]);
await browser.close();
console.log('Prints em docs/tutorial/');
