// A principal de cada espécie, quando é você quem escolhe, e as treinadas que você deixou gastar como cópia.
import { cfg, saveConfig } from './config.js';
import { inDaycareNow, player, readState, sessionActive } from './jogo.js';

const words = (text) => text.split(',').filter(Boolean);
const pairs = () => new Map(words(cfg.mains).map((x) => x.split('=')));

// A que você escolheu para esta espécie. null = o bot fica com a mais avançada.
export function chosenMain(gameId) {
  const id = pairs().get(String(gameId));
  return (id && player()?.monsters.find((m) => String(m.id) === id && m.gameId === gameId && !((m.tier ?? 0) > 4))) || null;
}
export const isMain = (m) => chosenMain(m.gameId)?.id === m.id;
export const isSpare = (m) => words(cfg.spares).includes(String(m.id));
// Só se gasta fora de batalha e da creche.
export function spareFree(m) {
  const s = readState();
  return isSpare(m) && !isMain(m) && !inDaycareNow(m.id) && !(s && (s.fighting || sessionActive(s)));
}
export function setMain(m) {
  cfg.mains = [...pairs().set(String(m.gameId), String(m.id))].map((x) => x.join('=')).join(',');
  setSpare(m.id, false);
}
// Quem saiu do bestiário sai da lista junto.
export function setSpare(id, on) {
  const have = new Set(player().monsters.map((m) => String(m.id)));
  cfg.spares = [...new Set([...words(cfg.spares).filter((x) => x !== String(id) && have.has(x)), ...(on ? [String(id)] : [])])].join(',');
  saveConfig();
}
export const mainsNow = () => ({ mains: cfg.mains, spares: cfg.spares });
export function backTo(was) { Object.assign(cfg, was); saveConfig(); }
