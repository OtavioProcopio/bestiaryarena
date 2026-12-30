// Motivos conhecidos para parar. Qualquer outro erro é defeito e vai para o console.
export class Halt extends Error {} // interrompe a tarefa atual com um motivo legível
export class Stuck extends Halt {} // só esta criatura não tem como avançar; na fila, passa para a próxima
