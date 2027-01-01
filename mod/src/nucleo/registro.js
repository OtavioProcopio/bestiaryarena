// O registro do que o bot fez.
import { notify } from './avisos.js';

export const logLines = [];
// quiet: detalhe que fica guardado, mas não aparece no canto nem no registro.
export function log(text, level, quiet = false) {
  const time = new Date().toTimeString().slice(0, 8);
  const last = logLines.at(-1);
  if (last && last.what === text) Object.assign(last, { text: time + ' ' + text, times: last.times + 1 });
  else logLines.push({ what: text, text: time + ' ' + text, level: level || '', times: 1, quiet });
  if (logLines.length > 500) logLines.shift();
  notify('log');
}
