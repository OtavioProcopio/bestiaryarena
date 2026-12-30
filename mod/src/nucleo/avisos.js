// Ponte entre as regras e a interface: as regras só avisam, e as janelas escutam se quiserem.
// Avisos: 'log' (linha nova), 'mudou' (atualizar a janela principal), 'batalha' (batalha registrada), 'parou' (STOP), 'sair' (fechar o bot).
const listeners = {};
export function listen(name, fn) { (listeners[name] ??= []).push(fn); }
export function notify(name) { for (const fn of listeners[name] || []) fn(); }
