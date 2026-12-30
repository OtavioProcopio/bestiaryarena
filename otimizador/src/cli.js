import { readFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { carregarBase } from './dados.js';
import { criarOtimizador, elencoPadrao } from './otimizador.js';
import { CRITERIOS } from './criterios.js';
import { lerDeck, aplicarMapas } from './deck.js';
import { EFEITOS } from './itens.js';

const { values: o } = parseArgs({ options: {
  mapa: { type: 'string', multiple: true }, criterio: { type: 'string', default: 'rank' }, deck: { type: 'string' },
  nivel: { type: 'string', default: '25' }, genes: { type: 'string', default: '14' }, tier: { type: 'string', default: '0' },
  quantos: { type: 'string', default: '3' }, resumo: { type: 'boolean' }, ajuda: { type: 'boolean' },
} });
if (o.ajuda) {
  console.log('Uso: node src/cli.js [--resumo] [--mapa "Sewers"] [--criterio C] [--deck deck.json | --nivel 25 --genes 14 --tier 0] [--quantos 3]\nCritérios:');
  for (const [k, c] of Object.entries(CRITERIOS)) console.log(`  ${k}: ${c.descricao}`);
  process.exit(0);
}
let base = carregarBase();
const arquivo = o.deck ? JSON.parse(readFileSync(o.deck, 'utf8')) : null;
const { elenco, inventario, avisos } = o.deck
  ? lerDeck(arquivo, base.criaturas)
  : { elenco: elencoPadrao(base.criaturas, { nivel: +o.nivel, genes: +o.genes, tier: +o.tier }), inventario: [], avisos: [] };
let mapasDoJogo = 0;
if (arquivo) {
  const r = aplicarMapas(base, arquivo);
  base = r.base; mapasDoJogo = r.trocados; avisos.push(...r.avisos);
}
const ot = criarOtimizador(base);
const nomes = o.mapa ?? Object.keys(base.mapas);
const pct = (r) => `${Math.round(r.taxaVitoria * 100)}%`;
const formatar = (time) => time.map((c) => c.nome + (o.deck ? ` nv ${c.nivel}` : '') + (c.equipamento ? ` (${c.equipamento.nome ? `${c.equipamento.nome} T${c.equipamento.tier}${EFEITOS[c.equipamento.nome] ? '' : '*'}, ` : ''}+${{ ad: 'ataque', hp: 'vida', ap: 'habilidade' }[c.equipamento.atributo]})` : '')).join(' → ');
const folga = (r) => (r.folga < 0 ? 'não vence sempre' : r.folga >= 100 ? '100 ou mais' : r.folga);
const resultados = nomes.map((n) => ot.sugerir(n, { elenco, inventario, criterio: o.criterio, quantos: o.resumo ? 1 : +o.quantos }));
const sim = resultados.filter((s) => s.avaliavel), nao = resultados.filter((s) => !s.avaliavel);

console.log(`# Sugestões de time\n\nCritério: **${o.criterio}**. ${CRITERIOS[o.criterio].descricao}`);
console.log(o.deck ? `Seu deck: ${elenco.length} criaturas e ${inventario.length} itens lidos. Mapas com dados do próprio jogo: ${mapasDoJogo}; os demais usam a wiki. O asterisco marca item cujo efeito especial não entra na conta.` : `Elenco hipotético: toda criatura obtenível com ataque comum, no nível ${o.nivel}, com ${+o.genes * 5}% de genes e ${+o.tier ? `um item de tier ${o.tier} cada` : 'sem equipamento'}.`);
console.log('São estimativas sem tabuleiro nem habilidades. Leia SUPOSICOES.md e confira no Sandbox do jogo.\n');
if (avisos.length) console.log(`Avisos do deck:\n${avisos.map((a) => `- ${a}`).join('\n')}\n`);

if (o.resumo) {
  const linha = (s) => { const { time, r } = s.sugestoes[0]; const n = s.cegos.habilidades.length + s.cegos.itens.length;
    return `| ${s.mapa.nome}${s.mapa.formacoes > 1 ? ' (1º andar)' : ''} | ${formatar(time)} | ${pct(r)} | ${r.rankPior} de ${s.mapa.maxRank} | ${folga(r)} | ${n ? 'baixa' : 'média'} |`; };
  console.log(`${sim.filter((s) => s.sugestoes[0].r.taxaVitoria === 1).length} de ${sim.length} mapas avaliados têm um time que vence em todos os cenários.\nConfiança "baixa": os inimigos têm habilidade com dano escalável ou itens que o modelo ignora.\n`);
  console.log('| Mapa | Melhor time (frente → trás) | Cenários vencidos | Rank no pior caso | Folga (níveis) | Confiança |\n|---|---|---|---|---|---|');
  sim.forEach((s) => console.log(linha(s)));
} else for (const s of sim) {
  console.log(`## ${s.mapa.nome} (${s.mapa.regiao})\n\nInimigos: ${s.mapa.inimigos.map((e) => `${e.criatura} nv ${e.nivel}`).join(', ')}. Time máximo: ${s.mapa.maxTime}. Stamina: ${s.mapa.stamina}.${s.mapa.formacoes > 1 ? ` Só o 1º de ${s.mapa.formacoes} andares.` : ''}\n`);
  console.log(`| Time (frente → trás) | Cenários vencidos | Rank no pior caso | Ticks estimados | Folga (níveis) |${s.sugestoes[0].posicao ? ' Casas sugeridas |' : ''}\n|---|---|---|---|---|${s.sugestoes[0].posicao ? '---|' : ''}`);
  for (const { time, r, posicao } of s.sugestoes) console.log(`| ${formatar(time)} | ${pct(r)} | ${r.rankPior} de ${s.mapa.maxRank} | ${r.ticksMelhor} a ${r.ticksPior} | ${folga(r)} |${posicao ? ` ${posicao.casas.join(', ')} |` : ''}`);
  if (s.sugestoes.some((x) => x.posicao?.presas)) console.log('\n**Corredor:** nem todas as criaturas corpo a corpo cabem encostadas no inimigo. O cálculo supõe que todas batem juntas, então este resultado é otimista.');
  if (s.cegos.habilidades.length) console.log(`\nHabilidades inimigas ignoradas: ${s.cegos.habilidades.join(', ')}.`);
  if (s.cegos.itens.length) console.log(`\nItens inimigos ignorados: ${s.cegos.itens.join(', ')}.`);
  if (s.mapa.dicaWiki) console.log(`\nTime inicial recomendado pela [wiki](${s.mapa.fonte}): ${s.mapa.dicaWiki}.`);
  if (s.ignoradas.length) console.log(`\nDo seu elenco, ficaram de fora por não terem ataque comum: ${[...new Set(s.ignoradas)].join(', ')}.`);
  console.log(`\n${s.testados} formações testadas.\n`);
}
if (nao.length) { console.log('\n## Mapas sem sugestão\n'); nao.forEach((s) => console.log(`- **${s.mapa.nome}**: ${s.motivo}`)); }
