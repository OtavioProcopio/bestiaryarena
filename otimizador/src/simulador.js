// Combate por ticks SEM tabuleiro: a wiki não publica casas, posições nem alcance.
// Cada decisão que não vem da wiki leva um código S#, explicado em SUPOSICOES.md.
import { TICKS_POR_SEGUNDO, escalarAtributo, danoRecebido, BONUS_TIER } from './formulas.js';

const ATRIBUTOS = ['hp', 'ad', 'ap', 'armor', 'mr'];
const usaAuto = (escala) => escala === 'auto' || escala === 'both';

export const temAutoAtaque = (c) =>
  c.ataquesPorSegundo > 0 && ((usaAuto(c.escalaAD) && c.base.ad > 0) || (usaAuto(c.escalaAP) && c.base.ap > 0));

export function criarCombatente(criaturas, { criatura, nivel, genes = 20, equipamento }) {
  const c = criaturas[criatura];
  if (!c) throw new Error(`Criatura desconhecida: ${criatura}`);
  const at = {};
  for (const k of ATRIBUTOS) {
    if (c.base[k] == null) throw new Error(`${criatura}: a wiki não informa ${k}`);
    at[k] = escalarAtributo(c.base[k], nivel, typeof genes === 'number' ? genes : genes[k]); // S7 (inimigos)
  }
  if (equipamento) at[equipamento.atributo] += BONUS_TIER[equipamento.tier][equipamento.atributo]; // S6
  return {
    nome: criatura, nivel, ...at,
    adAuto: usaAuto(c.escalaAD) ? at.ad : 0,
    apAuto: usaAuto(c.escalaAP) ? at.ap : 0, // S2: só soma ao golpe nos cenários com apNoGolpe
    intervalo: Math.max(3, Math.round(TICKS_POR_SEGUNDO / c.ataquesPorSegundo)), // S3 (3 = teto de 5,33/s)
  };
}

// S2, S4 e S5: não sabemos se o poder de habilidade soma ao golpe, quem cada lado ataca
// nem quem bate primeiro. Testamos todas as combinações.
export const CENARIOS = [];
for (const alvo of ['frente', 'espalhado', 'mais-fraco'])
  for (const atraso of [0, 16])
    for (const apNoGolpe of [false, true])
      CENARIOS.push({ nome: `inimigo mira ${alvo}, aliado bate ${atraso} ticks depois, poder de habilidade ${apNoGolpe ? 'soma' : 'não soma'} ao golpe`, alvo, atraso, apNoGolpe });

function escolher(vivos, regra, indice) {
  if (regra === 'espalhado') return vivos[indice % vivos.length];
  if (regra === 'mais-fraco') return vivos.reduce((a, b) => (b.vida < a.vida ? b : a));
  return vivos[0];
}

export function simular(aliados, inimigos, cenario, limite = TICKS_POR_SEGUNDO * 60 * 4 /* S8 */) {
  const montar = (lado, atraso) => lado.map((c, i) => ({ c, i, vida: c.hp, proximo: atraso }));
  const A = montar(aliados, cenario.atraso), I = montar(inimigos, 0);
  const vivo = (u) => u.vida > 0;
  let vivosA = A, vivosI = I, t = 0;
  while (t <= limite) {
    for (const aliado of [true, false]) {
      const regra = aliado ? 'frente' : cenario.alvo;
      for (const u of aliado ? vivosA : vivosI) {
        if (u.proximo !== t) continue;
        const vivos = aliado ? vivosI : vivosA;
        if (!vivos.length) break;
        const alvo = escolher(vivos, regra, u.i);
        alvo.vida -= danoRecebido(u.c.adAuto, alvo.c.armor);
        if (cenario.apNoGolpe || !u.c.adAuto) alvo.vida -= danoRecebido(u.c.apAuto, alvo.c.mr);
        u.proximo += u.c.intervalo;
        if (alvo.vida <= 0) { if (aliado) vivosI = vivosI.filter(vivo); else vivosA = vivosA.filter(vivo); }
      }
    }
    if (!vivosI.length || !vivosA.length)
      return { venceu: !vivosI.length, ticks: t, vivos: vivosA.length, vidaRestante: vivosA.reduce((s, u) => s + u.vida, 0), vidaInimiga: vivosI.reduce((s, u) => s + u.vida, 0) };
    t = Infinity;
    for (const u of vivosA) if (u.proximo < t) t = u.proximo;
    for (const u of vivosI) if (u.proximo < t) t = u.proximo;
  }
  return { venceu: false, ticks: limite, vivos: 0, vidaRestante: 0, vidaInimiga: I.reduce((s, u) => s + Math.max(0, u.vida), 0) };
}
