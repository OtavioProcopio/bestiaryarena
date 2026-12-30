import test from 'node:test';
import assert from 'node:assert/strict';
import { escalarAtributo, danoRecebido, pontosDeRank, xpMedio, expNoNivel, nivelPorExp } from '../src/formulas.js';
import { carregarBase } from '../src/dados.js';
import { criarOtimizador, elencoPadrao } from '../src/otimizador.js';
import { criarCombatente, simular, CENARIOS } from '../src/simulador.js';
import { readFileSync } from 'node:fs';
import { posicionar, vizinhas } from '../src/posicoes.js';
import { lerDeck, aplicarMapas } from '../src/deck.js';
const base = carregarBase();

test('atributos: Rat nível 10 com genes 20 tem 39 de ataque, como na página Armor', () => {
  assert.equal(escalarAtributo(base.criaturas.Rat.base.ad, 10, 20), 39);
});
test('atributos: nível 99 com genes 20 reproduz os valores entre parênteses da wiki', () => {
  assert.deepEqual([415, 42, 40, 22, 24].map((b) => escalarAtributo(b, 99, 20)), [578, 59, 56, 31, 34]); // Amazon
});
test('dano: valores da tabela da página Armor', () => {
  assert.deepEqual([0, 4, 20, 30, 50].map((a) => danoRecebido(39, a)), [39, 37, 32, 30, 26]);
});
test('rank: exemplo da wiki (5 vagas, 4 usadas, 3 vivas) e derrota', () => {
  assert.equal(pontosDeRank(5, 4, 3), 5);
  assert.equal(pontosDeRank(5, 4, 0), 0);
});
test('xp médio soma os níveis', () => assert.equal(xpMedio([{ nivel: 10 }, { nivel: 10 }]), 11250));
test('simulação feita à mão: 1 contra 1', () => {
  const c = (hp, ad) => ({ hp, armor: 0, mr: 0, adAuto: ad, apAuto: 0, intervalo: 16 });
  const r = simular([c(100, 50)], [c(100, 10)], { alvo: 'frente', atraso: 0 });
  assert.deepEqual(r, { venceu: true, ticks: 16, vivos: 1, vidaRestante: 90, vidaInimiga: 0 });
});
test('mapa com inimigo que só usa habilidade não recebe sugestão falsa', () => {
  const s = criarOtimizador(base).sugerir('Poacher Cave (Bear)', { elenco: elencoPadrao(base.criaturas) });
  assert.equal(s.avaliavel, false);
});
test('importação: Wolf\'s Den tem dois Wolf nível 15 e Goblin Bridge aceita 3 criaturas', () => {
  assert.deepEqual(base.mapas["Wolf's Den"].inimigos.map((e) => [e.criatura, e.nivel]), [['Wolf', 15], ['Wolf', 15]]);
  assert.equal(base.mapas['Goblin Bridge'].maxTime, 3);
});
test('nenhum time passa do limite do mapa, inclusive acima de 3', () => {
  const elenco = elencoPadrao(base.criaturas, { nivel: 50, genes: 20 });
  const s = criarOtimizador(base).sugerir('Katana Quest', { elenco, criterio: 'seguranca', quantos: 10 });
  assert.ok(s.sugestoes.every((x) => x.time.length <= 5));
  assert.ok(s.sugestoes.some((x) => x.time.length > 3));
});
test('trocar o critério muda a ordenação e respeita o que ele pede', () => {
  const ot = criarOtimizador(base), elenco = elencoPadrao(base.criaturas);
  const [rank, vel] = ['rank', 'velocidade'].map((criterio) => ot.sugerir('Goblin Bridge', { elenco, criterio }).sugestoes[0].r);
  assert.ok(vel.ticksPior <= rank.ticksPior);
  assert.ok(rank.rankPior >= vel.rankPior);
});
test('nenhum time usa a mesma criatura duas vezes no elenco hipotético', () => {
  const elenco = elencoPadrao(base.criaturas, { nivel: 50, genes: 20, tier: 5 });
  for (const { time } of criarOtimizador(base).sugerir('Goblin Bridge', { elenco, quantos: 10 }).sugestoes)
    assert.equal(new Set(time.map((c) => c.nome)).size, time.length);
});
test('calibração: o modelo é mais lento que o speedrun real de Sewers (menos de 140 ticks)', () => {
  // Nível do recordista não informado; usamos 50, o teto sem despertar, a favor do modelo.
  const eu = criarCombatente(base.criaturas, { criatura: 'Orc Spearman', nivel: 50, genes: 20, equipamento: { atributo: 'ad', tier: 5 } });
  const rato = criarCombatente(base.criaturas, { criatura: 'Rat', nivel: 10 });
  const t = simular([eu], [rato], CENARIOS[0]).ticks;
  assert.ok(t > 140, `ticks = ${t}`);
});

