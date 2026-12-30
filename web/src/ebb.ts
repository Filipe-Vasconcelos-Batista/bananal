/** As marés no mapa: a areia que fica à vista com a água em baixo, e a que ela cobre em cima. As contas têm de ser as do motor (server/src/engine/ebb.ts). */
import { stretch } from './stretch.ts';
const TURN = 600, REACH = 0.018, STEPS = 6, MOON = 12000, SUN = 0.46;
/** Quantas vezes a maré do meio vale a de agora, onde há uma lua. */
export const pull = (tick: number): number => 1 + SUN * Math.cos(tick % MOON / MOON * 4 * Math.PI);
export const swell = (tick: number, moon = false): number => { const s = REACH * Math.sin(tick % TURN / TURN * 2 * Math.PI); return moon ? s * pull(tick) : s; };
/** Nos dias em que a lua se nota. Nos outros não se diz nada. */
export function moonWord(tick: number): string { const p = (pull(tick) - 1) / SUN; return p > 0.7 ? 'marés vivas' : p < -0.7 ? 'marés mortas' : ''; }
export function tideWord(tick: number): string { const s = swell(tick) / REACH, up = Math.cos(tick % TURN / TURN * 2 * Math.PI) > 0; return s > 0.8 ? 'maré cheia' : s < -0.8 ? 'maré vazia' : up ? 'a maré sobe' : 'a maré desce'; }
export class Shore {
  private by = new Map<number, HTMLCanvasElement>(); private key = '';
  draw(g: CanvasRenderingContext2D, heights: Uint8Array | Uint8ClampedArray, tw: number, th: number, tile: number, sea: number, tick: number, rev: number, moon = false): void {
    const key = `${rev} ${sea} ${heights.length}`; if (key !== this.key) { this.by.clear(); this.key = key; }
    const step = Math.round(swell(tick, moon) / REACH * STEPS); if (!step) return; let cv = this.by.get(step);
    if (!cv) {
      cv = document.createElement('canvas'); cv.width = tw; cv.height = th; const c = cv.getContext('2d')!, img = c.createImageData(tw, th), at = sea + step / STEPS * REACH, tint = step < 0 ? [214, 192, 134] : [116, 190, 214];
      for (let i = 0; i < tw * th; i++) { const v = heights[i]! / 255; if (step < 0 ? v > at && v <= sea : v > sea && v <= at) { img.data.set(tint, i * 4); img.data[i * 4 + 3] = 215; } }
      c.putImageData(img, 0, 0); this.by.set(step, cv);
    }
    stretch(g, cv, tw * tile, th * tile);
  }
}
/** As poças que a maré deixou na praia, duas a duas: a casa e quanta água tem, de 1 a 9. Ao secar encolhem. Escrito em server/src/frame.ts. */
export function drawPools(g: CanvasRenderingContext2D, v: readonly number[], tw: number, tile: number, seen: (x: number, y: number) => boolean): void {
  g.save();
  for (let i = 0; i + 1 < v.length; i += 2) {
    const at = v[i]!, x = (at % tw + 0.5) * tile, y = (Math.floor(at / tw) + 0.5) * tile; if (!seen(x, y)) continue;
    const full = v[i + 1]! / 9, r = tile * (0.24 + 0.32 * full), turn = at * 2.4 % Math.PI, flat = 0.62 + at * 0.37 % 0.3;
    g.fillStyle = 'rgba(150, 122, 70, 0.55)'; g.beginPath(); g.ellipse(x, y, r + 2.2, r * flat + 2.2, turn, 0, Math.PI * 2); g.fill();
    g.fillStyle = `rgba(58, 146, 184, ${(0.7 + 0.28 * full).toFixed(2)})`; g.beginPath(); g.ellipse(x, y, r, r * flat, turn, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(226, 246, 250, 0.6)'; g.beginPath(); g.ellipse(x - r * 0.25, y - r * flat * 0.3, r * 0.32, r * 0.11, -0.3, 0, Math.PI * 2); g.fill();
  }
  g.restore();
}
