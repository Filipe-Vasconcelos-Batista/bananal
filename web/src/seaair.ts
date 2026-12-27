/** O ar que falta no mar: como chega, como se desenha e o que a ficha diz de quem lá vive. A regra está em server/src/engine/seaair.ts. */

/** Casas de lado de cada mancha, como no servidor. */
export const PLOT = 5;
/** Onde o ar falta a água fica turva: uma nódoa por mancha, tanto mais funda quanto menos ar há. `v` vem dois a dois: a mancha e quanto falta, de 1 a 9. */
export function drawStale(g: CanvasRenderingContext2D, v: readonly number[], tw: number, tile: number, seen: (x: number, y: number) => boolean): void {
  const cw = Math.ceil(tw / PLOT), side = PLOT * tile, r = side * 0.75; g.save();
  for (let i = 0; i + 1 < v.length; i += 2) {
    const k = v[i]!, x = (k % cw + 0.5) * side, y = (Math.floor(k / cw) + 0.5) * side; if (!seen(x, y)) continue;
    const haze = g.createRadialGradient(x, y, 0, x, y, r); haze.addColorStop(0, `rgba(58, 52, 34, ${(v[i + 1]! / 9 * 0.34).toFixed(3)})`); haze.addColorStop(1, 'rgba(58, 52, 34, 0)'); g.fillStyle = haze; g.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  g.restore();
}

export interface Breather { gene: number; /** só para quem está no mar: o ar que há ali, e quanto lhe falta, de 0 a 1 */ here?: number; lack?: number }
export const breathes = (b: Breather): string => [
  b.lack === undefined ? '' : b.lack > 0.3 ? 'Falta-lhe o ar: a água aqui quase não o tem.' : b.lack > 0 ? 'O ar da água mal lhe chega.' : 'A água aqui tem ar que lhe chegue.',
  b.gene < 0.005 ? '' : `Tem ${b.gene < 0.15 ? 'algum' : b.gene < 0.4 ? 'bastante' : 'muito'} sangue do que aguenta com pouco ar, e isso custa-lhe energia.`,
].filter(Boolean).join(' ');
