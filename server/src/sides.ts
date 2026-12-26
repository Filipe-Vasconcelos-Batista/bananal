/**
 * Os dois lados de uma ilha, e quanto diferem. É a medida das experiências (divide.ts e sea.ts) e a do painel Números.
 * Só observa: os bichos que compara saem de um dado à parte, feito do instante, e nunca do da ilha.
 */
import { SEASON, TH, TW, W } from './engine/config.ts';
import { heatAt } from './engine/eras.ts';
import { F } from './engine/flora.ts';
import { distance, G } from './engine/genome.ts';
import { Rng } from './engine/rng.ts';
import { tileAt } from './engine/terrain.ts';
import { pieces } from './engine/tide.ts';
import type { Creature, World } from './engine/world.ts';

/** Quantos são precisos de cada lado para haver medida. */
export const ENOUGH = 8;
/** Pares que se sorteiam para cada uma das três distâncias médias. */
export const PAIRS = 1500;

/** Distância genética média dentro dos grupos e entre eles, e a parte da diferença que só existe por serem de grupos diferentes. */
export function division(a: Creature[], b: Creature[], dice: Rng, pairs = PAIRS, enough = ENOUGH): { within: number; between: number; share: number } | null {
  if (a.length < enough || b.length < enough) return null;
  const apart = (p: Creature[], q: Creature[]) => { let s = 0, n = 0; while (n < pairs) { const x = dice.pick(p), y = dice.pick(q); if (x !== y) { s += distance(x.genome, y.genome); n++; } } return s / n; };
  const within = (apart(a, a) + apart(b, b)) / 2, between = apart(a, b);
  return { within, between, share: 1 - within / between };
}
/** Quem vive em terra: é destes que se diz que estão de um lado ou do outro. */
export const lander = (c: Creature): boolean => c.genome[G.aqua]! <= 0.6;
/** Metade da ilha: 0 a oeste, 1 a leste. */
export const half = (p: { x: number }): 0 | 1 => p.x < W / 2 ? 0 : 1;
/** Com equador: 0 mais perto das pontas geladas, a norte ou a sul, 1 mais perto do equador. As eras não mudam ninguém de lado. */
export const belt = (equator: number) => (p: { x: number; y: number }): 0 | 1 => heatAt(p.x, p.y, 0, equator) < 0 ? 0 : 1;
/** De que lado do mar fica cada sítio: o do mais próximo dos dois maiores pedaços de terra, com o mar neste nível. */
export function banks(elevation: Float32Array, top: number): Int8Array {
  const side = new Int8Array(TW * TH), near = pieces(elevation, top).slice(0, 2).map((p) => {
    const d = new Int32Array(TW * TH).fill(-1), q = [...p]; for (const t of p) d[t] = 0;
    for (let n = 0; n < q.length; n++) { const t = q[n]!, x = t % TW; for (const u of [x ? t - 1 : -1, x < TW - 1 ? t + 1 : -1, t - TW, t + TW]) if (u >= 0 && u < TW * TH && d[u]! < 0) { d[u] = d[t]! + 1; q.push(u); } }
    return d;
  });
  for (let t = 0; t < side.length; t++) side[t] = near[0]![t]! <= near[1]![t]! ? 0 : 1;
  return side;
}

/** Tudo em centésimos; vazio onde a ilha não tem a regra ou onde faltam bichos ou árvores para medir. */
export interface Sides {
  /** diferença entre as metades fria e quente: oeste e leste, ou, com equador, as pontas e o meio (com clima) */ lados: number | null;
  /** diferença entre os dois pedaços de terra que o mar separa (com mar) */ pedacos: number | null;
  /** tamanho médio dos bichos de terra de cada metade, a fria e a quente (com clima) */ tamOeste: number | null; tamLeste: number | null;
  /** gene do clima das bananeiras de cada metade (com clima e tipos de árvores) */ climaOeste: number | null; climaLeste: number | null;
}
/** De uma ilha sem lados, ou de quando ainda não se mediam. */
export const UNMEASURED: Sides = { lados: null, pedacos: null, tamOeste: null, tamLeste: null, climaOeste: null, climaLeste: null };
const split = <T>(all: readonly T[], side: (v: T) => number): [T[], T[]] => { const out: [T[], T[]] = [[], []]; for (const v of all) out[side(v) as 0 | 1].push(v); return out; };
const mean = <T>(all: T[], of: (v: T) => number): number | null => all.length < ENOUGH ? null : Math.round(all.reduce((s, v) => s + of(v), 0) / all.length * 100);
/** O mapa dos lados do mar não muda durante a vida da ilha: faz-se uma vez. */
const maps = new WeakMap<World, Int8Array>();

export function measureSides(w: World): Sides {
  const out = { ...UNMEASURED };
  const parts = !!w.tide && w.tide.split !== null; if (!w.climate && !parts) return out;
  const people = w.creatures.filter(lander), dice = new Rng(w.seed ^ Math.imul(w.tick, 0x9e3779b1));
  // Com todos iguais não há diferença nenhuma para repartir, e a conta dava zero sobre zero.
  const share = ([a, b]: [Creature[], Creature[]]) => { const d = division(a, b, dice); return d && d.between > 0 ? Math.round(d.share * 100) : null; };
  if (w.climate) {
    const side = w.climate.equator ? belt(w.climate.equator) : half, [west, east] = split(people, side), size = (c: Creature) => c.genome[G.size]!;
    out.lados = share([west, east]); out.tamOeste = mean(west, size); out.tamLeste = mean(east, size);
    if (w.flora && w.floraVersion === 2) [out.climaOeste, out.climaLeste] = split(w.trees, side).map((v) => mean(v, (t) => t.genes![F.clime]!)) as [number | null, number | null];
  }
  if (parts) {
    let map = maps.get(w); if (!map) maps.set(w, map = banks(w.terrain.elevation, w.tide!.top));
    out.pedacos = share(split(people, (c) => map[tileAt(c.x, c.y)]!));
  }
  return out;
}

const last = new WeakMap<World, { season: number; sides: Sides }>();
/** As medidas da estação em que a ilha está: fazem-se uma vez por estação, como nas experiências, e até à seguinte repetem-se. */
export function sidesOf(w: World): Sides {
  const season = Math.floor(w.tick / SEASON); let m = last.get(w);
  if (m?.season !== season) last.set(w, m = { season, sides: measureSides(w) });
  return m!.sides;
}
