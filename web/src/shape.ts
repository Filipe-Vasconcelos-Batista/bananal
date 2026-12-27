/** O corpo desenhado a partir dos genes: um contorno só, guardado por forma arredondada (ver outline.ts). */
import { anchors, code, decode, NEUTRAL, POINTS, STEPS, type Anchors, type Shape } from './outline.ts';
export { formed, readShapes, type Frame, type Shape } from './outline.ts';

/** Um corpo pronto a desenhar, com raio 1. */
export interface Figure extends Anchors { path: Path2D; /** com menos pontos, para ver ao longe */ rough: Path2D }
function trace(o: Float64Array, step: number): Path2D {
  const pts: [number, number][] = []; for (let i = 0; i < POINTS; i += step) pts.push([o[2 * i]!, o[2 * i + 1]!]); if ((POINTS - 1) % step) pts.push([o[2 * POINTS - 2]!, 0]);
  const all = [...pts, ...pts.slice(1, -1).reverse().map(([x, y]): [number, number] => [x, -y])], n = all.length, p = new Path2D(), mid = (i: number) => [(all[i % n]![0] + all[(i + 1) % n]![0]) / 2, (all[i % n]![1] + all[(i + 1) % n]![1]) / 2] as const;
  p.moveTo(...mid(0)); for (let i = 1; i <= n; i++) p.quadraticCurveTo(...all[i % n]!, ...mid(i)); p.closePath(); return p;
}
const made = new Map<number, Figure>(), MOST = 6000;
/** O corpo com esta forma e este jeito para nadar, ou nada se for o de sempre. Cada um só se faz uma vez. */
export function figure(shape: Shape | number | undefined, aqua: number): Figure | null {
  if (shape === undefined) return null; const n = typeof shape === 'number' ? shape : code(shape);
  // Sem barbatanas, o sítio delas não muda nada.
  const near = n - n % 15 + 7, key0 = Math.floor(n / 15) % 15 === STEPS ? near : n; if (key0 === NEUTRAL) return null;
  const swims = Math.round(aqua * 8), key = key0 * 9 + swims; let f = made.get(key); if (f) return f;
  if (made.size >= MOST) made.clear(); const { half, ...rest } = anchors(decode(key0), 1.12 + swims / 8 * 0.35, 0.92 - swims / 8 * 0.2);
  made.set(key, f = { ...rest, path: trace(half, 2), rough: trace(half, 4) }); return f;
}
/** Quanto o focinho está mais à frente do que no corpo de sempre, em raios. */
export const ahead = (shape: Shape | number, aqua: number): number => { const f = figure(shape, aqua), long = 1.12 + aqua * 0.35; return f ? f.at(long) - long : 0; };
/** Pinta ou risca o contorno com este raio. A largura do risco é a de sempre. */
export function paint(g: CanvasRenderingContext2D, f: Figure, r: number, how: 'fill' | 'stroke' | 'clip', simple = false): void {
  const w = g.lineWidth, p = simple ? f.rough : f.path; g.scale(r, r); g.lineWidth = w / r; g[how](p); g.scale(1 / r, 1 / r); g.lineWidth = w;
}

