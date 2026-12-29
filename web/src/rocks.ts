/** As rochas do fundo do mar, vistas através da água. Chegam como a lista das casas onde as há, e só mudam quando a terra muda. */
const PAINT = [['#24455a', 0, 1], ['#5f7f8c', -0.16, 0.72]] as const;
/** A pedra que é feita de conchas vê-se mais clara e mais quente. */
export const CORAL = [['#5a4a52', 0, 1], ['#e0a48c', -0.16, 0.76]] as const;
/** Um pouco de acaso que é sempre o mesmo em cada casa. */
const lot = (i: number, k: number): number => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
/** Três pedras por casa, cada uma com a sua sombra. De muito longe ficam só as maiores. */
export function drawRocks(g: CanvasRenderingContext2D, rocks: readonly number[], tw: number, tile: number, zoom: number, seen: (x: number, y: number) => boolean, paint: typeof PAINT | typeof CORAL = PAINT): void {
  if (!rocks.length) return; const many = zoom < 0.35 ? 1 : 3; g.save();
  for (const [ink, up, size] of paint) {
    g.fillStyle = ink; g.globalAlpha = up ? 0.55 : 0.5; g.beginPath();
    for (const i of rocks) {
      const x0 = i % tw * tile, y0 = Math.floor(i / tw) * tile; if (!seen(x0 + tile / 2, y0 + tile / 2)) continue;
      for (let k = 0; k < many; k++) { const r = tile * (0.17 + 0.16 * lot(i, k)) * size, x = x0 + tile * (0.2 + 0.6 * lot(i, k + 5)), y = y0 + tile * (0.2 + 0.6 * lot(i, k + 9)) + tile * 0.33 * up; g.moveTo(x + r, y); g.ellipse(x, y, r, r * 0.72, 0, 0, 7); }
    }
    g.fill();
  }
  g.restore();
}
/** Os troncos das árvores que o mar tapou: dois ou três por casa, caídos cada um para seu lado, vistos através da água. */
export function drawTrunks(g: CanvasRenderingContext2D, trunks: readonly number[], tw: number, tile: number, zoom: number, seen: (x: number, y: number) => boolean): void {
  const many = zoom < 0.35 ? 1 : 3; g.save(); g.lineCap = 'round';
  for (const [ink, wide, alpha] of [['#1f3b4a', 0.13, 0.5], ['#7d6a52', 0.075, 0.75]] as const) {
    g.strokeStyle = ink; g.lineWidth = tile * wide; g.globalAlpha = alpha; g.beginPath();
    for (const i of trunks) {
      const x0 = i % tw * tile, y0 = Math.floor(i / tw) * tile; if (!seen(x0 + tile / 2, y0 + tile / 2)) continue;
      for (let k = 0; k < many; k++) { const a = lot(i, k) * 6.2832, r = tile * (0.24 + 0.16 * lot(i, k + 3)), x = x0 + tile * (0.3 + 0.4 * lot(i, k + 5)), y = y0 + tile * (0.3 + 0.4 * lot(i, k + 9)); g.moveTo(x - Math.cos(a) * r, y - Math.sin(a) * r); g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); }
    }
    g.stroke();
  }
  g.restore();
}
