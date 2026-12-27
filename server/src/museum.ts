/** O Museu: as espécies com nome que já se extinguiram, arrumadas em camadas pela data em que acabaram. Só observa. */
import { YEAR } from './engine/config.ts';
import { kitGenes } from './engine/attacks.ts';
import { adultOf } from './engine/giants.ts';
import { decodeGenome, G } from './engine/genome.ts';
import { SHAPE } from './engine/shape.ts';
import type { World } from './engine/world.ts';
import type { Store } from './store.ts';

export interface Heirs { /** nomes de algumas das espécies vivas que dela descendem */ names: string[]; /** quantas espécies vivas com nome */ living: number; /** quantas vivas ainda sem nome */ unnamed: number; /** quantas com nome, já extintas */ gone: number }
export interface Fossil { id: number; name: string; born: number; died: number; peak: number; /** a espécie com nome de que descendia */ from: string; look: { size: number; diet: number; aqua: number; hue: number; pattern: number; wings: number; shell: number; teeth: number; kit?: number[]; night?: number; neck?: number; dive?: number; dig?: number; legs?: number; mane?: number; shape?: number[] }; heirs: Heirs }
export interface Layer { /** primeiro e último ano */ from: number; to: number; fossils: Fossil[]; /** quantas ficaram por mostrar */ hidden: number }
export interface Museum { now: number; living: number; total: number; period: number; /** a que durou mais e a mais numerosa, 0 se não há */ longest: number; largest: number; /** da mais antiga para a mais recente */ layers: Layer[] }

/** Anos por camada: o menor número redondo, a partir de dez, que não dá mais de `most` camadas. */
export function periodOf(years: number, most = 15): number {
  for (let ten = 10; ; ten *= 10) for (const k of [1, 2, 5]) if (Math.ceil(years / (ten * k)) <= most) return ten * k;
}

const known = new WeakMap<Store, Map<number, Fossil['look']>>();
/** O aspeto do fundador. Uma espécie extinta já não muda, por isso cada genoma só se lê uma vez. */
export function portrait(store: Store, id: number): Fossil['look'] {
  let looks = known.get(store); if (!looks) known.set(store, looks = new Map());
  let look = looks.get(id);
  if (!look) {
    const g = decodeGenome(store.speciesById(id)!.genome), v = (k: number) => Math.round((g[k] ?? 0) * 1000) / 1000;
    looks.set(id, look = { size: Math.min(1, adultOf(v(G.size), v(G.giant))), diet: v(G.diet), aqua: v(G.aqua), hue: v(G.hue), pattern: v(G.pattern), wings: v(G.wings), shell: v(G.shell), teeth: v(G.teeth), ...(kitGenes(g).some((x) => x > 0) && { kit: kitGenes(g) }), ...(v(G.night) && { night: v(G.night) }), ...(v(G.neck) && { neck: v(G.neck) }), ...(v(G.dive) && { dive: v(G.dive) }), ...(v(G.dig) && { dig: v(G.dig) }), ...(v(G.legs) && { legs: v(G.legs) }), ...(v(G.mane) && { mane: v(G.mane) }), ...(SHAPE.some((k) => v(k)) && { shape: SHAPE.map(v) }) });
  }
  return look;
}

/** De quem descende cada espécie. A base só conhece espécies com nome, e o pai que guarda já salta as outras. Das vivas sabe-se a mãe verdadeira, que pode ainda não ter nome. */
export const motherOf = (by: Map<number, { parent: number }>, w: World) => (id: number): number => {
  const s = w.species.get(id); return s ? w.species.has(s.parent) || by.has(s.parent) ? s.parent : s.root : by.get(id)?.parent ?? 0;
};

/** A resposta tem tamanho limitado: até `most` fósseis. Se não couberem todos, cada camada mostra as mais numerosas. */
export function museum(store: Store, w: World, most = 500): Museum {
  const rows = store.lineages(), by = new Map(rows.map((r) => [r.id, r])), heirs = new Map<number, Heirs>();
  const of = (id: number): Heirs => { let h = heirs.get(id); if (!h) heirs.set(id, h = { names: [], living: 0, unnamed: 0, gone: 0 }); return h; };
  const up = motherOf(by, w);
  // Uma filha tem sempre um número maior do que a mãe: das mais novas para as mais velhas, basta uma passagem.
  for (const id of [...new Set([...by.keys(), ...w.species.keys()])].sort((a, b) => b - a)) {
    const p = up(id); if (!p || p >= id) continue;
    of(p).gone += (heirs.get(id)?.gone ?? 0) + (by.get(id)?.died != null ? 1 : 0);
  }
  for (const s of [...w.species.values()].sort((a, b) => b.count - a.count || a.id - b.id)) {
    for (let id = s.id, p = up(id); p && p < id; id = p, p = up(id)) { const h = of(p); if (!s.recognised) h.unnamed++; else if (++h.living <= 3) h.names.push(s.name); }
  }

  const dead = rows.filter((r) => r.died !== null) as (typeof rows[number] & { died: number })[];
  const best = (v: (r: typeof dead[number]) => number) => dead.reduce<typeof dead[number] | null>((a, r) => a && v(a) >= v(r) ? a : r, null)?.id ?? 0;
  const longest = best((r) => r.died - r.born), largest = best((r) => r.peak);
  const years = Math.floor(w.tick / YEAR) + 1, period = periodOf(years), beds: (typeof dead)[] = Array.from({ length: Math.ceil(years / period) }, () => []);
  for (const r of dead) beds[Math.min(beds.length - 1, Math.floor(r.died / YEAR / period))]!.push(r);

  let quota = Math.max(0, ...beds.map((b) => b.length));
  while (quota > 1 && beds.reduce((n, b) => n + Math.min(b.length, quota), 0) > most) quota--;
  const rank = (r: typeof dead[number]) => r.id === longest || r.id === largest ? Infinity : r.peak;
  const layers = beds.map((bed, i): Layer => {
    const kept = bed.length > quota ? [...bed].sort((a, b) => rank(a) === rank(b) ? a.id - b.id : rank(b) - rank(a)).slice(0, quota) : bed;
    return { from: i * period + 1, to: (i + 1) * period, hidden: bed.length - kept.length, fossils: kept.sort((a, b) => a.died - b.died || a.id - b.id).map((r) => ({
       id: r.id, name: r.name, born: r.born, died: r.died, peak: r.peak, from: by.get(r.parent)?.name ?? '', look: portrait(store, r.id), heirs: heirs.get(r.id) ?? { names: [], living: 0, unnamed: 0, gone: 0 },
    })) };
  });
  return { now: w.tick, living: [...w.species.values()].filter((s) => s.recognised).length, total: dead.length, period, longest, largest, layers };
}
