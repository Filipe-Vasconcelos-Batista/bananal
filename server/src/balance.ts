/** Equilíbrio: durante quanto tempo convivem caçadores, terrestres e nadadores? Uso: balance [semente] [anos] [etiqueta] */
import { DAY, YEAR } from './engine/config.ts';
import { G } from './engine/genome.ts';
import { World } from './engine/world.ts';

const [seed = '1', years = '12', tag = ''] = process.argv.slice(2);
const w = new World(Number(seed)), from = 3 * YEAR;
let n = 0, all = 0, pop = 0, hunt = 0, swim = 0, trees = 0, species = 0, withHunters = 0;
for (let t = 1; t <= Number(years) * YEAR; t++) {
  w.step(); w.events.length = 0;
  if (t < from || t % DAY) continue;
  const h = w.creatures.filter((c) => c.genome[G.diet]! > 0.45).length, s = w.creatures.filter((c) => c.genome[G.aqua]! > 0.6).length, land = w.creatures.length - s;
  n++; pop += w.creatures.length; hunt += h; swim += s; trees += w.trees.length; species += [...w.species.values()].filter((x) => x.recognised).length;
  if (h >= 5) withHunters++;
  if (h >= 5 && s >= 15 && land >= 15) all++;
}
const f = (v: number) => (v / n).toFixed(1);
console.log(`${tag} semente ${seed}: convivem ${Math.round(all / n * 100)}% | com caçadores ${Math.round(withHunters / n * 100)}% | bichos ${f(pop)} caçadores ${f(hunt)} nadadores ${f(swim)} arvores ${f(trees)} especies ${f(species)}`);
