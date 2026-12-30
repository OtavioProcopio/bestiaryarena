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
