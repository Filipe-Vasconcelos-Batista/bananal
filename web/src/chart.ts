import type { Stat } from './net';

export const YEAR = 14400;
/** Medidas do desenho. A altura é a mesma em unidades e em píxeis, para as etiquetas ao lado caírem à altura das linhas. */
export const W = 340, H = 84;
export type Key = Exclude<keyof Stat, 'tick'>;
export interface Line { key: Key; label: string; hint?: string }
export const when = (t: number): string => `ano ${(t / YEAR + 1).toFixed(1).replace('.', ',')}`;
export const shown = (n: number | null | undefined, none = '–'): string => n === null || n === undefined ? none : String(n).replace('-', '\u2212').replace('.', ',');
/** Altura de um valor. Um pouco abaixo de zero, que é ruído, desenha-se no zero. */
export const height = (n: number, max: number): number => H - 2 - Math.max(0, Math.min(max, n)) / max * (H - 10);
/** O traço de uma medida. Onde não há medida a linha parte-se: nunca desce a zero nem salta por cima. */
export function trace(rows: readonly Stat[], key: Key, x: (tick: number) => number, max: number): string {
  let on = false, out = '';
  for (const r of rows) {
    const n = r[key]; if (n === null) { on = false; continue; }
    const at = `${x(r.tick).toFixed(1)} ${height(n, max).toFixed(1)}`;
    // Uma medida sozinha entre dois vazios fica um ponto, por causa das pontas redondas.
    out += on ? `L${at}` : `M${at}h.01`; on = true;
  }
  return out;
}
/** Afasta as etiquetas umas das outras sem lhes trocar a ordem nem as deixar sair do gráfico. */
export function spread(at: readonly number[], gap = 17, top = 8, bottom = H - 8): number[] {
  const order = at.map((_, i) => i).sort((a, b) => at[a]! - at[b]! || a - b), out = [...at];
  order.forEach((i, k) => { out[i] = Math.max(at[i]!, k ? out[order[k - 1]!]! + gap : top); });
  for (let k = order.length - 1, limit = bottom; k >= 0; k--, limit -= gap) { const i = order[k]!; out[i] = Math.min(out[i]!, limit); }
  return out;
}
