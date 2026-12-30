/** As represas: como chegam, como se desenham e o que a ficha diz de quem as faz. A regra está em server/src/engine/dams.ts. */
import { middle, widthOf } from './water.ts';
import { near } from './round.ts';

/** Números por represa, na ordem em que o servidor os manda. */
export const DAM = 5;
export interface Dam { /** a casa do rio, e aquela para onde a água segue */ at: number; down: number; flow: number; /** de 0 a 100 */ sticks: number; /** casas de charco atrás dela */ pond: number }
export function readDams(v: readonly number[]): Dam[] { const out: Dam[] = []; for (let i = 0; i + DAM <= v.length; i += DAM) out.push({ at: v[i]!, down: v[i + 1]!, flow: v[i + 2]!, sticks: v[i + 3]!, pond: v[i + 4]! }); return out; }
/** Um número entre 0 e 1, sempre o mesmo para o mesmo pau. */
const luck = (a: number, b: number): number => { const h = Math.imul(a * 73 + b + 1, 0x9e3779b1); return ((h ^ h >>> 15) >>> 0) / 4294967296; };
/** Onde fica o monte: à saída da casa, atravessado na água. */
export function siteOf(d: Dam, tw: number, tile: number): { x: number; y: number; turn: number; half: number } {
  const [x, y] = middle(d.at, tw, tile), [far, b] = middle(d.down, tw, tile), a = near(far, x); return { x: (x + a) / 2, y: (y + b) / 2, turn: Math.atan2(b - y, a - x), half: widthOf(d.flow) / 2 + 5 + 7 * d.sticks / 100 };
}
const BARK = ['#8a5a34', '#a5713f', '#6f4527', '#c08a52'], INK = '#2c1b14';
/** Um molho de paus atravessado no rio, com a barriga virada para a água que segura. Quanto mais paus, mais largo e mais cheio. */
export function drawDam(g: CanvasRenderingContext2D, d: Dam, tw: number, tile: number, zoom: number): void {
  const { x, y, turn, half } = siteOf(d, tw, tile), n = 4 + Math.round(d.sticks / 100 * 16), k = Math.max(1, 0.55 / zoom); g.save(); g.translate(x, y); g.rotate(turn); g.scale(k, k); g.lineCap = 'round';
  // A lama que tapa os buracos, por baixo dos paus.
  if (d.sticks > 25) { g.strokeStyle = '#7b6244'; g.lineWidth = 3 + 3 * d.sticks / 100; g.beginPath(); g.moveTo(1.5, -half * 0.9); g.quadraticCurveTo(-4, 0, 1.5, half * 0.9); g.stroke(); }
  for (let i = 0; i < n; i++) {
    const v = ((i + 0.5) / n * 2 - 1) * half * 0.72 * (0.8 + 0.4 * luck(d.at, i)), long = 4.5 + 4 * luck(d.at, i + 40), lean = (luck(d.at, i + 80) - 0.5) * 1.5 + (i % 4 === 3 ? 1.2 : 0), mid = -2 * (1 - (v / half) ** 2) + (luck(d.at, i + 120) - 0.5) * 3.5;
    const dx = Math.sin(lean) * long, dy = Math.cos(lean) * long; g.beginPath(); g.moveTo(mid - dx, v - dy); g.lineTo(mid + dx, v + dy);
    g.lineWidth = 3.1; g.strokeStyle = INK; g.stroke(); g.lineWidth = 1.9; g.strokeStyle = BARK[Math.floor(luck(d.at, i + 160) * BARK.length)]!; g.stroke();
    // A ponta roída, mais clara.
    g.fillStyle = '#f0d9a8'; g.beginPath(); g.arc(mid + dx, v + dy, 0.9, 0, 7); g.fill();
  }
  g.restore();
}
/** O brilho de um charco: riscos de luz que vão e vêm em cada casa. `t` são segundos, ou null para a água parada. */
export function drawPondShine(g: CanvasRenderingContext2D, wet: readonly number[], tw: number, tile: number, t: number | null, seen: (x: number, y: number) => boolean): void {
  g.save(); g.lineCap = 'round'; g.strokeStyle = '#f4fdff';
  for (const i of wet) {
    const [x, y] = middle(i, tw, tile); if (!seen(x, y)) continue;
    for (let k = 0; k < 2; k++) {
      const phase = luck(i, k) * 6.28, a = t === null ? 0.55 : 0.3 + 0.45 * Math.max(0, Math.sin(t * 1.3 + phase)), px = x + (luck(i, k + 10) - 0.5) * tile * 0.8, py = y + (luck(i, k + 20) - 0.5) * tile * 0.8, long = 2.5 + 2.5 * luck(i, k + 30);
      g.globalAlpha = a; g.lineWidth = 1.2; g.beginPath(); g.moveTo(px - long, py); g.quadraticCurveTo(px, py - 1.6, px + long, py); g.stroke();
    }
  }
  g.restore();
}

export interface Builder { gene: number; laying: boolean; /** casas do charco onde está, ou 0 */ pond: number }
export const builds = (b: Builder): string => (b.gene < 0.005 ? 'Não faz represas.' : `${b.laying ? 'Está a pôr paus na água.' : `Tem ${b.gene < 0.15 ? 'algum' : b.gene < 0.4 ? 'bastante' : 'muito'} jeito para fazer represas: parado à beira de um rio, larga paus na água.`} Cada pau custa-lhe energia.`)
  + (b.pond ? ` Está num charco de ${b.pond === 1 ? 'uma casa' : `${b.pond} casas`}, que só existe por causa de uma represa.` : '');
