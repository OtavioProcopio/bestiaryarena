import { readFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { carregarBase } from './dados.js';
import { criarOtimizador, elencoPadrao } from './otimizador.js';
import { CRITERIOS } from './criterios.js';

const { values: o } = parseArgs({ options: {
  mapa: { type: 'string', multiple: true }, criterio: { type: 'string', default: 'rank' }, elenco: { type: 'string' },
  nivel: { type: 'string', default: '25' }, genes: { type: 'string', default: '14' }, tier: { type: 'string', default: '0' }, quantos: { type: 'string', default: '3' }, ajuda: { type: 'boolean' },
} });
if (o.ajuda) {
  console.log('Uso: node src/cli.js [--mapa "Sewers"] [--criterio C] [--elenco arquivo.json | --nivel 25 --genes 14 --tier 0] [--quantos 3]\nCritérios:');
  for (const [k, c] of Object.entries(CRITERIOS)) console.log(`  ${k}: ${c.descricao}`);
  process.exit(0);
}
const base = carregarBase();
const elenco = o.elenco ? JSON.parse(readFileSync(o.elenco, 'utf8')) : elencoPadrao(base.criaturas, { nivel: +o.nivel, genes: +o.genes, tier: +o.tier });
const ot = criarOtimizador(base);
console.log(`# Sugestões de time\n\nCritério: **${o.criterio}**. ${CRITERIOS[o.criterio]?.descricao ?? ''}`);
console.log(o.elenco ? `Elenco: ${o.elenco}.` : `Elenco hipotético: criaturas comuns no nível ${o.nivel}, ${+o.genes * 5}% de genes, ${+o.tier ? `um item de tier ${o.tier} cada` : 'sem equipamento'}.`);
console.log('Resultados são estimativas sem tabuleiro nem habilidades. Leia SUPOSICOES.md e confira no Sandbox do jogo.\n');
for (const nome of o.mapa ?? Object.keys(base.confrontos)) {
  const s = ot.sugerir(nome, { elenco, criterio: o.criterio, quantos: +o.quantos });
  const inim = s.mapa.inimigos.map((e) => `${e.criatura} ${e.nivel == null ? '(nível não informado)' : `nv ${e.nivel}`}`).join(', ');
  console.log(`## ${nome} (${s.mapa.regiao})\n\nInimigos: ${inim}. Time máximo: ${s.mapa.maxTime}. Stamina: ${s.mapa.stamina}.\n`);
  if (!s.avaliavel) { console.log(`Sem sugestão: ${s.motivo}\n`); continue; }
  const sem = s.sugestoes[0]?.r.semNivel;
  console.log(`| Time (frente → trás) | Cenários vencidos | Rank no pior caso | Ticks estimados | ${sem ? 'Vence inimigo até o nível' : 'Folga (níveis)'} |\n|---|---|---|---|---|`);
  for (const { time, r } of s.sugestoes)
    console.log(`| ${time.map((c) => c.nome + (c.equipamento ? ` (+${{ ad: 'ataque', hp: 'vida', ap: 'habilidade' }[c.equipamento.atributo]})` : '')).join(' → ')} | ${Math.round(r.taxaVitoria * 100)}% | ${r.rankPior} de ${s.mapa.maxRank} | ${r.ticksMelhor} a ${r.ticksPior} | ${r.folga < 0 ? 'não vence sempre' : r.folga >= 100 ? '100 ou mais' : r.folga} |`);
  if (sem) console.log('\nVitórias, rank e ticks acima usam inimigos no nível 10 como referência.');
  if (s.mapa.recomendacaoWiki) console.log(`\nRecomendação da wiki, para comparar: ${s.mapa.recomendacaoWiki}`);
  if (s.ignoradas.length) console.log(`\nFora da conta por só causarem efeito via habilidade: ${s.ignoradas.join(', ')}.`);
  console.log(`\n${s.testados} formações testadas.\n`);
}
