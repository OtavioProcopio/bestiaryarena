// Log da janela principal.
import { notify } from './avisos.js';

export const logLines = [];
export function log(text, level) {
  logLines.push({ text: new Date().toTimeString().slice(0, 8) + ' ' + text, level: level || '' });
  if (logLines.length > 500) logLines.shift();
  notify('log');
}
