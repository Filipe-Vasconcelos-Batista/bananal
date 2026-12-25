/** Geometria do rio da vida. Não desenha nada: diz por onde passa cada corrente e onde cabe o nome. */
export interface Current { id: number; name: string; parent: number; from: string; born: number; died: number | null; now: number; peak: number; hue: number; start: number; counts: number[] }
export interface RiverData { now: number; since: number | null; ticks: number[]; currents: Current[]; others: number[]; folded: number }
export const YEAR = 14400, DAY = 1200, OTHERS = 0;
const SEASON = ['da primavera', 'do verão', 'do outono', 'do inverno'];
export const yearOf = (t: number) => Math.floor(t / YEAR) + 1;
export const dateOf = (t: number) => `Ano ${yearOf(t)}, ${Math.floor(t % (YEAR / 4) / DAY) + 1}.º dia ${SEASON[Math.floor(t / (YEAR / 4)) % 4]}`;
export const countAt = (c: Current, i: number) => c.counts[i - c.start] ?? 0;

/**
 * Ordem das correntes, de uma margem à outra. Cada filha nasce encostada à mãe: as mais novas ficam junto dela
 * e empurram as mais velhas para fora. Quem não tem mãe no rio entra pelas margens, como um afluente.
 */
export function arrange(list: Current[]): number[] {
  const kids = new Map<number, Current[]>(), ids = new Set(list.map((c) => c.id));
  for (const c of [...list].sort((a, b) => a.start - b.start || a.id - b.id)) { const p = ids.has(c.parent) ? c.parent : 0; kids.set(p, [...(kids.get(p) ?? []), c]); }
  const walk = (c: Current): number[] => {
    const before: number[] = [], after: number[][] = [];
    (kids.get(c.id) ?? []).forEach((k, i) => { if (i % 2) after.unshift(walk(k)); else before.push(...walk(k)); });
    return [...before, c.id, ...after.flat()];
  };
  return (kids.get(0) ?? []).reduce<number[]>((all, c, i) => i % 2 ? [...walk(c), ...all] : [...all, ...walk(c)], []);
}

export interface Label { t: number; c: number; size: number; lines: string[] }
export interface Band { id: number; path: string; /** margens, em píxeis, em cada medida */ lo: number[]; hi: number[]; label: Label | null }
export interface Layout { bands: Band[]; along: number[]; from: number; to: number; /** píxeis por bicho */ scale: number }

/** `length` é o espaço para o tempo e `breadth` o espaço para a largura do rio. Com `down`, o rio corre para baixo. */
export function layout(d: RiverData, length: number, breadth: number, down: boolean): Layout {
  const n = d.ticks.length, by = new Map(d.currents.map((c) => [c.id, c]));
  const total = d.ticks.map((_, i) => d.others[i]! + d.currents.reduce((s, c) => s + countAt(c, i), 0)), scale = breadth / Math.max(20, ...total);
  // Uma ilha com menos de um ano de medidas deixa espaço vazio: o rio cresce para lá.
  const from = d.ticks[0]!, to = Math.max(d.ticks[n - 1]!, from + YEAR), along = d.ticks.map((t) => (t - from) / (to - from) * length);
  const edge = total.map((v) => (breadth - v * scale) / 2);
  const bands = [...arrange(d.currents), OTHERS].map((id): Band => {
    const c = by.get(id), size = (i: number) => (c ? countAt(c, i) : d.others[i]!) * scale;
    const lo = [...edge], hi = edge.map((e, i) => { edge[i] = e + size(i); return edge[i]!; });
    const a = c ? Math.max(0, c.start - 1) : 0, b = c ? Math.min(n - 1, c.start + c.counts.length) : n - 1;
    return { id, lo, hi, path: outline(along, lo, hi, a, b, down), label: c ? place(c.name, along, lo, hi, a, b, length, down) : null };
  });
  return { bands, along, from, to, scale };
}

