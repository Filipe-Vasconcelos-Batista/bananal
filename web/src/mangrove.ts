/** O mangal: as árvores que têm as raízes no mar. A regra está em server/src/engine/mangrove.ts. */

/** O que se diz de uma árvore numa ilha com mangal. `gene` vai de 0 a 1, e `wet` diz se ela está dentro de água. */
export const wades = (gene: number, wet: boolean): string => wet ? 'Está dentro do mar, com as raízes no lodo. A fruta que larga fica a boiar.' : gene < 0.03 ? '' : gene < 0.3 ? 'As filhas dela aguentam um palmo de água do mar.' : gene < 0.65 ? 'As filhas dela podem pegar em água baixa.' : 'As filhas dela podem pegar em qualquer água baixa.';
/** As raízes à mostra, por baixo da copa: arcos do tronco para a água, sempre os mesmos na mesma árvore. */
export function drawStilts(g: CanvasRenderingContext2D, x: number, y: number, r: number): void {
  const turn = (x * 0.37 + y * 0.61) % 6.2832; g.save(); g.translate(x, y); g.lineCap = 'round';
  for (const [w, ink] of [[r * 0.2, '#10213f'], [r * 0.1, '#a9835a']] as const) { g.lineWidth = w; g.strokeStyle = ink; g.beginPath();
    for (let i = 0; i < 7; i++) { const a = turn + i * 0.8976, far = r * (1.12 + 0.12 * (i % 3)); g.moveTo(0, 0); g.quadraticCurveTo(Math.cos(a + 0.22) * far * 0.7, Math.sin(a + 0.22) * far * 0.7, Math.cos(a) * far, Math.sin(a) * far); } g.stroke(); }
  g.restore();
}
