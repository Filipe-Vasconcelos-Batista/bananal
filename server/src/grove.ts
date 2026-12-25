/**
 * As bananeiras adaptam-se? Uma linha de JSON por ilha. Uso: grove [semente] [anos] [regra]
 *   regra: «normal» (árvores com ADN), «secas» (o dobro das secas), «acaso» (as árvores que nascem de fruta comida herdam de
 *   um fruto sorteado entre os que há na ilha, e não do que foi comido) ou «sem» (árvores sem ADN)
 */
import { DAY, YEAR } from './engine/config.ts';
import { F, meanFlora } from './engine/flora.ts';
import { G } from './engine/genome.ts';
import { World } from './engine/world.ts';

const [seed = '501', years = '20', rule = 'normal'] = process.argv.slice(2);
if (!['normal', 'secas', 'acaso', 'sem'].includes(rule)) throw new Error(`regra desconhecida: ${rule}`);
const w = new World(Number(seed), true, rule !== 'sem'), end = Number(years) * YEAR, round = (v: number) => Math.round(v * 1000) / 1000;
w.droughts = rule === 'secas' ? 2 : 1; w.randomSeeds = rule === 'acaso';
const genes: number[][] = []; let dry = 0, days = 0, pop = 0, all = 0, hunters = 0, swimmers = 0, landers = 0, trees = 0, food = 0, species = 0;
/** Média das cores (que dão a volta) e quanto se juntam: 0 de todas as cores, 1 todas iguais. */
function hue(): [number, number] {
  let x = 0, y = 0; for (const t of w.trees) if (t.genes) { const a = t.genes[F.hue]! * 2 * Math.PI; x += Math.cos(a); y += Math.sin(a); }
  return [(Math.atan2(y, x) / (2 * Math.PI) + 1) % 1, Math.hypot(x, y) / (w.trees.length || 1)];
}
const note = () => genes.push([...meanFlora(w.trees), ...hue()].map(round));
note();
for (let t = 1; t <= end; t++) {
  w.step(); for (const e of w.events) if (e.type === 'clima' && e.data.tipo === 'seca') dry++; w.events.length = 0;
  if (t % YEAR === 0) note();
  if (t < 3 * YEAR || t % DAY) continue;
  const h = w.creatures.filter((c) => c.genome[G.diet]! > 0.45).length, s = w.creatures.filter((c) => c.genome[G.aqua]! > 0.6).length, land = w.creatures.length - s;
  days++; pop += w.creatures.length; trees += w.trees.length; food += w.nf; species += [...w.species.values()].filter((x) => x.recognised).length;
  if (h >= 5) hunters++;
  if (s >= 15) swimmers++;
  if (land >= 15) landers++;
  if (h >= 5 && s >= 15 && land >= 15) all++;
}
const mean = (v: number) => round(v / (days || 1));
console.log(JSON.stringify({ seed: +seed, rule, dry, pop: mean(pop), all: mean(all), hunters: mean(hunters), swimmers: mean(swimmers), landers: mean(landers), trees: mean(trees), food: mean(food), species: mean(species), sown: w.sown, genes }));
