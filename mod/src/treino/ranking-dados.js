// Força de cada criatura, de 5 a 100, igual para qualquer conta: [gameId, começo de conta, fim de conta].
// Medida em 30/12/2026 no motor do jogo, em mapas normais do primeiro andar: quanto cada criatura melhora um time bom
// que perdeu uma peça, todas no mesmo nível (30 no começo, 50 no fim), com os mesmos genes e com itens escolhidos.
// Limites: não mede despertar nem andares altos, e quem só ajuda aliados (Deer, Sheep, Elf Arcanist) sai mais baixo do que vale.
export const RANKING = [
  [3, 100, 100], // Minotaur Mage
  [40, 86, 77], // Elf Scout
  [132, 72, 88], // Demon
  [26, 82, 75], // Dragon Lord
  [65, 72, 83], // Dragon
  [66, 70, 80], // Witch
  [104, 71, 78], // Blue Djinn
  [30, 69, 76], // Fire Elemental
  [98, 67, 75], // Green Djinn
  [35, 66, 75], // Minotaur Guard
  [61, 57, 82], // Nightstalker
  [38, 70, 65], // Polar Bear
  [109, 61, 69], // Football Elemental
  [114, 59, 71], // Cyclops Smith
  [133, 53, 77], // Goblin Hood
  [54, 61, 68], // Dwarf Soldier
  [103, 68, 60], // Nomad
  [44, 58, 70], // Orc Shaman
  [13, 55, 72], // Wolf
  [12, 51, 76], // Goblin
  [111, 56, 70], // Hunter
  [33, 57, 67], // Water Elemental
  [80, 61, 62], // Yeti
  [14, 55, 68], // Troll
  [47, 52, 71], // Goblin Scavenger
  [4, 55, 68], // Orc Spearman
  [121, 54, 68], // The Pale Count
  [85, 48, 74], // Goblin Gumslinger
  [20, 57, 65], // Fire Devil
  [21, 62, 59], // Demon Skeleton
  [25, 58, 63], // Banshee
  [87, 48, 73], // Unionized Goblin
  [1, 55, 65], // Rat
  [27, 56, 64], // Stalker
  [45, 51, 68], // Orc Rider
  [15, 55, 63], // Poison Spider
  [19, 54, 63], // Ghoul
  [55, 67, 49], // Dwarf Guard
  [127, 52, 63], // Clot
  [16, 54, 59], // Snake
  [32, 51, 61], // Winter Wolf
  [2, 53, 58], // Minotaur
  [18, 48, 63], // Slime
  [46, 48, 62], // Orc Warlord
  [31, 55, 55], // Frost Troll
  [36, 45, 63], // Wyvern
  [8, 55, 51], // Tortoise
  [50, 49, 56], // Cyclops
  [86, 40, 65], // Goblin Saboteur
  [39, 57, 47], // Elf
  [123, 42, 61], // Paladin
  [76, 48, 54], // Giant Spider
  [48, 42, 60], // Goblin Assassin
  [17, 47, 53], // Bug
  [49, 45, 54], // Firestarter
  [116, 47, 52], // Hero
  [68, 47, 51], // Amazon
  [113, 48, 49], // Behemoth
  [11, 44, 53], // Spider
  [43, 44, 53], // Orc Leader
  [10, 42, 54], // Rotworm
  [24, 54, 42], // Monk
  [6, 49, 46], // Wasp
  [110, 44, 51], // Werefox
  [72, 49, 45], // Corym Skirmisher
  [51, 46, 48], // Warlock
  [28, 45, 49], // Mummy
  [112, 46, 47], // Cyclops Drone
  [23, 42, 51], // Scorpion
  [9, 51, 41], // Bear
  [60, 48, 43], // Rorc
  [71, 40, 50], // Corym Charlatan
  [124, 38, 51], // Dark Apprentice
  [52, 40, 48], // Knight
  [7, 30, 54], // Skeleton
  [69, 41, 43], // Valkyrie
  [82, 33, 50], // Gummy Raider
  [125, 34, 48], // Dark Magician
  [101, 35, 45], // Thalas
  [62, 34, 46], // Bog Raider
  [34, 32, 46], // Minotaur Archer
  [89, 45, 33], // Dwarf Merrymancer
  [73, 35, 41], // Corym Vanguard
  [99, 33, 36], // Ancient Scarab
  [56, 38, 29], // Dwarf Geomancer
  [77, 32, 34], // Swamp Troll
  [53, 25, 31], // Dwarf
  [42, 20, 36], // Orc Berserker
  [29, 29, 25], // Druid
  [122, 23, 17], // Vampire Bride
  [22, 18, 12], // Ghost
  [5, 5, 9], // Sheep
  [105, 9, 5], // Bonelord
  [41, 8, 5], // Elf Arcanist
  [88, 5, 6], // Reindeer
  [37, 5, 5] // Deer
];
