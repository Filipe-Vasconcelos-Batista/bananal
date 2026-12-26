/** O perfume das bananeiras: o sinal que se vê ao perto, e o que a ficha diz. */

/** A partir de quanto perfume se vê o sinal. */
export const SCENTED = 0.08;
/** Quantos fios de cheiro se desenham por cima da copa: nenhum, ou de dois a cinco. */
export const threads = (perfume: number): number => perfume < SCENTED ? 0 : Math.min(5, 2 + Math.floor(perfume * 4));
/** Fios lilases que sobem da copa, tantos mais e mais compridos quanto mais ela cheira. `t` é o tempo em segundos, ou 0 se nada se deve mexer. */
export function drawPerfume(g: CanvasRenderingContext2D, perfume: number, x: number, y: number, size: number, t: number): void {
  const n = threads(perfume); if (!n) return; const long = size * (0.26 + 0.3 * perfume), base = y - size * 0.3; g.save(); g.lineCap = 'round'; g.globalAlpha = 0.95;
  for (const [w, c] of [[2.8, 'rgba(74,31,61,.55)'], [1.5, '#ffe3ff']] as const) {
    g.lineWidth = w; g.strokeStyle = c;
    for (let k = 0; k < n; k++) { const u = k - (n - 1) / 2, s = Math.sin(t * 1.4 + k * 1.9) * 2 + 5, tall = long * (1 - 0.16 * Math.abs(u)); g.beginPath(); g.moveTo(x + u * 7, base); for (const [h, side] of [[0.33, 1], [0.66, -1], [1, 1]] as const) g.quadraticCurveTo(x + u * (7 + 3 * h) + side * s, base - tall * (h - 0.165), x + u * (7 + 3 * h), base - tall * h); g.stroke(); }
  }
  g.restore();
}
/** Quantas vezes mais cheira do que uma sem perfume nenhum, e a fruta que isso lhe custa: as mesmas contas do servidor. */
const STRONGEST = 10, COST = 0.15;
/** O perfume de uma árvore, em palavras. `pulp` é a polpa, de 0 a 1. */
export function scent(perfume: number, pulp: number): string {
  if (perfume < 0.005) return 'A fruta desta bananeira não tem perfume: madura, cheira como a de sempre.';
  const times = STRONGEST ** perfume, cost = perfume * COST * 100, more = times < 1.95 ? `mais ${Math.round((times - 1) * 100)}%` : `${times.toFixed(1).replace('.', ',').replace(',0', '')} vezes mais`;
  return `${perfume < 0.25 ? 'Bananeira com um pouco de perfume' : perfume < 0.6 ? 'Bananeira perfumada' : 'Bananeira muito perfumada'} (${Math.round(perfume * 100)} em 100): a fruta madura cheira ${more} do que a de uma sem ele, e paga-o com ${cost < 1 ? 'menos de 1%' : `${Math.round(cost)}%`} da fruta.${perfume >= 0.25 && pulp < 0.35 ? ' Promete muito e dá pouco: cada fruto tem pouca polpa.' : ''}`;
}
