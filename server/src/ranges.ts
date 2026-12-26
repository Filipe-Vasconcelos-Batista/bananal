/** Por onde anda cada espécie, num mundo com equador: uma medida por estação. Só observa: nunca mexe no mundo nem no seu acaso. */
import { H, SEASON, W, YEAR } from './engine/config.ts';
import { latitude, zoneOf } from './engine/eras.ts';
import { decodeGenome, G } from './engine/genome.ts';
import { PACK } from './engine/trail.ts';
import type { World } from './engine/world.ts';
import type { Store } from './store.ts';

/**
 * Tudo em centésimos: o sítio médio (`x` de oeste para leste, `y` de norte para sul), a distância média ao equador (0 no meio, 100 nas pontas),
 * o calor médio dos sítios onde estão, de −100 a 100, em cada cem quantos vivem no frio e no calor (os outros vivem no ameno), e que parte da
 * distância foi andada desde o último auge das eras, por eles e pelas mães (ver engine/trail.ts).
 */
export type Range = [id: number, count: number, x: number, y: number, away: number, heat: number, cold: number, hot: number, walked: number];
/** Cabem as maiores: uma estação nunca ocupa mais do que uns 2 KB, por mais espécies que haja. */
export const MOST = 60;
export function ranges(w: World): Range[] {
  if (!w.climate?.equator) return [];
  const of = new Map<number, number[]>();
  for (const c of w.creatures) {
    if (!w.species.get(c.species)?.recognised) continue;
    let s = of.get(c.species); if (!s) of.set(c.species, s = [0, 0, 0, 0, 0, 0, 0, 0]); const heat = w.heat(c.x, c.y), zone = zoneOf(heat), away = latitude(c.y);
    s[0]!++; s[1]! += c.x / W; s[2]! += c.y / H; s[3]! += away; s[4]! += heat; if (zone === 0) s[5]!++; if (zone === 2) s[6]!++; s[7]! += away - c.anchor;
  }
  return [...of].filter(([, s]) => s[0]! >= PACK).sort((a, b) => b[1][0]! - a[1][0]! || a[0] - b[0]).slice(0, MOST).map(([id, [n, ...s]]) => [id, n!, ...s.map((v) => Math.round(v / n! * 100) || 0)] as unknown as Range);
}

export interface Line { id: number; name: string; /** a espécie de que descende, se também aparece */ parent: number; born: number; died: number | null; now: number; hue: number; /** [medida, quantos, distância ao equador, calor, no frio, no calor, andado] */ at: [i: number, count: number, away: number, heat: number, cold: number, hot: number, walked: number][] }
export interface Ranges { now: number; since: number | null; equator: number; eras: number | null; ticks: number[]; lines: Line[] }
/** Intervalo entre medidas: uma estação ou anos inteiros. */
export const strideOf = (span: number, points: number): number => span <= points * SEASON ? SEASON : Math.ceil(span / points / YEAR) * YEAR;
/** As espécies vivas e os seus antepassados, com um tamanho limitado por mais velha que a ilha seja. As que acabaram sem deixar ninguém não vêm. */
export function wanderings(store: Store, w: World, years = 0, points = 320, most = 80): Ranges {
  const { since, rows } = store.ranges(years ? w.tick - years * YEAR : 0, points), lines = new Map<number, Line>();
  const living = [...w.species.values()].filter((s) => s.recognised && s.count >= PACK).sort((a, b) => b.count - a.count || a.id - b.id);
  for (const { id: first } of living) for (let id = first; id && !lines.has(id) && lines.size < most;) {
    const s = store.speciesById(id); if (!s) break; const live = w.species.get(id);
    lines.set(id, { id, name: s.name, parent: s.parent, born: s.recognised, died: s.died, now: live?.count ?? 0, hue: Math.round((live ? w.portrait(id).hue : decodeGenome(s.genome)[G.hue] ?? 0) * 1000) / 1000, at: [] }); id = s.parent;
  }
  rows.forEach((r, i) => { for (const [id, n, , , away, heat, cold, hot, walked] of r.ranges) lines.get(id)?.at.push([i, n, away, heat, cold, hot, walked]); });
  // Um antepassado que nunca foi medido não se desenha: a cria fica ligada ao que vier antes dele.
  const up = (id: number): number => { for (const seen = new Set<number>(); id && !lines.get(id)?.at.length;) { if (seen.has(id)) return 0; seen.add(id); id = lines.get(id)?.parent ?? 0; } return id; };
  return { now: w.tick, since, equator: w.climate?.equator ?? 0, eras: w.climate?.eras ?? null, ticks: rows.map((r) => r.tick), lines: [...lines.values()].filter((l) => l.at.length).map((l) => ({ ...l, parent: up(l.parent) })).sort((a, b) => a.id - b.id) };
}
