import type { Look } from './net';
import { FRUIT } from './taste';

export const bodyColor = (hue: number, light = 58): string => `hsl(${Math.round(hue * 360)} 72% ${light}%)`;

/** Alimento centrado em (x, y): 1 banana, 2 alga, 3 carne. `ripe` vai de 0 (verde) a 2 (podre), e `red` diz se a banana é vermelha. */
export function drawFood(g: CanvasRenderingContext2D, kind: number, x: number, y: number, ripe = 1, red: 0 | 1 = 0): void {
  if (kind === 1) {
    g.strokeStyle = FRUIT[red][ripe < 0.55 ? 0 : ripe < 1.55 ? 1 : 2]; g.lineWidth = 3.4; g.lineCap = 'round';
    g.beginPath(); g.arc(x, y - 3, 5, 0.35, 2.5); g.stroke();
  } else if (kind === 2) { g.fillStyle = '#0d5a52'; g.beginPath(); g.ellipse(x, y, 1.8, 4.6, 0.5, 0, 7); g.ellipse(x + 3, y, 1.6, 3.8, -0.5, 0, 7); g.fill(); }
  else { g.fillStyle = '#c9403a'; g.beginPath(); g.arc(x, y, 3.6, 0, 7); g.fill(); g.fillStyle = '#ffe9df'; g.beginPath(); g.arc(x - 0.8, y - 0.8, 1.4, 0, 7); g.fill(); }
}

/** Escala de uma só cor, clara para pouco e escura para muito; lê-se bem sobre o verde e o azul do mapa. */
const LOW = [255, 246, 214], HIGH = [140, 8, 48];
export const scaleColor = (v: number): string => `rgb(${LOW.map((a, i) => Math.round(a + (HIGH[i]! - a) * Math.max(0, Math.min(1, v)))).join(' ')})`;

/** Desenha um bicho virado para a direita, com raio r, na origem. A forma conta o que ele é. */
export function drawCritter(g: CanvasRenderingContext2D, c: Look, r: number, wag = 0, biting = false, simple = false, tint?: string): void {
  const fill = tint ?? bodyColor(c.hue), dark = tint ? '#10213f' : bodyColor(c.hue, 30), long = 1.12 + c.aqua * 0.35, wide = 0.92 - c.aqua * 0.2;
  g.lineWidth = Math.max(0.8, r * 0.13); g.strokeStyle = '#10213f'; g.fillStyle = dark;
  // Cauda: leque nos nadadores, ponta nos terrestres
  g.beginPath();
  g.moveTo(-r * long * 0.75, 0);
  const t = Math.sin(wag) * r * 0.45, tail = r * (1.75 + c.aqua * 0.35);
  if (c.aqua > 0.5) { g.lineTo(-tail, t - r * 0.62); g.lineTo(-tail * 0.88, t); g.lineTo(-tail, t + r * 0.62); }
  else { g.lineTo(-r * 0.7, -r * 0.35); g.lineTo(-tail, t); g.lineTo(-r * 0.7, r * 0.35); }
  g.closePath(); g.fill();
  if (!simple && c.aqua <= 0.5) {
    // Patas
    for (const s of [-1, 1]) for (const p of [-0.42, 0.38]) {
      g.beginPath(); g.ellipse(r * p + Math.sin(wag * 1.4 + p * 4 + s) * r * 0.16, s * r * 0.86, r * 0.24, r * 0.17, 0, 0, 7); g.fill();
    }
  }
  // Focinho dos carnívoros
  if (c.diet > 0.4) {
    g.beginPath(); g.moveTo(r * 0.6, -r * 0.55); g.lineTo(r * (long + 0.42), biting ? -r * 0.24 : 0); g.lineTo(r * 0.9, 0); g.lineTo(r * (long + 0.42), biting ? r * 0.24 : 0); g.lineTo(r * 0.6, r * 0.55); g.closePath(); g.fill();
  }
  g.beginPath(); g.ellipse(0, 0, r * long, r * wide, 0, 0, 7); g.fillStyle = fill; g.fill();
  if (!simple && !tint) {
    g.save(); g.clip(); g.fillStyle = dark; g.globalAlpha = 0.55;
    if (c.pattern > 0.66) for (let i = -2; i <= 0; i++) { g.fillRect(i * r * 0.46, -r, r * 0.2, r * 2); }
    else if (c.pattern > 0.33) for (const [x, y] of [[-0.6, -0.35], [-0.2, 0.32], [-0.75, 0.3], [0.05, -0.42]] as const) { g.beginPath(); g.arc(x * r, y * r, r * 0.17, 0, 7); g.fill(); }
    g.restore();
  }
  g.beginPath(); g.ellipse(0, 0, r * long, r * wide, 0, 0, 7); g.stroke();
  for (const s of [-1, 1]) {
    g.fillStyle = '#fff'; g.beginPath(); g.arc(r * 0.58, s * r * 0.4, r * 0.27, 0, 7); g.fill();
    g.fillStyle = '#10213f'; g.beginPath(); g.arc(r * 0.68, s * r * 0.4, r * 0.14, 0, 7); g.fill();
  }
}

/** Duas baforadas a sair do focinho de quem está esfalfado. `t` vai de 0 a 1 e recomeça. */
export function drawPant(g: CanvasRenderingContext2D, x: number, y: number, a: number, r: number, t: number): void {
  g.save(); g.translate(x, y); g.rotate(a); g.lineWidth = Math.max(0.7, r * 0.1); g.strokeStyle = `rgba(16,33,63,${0.75 * (1 - t)})`; g.fillStyle = `rgba(255,253,245,${0.95 * (1 - t * t)})`;
  for (const s of [-1, 1]) { g.beginPath(); g.arc(r * (1.5 + t * 0.55), s * r * (0.26 + t * 0.3), r * (0.14 + t * 0.2), 0, 7); g.fill(); g.stroke(); }
  g.restore();
}
