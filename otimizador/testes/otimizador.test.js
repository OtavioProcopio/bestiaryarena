import test from 'node:test';
import assert from 'node:assert/strict';
import { escalarAtributo, danoRecebido, pontosDeRank, xpMedio } from '../src/formulas.js';
import { carregarBase } from '../src/dados.js';
import { criarOtimizador, elencoPadrao } from '../src/otimizador.js';
import { criarCombatente, simular, CENARIOS } from '../src/simulador.js';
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
