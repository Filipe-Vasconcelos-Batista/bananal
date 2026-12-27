/** O mangal: as árvores que têm as raízes no mar. A regra está em server/src/engine/mangrove.ts. */

/** O que se diz de uma árvore numa ilha com mangal. `gene` vai de 0 a 1, e `wet` diz se ela está dentro de água. */
export const wades = (gene: number, wet: boolean): string => wet ? 'Está dentro do mar, com as raízes no lodo. A fruta que larga fica a boiar.' : gene < 0.03 ? '' : gene < 0.3 ? 'As filhas dela aguentam um palmo de água do mar.' : gene < 0.65 ? 'As filhas dela podem pegar em água baixa.' : 'As filhas dela podem pegar em qualquer água baixa.';
/** As raízes à mostra, por baixo da copa: arcos finos que se abrem em dois antes de entrar na água, sempre os mesmos na mesma árvore. */
export function drawStilts(g: CanvasRenderingContext2D, x: number, y: number, r: number): void {
  const turn = (x * 0.37 + y * 0.61) % 6.2832; g.save(); g.translate(x, y); g.lineCap = 'round';
  for (const [w, ink] of [[r * 0.085, '#10213f'], [r * 0.04, '#c79a66']] as const) { g.lineWidth = w; g.strokeStyle = ink; g.beginPath();
    for (let i = 0; i < 9; i++) {
      const a = turn + i * 0.6981, far = r * (1.02 + 0.13 * (i * 5 % 3)), at = (b: number, d: number) => [Math.cos(b) * d, Math.sin(b) * d] as const, fork = at(a + 0.1, far * 0.72);
      g.moveTo(...at(a + 0.3, r * 0.3)); g.quadraticCurveTo(...at(a + 0.26, far * 0.5), ...fork); g.quadraticCurveTo(...at(a + 0.06, far * 0.88), ...at(a - 0.06, far)); g.moveTo(...fork); g.quadraticCurveTo(...at(a + 0.16, far * 0.85), ...at(a + 0.24, far * 0.95));
    } g.stroke(); }
  g.restore();
}
