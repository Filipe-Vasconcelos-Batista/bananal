import { G } from './engine/genome.ts';
import type { Creature, World } from './engine/world.ts';

/** Uma perseguição que acabou: de que fôlego era o caçador, quanto durou (instantes), quanto correu e se deu em presa. */
export interface Chase { gene: number; ticks: number; run: number; gap: number; caught: boolean; /** fôlego do caçador e da presa no fim */ wind: number; preyWind: number; preyGene: number }
interface Open { prey: Creature; since: number; last: number; run: number; gap: number; x: number; y: number }

/** Força com que conta como correr, quanto se tem de apontar para a presa e quantos instantes se pode perdê-la sem a perseguição acabar. */
const RUN = 0.5, TOWARDS = 0.7, LOST = 30;
/** Mais curtas do que isto não são perseguições: ou passou por ela, ou já lhe estava em cima. */
const SHORT = 30, TOUCH = 10;

/**
 * Segue as perseguições de uma ilha sem lhe tocar. Persegue quem gosta de carne e corre na direção do bicho mais próximo que
 * vê, se for de outra espécie. Acaba quando a presa morre, ou quando passa um segundo sem correr para ela.
 */
export class Chases {
  done: Chase[] = [];
  private open = new Map<number, Open>();
  private w: World;
  constructor(w: World) { this.w = w; }
  /** Chama-se depois de cada `step`. */
  watch(): void {
    const w = this.w;
    for (const [id, o] of this.open) {
      const c = w.byId.get(id);
      if (!c) { this.open.delete(id); continue; }
      o.run += Math.hypot(c.x - o.x, c.y - o.y); o.x = c.x; o.y = c.y;
      if (!w.byId.has(o.prey.id)) { this.open.delete(id); if (o.prey.health > 0) continue; if (o.prey.attacker === id) this.close(c, o, true); else if (w.tick - o.last < LOST) this.close(c, o, false); }
      else if (w.tick - o.last >= LOST) { this.open.delete(id); this.close(c, o, false); }
    }
    if (w.tick % 2) return;
    const light = 0.45 + 0.55 * w.light;
    for (const c of w.creatures) {
      if (c.genome[G.diet]! <= 0.45 || c.out[0]! <= RUN) continue;
      let best: Creature | null = null, bd = (c.range * light) ** 2; const cos = Math.cos(c.a), sin = Math.sin(c.a);
      for (const o of w.creatures) {
        const dx = o.x - c.x, dy = o.y - c.y, d = dx * dx + dy * dy;
        if (d >= bd || o === c || (dx * cos + dy * sin) < c.cosFov * Math.sqrt(d) && d > 400) continue;
        bd = d; best = o;
      }
      if (!best || best.species === c.species) continue;
      const d = Math.sqrt(bd), at = this.open.get(c.id); if ((best.x - c.x) * cos + (best.y - c.y) * sin < TOWARDS * d) continue;
      if (at?.prey === best) { at.last = w.tick; continue; }
      if (at) this.close(c, at, false);
      if (d > c.r + best.r + TOUCH) this.open.set(c.id, { prey: best, since: w.tick, last: w.tick, run: 0, gap: d - c.r - best.r, x: c.x, y: c.y }); else this.open.delete(c.id);
    }
  }
  private close(c: Creature, o: Open, caught: boolean): void {
    const ticks = (caught ? this.w.tick : o.last) - o.since; if (ticks < SHORT && !caught) return;
    this.done.push({ gene: c.genome[G.breath]!, ticks, run: o.run, gap: o.gap, caught, wind: c.wind, preyWind: o.prey.wind, preyGene: o.prey.genome[G.breath]! });
  }
}
