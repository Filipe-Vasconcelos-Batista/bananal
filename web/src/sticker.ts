import { parts } from './attacks';
import { drawCritter } from './draw';
import { stretch } from './leaves';
import type { Look } from './net';
/** Autocolante de fruta com o retrato da espécie, centrado na origem e com largura w. `grow` aumenta só o bicho. */
export function drawSticker(g: CanvasRenderingContext2D, look: Look, w: number, grow = 1): void {
  const h = w * 0.78, oval = (rx: number, ry: number) => { g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, 7); };
  g.fillStyle = '#1746a2'; oval(w / 2, h / 2); g.fill();
  g.strokeStyle = '#fffdf5'; g.lineWidth = w * 0.03; oval(w * 0.44, h * 0.42); g.stroke();
  g.fillStyle = '#fffdf5'; oval(w * 0.4, h * 0.375); g.fill();
  const neck = stretch(look.neck ?? 0); g.save(); g.translate(w * (0.04 - 0.06 * neck), 0); drawCritter(g, look, w * (0.13 + look.size * 0.07) * grow * (1 - 0.34 * (look.wings ?? 0)) * (1 - 0.12 * (look.shell ?? 0)) * (1 - 0.14 * (look.teeth ?? 0)) * (1 - 0.2 * neck) * (look.kit ? 0.88 - 0.18 * parts(look.kit).mouth[1] : 1), 0.6); g.restore();
}
