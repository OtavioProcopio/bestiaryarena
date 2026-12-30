// Números e datas em texto.
export const pct = (n) => (n * 100).toLocaleString('pt-BR', { maximumSignificantDigits: 2 }) + '%';
export const big = (n) => (n >= 1e6 ? (n / 1e6).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + ' mi' : n >= 1e4 ? Math.round(n / 1000).toLocaleString('pt-BR') + ' mil' : Math.round(n).toLocaleString('pt-BR'));

export const shortExp = (n) => (n >= 1e6 ? (n / 1e6).toFixed(1).replace('.', ',') + ' mi' : Math.ceil(n / 1000) + ' mil');
export const when = (t) => new Date(t).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
