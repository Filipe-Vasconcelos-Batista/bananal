/** Como se vê o ADN de uma bananeira: cachos (polpa e casca), tamanho da copa (raiz) e cor das folhas (cor). */

/** Lado do desenho da banana em relação à normal; a área acompanha o tamanho verdadeiro. */
export const fruitSize = (pulp: number): number => Math.sqrt(2 ** (2 * pulp - 1));
/** Quem põe na raiz tem menos para a copa. A copa normal mede 54. */
export const crownSize = (root: number): number => 64 - 20 * root;
/** Duas folhas e a nervura. O gene dá a volta, por isso as cores também: todas de folha, mas distinguíveis. */
export function leafColors(hue: number): [string, string, string] {
  const a = hue * Math.PI * 2, h = Math.round(118 + 58 * Math.cos(a)), l = 34 + 9 * Math.sin(a);
  return [`hsl(${h} 52% ${l - 6}%)`, `hsl(${h} 50% ${l}%)`, `hsl(${h} 48% ${l + 28}%)`];
}
const cache = new Map<number, HTMLCanvasElement>();
/** Poucas bananas grandes ou muitas pequenas; a casca grossa vê-se no contorno. */
export function bunches(pulp: number, husk: number): HTMLCanvasElement {
  const p = Math.min(4, Math.floor(pulp * 5)), c = Math.min(2, Math.floor(husk * 3)), key = p * 3 + c, old = cache.get(key);
  if (old) return old;
  const cv = document.createElement('canvas'); cv.width = cv.height = 112;
  const g = cv.getContext('2d')!, n = [11, 8, 6, 4, 3][p]!, s = [0.62, 0.8, 1, 1.3, 1.65][p]!;
  g.translate(56, 56); g.lineWidth = [0, 3, 6][c]!; g.strokeStyle = '#7a4a12';
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2, d = 20 + (n > 7 && i % 2 ? 12 : 0);
    g.beginPath(); g.ellipse(Math.cos(a) * d, Math.sin(a) * d, 15 * s, 7.5 * s, a, 0, 7); g.fillStyle = '#ffd23f';
    if (c) g.stroke();
    g.fill();
  }
  cache.set(key, cv); return cv;
}
