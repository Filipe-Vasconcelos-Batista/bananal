import { globe } from './round.ts';

let pad: CanvasRenderingContext2D | null = null;
/** Estica uma imagem com um ponto por casa, ou pouco mais, até à largura do mundo. Se ele dá a volta, as duas pontas misturam-se uma com a outra, para não se ver a costura. */
export function stretch(g: CanvasRenderingContext2D, cv: HTMLCanvasElement, w: number, h: number): void {
  if (!globe.w) { g.drawImage(cv, 0, 0, w, h); return; }
  const n = cv.width, cell = w / n, p = pad ??= document.createElement('canvas').getContext('2d')!;
  if (p.canvas.width !== n + 2 || p.canvas.height !== cv.height) { p.canvas.width = n + 2; p.canvas.height = cv.height; } else p.clearRect(0, 0, n + 2, cv.height);
  p.drawImage(cv, 1, 0); p.drawImage(cv, n - 1, 0, 1, cv.height, 0, 0, 1, cv.height); p.drawImage(cv, 0, 0, 1, cv.height, n + 1, 0, 1, cv.height);
  g.save(); g.beginPath(); g.rect(0, -cell, w, h + 2 * cell); g.clip(); g.drawImage(p.canvas, -cell, 0, w + 2 * cell, h); g.restore();
}
