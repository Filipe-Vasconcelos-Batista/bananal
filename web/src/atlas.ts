/** O atlas: a terra e quem lá vivia, ano a ano. */
export interface Sheet { tick: number; tw: number; th: number; tile: number; sea: number; relief: string; trees: number[]; who: [tile: number, hue: number, diet: number, species: number][]; kinds: { id: number; count: number; name: string; hue: number }[]; news: { tick: number; title: string }[] }
export type Trail = [tick: number, x: number, y: number, n: number][];
const SEA = ['#0f5f8f', '#1576a6', '#2b93bd', '#5cb8cf'], LAND: [number, string][] = [[0.02, '#f3dc9a'], [0.09, '#b7d071'], [0.18, '#8dbd5a'], [0.27, '#66a64c'], [0.34, '#8f9a55'], [0.42, '#a88d63'], [0.52, '#8c7359'], [9, '#f4f1ea']];
const rgb = (s: string) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
/** A cor de uma altura, contada a partir da água e em partes de 1. */
export function tone(up: number): string { return up <= 0 ? SEA[up < -0.24 ? 0 : up < -0.14 ? 1 : up < -0.05 ? 2 : 3]! : LAND.find(([top]) => up < top)![1]; }
/** A mesma terra sem nada a crescer, e o verde de um prado cheio: só para as folhas que dizem quanta erva havia. */
const BARE = Array.from({ length: 256 }, (_, up) => rgb(up < 6 ? '#f3dc9a' : up < 24 ? '#e2c88c' : up < 47 ? '#d5b87f' : up < 70 ? '#c6a673' : up < 87 ? '#b7976a' : tone(up / 255))), MEADOW = rgb('#4f9a3f');
const TONES = Array.from({ length: 511 }, (_, i) => rgb(tone((i - 255) / 255)));
export const landShare = (relief: Uint8Array, sea: number): number => relief.reduce((n, v) => n + (v > sea ? 1 : 0), 0) / relief.length;
export const bytesOf = (s: string): Uint8Array => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
/** Pinta o relevo com `k` pontos por casa, sem quinas nas costas. Com `grass` (0 a 7 por casa), o verde é o da erva que lá havia. */
export function paintRelief(img: ImageData, relief: Uint8Array, sea: number, tw: number, th: number, k: number, grass?: Uint8Array | null): void {
  const from = (m: Uint8Array) => (x: number, y: number) => m[Math.max(0, Math.min(th - 1, y)) * tw + Math.max(0, Math.min(tw - 1, x))]!, at = from(relief), lawn = grass && from(grass);
  for (let py = 0, o = 0; py < th * k; py++) { const fy = (py + 0.5) / k - 0.5, y = Math.floor(fy), v = fy - y; for (let px = 0; px < tw * k; px++, o += 4) {
    const fx = (px + 0.5) / k - 0.5, x = Math.floor(fx), u = fx - x, h = (at(x, y) * (1 - u) + at(x + 1, y) * u) * (1 - v) + (at(x, y + 1) * (1 - u) + at(x + 1, y + 1) * u) * v;
    const up = Math.round(h - sea - 0.5), c = lawn && up > 0 ? BARE[up]! : TONES[up + 255]!, g = lawn && up > 0 ? Math.sqrt(((lawn(x, y) * (1 - u) + lawn(x + 1, y) * u) * (1 - v) + (lawn(x, y + 1) * (1 - u) + lawn(x + 1, y + 1) * u) * v) / 7) : 0;
    for (let i = 0; i < 3; i++) img.data[o + i] = c[i]! + (MEADOW[i]! - c[i]!) * g; img.data[o + 3] = 255;
  } }
}
/** Quanto andou uma espécie, em casas, do primeiro sítio ao mais longe a que chegou. */
export const farthest = (t: Trail): number => t.length ? Math.max(...t.map(([, x, y]) => Math.hypot(x - t[0]![1], y - t[0]![2]))) : 0;
