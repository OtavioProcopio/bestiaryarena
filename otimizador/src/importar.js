// Resume a base do projeto (pasta dados/ da conversa da wiki) no arquivo que o otimizador lê.
// Uso: node src/importar.js /caminho/para/dados
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const pasta = process.argv[2];
if (!pasta) { console.error('Uso: node src/importar.js /caminho/para/dados'); process.exit(1); }
const ler = (f) => JSON.parse(readFileSync(join(pasta, f), 'utf8'));
const linhas = (o) => '{\n' + Object.entries(o).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n') + '\n }';
const pagina = (x) => x.fontes.find((f) => f.pagina === x.nome)?.url ?? x.fontes[0]?.url;

const criaturas = {}, mapas = {};
for (const c of ler('criaturas.json').criaturas) {
  const a = (k) => c.atributos[k]?.nv50 ?? null;
  criaturas[c.nome] = {
    base: { hp: a('vida'), ad: a('ataque'), ap: a('poder_habilidade'), armor: a('armadura'), mr: a('resistencia_magica') },
    ataquesPorSegundo: c.velocidade_ataque, escalaAD: c.escala_ad ?? '', escalaAP: c.escala_ap ?? '',
    distancia: c.papeis.includes('Ranged'), venenosa: c.venenosa === true,
    obtenivel: c.situacao === 'obtenivel', fonte: pagina(c),
  };
}
for (const m of ler('mapas.json').mapas) {
  mapas[m.nome] = {
    regiao: m.regiao, tipo: m.tipo, ordem: m.ordem, stamina: m.stamina, maxRank: m.pontos_rank_max, maxTime: m.limite_time,
    inimigos: (m.formacoes[0]?.inimigos ?? []).map((i) => ({ criatura: i.criatura, nivel: i.nivel, ...(i.equipamentos.length && { equipamentos: i.equipamentos }) })),
    formacoes: m.formacoes.length, dicaWiki: m.textos?.['First-time battling']?.match(/Recommended Setup: (.*)/)?.[1] ?? null, fonte: pagina(m),
  };
}
writeFileSync(new URL('../dados/base.json', import.meta.url), `{\n "criaturas": ${linhas(criaturas)},\n "mapas": ${linhas(mapas)}\n}\n`);
console.log(`${Object.keys(criaturas).length} criaturas e ${Object.keys(mapas).length} mapas importados.`);
