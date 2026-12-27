/** Os arcos de um grito, à frente da boca, com o bicho virado para a direita. `phase` vai de 0 a 1 e volta ao princípio: o som a afastar-se. */
export function drawShout(g: CanvasRenderingContext2D, r: number, voice: number, phase: number): void {
  const was = g.globalAlpha; g.save(); g.lineCap = 'round'; g.strokeStyle = '#fff8dc'; g.lineWidth = Math.max(0.8, r * 0.13);
  for (let k = 0; k < 3; k++) { const u = (phase + k) / 3, fade = Math.sin(u * Math.PI); g.globalAlpha = was * voice * fade; g.beginPath(); g.arc(r * 0.5, 0, r * (0.9 + u * (1 + 1.4 * voice)), -0.55, 0.55); g.stroke(); }
  g.restore();
}
