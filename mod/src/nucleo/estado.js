// O que muda enquanto o bot roda e é usado por mais de um módulo.
export const estado = {
  pending: null, // batalha em curso: só entra nos dados depois de terminar
  epoch: 0, // PARAR aumenta este número e invalida tudo o que está em andamento
  nextCallAt: 0,
  busy: false, // uma tarefa por vez
  battles: 0, // batalhas que o bot viu terminar desde que abriu, mesmo que o jogo não entregue o resultado
  doing: '', // o que ela está fazendo agora, para mostrar na janela principal
  quick: false, // uma ação curta por vez, junto com a tarefa
  evolveAt: 0,
  testing: false, // teste no sandbox em curso
  hunting: null, // espécie que você mandou farmar: a venda não leva as que caem
  task: null, // a tarefa longa atual ou a última: { name, began, count, say, left, goal, keep, ended }
  farming: null, // principal que o bot está masterizando agora: a venda não leva as repetidas que ainda servem
  dice: false, // o passo atual usa dados nas cópias
  focus: null, // criaturas do plano enquanto ele roda: elas e as que valem investir levam a XP. null = sem plano rodando
  species: new Set(), // espécies que o plano está masterizando: as cópias úteis delas não saem
  withDice: new Set(), // destas, também não saem as que os dados do plano vão rolar
  combo: null, // caçada que serve a vários passos: { room, steps, text }
  floorPick: null, // andar escolhido por você para a caçada de agora. null = o bot usa o que mais rende
  step: null, // passo do plano que está rodando
  chosen: new Set(), // criaturas que você escolheu no Upar: a creche não leva
  diceOver: false, // o limite de dados da tarefa acabou: daqui em diante só vale cópia que cai na cor certa
  handRolled: new Set(), // criaturas em que você rodou dados à mão: a venda automática não toca nelas
  openMenu: null // menu aberto na janela principal
};

export const count = { dice: 0, potion: 0, sold: 0, gold: 0, fused: 0, scrolls: 0 };

export const run = { phase: 'idle', mode: null, control: false, fresh: false, last: null, until: null, runs: 0 }; // idle | starting | watching | stopping
export const testResults = []; // o que cada batalha deu, para calibrar o otimizador

// Sempre começam desligados: recarregar a página nunca religa nada.
export const auto = { potion: false, fuse: false, sell: false, care: false, evolve: false, open: false, quest: false };
export const autoStart = { potion: 0, sell: 0, open: 0 };
