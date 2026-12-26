/** Quem se confunde com o chão e quem se mostra: a crista no mapa e o que a ficha diz. */
/** Quanto maior parece quem se mostra por completo. Tem de ser o mesmo do motor (server/src/engine/disguise.ts). */
export const PUFF = 0.4;
/** Por baixo do corpo: uma crista eriçada, tanto maior quanto mais se mostra. */
export function drawCrest(g: CanvasRenderingContext2D, r: number, shown: number, colour: string): void {
  const n = 9, far = r * (1 + PUFF * shown) * 1.12; g.fillStyle = colour; g.strokeStyle = 'rgba(43,42,53,.55)'; g.lineWidth = Math.max(0.6, r * 0.07); g.lineJoin = 'round'; g.beginPath();
  for (let i = 0; i <= n; i++) {
    const a = Math.PI / 2 + (i / n) * Math.PI, b = a + Math.PI / n / 2, p = [Math.cos(a) * r * 0.6, Math.sin(a) * r * 0.6] as const; if (i) g.lineTo(...p); else g.moveTo(...p); if (i < n) g.lineTo(Math.cos(b) * far * 1.15, Math.sin(b) * far);
  }
  g.closePath(); g.fill(); g.stroke();
}
/** Onde há jubas, quanto cresce à vista diz-se à parte (ver display.ts). */
export function hides({ seen, shown }: { seen: number; shown: number }, maned = false): string {
  if (shown > 0.3) return maned ? 'Está a mostrar-se, e assim não há disfarce que lhe valha.' : `Está a mostrar-se: a quem o vê parece ${Math.round(PUFF * shown * 100)}% maior do que é.`;
  return seen > 0.95 ? 'Vê-se à distância de sempre.' : seen > 0.7 ? 'Está quieto, e já custa um pouco a ver.' : `Está quieto e tem a cor do chão: só se vê a ${Math.round(seen * 100)}% da distância.`;
}
