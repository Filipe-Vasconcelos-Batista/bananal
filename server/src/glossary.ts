/** O glossário: as espécies vivas com nome, a média do corpo de cada uma, e com qual se parece mais. Só observa. */
import { kitGenes } from './engine/attacks.ts';
import { YEAR } from './engine/config.ts';
import { G } from './engine/genome.ts';
import { OPENS } from './engine/tuning.ts';
import type { World } from './engine/world.ts';
import type { Store } from './store.ts';

/** Os genes do corpo que contam nesta ilha, pela ordem em que a página os conhece (web/src/genes.ts). Os dois da forma que têm dois lados vão com o corpo de sempre a meio. */
export const bodyOf = (world: World, g: ArrayLike<number>): number[] => [...Array.from(g).slice(0, 8), ...(world.care ? [g[G.care]!] : []), ...(world.breath ? [g[G.breath]!] : []), ...(world.wings ? [g[G.wings]!] : []), ...(world.taste ? [g[G.learn]!] : []), ...(world.armour ? [g[G.shell]!, g[G.teeth]!] : []), ...(world.rivers ? [g[G.flask]!] : []), ...(world.attacks ? kitGenes(g) : []), ...(world.courtship ? [g[G.choosy]!] : []), ...(world.nights ? [g[G.night]!] : []), ...(world.depths ? [g[G.dive]!] : []), ...(world.leaves ? [g[G.neck]!] : []), ...(world.burrows ? [g[G.dig]!] : []), ...(world.brine ? [g[G.legs]!] : []), ...(world.larder ? [g[G.hoard]!] : []), ...(world.stomach ? [g[G.gut]!] : []), ...(world.warmth ? [g[G.fur]!] : []), ...(world.display ? [g[G.mane]!] : []), ...(world.shape ? [(g[G.long]! + 1) / 2, (g[G.front]! + 1) / 2, g[G.tail]!, g[G.fins]!] : []), ...(world.poison ? [g[G.liver]!] : []), ...(world.paced ? [g[G.pace]!] : []), ...(world.mills ? [g[G.mill]!] : []), ...(world.dams ? [g[G.dam]!] : []), ...(world.tuning ? [...OPENS.map((k) => g[k]!), g[G.shut]!] : []), ...(world.raising ? [g[G.undone]!, g[G.stay]!] : []), ...(world.seaAir ? [g[G.blood]!] : []), ...(world.lasting ? [g[G.last]!] : []), ...(world.fondness ? [g[G.fond]!, g[G.reopen]!] : []), ...(world.giants ? [g[G.giant]!] : []), ...(world.kinfolk ? [g[G.clan]!] : []), ...(world.sieve ? [g[G.sieve]!] : []), ...(world.sharing ? [g[G.share]!, g[G.own]!] : []), ...(world.anchors ? [g[G.anchor]!] : []), ...(world.repaying ? [g[G.repay]!] : []), ...(world.torpor ? [g[G.torpor]!] : []), ...(world.fame ? [g[G.fame]!] : []), ...(world.defending ? [g[G.defend]!] : []), ...(world.nursery?.eggs ? [g[G.egg]!, g[G.wait]!] : []), ...(world.ward ? [Math.max(0, g[G.ward]!)] : []), ...(world.tending ? [Math.max(0, g[G.tend]!)] : []), ...(world.moult ? [(g[G.morph]! + 1) / 2] : [])];

export interface Kind {
  id: number; name: string; count: number; peak: number; /** o ano em que teve gente para ganhar nome */ since: number; /** a espécie com nome de onde veio, ou nada */ from: string;
  look: ReturnType<World['portrait']>; /** a média de cada gene do corpo */ genes: number[]; /** em cada cem, os que estão agora em terra */ dry: number; /** com qual das vivas se parece mais no corpo, 0 se está sozinha */ near: number;
}
export interface Glossary { ilha: string; /** as regras de que a página precisa para saber que genes são estes */ regras: Record<string, boolean>; total: number; kinds: Kind[] }

export function glossary(store: Store, w: World, ilha: string): Glossary {
  const sums = new Map<number, { n: number; dry: number; genes: number[] }>();
  for (const c of w.creatures) {
    const b = bodyOf(w, c.genome), s = sums.get(c.species) ?? { n: 0, dry: 0, genes: b.map(() => 0) }; s.n++; if (!w['bathing'](c)) s.dry++; b.forEach((v, i) => { s.genes[i]! += v; }); sums.set(c.species, s);
  }
  const kinds: Kind[] = [...w.species.values()].filter((s) => s.recognised && sums.has(s.id)).map((s) => {
    const m = sums.get(s.id)!, row = store.speciesById(s.id);
    return { id: s.id, name: s.name, count: m.n, peak: s.peak, since: Math.floor((row?.recognised ?? s.born) / YEAR) + 1, from: s.root ? w.species.get(s.root)?.name ?? store.speciesById(s.root)?.name ?? '' : '', look: w.portrait(s.id), genes: m.genes.map((v) => Math.round(v / m.n * 1000) / 1000), dry: Math.round(m.dry / m.n * 100), near: 0 };
  }).sort((a, b) => b.count - a.count || a.id - b.id);
  for (const k of kinds) { let best = Infinity; for (const o of kinds) { if (o === k) continue; const d = k.genes.reduce((t, v, i) => t + (v - o.genes[i]!) ** 2, 0); if (d < best) { best = d; k.near = o.id; } } }
  const regras = { care: w.care, breath: w.breath, wings: w.wings, taste: !!w.taste, armour: w.armour, rivers: w.rivers, attacks: w.attacks, courtship: !!w.courtship, nights: !!w.nights, deep: !!w.depths, leaves: !!w.leaves, burrows: !!w.burrows, brine: !!w.brine, larder: !!w.larder, stomach: w.stomach, warmth: w.warmth, display: !!w.display, shape: !!w.shape, poison: !!w.poison, paced: w.paced, mills: !!w.mills, dams: !!w.dams, tuning: !!w.tuning, raising: !!w.raising, seaAir: !!w.seaAir, lasting: !!w.lasting, fondness: !!w.fondness, giants: !!w.giants, kinfolk: !!w.kinfolk, sieve: !!w.sieve, sharing: !!w.sharing, anchors: !!w.anchors, repaying: !!w.repaying, torpor: !!w.torpor, fame: !!w.fame, defending: !!w.defending, eggs: !!w.nursery?.eggs, ward: !!w.ward, tending: !!w.tending, moult: !!w.moult };
  return { ilha, regras, total: store.speciesTotal(), kinds };
}
