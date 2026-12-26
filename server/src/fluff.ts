/**
 * Com sementes leves, as árvores dividem-se em duas maneiras de viver? Uma linha de JSON por ilha. Uso: fluff [semente] [anos] [braço]
 *   braço: «leves» (a regra) ou «pesadas» (a mesma ilha, em que nenhuma árvore deita sementes ao vento).
 * Com uma pasta em vez da semente, junta o que lá estiver e compara os braços, semente a semente. Conta do ano 16 em diante.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { DAY, YEAR } from './engine/config.ts';
import { F } from './engine/flora.ts';
import { World } from './engine/world.ts';
import { waysOfLife } from './ways.ts';

/** Entre estes dois valores da polpa a árvore não é uma coisa nem outra. */
const SMALL = 0.35, LARGE = 0.65;
const [what = '1381', years = '25', arm = 'leves'] = process.argv.slice(2), mean = (v: number[]) => v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0;
if (Number.isInteger(+what)) run(+what, +years); else table(what);

function run(seed: number, years: number): void {
  if (!['leves', 'pesadas'].includes(arm)) throw new Error(`braço desconhecido: ${arm}`);
  const w = new World(seed, true, 2); w.climate = { force: 0.6, years: 0, told: false }; w.weight = w.slips = w.breath = w.breathMutates = true; w.irrigate(); w.swallow(); w.gale(); w.level(); w.heavy = arm === 'pesadas';
  const from = years > 15 ? 15 : Math.floor(years / 2), day: Record<string, number[]> = {}, t0 = performance.now(); let had = { ...w.sown };
  for (let t = 1; t <= years * YEAR; t++) {
    w.step(); w.events.length = 0; if (t === from * YEAR) had = { ...w.sown }; if (t % DAY || t <= from * YEAR) continue;
    const p = w.trees.map((x) => x.genes![F.pulp]!), n = p.length || 1, small = p.filter((v) => v < SMALL).length / n, large = p.filter((v) => v > LARGE).length / n;
    for (const [k, v] of Object.entries({ meio: 1 - small - large, pequeno: small, grande: large, polpa: mean(p), arvores: p.length, habitantes: w.creatures.length, modos: waysOfLife(w.creatures) })) (day[k] ??= []).push(v);
  }
  const born = { comidas: w.sown.eaten - had.eaten, esquecidas: w.sown.forgotten - had.forgotten, vento: w.sown.blown - had.blown };
  console.log(JSON.stringify({ seed, arm, ms: (performance.now() - t0) / (years * YEAR), ...Object.fromEntries(Object.entries(day).map(([k, v]) => [k, mean(v)])), ...born }));
}
function table(dir: string): void {
  type Row = Record<string, number> & { seed: number; arm: string };
  const rows = readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) as unknown as Row), of = (s: number, a: string) => rows.find((r) => r.seed === s && r.arm === a)!, show = (v: number) => v.toFixed(3);
  const seeds = [...new Set(rows.map((r) => r.seed))].filter((s) => of(s, 'leves') && of(s, 'pesadas')); if (seeds.length < 2) return;
  for (const k of ['meio', 'pequeno', 'grande', 'polpa', 'comidas', 'esquecidas', 'vento', 'arvores', 'habitantes', 'modos', 'ms']) {
    const a = seeds.map((s) => of(s, 'leves')[k]!), b = seeds.map((s) => of(s, 'pesadas')[k]!), d = a.map((v, i) => v - b[i]!), m = mean(d), se = Math.sqrt(d.reduce((s, x) => s + (x - m) ** 2, 0) / (d.length - 1) / d.length);
    console.log(`${k}: leves ${show(mean(a))}, pesadas ${show(mean(b))}, diferença ${show(m)} (erro-padrão ${show(se)}, ${(m / se).toFixed(2)}) | ${a.map(show).join(' ')} | ${b.map(show).join(' ')}`);
  }
}
