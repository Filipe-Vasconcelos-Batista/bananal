import { AREA, DAY, H, ISLES, SEA, SIZE, TILE, TW, W, YEAR } from './config.ts';
import { Rng } from './rng.ts';
import type { Terrain } from './terrain.ts';
import { across } from './round.ts';

/**
 * As ilhas de um mundo grande. Entre elas não há jangadas que tragam de volta quem se perdeu: há tempestades, que apanham quem está
 * na praia de uma e o deixam noutra. São os mesmos bichos, e fazem falta de onde saíram.
 */
export interface Isle { x: number; y: number; name: string }
const NAMES = ['Bruma', 'Canela', 'Sargaço', 'Salitre', 'Alecrim', 'Tâmara', 'Cinza', 'Medronho', 'Ventania'];
/** Travessias por ilha e por ano, e quantos bichos leva cada uma, no máximo. */
export const VOYAGES = 0.5, CREW = 8;
export const DAILY = VOYAGES * AREA * DAY / YEAR;
/** Quem conta como estando na praia (perto da água) e com quem parte (perto do primeiro). */
const BEACH = 2, NEAR = 120;

/** O centro de cada ilha, um pouco fora do sítio para não ficarem em fila. Vazio na ilha de sempre e nos continentes. */
export function islesOf(seed: number): Isle[] {
  if (SIZE === 1 || !ISLES) return [];
  const rng = new Rng(seed ^ 0x2f6e2b1), spots = Array.from({ length: AREA }, (_, i) => ({ x: (i % SIZE + 0.5 + rng.range(-0.08, 0.08)) * W / SIZE, y: (Math.floor(i / SIZE) + 0.5 + rng.range(-0.08, 0.08)) * H / SIZE })), names = [...NAMES];
  return spots.map((p) => ({ ...p, name: names.splice(rng.int(names.length), 1)[0]! }));
}
/** A ilha mais próxima de um ponto, ou -1 se não as há. */
export function isleAt(isles: readonly Isle[], x: number, y: number): number {
  let best = -1, low = Infinity;
  isles.forEach((p, i) => { const d = ((x - p.x) / W) ** 2 + ((y - p.y) / H) ** 2; if (d < low) { low = d; best = i; } });
  return best;
}
/** Quem uma tempestade leva e onde o deixa, ou nada se o primeiro sorteado não estava na praia. */
export function voyage<C extends { x: number; y: number }>(isles: readonly Isle[], terrain: Terrain, creatures: readonly C[], rng: Rng): { crew: C[]; from: number; to: number; x: number; y: number } | null {
  if (isles.length < 2 || !creatures.length) return null;
  // Tenta alguns: a maior parte dos bichos não está na praia, e a tempestade não escolhe.
  for (let k = 0; k < 60; k++) {
    const first = rng.pick(creatures as C[]), a = Math.floor(first.x / TILE), b = Math.floor(first.y / TILE), e = terrain.elevation; if (e[b * TW + a]! <= SEA) continue;
    let beach = false; for (let j = -BEACH; j <= BEACH && !beach; j++) for (let i = -BEACH; i <= BEACH; i++) if ((e[(b + j) * TW + a + i] ?? 1) <= SEA) { beach = true; break; }
    if (!beach) continue;
    const from = isleAt(isles, first.x, first.y), crew = [first, ...creatures.filter((c) => c !== first && across(c.x - first.x) ** 2 + (c.y - first.y) ** 2 < NEAR * NEAR && e[Math.floor(c.y / TILE) * TW + Math.floor(c.x / TILE)]! > SEA)].slice(0, CREW);
    for (let n = 0; n < 200; n++) {
      const t = rng.pick(terrain.shallow), x = (t % TW + 0.5) * TILE, y = (Math.floor(t / TW) + 0.5) * TILE, to = isleAt(isles, x, y); if (to !== from) return { crew, from, to, x, y };
    }
  }
  return null;
}
