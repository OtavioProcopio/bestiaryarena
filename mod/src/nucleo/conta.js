// Andamento das contas demoradas: o que está sendo calculado e quanto já foi, de verdade. As janelas só mostram.
import { notify } from './avisos.js';

const SHOW_MS = 150; // de quanto em quanto tempo a tela acompanha
const GONE_MS = 600; // entre uma conta e a próxima da mesma série, não apaga
const series = []; // séries em andamento, de fora para dentro: { i, n }
let now = null; // a conta aberta: { what, part }
let at = 0;
let told = 0;
let most = 0; // dentro de uma série o total nunca anda para trás

function tell() {
  at = Date.now();
  if (at - told < SHOW_MS) return;
  told = at;
  notify('conta');
}
// Uma conta: fn recebe uma função que diz quanto já foi, de 0 a 1, e se quiser o nome novo. Conta dentro de conta não aparece.
// light: conferência rápida; numa série mostra o nome, mas não mexe no total.
export async function counting(what, fn, { light = false } = {}) {
  if (now?.open) return fn(() => {});
  const mine = now = { what, part: 0, open: true };
  tell();
  try {
    return await fn((part, name) => {
      if (name) mine.what = name;
      if (!light || !series.length) mine.part = Math.max(0, Math.min(1, part));
      tell();
    });
  } finally {
    mine.open = false;
    at = Date.now();
    setTimeout(() => notify('conta'), GONE_MS + 50);
  }
}
// Como list.entries(), mas o total das contas de dentro vira um só. Sair do laço antes também encerra a série.
export function* inSeries(list) {
  const me = { i: 0, n: list.length };
  if (!series.length) most = 0;
  series.push(me);
  try { for (const [i, x] of list.entries()) { me.i = i; if (now && !now.open) now.part = 0; yield [i, x]; } } finally { series.splice(series.indexOf(me), 1); }
}
export const calculating = () => !!now?.open;
// { what, percent, step } ou null. step: "2 de 8" quando é uma série.
export function calcNow() {
  if (!now || (!now.open && Date.now() - at > GONE_MS)) return null;
  const total = series.reduceRight((x, s) => (s.i + x) / s.n, now.part);
  if (series.length) most = Math.max(most, total);
  const many = series.find((s) => s.n > 1);
  return { what: now.what, percent: Math.min(99, Math.floor(100 * (series.length ? most : total))), step: many ? (many.i + 1) + ' de ' + many.n : '' };
}
