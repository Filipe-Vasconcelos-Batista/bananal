/** As crias que andam atrás de quem as gerou, para a câmara. O servidor diz quem é cria de quem; se o segue, vê-se do que os dois fazem. */
export interface Pair { kid: number; parent: number }
/** Números por par, na ordem em que o servidor os manda (`encodeBrood` em server/src/frame.ts). */
export const PAIR = 2;
export function readBrood(v: readonly number[]): Pair[] { const out: Pair[] = []; for (let i = 0; i + PAIR <= v.length; i += PAIR) out.push({ kid: v[i]!, parent: v[i + 1]! }); return out; }

interface Spot { x: number; y: number; a: number }
/** Até onde se pode afastar sem se dizer que o perdeu, e quanto tem quem o gerou de andar, e ele com ele, para se dizer que o segue. */
export const LOST = 90, WALK = 60;
/** De quantas vezes que se olhou, a parte em que tem de estar virado para lá. Quem anda ao acaso está-o em menos de um terço. */
const FACING = 0.6;
interface Track { parent: number; px: number; py: number; x: number; y: number; looks: number; facing: number; walked: boolean }
/** Só conta quem saiu do sítio com ele: nascer ao lado de alguém e ficar os dois parados não é seguir. */
export class Following {
  private on = new Map<number, Track>();
  /** Olha uma vez para todos os pares. */
  look(pairs: readonly Pair[], at: (id: number) => Spot | undefined): void {
    const live = new Set<number>();
    for (const { kid, parent } of pairs) {
      const c = at(kid), p = at(parent); if (!c || !p) continue; const dx = p.x - c.x, dy = p.y - c.y, d = Math.hypot(dx, dy); if (d > LOST) continue; live.add(kid);
      let t = this.on.get(kid); if (!t || t.parent !== parent) this.on.set(kid, t = { parent, px: p.x, py: p.y, x: c.x, y: c.y, looks: 0, facing: 0, walked: false });
      // Encostado a ele não há lado para onde se virar: não conta para nenhum.
      if (d > 12) { t.looks++; if ((dx * Math.cos(c.a) + dy * Math.sin(c.a)) / d > 0.6) t.facing++; }
      if (Math.hypot(p.x - t.px, p.y - t.py) > WALK && Math.hypot(c.x - t.x, c.y - t.y) > WALK * 0.7) t.walked = true;
    }
    for (const id of this.on.keys()) if (!live.has(id)) this.on.delete(id);
  }
  clear(): void { this.on.clear(); }
  /** As que andam mesmo atrás. */
  now(): Pair[] { return [...this.on].filter(([, t]) => t.walked && t.looks >= 5 && t.facing / t.looks >= FACING).map(([kid, t]) => ({ kid, parent: t.parent })); }
}
