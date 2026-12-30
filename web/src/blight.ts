/** O fungo das bananeiras, que passa de árvore em árvore. A regra está em server/src/engine/blight.ts. */
export const ailing = (sick: string | undefined): string => sick === '1' ? 'Tem o fungo, e morre em poucos dias. Passa às vizinhas que sejam da cor dela.' : '';

/** Uma copa murcha: as folhas de baixo secas e caídas, e a mancha escura no meio, como no mal do Panamá. */
export function drawWilt(g: CanvasRenderingContext2D, x: number, y: number, s: number): void {
  g.save(); g.translate(x, y); g.fillStyle = '#c9a227'; g.strokeStyle = '#5a3a12'; g.lineWidth = Math.max(0.8, s / 40);
  for (let i = 0; i < 7; i++) { g.save(); g.rotate(i / 7 * 2 * Math.PI + 0.3); g.beginPath(); g.moveTo(s * 0.08, 0); g.quadraticCurveTo(s * 0.3, -s * 0.11, s * 0.46, s * 0.05); g.quadraticCurveTo(s * 0.28, s * 0.07, s * 0.08, 0); g.fill(); g.stroke(); g.restore(); }
  g.fillStyle = '#3b230b'; g.beginPath(); g.arc(0, 0, s * 0.09, 0, 7); g.fill(); g.restore();
}
