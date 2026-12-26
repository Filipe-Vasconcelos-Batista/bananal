/** As marés no mapa: a areia que fica à vista com a água em baixo, e a que ela cobre em cima. As contas têm de ser as do motor (server/src/engine/ebb.ts). */
const TURN = 600, REACH = 0.018, STEPS = 6;
export const swell = (tick: number): number => REACH * Math.sin(tick % TURN / TURN * 2 * Math.PI);
export function tideWord(tick: number): string { const s = swell(tick) / REACH, up = Math.cos(tick % TURN / TURN * 2 * Math.PI) > 0; return s > 0.8 ? 'maré cheia' : s < -0.8 ? 'maré vazia' : up ? 'a maré sobe' : 'a maré desce'; }
export class Shore {
  private by = new Map<number, HTMLCanvasElement>(); private key = '';
  draw(g: CanvasRenderingContext2D, heights: Uint8Array | Uint8ClampedArray, tw: number, th: number, tile: number, sea: number, tick: number, rev: number): void {
    const key = `${rev} ${sea} ${heights.length}`; if (key !== this.key) { this.by.clear(); this.key = key; }
    const step = Math.round(swell(tick) / REACH * STEPS); if (!step) return; let cv = this.by.get(step);
    if (!cv) {
      cv = document.createElement('canvas'); cv.width = tw; cv.height = th; const c = cv.getContext('2d')!, img = c.createImageData(tw, th), at = sea + step / STEPS * REACH, tint = step < 0 ? [214, 192, 134] : [116, 190, 214];
      for (let i = 0; i < tw * th; i++) { const v = heights[i]! / 255; if (step < 0 ? v > at && v <= sea : v > sea && v <= at) { img.data.set(tint, i * 4); img.data[i * 4 + 3] = 215; } }
      c.putImageData(img, 0, 0); this.by.set(step, cv);
    }
    g.drawImage(cv, 0, 0, tw * tile, th * tile);
  }
}
