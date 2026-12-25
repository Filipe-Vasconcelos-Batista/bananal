/**
 * O sentido do sítio da última refeição, para experiências: muda uma ilha por fora. Ver `place.ts` e `teach.ts`.
 * De lado e de frente, mais forte quanto mais longe, até 80. Entra no lugar do brilho dos outros e do acaso.
 */
import type { Creature, World } from './engine/world.ts';

export const SIDE = 16, AHEAD = 21, FULL = 80;
const HERE = 40, PATIENCE = 60;
/** `away`: já se afastou de lá. `waits`: há quantos instantes voltou sem encontrar nada. */
export interface Meal { x: number; y: number; away: boolean; waits: number }
export const angle = (id: number): number => { let n = Math.imul(id ^ 0x9e3779b9, 0x85ebca6b); n = Math.imul(n ^ n >>> 15, 0x2c1b3c6d); return ((n ^ n >>> 13) >>> 0) / 4294967296 * Math.PI * 2; };

export interface Meals { at: WeakMap<Creature, Meal>; /** Quantas vezes alguém esqueceu um sítio que já não dava nada. */ forgot: number; /** Quantas crias receberam um sítio. */ taught: number }
/**
 * Põe o sentido numa ilha. Com `wrong`, a direção vem rodada por um ângulo de cada bicho. `lesson` diz que sítio recebe uma cria
 * na primeira vez que sente, a partir do da mãe; sem isso nascem sem saber nada.
 */
export function remember(w: World, wrong = false, lesson?: (child: Creature, mother: Meal) => { x: number; y: number } | null): Meals {
  const out: Meals = { at: new WeakMap(), forgot: 0, taught: 0 }, { at } = out, sense = w['sense'].bind(w), live = w['live'].bind(w), met = new WeakSet<Creature>();
  w['live'] = (c) => {
    const n = c.eaten; live(c);
    if (c.eaten > n) { at.set(c, { x: c.x, y: c.y, away: false, waits: 0 }); return; }
    const m = at.get(c); if (!m) return;
    const near = (m.x - c.x) ** 2 + (m.y - c.y) ** 2 < HERE * HERE;
    if (!near) m.away = true; else if (m.away && ++m.waits > PATIENCE) { at.delete(c); out.forgot++; }
  };
  w['sense'] = (c, inp) => {
    if (lesson && !met.has(c)) {
      met.add(c); const mum = w['byId'].get(c.parent), known = mum && at.get(mum), spot = known && !at.has(c) ? lesson(c, known) : null;
      if (spot) { at.set(c, { ...spot, away: true, waits: 0 }); out.taught++; }
    }
    sense(c, inp); const m = at.get(c); inp[SIDE] = inp[AHEAD] = 0; if (!m) return;
    const dx = m.x - c.x, dy = m.y - c.y, d = Math.hypot(dx, dy); if (d < 1) return;
    const a = Math.atan2(dy, dx) - c.a + (wrong ? angle(c.id) : 0), s = Math.min(1, d / FULL); inp[SIDE] = Math.sin(a) * s; inp[AHEAD] = Math.cos(a) * s;
  };
  return out;
}
