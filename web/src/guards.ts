/** A seiva doce: néctar fora das flores, e os enxames que o bebem. A regra está em server/src/engine/guards.ts. */

import { gap } from './round.ts';

/** Até onde vão os enxames beber, e o menor tamanho com que ainda lá andam: os mesmos números do servidor. */
export const REACH = 130;
/** Quantos enxames que vivem mais de néctar do que de restos têm esta árvore ao alcance. */
export const within = (swarms: readonly { x: number; y: number; diet: number }[], x: number, y: number): number => swarms.filter((s) => s.diet < 0.5 && gap(s.x - x) ** 2 + (s.y - y) ** 2 < REACH ** 2).length;
/** O que se diz de uma árvore. `gene` vai de 0 a 1, e `near` diz quantos enxames lá chegam. */
export function oozes(gene: number, near: number): string {
  if (gene < 0.005) return 'Não dá seiva doce.';
  return `Dá ${gene < 0.2 ? 'um pouco de seiva doce' : gene < 0.6 ? 'bastante seiva doce' : 'muita seiva doce'} (${Math.round(gene * 100)} em 100), e paga em fruta a que lhe beberem. ${near ? `${near === 1 ? 'Há um enxame de néctar que lá chega' : `Há ${near} enxames de néctar que lá chegam`}.` : 'Não há nenhum enxame de néctar por perto.'}`;
}
/** Quantas gotas se desenham. */
export const beads = (gene: number): number => gene < 0.05 ? 0 : Math.min(6, 1 + Math.floor(gene * 6));
/** Gotas cor de âmbar nos pés das folhas, sempre nos mesmos sítios da mesma árvore. */
export function drawSap(g: CanvasRenderingContext2D, gene: number, x: number, y: number, size: number): void {
  const n = beads(gene); if (!n) return; const r = Math.max(2, size * 0.034), turn = (x * 0.37 + y * 0.61) % 6.2832; g.save(); g.lineWidth = 1; g.strokeStyle = '#6b3a08';
  for (let k = 0; k < n; k++) { const a = turn + k * 2.3999, d = size * (0.2 + 0.035 * (k % 3)), px = x + Math.cos(a) * d, py = y + Math.sin(a) * d; g.fillStyle = '#f2a31b'; g.beginPath(); g.arc(px, py, r, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#fff3c4'; g.beginPath(); g.arc(px - r * 0.3, py - r * 0.3, r * 0.35, 0, 7); g.fill(); }
  g.restore();
}
