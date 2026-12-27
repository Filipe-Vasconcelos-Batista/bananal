/** As pinhas: sementes fechadas na copa, que só o fogo abre, e os rebentos que nascem delas no chão queimado. A regra está em server/src/engine/cones.ts. */

/** O que o servidor diz de uma árvore: quantas pinhas se veem, de 0 a 9, e se nasceu há pouco de uma. */
export interface Coned { full: number; fresh: boolean }
const NONE: Coned = { full: 0, fresh: false }, FRESH: Coned = { full: 0, fresh: true };
export const readCones = (letter: string | undefined): Coned => letter === 'r' ? FRESH : letter ? { full: Number(letter) || 0, fresh: false } : NONE;
/** O que se diz de uma árvore. `gene` vai de 0 a 1. */
export function bides(gene: number, c: Coned): string {
  const past = c.fresh ? 'Nasceu há pouco de uma semente que o fogo soltou de uma pinha. ' : '', has = c.full ? ' Tem agora pinhas fechadas na copa.' : '';
  if (gene < 0.005) return `${past}Não guarda sementes em pinhas.${has}`;
  return `${past}Fecha em pinhas ${gene < 0.2 ? 'uma pequena parte' : gene < 0.6 ? 'uma boa parte' : 'quase todas'} das sementes (${Math.round(gene * 100)} em 100), e só um fogo as abre.${has}`;
}
/** Uma pinha: castanha, com escamas, bicuda para fora da copa. */
function cone(g: CanvasRenderingContext2D, r: number): void {
  g.fillStyle = '#7a4a22'; g.beginPath(); g.moveTo(r * 1.5, 0); g.quadraticCurveTo(r * 0.5, r * 1.15, -r, r * 0.6); g.quadraticCurveTo(-r * 1.3, 0, -r, -r * 0.6); g.quadraticCurveTo(r * 0.5, -r * 1.15, r * 1.5, 0); g.fill(); g.stroke();
  g.strokeStyle = '#e0ad6b'; g.beginPath(); for (const k of [-0.5, 0.1, 0.7]) { g.moveTo(r * (k - 0.2), -r * 0.5 * (1 - k * 0.5)); g.quadraticCurveTo(r * (k + 0.35), 0, r * (k - 0.2), r * 0.5 * (1 - k * 0.5)); } g.stroke(); g.strokeStyle = '#2e1a0b';
}
/** As pinhas na copa de quem as guarda, sempre nos mesmos sítios da mesma árvore. */
export function drawCones(g: CanvasRenderingContext2D, c: Coned, x: number, y: number, size: number): void {
  if (!c.full) return; const r = Math.max(2.4, size * 0.05), turn = (x * 0.53 + y * 0.29) % 6.2832; g.save(); g.globalAlpha = 1; g.lineWidth = r * 0.22; g.strokeStyle = '#2e1a0b';
  for (let k = 0; k < c.full; k++) { const a = turn + k * 2.3999, d = size * (0.17 + 0.05 * (k % 3)); g.save(); g.translate(x + Math.cos(a) * d, y + Math.sin(a) * d); g.rotate(a); cone(g, r); g.restore(); }
  g.restore();
}
/** Quantos rebentos se desenham no sítio de uma árvore que nasceu de uma pinha: a semente nunca caiu sozinha. */
export const SHOOTS = 6;
/** O chão negro com um punhado de rebentos verdes. `t` são segundos, e 0 para quem não quer movimento. Ao longe não encolhe mais do que se vê. */
export function drawShoots(g: CanvasRenderingContext2D, x: number, y: number, t: number, zoom: number): void {
  const big = Math.max(1, 0.55 / zoom), turn = (x * 0.41 + y * 0.77) % 6.2832; g.save(); g.translate(x, y); g.scale(big, big);
  for (const [r, a] of [[25, 0.35], [18, 0.5]] as const) { g.fillStyle = `rgb(30 25 27 / ${a})`; g.beginPath(); g.ellipse(0, 2, r, r * 0.8, turn, 0, 7); g.fill(); }
  g.lineCap = 'round';
  for (let k = 0; k < SHOOTS; k++) {
    const a = turn + k * 2.3999, d = 3 + 2.6 * k, px = Math.cos(a) * d, py = Math.sin(a) * d * 0.75, h = 7 + k * 7 % 4, lean = Math.sin(t * 1.6 + k * 1.3 + turn) * 1.2;
    g.strokeStyle = '#4d9b3a'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(px, py); g.lineTo(px + lean, py - h); g.stroke();
    g.fillStyle = k % 2 ? '#9be35f' : '#c4f27d'; for (const side of [-1, 1]) { g.beginPath(); g.ellipse(px + lean + side * 2.4, py - h - 0.6, 3, 1.5, side * -0.5, 0, 7); g.fill(); }
  }
  g.restore();
}
