// Combate por ticks SEM tabuleiro: a wiki não publica casas, posições nem alcance.
// Cada decisão que não vem da wiki leva um código S#, explicado em SUPOSICOES.md.
import { TICKS_POR_SEGUNDO, escalarAtributo, danoRecebido, BONUS_TIER } from './formulas.js';
import { efeitoDe } from './itens.js';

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
  const efeito = efeitoDe(equipamento, c); // S12
  if (equipamento) at[equipamento.atributo] += BONUS_TIER[equipamento.tier][equipamento.atributo] * (efeito?.dobraBonusSeVenenosa && c.venenosa ? 2 : 1); // S6
  if (efeito?.multAD) at.ad = Math.floor(at.ad * efeito.multAD);
  return {
    nome: criatura, nivel, ...at, efeito, distancia: c.distancia,
    adAuto: usaAuto(c.escalaAD) ? at.ad : 0,
    apAuto: usaAuto(c.escalaAP) ? at.ap : 0, // S2: só soma ao golpe nos cenários com apNoGolpe
    intervalo: Math.max(efeito?.intervaloMin ?? 3, Math.round(TICKS_POR_SEGUNDO / c.ataquesPorSegundo)), // S3 (3 = teto de 5,33/s)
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

function ferir(u, dano, t) {
  if (u.morreEm) return;
  u.vida -= Math.max(0, dano - (u.c.efeito?.reducao ?? 0));
  if (u.vida <= 0 && u.c.efeito?.imortalTicks) { u.vida = 1; u.morreEm = t + u.c.efeito.imortalTicks; }
}

function golpear(u, alvo, apNoGolpe, t) {
  const e = u.c.efeito;
  let ad = u.c.adAuto;
  if (e && ad) ad += (e.primeiroGolpe && !u.golpes ? e.primeiroGolpe : 0) + (e.adPorGolpe ?? 0) * u.golpes;
  let dano = danoRecebido(ad, alvo.c.armor) + (e?.danoVerdadeiro ?? 0);
  if (apNoGolpe || !u.c.adAuto) dano += danoRecebido(u.c.apAuto, alvo.c.mr);
  if (e?.duploAbaixoDe && Math.min(u.vida / u.c.hp, alvo.vida / alvo.c.hp) <= e.duploAbaixoDe) dano *= 2;
  ferir(alvo, dano, t);
  u.golpes++;
  if (alvo.vida <= 0 && e?.fragsAlvo && ++u.frags === e.fragsAlvo) u.intervalo = Math.max(3, Math.round(u.intervalo / e.multVelocidade));
  if (e?.danoProprio) ferir(u, e.danoProprio, t);
}

export function simular(aliados, inimigos, cenario, limite = TICKS_POR_SEGUNDO * 60 * 4 /* S8 */) {
  const montar = (lado, atraso) => lado.map((c, i) => ({ c, i, vida: c.hp, proximo: atraso, intervalo: c.intervalo, golpes: 0, frags: c.efeito?.fragsIniciais ?? 0, morreEm: 0 }));
  const A = montar(aliados, cenario.atraso), I = montar(inimigos, 0);
  const vivo = (u) => u.vida > 0;
  let vivosA = A, vivosI = I, t = 0;
  const temAmuleto = [...aliados, ...inimigos].some((c) => c.efeito?.imortalTicks);
  while (t <= limite) {
    if (temAmuleto) { // Amulet of Loss: a imortalidade acaba e a criatura morre
      for (const u of [...vivosA, ...vivosI]) if (u.morreEm && u.morreEm <= t) u.vida = 0;
      vivosA = vivosA.filter(vivo); vivosI = vivosI.filter(vivo);
    }
    for (const aliado of [true, false]) {
      const regra = aliado ? 'frente' : cenario.alvo;
      for (const u of aliado ? vivosA : vivosI) {
        if (u.proximo !== t || u.vida <= 0) continue;
        const vivos = aliado ? vivosI : vivosA;
        if (!vivos.length) break;
        const alvo = escolher(vivos, regra, u.i);
        golpear(u, alvo, cenario.apNoGolpe, t);
        u.proximo += u.intervalo;
        if (alvo.vida <= 0) { if (aliado) vivosI = vivosI.filter(vivo); else vivosA = vivosA.filter(vivo); }
        if (u.vida <= 0) { if (aliado) vivosA = vivosA.filter(vivo); else vivosI = vivosI.filter(vivo); }
      }
    }
    if (!vivosI.length || !vivosA.length)
      return { venceu: !vivosI.length, ticks: t, vivos: vivosA.length, vidaRestante: vivosA.reduce((s, u) => s + u.vida, 0), vidaInimiga: vivosI.reduce((s, u) => s + u.vida, 0) };
    t = Infinity;
    for (const u of vivosA) if (u.proximo < t) t = u.proximo;
    for (const u of vivosI) if (u.proximo < t) t = u.proximo;
    if (temAmuleto) for (const u of [...vivosA, ...vivosI]) if (u.morreEm && u.morreEm < t) t = u.morreEm;
  }
  return { venceu: false, ticks: limite, vivos: 0, vidaRestante: 0, vidaInimiga: I.reduce((s, u) => s + Math.max(0, u.vida), 0) };
}
