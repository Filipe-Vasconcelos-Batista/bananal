/**
 * Uma ilha ou um mundo? Uso: archipelago [semente] [ilhas] [anos] [jangadas por ilha e por ano]
 *
 * Várias ilhas diferentes vivem ao mesmo tempo. De vez em quando, um bicho e os três vizinhos mais próximos são levados
 * numa jangada para outra ilha. Mede-se quanta vida diferente há no conjunto e em cada ilha, conforme se viaja nunca,
 * pouco ou muito. Nos primeiros cinco anos ninguém viaja: cada ilha encontra o seu caminho.
 */
import { DAY, MAX_CREATURES, TILE, TW, YEAR } from './engine/config.ts';
import { distance, G, type Genome } from './engine/genome.ts';
import { Rng } from './engine/rng.ts';
import { wayOf, World } from './engine/world.ts';

const [seed, islands, years, rate] = [[2, 461], [3, 5], [4, 25], [5, 0.5]].map(([i, d]) => Number(process.argv[i!] ?? d)) as [number, number, number, number];
const ALONE = 5 * YEAR, CREW = 4;
const worlds = Array.from({ length: islands }, (_, i) => new World(seed * 100 + i)), rng = new Rng(seed * 7 + 1);
let trips = 0;

/** Quem chega entra na espécie de lá se for parecido que chegue; senão, é uma espécie nova. */
function land(w: World, crew: Genome[]): void {
  if (w.creatures.length + crew.length > MAX_CREATURES) return;
  const swims = crew[0]![G.aqua]! > 0.6, t = rng.pick(swims ? w.terrain.shallow : w.terrain.land), x = (t % TW + 0.5) * TILE, y = (Math.floor(t / TW) + 0.5) * TILE;
  for (const g of crew) {
    let best = 1, home = 0; for (const s of w.species.values()) { const d = distance(g, s.founder); if (d < best) { best = d; home = s.id; } }
    const c = w.spawn(g.slice(), x + rng.range(-30, 30), y + rng.range(-30, 30), null, 90);
    if (home && home !== c.species) { w.species.delete(c.species); c.species = home; const s = w.species.get(home)!; s.count++; s.peak = Math.max(s.peak, s.count); }
  }
  trips++;
}
/** Grupos de bichos parecidos, com a mesma medida de espécie do motor, contados em todas as ilhas juntas. */
function kinds(all: Genome[], least: number): number {
  const heads: { g: Genome; n: number }[] = [];
  for (const g of all) { let best = 1, h; for (const x of heads) { const d = distance(g, x.g); if (d < best) { best = d; h = x; } } if (h) h.n++; else heads.push({ g, n: 1 }); }
  return heads.filter((h) => h.n >= least).length;
}
const mean = (v: number[]) => v.reduce((s, x) => s + x, 0) / (v.length || 1);
const far = (a: Genome[], b: Genome[]) => a.length && b.length ? mean(Array.from({ length: 400 }, () => distance(rng.pick(a), rng.pick(b)))) : NaN;
const seen = { conjunto: [] as number[], cada: [] as number[], entre: [] as number[], dentro: [] as number[], modos: [] as number[], vazias: [] as number[], bichos: [] as number[] };

for (let t = 1; t <= years * YEAR; t++) {
  for (const w of worlds) { w.step(); w.events.length = 0; }
  // Depois de nascer a vida, nada volta do nada: quem se extingue só regressa se vier de outra ilha.
  if (t === ALONE) for (const w of worlds) w.spontaneous = false;
  if (t > ALONE && t % DAY === 0) for (const w of worlds) {
    if (!w.creatures.length || !rng.chance(rate * DAY / YEAR)) continue;
    const c = rng.pick(w.creatures), crew = [...w.creatures].sort((a, b) => Math.hypot(a.x - c.x, a.y - c.y) - Math.hypot(b.x - c.x, b.y - c.y)).slice(0, CREW);
    land(rng.pick(worlds.filter((o) => o !== w)), crew.map((o) => o.genome));
    // Quem parte deixa a ilha: conta como morte onde estava.
    for (const o of crew) o.health = 0;
  }
  if (t > 15 * YEAR && t % YEAR === 0) {
    const pools = worlds.map((w) => w.creatures.map((c) => c.genome)), full = pools.filter((p) => p.length >= 10), apart: number[] = [];
    full.forEach((a, i) => full.slice(i + 1).forEach((b) => apart.push(far(a, b))));
    seen.conjunto.push(kinds(pools.flat(), 5)); seen.cada.push(mean(pools.map((p) => kinds(p, 5)))); seen.entre.push(mean(apart)); seen.dentro.push(mean(full.map((p) => far(p, p))));
    seen.modos.push(mean(pools.map((p) => [0, 1, 2].filter((k) => p.filter((g) => wayOf(g) === k).length >= 5).length))); seen.vazias.push(pools.length - full.length); seen.bichos.push(mean(pools.map((p) => p.length)));
  }
}
console.log(JSON.stringify({ semente: seed, jangadas_por_ano: rate, viagens: trips, ...Object.fromEntries(Object.entries(seen).map(([k, v]) => [k, Math.round(mean(v) * 1000) / 1000])) }));
