/** Como se vê o ADN de uma bananeira: cachos (polpa e casca), tamanho da copa (raiz) e cor das folhas (cor).
 * Nas ilhas com clima e época, também uma mancha por baixo da copa (clima) e uma flor na borda (época). */

/** Lado do desenho da banana em relação à normal; a área acompanha o tamanho verdadeiro. */
export const fruitSize = (pulp: number): number => Math.sqrt(2 ** (2 * pulp - 1));
/** Quem põe na raiz tem menos para a copa. A copa normal mede 54. */
export const crownSize = (root: number): number => 64 - 20 * root;
/** Duas folhas e a nervura. O gene dá a volta, por isso as cores também: todas de folha, mas distinguíveis. */
export function leafColors(hue: number): [string, string, string] {
  const a = hue * Math.PI * 2, h = Math.round(118 + 58 * Math.cos(a)), l = 34 + 9 * Math.sin(a);
  return [`hsl(${h} 52% ${l - 6}%)`, `hsl(${h} 50% ${l}%)`, `hsl(${h} 48% ${l + 28}%)`];
}
const cache = new Map<string, HTMLCanvasElement>();
/** Poucas bananas grandes ou muitas pequenas; a casca grossa vê-se no contorno. Onde a fruta engana, a cor é a dos frutos da árvore. */
export function bunches(pulp: number, husk: number, tint = '#ffd23f'): HTMLCanvasElement {
  const p = Math.min(4, Math.floor(pulp * 5)), c = Math.min(2, Math.floor(husk * 3)), key = `${tint} ${p} ${c}`, old = cache.get(key);
  if (old) return old;
  const cv = document.createElement('canvas'); cv.width = cv.height = 112;
  const g = cv.getContext('2d')!, n = [11, 8, 6, 4, 3][p]!, s = [0.62, 0.8, 1, 1.3, 1.65][p]!;
  g.translate(56, 56); g.lineWidth = [0, 3, 6][c]!; g.strokeStyle = '#7a4a12';
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2, d = 20 + (n > 7 && i % 2 ? 12 : 0);
    g.beginPath(); g.ellipse(Math.cos(a) * d, Math.sin(a) * d, 15 * s, 7.5 * s, a, 0, 7); g.fillStyle = tint;
    if (c) g.stroke();
    g.fill();
  }
  cache.set(key, cv); return cv;
}

// ---------- clima e época, nas ilhas que os têm ----------
/** Do frio ao calor. A do meio não se pinta: não gosta nem de um nem de outro. Cores fortes, para se verem na neve e no pó. */
const CLIMES = ['#1d5fd6', '#5b9cf0', null, '#f08a4b', '#d8351f'] as const;
export const climeColor = (clime: number): string | null => CLIMES[Math.min(4, Math.floor(clime * 5))]!;
/** Primavera, verão, outono e inverno. */
const BLOOMS = ['#ff8fc7', '#fff04d', '#ff9b3d', '#c9ecff'] as const;
export const bloomColor = (epoch: number): string => BLOOMS[Math.floor(epoch * 4) % 4]!;
/** Onde fica a flor: como um relógio de um ano, com o princípio da primavera em cima e o do verão à direita. */
export const bloomAngle = (epoch: number): number => (epoch - 0.25) * Math.PI * 2;
const YEAR = 14400;
/** Tamanho dos cachos em relação ao normal: cheios na época da árvore, pequenos no resto do ano. */
export const fullness = (dna: number[] | null, tick = 0): number => dna?.[5] === undefined ? 1 : 0.95 + 0.25 * Math.cos((tick / YEAR - dna[5]) * Math.PI * 2);
export function drawClime(g: CanvasRenderingContext2D, dna: number[] | null, x: number, y: number, size: number): void {
  const c = dna?.[4] === undefined ? null : climeColor(dna[4]); if (!c) return;
  g.fillStyle = c; g.beginPath(); g.arc(x, y, size * 0.33, 0, 7); g.fill();
}
export function drawEpoch(g: CanvasRenderingContext2D, dna: number[] | null, x: number, y: number, size: number): void {
  if (dna?.[5] === undefined) return;
  const a = bloomAngle(dna[5]), r = size * 0.43;
  g.fillStyle = bloomColor(dna[5]); g.strokeStyle = '#4a1f3d'; g.lineWidth = 1.6;
  g.beginPath(); g.arc(x + Math.cos(a) * r, y + Math.sin(a) * r, 4.6, 0, 7); g.fill(); g.stroke();
}