function outline(x: number[], lo: number[], hi: number[], a: number, b: number, down: boolean): string {
  const p = (t: number, c: number) => down ? `${c.toFixed(1)} ${t.toFixed(1)}` : `${t.toFixed(1)} ${c.toFixed(1)}`;
  // Com poucas medidas o traço é curvo; com muitas, os pontos já estão tão juntos que a reta chega.
  const soft = x.at(-1)! / x.length > 5, line = (y: number[], i: number, j: number) => { if (!soft) return `L${p(x[j]!, y[j]!)}`; const m = (x[i]! + x[j]!) / 2; return `C${p(m, y[i]!)} ${p(m, y[j]!)} ${p(x[j]!, y[j]!)}`; };
  let s = `M${p(x[a]!, lo[a]!)}`;
  for (let i = a + 1; i <= b; i++) s += line(lo, i - 1, i);
  s += `L${p(x[b]!, hi[b]!)}`;
  for (let i = b - 1; i >= a; i--) s += line(hi, i + 1, i);
  return `${s}Z`;
}

/** O nome só se escreve onde cabe inteiro dentro da corrente, no sítio mais folgado. */
function place(name: string, x: number[], lo: number[], hi: number[], a: number, b: number, length: number, down: boolean): Label | null {
  let best: Label | null = null;
  const words = name.split(' ');
  for (const [size, rows] of [[22, 1], [18, 1], [15, 1], [18, 2], [15, 2], [12.5, 1], [12.5, 2], [11, 2]] as const) {
    const lines = rows === 1 ? [name] : [words[0]!, words.slice(1).join(' ')]; if (!lines.at(-1)) continue;
    const wide = Math.max(...lines.map((s) => s.length)) * size * 0.55 + 8, tall = rows * size * 1.05 + 4, half = (down ? tall : wide) / 2, need = down ? wide : tall; let room = 0;
    for (let i = a; i <= b; i++) {
      const t = x[i]!; if (t - half < 0 || t + half > length) continue;
      let l = i, r = i, top = lo[i]!, end = hi[i]!;
      while (l > a && x[l]! > t - half) l--; while (r < b && x[r]! < t + half) r++;
      if (x[l]! > t - half || x[r]! < t + half) continue;
      for (let k = l + 1; k < r; k++) { top = Math.max(top, lo[k]!); end = Math.min(end, hi[k]!); }
      // As pontas do nome caem entre duas medidas.
      for (const [k, v] of [[l, t - half], [r - 1, t + half]] as const) { const f = (v - x[k]!) / (x[k + 1]! - x[k]!); top = Math.max(top, lo[k]! + (lo[k + 1]! - lo[k]!) * f); end = Math.min(end, hi[k]! + (hi[k + 1]! - hi[k]!) * f); }
      if (end - top < need || end - top <= room) continue;
      room = end - top; best = { t, c: (top + end) / 2, size, lines };
    }
    if (best) return best;
  }
  return null;
}

/** A corrente debaixo do ponteiro. As muito finas contam como se tivessem dez píxeis, para se conseguirem apanhar. */
export function hit(l: Layout, i: number, c: number): number | null {
  let found: number | null = null, thin = Infinity;
  for (const b of l.bands) {
    const w = b.hi[i]! - b.lo[i]!; if (w <= 0) continue;
    const pad = Math.max(0, 10 - w) / 2;
    if (c >= b.lo[i]! - pad && c <= b.hi[i]! + pad && w < thin) { found = b.id; thin = w; }
  }
  return found;
}

/** Anos redondos para a escala, espaçados pelo menos `gap` píxeis. */
export function years(from: number, to: number, length: number, gap: number): { year: number; at: number }[] {
  const per = length / ((to - from) / YEAR), step = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000, 50000, 100000].find((s) => s * per >= gap) ?? 1e6, out = [];
  // O ano N começa no instante (N - 1) × YEAR.
  for (let y = Math.max(1, Math.ceil((from / YEAR + 1) / step) * step); (y - 1) * YEAR <= to; y += step) out.push({ year: y, at: ((y - 1) * YEAR - from) / (to - from) * length });
  return out;
}
/** Preto ou branco, o que se ler melhor sobre a cor. */
export function inkOn(hue: number, s = 0.72, l = 0.58): string {
  const f = (n: number) => { const k = (n + hue * 12) % 12, v = l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)); return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  const y = 0.2126 * f(0) + 0.7152 * f(8) + 0.0722 * f(4); return y > 0.19 ? '#0b1730' : '#fff';
}
