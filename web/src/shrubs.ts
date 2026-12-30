/** O mato no mapa: moitas escuras que se juntam até fechar, por cima da erva e por baixo dos bichos. */
import { brush } from './brush.ts';
import { column, fromColumn, globe, toColumn } from './round.ts';
import { stretch } from './stretch.ts';

/** A moita, da sombra para a luz: mais escura e mais azulada do que qualquer erva, em todas as estações. */
const DARK = '#1c4433', LEAF = ['#2c6146', '#356f4b', '#27573f'] as const, GLOW = '#5f9a63', SHADE = '24 62 48';
const CELL = 20, OUT = 6, VARIANTS = 8, K = 3;
const hash = (n: number): number => { let h = Math.imul(n ^ 0x3c6ef372, 0x85ebca6b); h = Math.imul(h ^ h >>> 13, 0xc2b2ae35); return ((h ^ h >>> 16) >>> 0) / 4294967296; };

export class Shrubs {
  private cv: HTMLCanvasElement | null = null; private sprites = new Map<number, HTMLCanvasElement>(); private tone: CanvasRenderingContext2D | null = null;
  /** Moitas redondas, tantas e tão grandes como o mato que há. */
  private sprite(thick: number, variant: number): HTMLCanvasElement {
    const key = thick << 3 | variant, had = this.sprites.get(key); if (had) return had;
    const cv = document.createElement('canvas'), g = cv.getContext('2d')!, side = CELL + 2 * OUT, r = (k: number) => hash(variant * 211 + k); cv.width = cv.height = side * K; g.scale(K, K); g.translate(OUT, OUT);
    const all = Array.from({ length: 1 + Math.round(thick * 0.6) }, (_, k) => ({ x: 2 + r(k * 5) * 16, y: 4 + r(k * 5 + 1) * 14, big: (2.5 + thick * 0.5) * (0.75 + r(k * 5 + 2) * 0.5), hue: LEAF[Math.floor(r(k * 5 + 3) * 3)]! })).sort((a, b) => a.y - b.y);
    for (const { x, y, big, hue } of all) {
      const lobes = (dy: number, k: number) => { g.beginPath(); for (const [ox, oy, s] of [[-0.62, 0.12, 0.62], [0.62, 0.12, 0.62], [0, -0.3, 0.78]] as const) { g.moveTo(x + ox * big + s * big * k, y + oy * big + dy); g.arc(x + ox * big, y + oy * big + dy, s * big * k, 0, 7); } g.fill(); };
      g.fillStyle = DARK; lobes(big * 0.22, 1.08); g.fillStyle = hue; lobes(0, 0.94); g.fillStyle = GLOW; g.globalAlpha = 0.75; g.beginPath(); g.ellipse(x - big * 0.18, y - big * 0.55, big * 0.34, big * 0.2, -0.4, 0, 7); g.fill(); g.globalAlpha = 1;
    }
    this.sprites.set(key, cv); return cv;
  }
  private stamp(g: CanvasRenderingContext2D, i: number, tw: number, x = i % tw): void { const v = brush.thick[i]!; if (v) g.drawImage(this.sprite(v, Math.floor(hash(i) * VARIANTS)), x * CELL - OUT, Math.floor(i / tw) * CELL - OUT, CELL + 2 * OUT, CELL + 2 * OUT); }
  private tint(t: CanvasRenderingContext2D, i: number, tw: number): void { const v = brush.thick[i]!; if (v) { t.fillStyle = `rgb(${SHADE} / ${0.07 * v})`; t.fillRect(i % tw, Math.floor(i / tw), 1, 1); } }
  private mend(g: CanvasRenderingContext2D, i: number, tw: number, th: number): void {
    const x = i % tw, y = Math.floor(i / tw); g.save(); g.beginPath(); g.rect(x * CELL, y * CELL, CELL, CELL); g.clip(); g.clearRect(x * CELL, y * CELL, CELL, CELL);
    for (let b = Math.max(0, y - 1); b <= Math.min(th - 1, y + 1); b++) for (let a = fromColumn(x - 1); a <= toColumn(x + 1, tw); a++) this.stamp(g, b * tw + column(a, tw), tw, a); g.restore();
  }
  /** Como a erva: ao longe usa uma imagem guardada, em que só se emendam as casas que mudaram, e de perto desenha as que se veem. */
  draw(g: CanvasRenderingContext2D, tw: number, th: number, zoom: number, a: { x: number; y: number }, b: { x: number; y: number }): void {
    if (brush.thick.length !== tw * th) return; const fine = tw > 120 ? 12 : CELL;
    this.tone ??= Object.assign(document.createElement('canvas'), { width: tw, height: th }).getContext('2d')!;
    const cv = this.cv ??= Object.assign(document.createElement('canvas'), { width: tw * fine, height: th * fine }), c = cv.getContext('2d')!, t = this.tone; c.setTransform(fine / CELL, 0, 0, fine / CELL, 0, 0);
    // Ao abrir a página falta tudo: pinta-se de uma vez, casa a casa, que sai mais barato do que emendar.
    if (brush.stale.size > tw * th / 8) { brush.stale.clear(); t.clearRect(0, 0, tw, th); c.clearRect(0, 0, tw * CELL, th * CELL); for (let i = 0; i < tw * th; i++) { this.tint(t, i, tw); this.stamp(c, i, tw); if (globe.w && !(i % tw)) this.stamp(c, i, tw, tw); if (globe.w && i % tw === tw - 1) this.stamp(c, i, tw, -1); } }
    for (const until = performance.now() + 3; brush.stale.size && performance.now() < until;) {
      const i = brush.stale.values().next().value!, x = i % tw, y = Math.floor(i / tw); brush.stale.delete(i);
      t.clearRect(x, y, 1, 1); this.tint(t, i, tw);
      for (let v = Math.max(0, y - 1); v <= Math.min(th - 1, y + 1); v++) for (let u = fromColumn(x - 1); u <= toColumn(x + 1, tw); u++) this.mend(c, v * tw + column(u, tw), tw, th);
    }
    stretch(g, t.canvas, tw * CELL, th * CELL);
    if (zoom < 1.5) { g.drawImage(cv, 0, 0, tw * CELL, th * CELL); return; }
    for (let y = Math.max(0, Math.floor(a.y / CELL)); y <= Math.min(th - 1, Math.floor(b.y / CELL)); y++) for (let x = Math.max(0, Math.floor(a.x / CELL)); x <= Math.min(tw - 1, Math.floor(b.x / CELL)); x++) this.stamp(g, y * tw + x, tw);
  }
}