const deck = JSON.parse(readFileSync(new URL('../dados/deck-exemplo.json', import.meta.url), 'utf8'));
test('experiência: tabela da página Experience, ida e volta', () => {
  assert.deepEqual([5, 10, 25, 35, 50].map(expNoNivel), [11250, 52250, 426250, 1329000, 11214750]);
  assert.deepEqual([11249, 11250, 426249, 426250].map(nivelPorExp), [4, 5, 24, 25]);
});
test('deck: lê nível e genes e avisa o que descartou', () => {
  const d = lerDeck({ ...deck, criaturas: [...deck.criaturas, { nome: 'Inexistente', exp: 1, genes: {} }] }, base.criaturas);
  assert.equal(d.elenco[0].nivel, 25);
  assert.equal(d.elenco[1].genes.mr, 8);
  assert.equal(d.avisos.length, 1);
  assert.throws(() => lerDeck({}, base.criaturas));
});
test('deck: usa só o que o jogador tem e nunca repete item ou criatura', () => {
  const { elenco, inventario } = lerDeck(deck, base.criaturas);
  const s = criarOtimizador(base).sugerir('Goblin Bridge', { elenco, inventario, quantos: 5 });
  for (const { time } of s.sugestoes) {
    const itens = time.map((c) => c.equipamento?.id).filter(Boolean), ids = time.map((c) => c.origem.id);
    assert.equal(new Set(itens).size, itens.length);
    assert.equal(new Set(ids).size, ids.length);
  }
  assert.ok(s.sugestoes[0].time.some((c) => c.equipamento));
});
const boneco = (hp, ad, efeito) => ({ hp, armor: 0, mr: 0, adAuto: ad, apAuto: 0, intervalo: 16, efeito });
const luta = (a, b) => simular([a], [b], { alvo: 'frente', atraso: 0 });
test('itens: efeitos conferidos à mão', () => {
  assert.equal(luta(boneco(100, 10, { danoVerdadeiro: 5 }), boneco(30, 0)).ticks, 16); // 15 + 15
  assert.equal(luta(boneco(100, 10, { primeiroGolpe: 20 }), boneco(40, 0)).ticks, 16); // 30 + 10
  assert.deepEqual([luta(boneco(100, 10, { adPorGolpe: 1, danoProprio: 1 }), boneco(33, 0))].map((r) => [r.ticks, r.vidaRestante]), [[32, 97]]); // 10 + 11 + 12
  assert.equal(luta(boneco(100, 10), boneco(10, 10, { reducao: 5 })).ticks, 16); // 5 + 5
});
test('Amulet of Loss: segura 80 ticks e depois morre', () => {
  const r = luta(boneco(10, 1, { imortalTicks: 80 }), boneco(1000, 10));
  assert.deepEqual([r.venceu, r.ticks], [false, 80]);
  assert.equal(luta(boneco(10, 50, { imortalTicks: 80 }), boneco(200, 10)).venceu, true);
});

test('mapas do jogo substituem os da wiki só quando vêm completos', () => {
  const inimigo = { nome: 'Rat', level: 12, tileIndex: 70, genes: { hp: 5, ad: 5, ap: 5, armor: 5, magicResist: 5 }, equip: { nome: 'Fire Axe', tier: 1, stat: 'ad' } };
  const m = (x) => ({ tipo: null, maxTeamSize: 2, staminaCost: 3, inimigos: [inimigo], ...x });
  const r = aplicarMapas(base, { mapas: [m({ nome: 'Sewers' }), m({ nome: 'Goblin Bridge', maxTeamSize: null }), m({ nome: 'The Behemoth Quest', tipo: 'multi' }), m({ nome: 'Wheat Field', inimigos: [{ ...inimigo, level: null }] })] });
  assert.equal(r.trocados, 1);
  assert.equal(r.base.mapas.Sewers.maxTime, 2);
  assert.equal(r.base.mapas.Sewers.inimigos[0].genes.mr, 5);
  for (const n of ['Goblin Bridge', 'The Behemoth Quest', 'Wheat Field']) assert.equal(r.base.mapas[n], base.mapas[n]);
  assert.equal(base.mapas.Sewers.maxTime, 1);
  assert.equal(criarOtimizador(r.base).sugerir('Sewers', { elenco: elencoPadrao(base.criaturas) }).avaliavel, true);
});

test('casas: válidas, sem repetição e com a frente mais perto do alvo', () => {
  const hitboxes = Array(165).fill(false); for (let c = 0; c < 15; c++) hitboxes[5 * 15 + c] = c !== 7; // parede com uma porta
  const mapa = { hitboxes, inimigos: [{ casa: 7 }] };
  const { casas, presas } = posicionar(mapa, [{}, {}, { distancia: true }]);
  assert.equal(presas, 0);
  const corredor = Array(165).fill(true).map((_, i) => i % 15 !== 7);
  assert.deepEqual(posicionar({ hitboxes: corredor, inimigos: [{ casa: 7 }] }, [{}, {}]), { casas: [22, 37], alvo: 7, contato: 1, presas: 1 });
  assert.equal(new Set(casas).size, 3);
  assert.ok(casas.every((x) => !hitboxes[x] && x !== 7));
  assert.ok(casas.slice(0, 2).every((x) => vizinhas(7).includes(x)));
  assert.ok(!vizinhas(7).includes(casas[2]));
  assert.ok(!vizinhas(14).includes(15) && !vizinhas(15).includes(14)); // não dá a volta na borda
  assert.equal(posicionar({ hitboxes: null, inimigos: [{ casa: 7 }] }, [{}]), null);
  assert.equal(posicionar({ hitboxes: hitboxes.map((_, i) => i !== 7), inimigos: [{ casa: 7 }] }, [{}]), null);
});

test('casas: respeita as que não aceitam aliados, em índices ou booleanos', () => {
  const hitboxes = Array(165).fill(false), inimigos = [{ casa: 80 }];
  const livres = posicionar({ hitboxes, inimigos }, [{}, {}]).casas;
  for (const bloqueadas of [livres, hitboxes.map((_, i) => livres.includes(i))]) {
    const { casas } = posicionar({ hitboxes, inimigos, bloqueadas }, [{}, {}]);
    assert.ok(casas.every((x) => !livres.includes(x)));
  }
});
