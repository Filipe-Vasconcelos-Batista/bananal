/** A memória do mapa das vidas: uma vez por ano, quantos vivem em cada lugar e onde anda cada espécie. Só observa: nunca mexe no mundo nem no seu acaso. */
import { decodeGenome, G, type Genome } from './engine/genome.ts';
import type { World } from './engine/world.ts';
import type { Store } from './store.ts';
import { WAY_OF } from './ways.ts';

/** Os quatro meios, pela ordem do mapa, e onde se corta. Têm de ser os mesmos de web/src/lives.ts: há um teste que os compara. */
export const MEDIA = ['no ar', 'em terra', 'à tona', 'no mar fundo'] as const;
export const CUTS = { lift: 1, dive: 0.3, swim: 0.6, diet: [0.35, 0.6], size: [1 / 3, 2 / 3] } as const;
/** Quatro meios vezes nove: dieta em três, tamanho em três. */
export const PLACES = 36;
const third = (v: number, [a, b]: readonly [number, number]) => v > b ? 2 : v > a ? 1 : 0;
type Body = { genome: Genome; lift: number };
export const placeOf = ({ genome: g, lift }: Body): number =>
  (lift >= CUTS.lift ? 0 : g[G.aqua]! <= CUTS.swim ? 1 : g[G.dive]! >= CUTS.dive ? 3 : 2) * 9 + third(g[G.diet]!, CUTS.diet) * 3 + third(g[G.size]!, CUTS.size);
export function placesOf(all: readonly Body[]): number[] { const n = new Array<number>(PLACES).fill(0); for (const c of all) n[placeOf(c)]!++; return n; }
/** Os meios em que este mundo deixa viver. */
export const mediaOf = (w: World): number[] => [0, 1, 2, 3].filter((m) => (m !== 0 || w.wings) && (m !== 3 || w.depths));
export const lived = (places: readonly number[]): number => places.filter((k) => k >= WAY_OF).length;

/** [espécie, quantos, dieta e tamanho médios em centésimos, o meio em que tem mais gente]. */
export type Kin = [id: number, count: number, diet: number, size: number, medium: number];
export interface Census { places: number[]; kin: Kin[] }
/** Cabem as maiores: um ano nunca ocupa mais do que uns 2 KB, por mais espécies que haja. Os lugares contam toda a gente, com nome ou sem ele. */
export const MOST = 80;
export function census(w: World): Census {
  const of = new Map<number, { n: number; diet: number; size: number; media: number[] }>();
  for (const c of w.creatures) {
    if (!w.species.get(c.species)?.recognised) continue;
    let k = of.get(c.species); if (!k) of.set(c.species, k = { n: 0, diet: 0, size: 0, media: [0, 0, 0, 0] });
    k.n++; k.diet += c.genome[G.diet]!; k.size += c.genome[G.size]!; k.media[Math.floor(placeOf(c) / 9)]!++;
  }
  const kin = [...of].map(([id, k]): Kin => [id, k.n, Math.round(k.diet / k.n * 100), Math.round(k.size / k.n * 100), k.media.indexOf(Math.max(...k.media))]);
  return { places: placesOf(w.creatures), kin: kin.sort((a, b) => b[1] - a[1] || a[0] - b[0]).slice(0, MOST) };
}

export interface Memory { ticks: number[]; places: number[][]; kin: Kin[][]; /** quem aparece nalgum destes anos; a cor é a do autocolante, a de hoje se vive e a do fundador se já desapareceu */ species: { id: number; name: string; hue: number }[] }
/** A resposta tem tamanho limitado, por mais velha que a ilha seja: até `points` anos, à mesma distância uns dos outros. */
export function memory(store: Store, w: World, points = 500): Memory {
  const rows = store.memories(points), ids = new Set(rows.flatMap((r) => r.census.kin.map((k) => k[0])));
  const species = [...ids].sort((a, b) => a - b).flatMap((id) => { const s = store.speciesById(id); return s ? [{ id, name: s.name, hue: Math.round((w.species.has(id) ? w.portrait(id).hue : decodeGenome(s.genome)[G.hue] ?? 0) * 1000) / 1000 }] : []; });
  return { ticks: rows.map((r) => r.tick), places: rows.map((r) => r.census.places), kin: rows.map((r) => r.census.kin), species };
}
