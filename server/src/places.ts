/**
 * Um mundo com mais lugares onde viver tem mais maneiras de viver? Uma linha de JSON por mundo. Uso: MUNDO=2 node src/places.ts <semente> <anos> <braço>
 *   braço: «muitos» (o mundo de base com erva, mar fundo, copa e asas, insetos e três maneiras de morder) ou «poucos» (só o mundo de base).
 * Com uma pasta em vez da semente, junta o que lá estiver e compara os dois braços, semente a semente. Conta do ano 16 em diante.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { YEAR } from './engine/config.ts';
import { G, type Genome } from './engine/genome.ts';
import { Rng } from './engine/rng.ts';
import { World } from './engine/world.ts';
import { wayOfLife, WAY_OF, waysOfLife } from './ways.ts';

/** Bichos em cada amostra, para um braço não ganhar só por ter mais gente, e quantas amostras. */
const SAMPLE = 200, DRAWS = 100, mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length;
const [what = '1211', years = '25', arm = 'muitos'] = process.argv.slice(2);
if (Number.isInteger(+what)) run(+what, +years); else table(what);

function sampled(all: Genome[], rng: Rng): number {
  const v = all.map(wayOfLife), n = Math.min(SAMPLE, v.length); let sum = 0;
  for (let r = 0; r < DRAWS; r++) { const k = new Array<number>(18).fill(0); for (let i = 0; i < n; i++) { const j = i + Math.floor(rng.next() * (v.length - i)); [v[i], v[j]] = [v[j]!, v[i]!]; k[v[i]!]!++; } sum += k.filter((x) => x >= WAY_OF).length; }
  return sum / DRAWS;
}
function run(seed: number, years: number): void {
  if (!['muitos', 'poucos'].includes(arm)) throw new Error(`braço desconhecido: ${arm}`);
  const w = new World(seed, true, 2); w.climate = { force: 0.6, years: 0, told: false }; w.weight = w.slips = true;
  if (arm === 'muitos') { w.wings = w.wingsMutate = w.attacks = w.attacksMutate = true; w.hive(); w.pasture(); w.deepen(); }
  // O dado das amostras é só delas: não mexe na história do mundo.
  const dice = new Rng(seed ^ 0x51ed270b), late = Math.min(15, years / 2) * YEAR, seen: Record<string, number[]> = { amostra: [], modos: [], habitantes: [], especies: [], cacadores: [], nadadores: [], voam: [] }, path: [ways: number, pop: number, species: number][] = [], t0 = performance.now();
  for (let t = 1; t <= years * YEAR; t++) {
    w.step(); w.events.length = 0; if (t % (YEAR / 12)) continue;
    const c = w.creatures, species = [...w.species.values()].filter((s) => s.recognised).length, part = (f: (g: Genome) => boolean) => c.filter((x) => f(x.genome)).length / Math.max(1, c.length);
    if (t % YEAR === 0) path.push([waysOfLife(c), c.length, species]);
    if (t <= late) continue;
    seen.amostra!.push(sampled(c.map((x) => x.genome), dice)); seen.modos!.push(waysOfLife(c)); seen.habitantes!.push(c.length); seen.especies!.push(species);
    seen.cacadores!.push(part((g) => g[G.diet]! > 0.45)); seen.nadadores!.push(part((g) => g[G.aqua]! > 0.6)); seen.voam!.push(part((g) => g[G.wings]! > 0.5));
  }
  console.log(JSON.stringify({ seed, arm, ms: (performance.now() - t0) / (years * YEAR), ...Object.fromEntries(Object.entries(seen).map(([k, v]) => [k, mean(v)])), caminho: path }));
}
function table(dir: string): void {
  type Row = Record<string, number> & { seed: number; arm: string };
  const rows = readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) as unknown as Row), of = (s: number, a: string) => rows.find((r) => r.seed === s && r.arm === a);
  const seeds = [...new Set(rows.map((r) => r.seed))].filter((s) => of(s, 'muitos') && of(s, 'poucos'));
  for (const k of ['amostra', 'modos', 'habitantes', 'especies', 'cacadores', 'nadadores', 'voam', 'ms']) {
    const a = seeds.map((s) => of(s, 'muitos')![k]!), b = seeds.map((s) => of(s, 'poucos')![k]!), d = a.map((v, i) => v - b[i]!), m = mean(d), se = Math.sqrt(d.reduce((s, x) => s + (x - m) ** 2, 0) / (d.length - 1) / d.length), show = (v: number[]) => v.map((x) => x.toFixed(2)).join(' ');
    console.log(`${k}: muitos ${mean(a).toFixed(3)}, poucos ${mean(b).toFixed(3)}, diferença ${m.toFixed(3)} (erro-padrão ${se.toFixed(3)}, ${(m / se).toFixed(2)}) | ${show(a)} | ${show(b)}`);
  }
}
