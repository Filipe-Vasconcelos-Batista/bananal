import { blankInputs, G, NO, think } from './engine/genome.ts';
import { breathe, paceOf } from './engine/stamina.ts';
import type { Creature } from './engine/world.ts';

/** Põe uma cópia do bicho sozinha, com comida à vista e de lado, e diz se lá chega em dez segundos. `tires` diz se correr cansa. */
function finds(c: Creature, tires: boolean): boolean {
  const g = c.genome, aqua = g[G.aqua]!, wet = aqua > 0.5, half = Math.acos(c.cosFov), d0 = c.range * 0.65, side = Math.min(0.55, half * 0.6);
  const fx = d0 * Math.cos(side), fy = -d0 * Math.sin(side), medium = wet ? 0.25 + 0.75 * aqua : 1 - 0.55 * aqua;
  const inp = blankInputs(g), out = new Float32Array(NO);
  let x = 0, y = 0, a = 0, v = 0, wind = 1;
  for (let t = 0; t < 300; t++) {
    if (t % 2 === 0) {
      const dx = fx - x, dy = fy - y, d = Math.hypot(dx, dy), cos = Math.cos(a), sin = Math.sin(a);
      inp.fill(0); inp[0] = 1; inp[1] = 0.4; inp[2] = 1; inp[3] = 1; inp[17] = inp[18] = wet ? 1 : 0; inp[19] = out[5]!; inp[20] = out[6]!; if (tires) inp[16] = 1 - wind;
      if (d < c.range && (dx * cos + dy * sin) / d > c.cosFov) { inp[4] = 1 - d / c.range; inp[5] = (dy * cos - dx * sin) / d; inp[6] = (dx * cos + dy * sin) / d; inp[7] = wet ? -1 : 0.5; }
      think(g, inp, out);
    }
    const force = Math.max(0, out[0]!), pace = tires ? paceOf(c.gait, wind) : 1; if (tires) wind = breathe(wind, force, c.gait.lasts, c.tempo);
    a += out[1]! * 0.16 * c.tempo; v += (force * c.vmax * medium * pace - v) * 0.2; x += Math.cos(a) * v; y += Math.sin(a) * v;
    if (Math.hypot(fx - x, fy - y) < c.r + 5) return true;
  }
  return false;
}
export const reaches = (c: Creature): boolean => finds(c, false);
/** Percentagem dos bichos que sabem ir buscar comida, medida numa amostra. Não altera o mundo. */
export function skill(creatures: Creature[], sample = 40, tires = false): number {
  if (!creatures.length) return 0;
  const n = Math.min(sample, creatures.length); let ok = 0;
  for (let i = 0; i < n; i++) if (finds(creatures[Math.floor(i * creatures.length / n)]!, tires)) ok++;
  return Math.round(ok / n * 100);
}
