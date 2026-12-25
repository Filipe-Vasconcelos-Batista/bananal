/** Equilíbrio: durante quanto tempo convivem caçadores, terrestres e nadadores, e quanta variedade há? Uso: balance [semente] [anos] [etiqueta] [parasitas: 1 ou 0] [réplica: mesma ilha, outra sorte] */
import { DAY, YEAR } from './engine/config.ts';
import { G } from './engine/genome.ts';
import { World } from './engine/world.ts';

const [seed = '1', years = '12', tag = '', parasites = '0', replica = '0'] = process.argv.slice(2);
const w = new World(Number(seed)), from = 3 * YEAR;
w.parasites = parasites !== '0';
for (let i = 0; i < Number(replica); i++) w.rng.next();
let n = 0, all = 0, pop = 0, hunt = 0, swim = 0, trees = 0, species = 0, withHunters = 0, colours = 0, spread = 0, ill = 0, outbreaks = 0, infected = 0, dead = 0;
/** Número efetivo de cores: exponencial da entropia em 12 fatias do círculo. 1 se forem todos iguais, 12 se houver de tudo por igual. */
function variety(): number {
  const bins = new Array<number>(12).fill(0), total = w.creatures.length || 1;
  for (const c of w.creatures) bins[Math.min(11, Math.floor(c.genome[G.hue]! * 12))]!++;
  return Math.exp(-bins.reduce((s, b) => s + (b ? b / total * Math.log(b / total) : 0), 0));
}
for (let t = 1; t <= Number(years) * YEAR; t++) {
  w.step();
  for (const e of w.events) { if (e.type === 'epidemia') outbreaks++; if (e.type === 'fim-epidemia') { infected += +e.data.infetados!; dead += +e.data.mortos!; } }
  w.events.length = 0;
  if (t < from || t % DAY) continue;
  const h = w.creatures.filter((c) => c.genome[G.diet]! > 0.45).length, s = w.creatures.filter((c) => c.genome[G.aqua]! > 0.6).length, land = w.creatures.length - s;
  n++; pop += w.creatures.length; hunt += h; swim += s; trees += w.trees.length; species += [...w.species.values()].filter((x) => x.recognised).length;
  colours += variety(); ill += w.creatures.filter((c) => c.plague).length;
  let x = 0, y = 0; for (const c of w.creatures) { const a = c.genome[G.hue]! * 2 * Math.PI; x += Math.cos(a); y += Math.sin(a); }
  spread += 1 - Math.hypot(x, y) / (w.creatures.length || 1);
  if (h >= 5) withHunters++;
  if (h >= 5 && s >= 15 && land >= 15) all++;
}
const f = (v: number) => (v / n).toFixed(1);
console.log(`${tag} semente ${seed}${replica === '0' ? '' : `.${replica}`}: convivem ${Math.round(all / n * 100)}% | com caçadores ${Math.round(withHunters / n * 100)}% | bichos ${f(pop)} caçadores ${f(hunt)} nadadores ${f(swim)} arvores ${f(trees)} especies ${f(species)} cores ${(colours / n).toFixed(2)} dispersao ${(spread / n).toFixed(3)} | doentes ${f(ill)} epidemias ${outbreaks} infetados ${infected} mortos ${dead}`);
