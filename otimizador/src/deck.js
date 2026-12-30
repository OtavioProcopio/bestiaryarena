// Lê o deck exportado pelo mod (formato "bestiary-deck/1") e devolve { elenco, inventario, avisos }.
import { nivelPorExp } from './formulas.js';

export function lerDeck(deck, criaturas) {
  if (deck?.formato !== 'bestiary-deck/1') throw new Error('Arquivo não está no formato bestiary-deck/1.');
  const avisos = [], elenco = [];
  for (const m of deck.criaturas ?? []) {
    if (!criaturas[m.nome]) { avisos.push(`${m.nome ?? `criatura ${m.gameId}`}: não está na base da wiki.`); continue; }
    const g = m.genes ?? {};
    const genes = { hp: g.hp, ad: g.ad, ap: g.ap, armor: g.armor, mr: g.magicResist };
    if (Object.values(genes).some((v) => !Number.isFinite(v)) || !Number.isFinite(m.exp)) { avisos.push(`${m.nome}: genes ou experiência ausentes.`); continue; }
    if (m.awaken) avisos.push(`${m.nome}: está despertada, e o bônus do despertar não entra na conta.`);
    elenco.push({ id: m.id, criatura: m.nome, nivel: nivelPorExp(m.exp), genes });
  }
  const inventario = [];
  for (const e of deck.equipamentos ?? []) {
    if (!e.nome || !['hp', 'ad', 'ap'].includes(e.stat) || !(e.tier >= 1 && e.tier <= 5)) { avisos.push(`Item ${e.nome ?? e.gameId}: dados incompletos.`); continue; }
    inventario.push({ id: e.id, nome: e.nome, tier: e.tier, atributo: e.stat });
  }
  return { elenco, inventario, avisos };
}

// Troca os dados de mapa da wiki pelos do próprio jogo, quando vieram completos.
// Mapas "multi" (vários andares) ficam com a wiki, porque o time e os inimigos mudam por andar.
export function aplicarMapas(base, deck) {
  const mapas = { ...base.mapas }, avisos = [], semPar = [];
  let trocados = 0;
  for (const m of deck.mapas ?? []) {
    if (m.tipo === 'multi' || !m.nome || !m.inimigos?.length || !(m.maxTeamSize >= 1)) continue;
    if (m.inimigos.some((i) => !i.nome || !Number.isFinite(i.level))) continue;
    if (!mapas[m.nome]) semPar.push(m.nome);
    const inimigos = m.inimigos.map((i) => {
      const g = i.genes, r = { criatura: i.nome, nivel: i.level, casa: i.tileIndex };
      if (g && ['hp', 'ad', 'ap', 'armor', 'magicResist'].every((k) => Number.isFinite(g[k])))
        r.genes = { hp: g.hp, ad: g.ad, ap: g.ap, armor: g.armor, mr: g.magicResist };
      const e = i.equip;
      if (e?.nome) {
        if (e.tier >= 1 && e.tier <= 5 && ['hp', 'ad', 'ap'].includes(e.stat)) r.equipamento = { nome: e.nome, tier: e.tier, atributo: e.stat };
        else r.equipamentos = [e.nome];
      }
      return r;
    });
    mapas[m.nome] = {
      ...(mapas[m.nome] ?? { regiao: 'região não informada', formacoes: 1, dicaWiki: null }), nome: m.nome, inimigos, hitboxes: m.hitboxes ?? null, bloqueadas: m.bloqueadas ?? null, doJogo: true,
      maxTime: m.maxTeamSize, maxRank: 2 * m.maxTeamSize - 1, stamina: m.staminaCost ?? mapas[m.nome]?.stamina ?? null,
    };
    trocados++;
  }
  if (semPar.length) avisos.push(`Mapas que só existem no arquivo do jogo: ${semPar.join(', ')}.`);
  return { base: { ...base, mapas }, avisos, trocados };
}
