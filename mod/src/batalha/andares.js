// Andares (Dungeon Ascension): até onde a conta chegou em cada mapa e a chance de cair criatura selada.
// Regras lidas no código do jogo em 31/12/2026. A stamina é a mesma em todos os andares.
import { hasFlagB, player } from '../nucleo/jogo.js';

export const RED = 11; // daqui para cima (320%) só caem seladas
export const TOP = 15; // 400%
export const floorName = (floor) => 'andar ' + floor + ' (' + (100 + 20 * floor) + '%)';
export const hasFloors = () => hasFlagB('floors');
// O maior andar já vencido. -1 = mapa ainda não vencido.
export function reached(roomId) {
  const room = player()?.rooms?.[roomId];
  return room ? room.floor ?? 0 : -1;
}
// O maior andar que o jogo deixa tentar com o tempo. No boosted não dá para subir, só repetir os já vencidos.
export const ceiling = ({ room, boosted }) => (boosted ? Math.max(0, reached(room.id)) : TOP);
// Por vitória, antes de dividir entre as criaturas do mapa.
export const sealedChance = (floor, boosted) => (floor < RED ? 0 : 0.02 * (floor - RED + 1) + (boosted ? 0.05 : 0));
