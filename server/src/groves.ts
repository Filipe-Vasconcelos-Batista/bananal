/**
 * Comida com lugar e com tempo. As bananeiras só crescem em sete pomares, e cada pomar dá a fruta toda num quarto do ano, que é só
 * seu e volta todos os anos. Ao fim do ano a ilha deu a mesma fruta que daria. É uma regra só para experiências: muda uma ilha por fora.
 */
import { BANANA, BANANA_RATE, ALGA, ALGA_RATE, H, MIN_TREES, SEA, TILE, TW, W, YEAR } from './engine/config.ts';
import { Rng } from './engine/rng.ts';
import type { World } from './engine/world.ts';

export const GROVES = 7, REACH = 190, OPEN = 0.25;
export interface Grove { x: number; y: number }

const tile = (x: number, y: number) => Math.floor(y / TILE) * TW + Math.floor(x / TILE);
/** Sete sítios em terra, tão longe uns dos outros quanto a ilha deixa. O mesmo para a mesma ilha. */
export function sites(w: World): Grove[] {
  const rng = new Rng(w.seed ^ 0x6b43a9b5), spots = Array.from({ length: 400 }, () => { const t = rng.pick(w.terrain.land); return { x: (t % TW + 0.5) * TILE, y: (Math.floor(t / TW) + 0.5) * TILE }; });
  const out = [spots[0]!], far = (p: Grove) => Math.min(...out.map((o) => (o.x - p.x) ** 2 + (o.y - p.y) ** 2));
  while (out.length < GROVES) out.push(spots.reduce((a, b) => far(b) > far(a) ? b : a));
  return out;
}
/** O pomar a que um ponto pertence, ou -1. */
const groveAt = (s: Grove[], x: number, y: number): number => s.findIndex((g) => (g.x - x) ** 2 + (g.y - y) ** 2 < REACH * REACH);
/** Se o pomar `k` está a dar fruta neste instante. */
export const inFruit = (k: number, tick: number): boolean => ((tick / YEAR - k / GROVES) % 1 + 1) % 1 < OPEN;

/** Põe a regra numa ilha. Com `seasons` a falso os pomares dão fruta todo o ano: há lugar, mas não há tempo. */
export function groves(w: World, seasons = true): Grove[] {
  const s = sites(w), sprout = w.sprout.bind(w);
  w.sprout = (x, y, ...rest) => groveAt(s, x, y) >= 0 && sprout(x, y, ...rest);
  const plant = () => { const g = w.rng.pick(s), a = w.rng.next() * 6.2832, d = REACH * Math.sqrt(w.rng.next()), x = g.x + Math.cos(a) * d, y = g.y + Math.sin(a) * d; if (x > 0 && y > 0 && x < W && y < H) w.sprout(x, y); };
  if (!w.tick) { const n = w.trees.length; w.trees.length = 0; w.nf = 0; for (let i = 0; i < n * 12 && w.trees.length < n; i++) plant(); }
  w['stepPlants'] = () => {
    const { rng, terrain } = w, g = w.growth;
    for (let i = 0; i < w.trees.length; i++) {
      const t = w.trees[i]!;
      if (t.dies < w.tick) { w.trees.splice(i--, 1); w.treesRev++; continue; }
      const now = !seasons ? 1 : inFruit(groveAt(s, t.x, t.y), w.tick) ? 1 / OPEN : 0;
      if (!rng.chance(BANANA_RATE * g * (0.35 + terrain.fertility[tile(t.x, t.y)]!) * now)) continue;
      const a = rng.next() * 6.2832, d = 10 + 45 * rng.next(), x = t.x + Math.cos(a) * d, y = t.y + Math.sin(a) * d;
      if (x > 0 && y > 0 && x < W && y < H && terrain.elevation[tile(x, y)]! > SEA) w.addFood(BANANA, x, y);
    }
    if (w.trees.length < MIN_TREES * 2 && rng.chance(0.02)) plant();
    if (terrain.shallow.length && rng.chance(ALGA_RATE * (0.6 + 0.4 * g))) { const t = rng.pick(terrain.shallow); w.addFood(ALGA, (t % TW + rng.next()) * TILE, (Math.floor(t / TW) + rng.next()) * TILE); }
  };
  return s;
}
