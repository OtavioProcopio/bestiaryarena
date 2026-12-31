// O cartão das listas do roteiro, e a leitura da conta que avisa no log quando falha.
import { ico, make } from './base.js';
import { Halt } from '../nucleo/erros.js';
import { log } from '../nucleo/registro.js';

export const reading = (name, fn) => {
  try { return fn(); } catch (error) {
    if (!(error instanceof Halt)) console.error('[BestiaryBot NG]', error);
    log(name + ': ' + (error instanceof Halt ? error.message : 'não consegui ler a sua conta.'), 'bad');
    return null;
  }
};

export function card(icon, title, why, action) {
  const row = make('div', 'step');
  const text = make('div');
  text.append(make('b', '', title), make('p', '', why));
  row.append(ico(icon), text);
  if (action) row.append(action);
  return row;
}
