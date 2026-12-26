/**
 * Se a água segurar o peso, aparecem gigantes no mar? Uma linha de JSON por ilha. Uso: leviathans [semente] [anos] [braço]
 *   braço: «boia» (a regra) ou «sem» (a mesma ilha, em que um grande paga na água o mesmo que em terra).
 * Com uma pasta em vez da semente, junta o que lá estiver e compara os braços, semente a semente. Conta do ano 16 em diante.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { DAY, YEAR } from './engine/config.ts';
import { G } from './engine/genome.ts';
import { World } from './engine/world.ts';
import { waysOfLife } from './ways.ts';

/** Genes a partir dos quais se nada bem e se é gigante. */
const SWIMS = 0.6, GIANT = 2 / 3;
const [what = '1261', years = '25', arm = 'boia'] = process.argv.slice(2), mean = (v: number[]) => v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0;
if (Number.isInteger(+what)) run(+what, +years); else table(what);

function run(seed: number, years: number): void {
  if (!['boia', 'sem'].includes(arm)) throw new Error(`braço desconhecido: ${arm}`);
  const w = new World(seed); w.climate = { force: 0.6, years: 0, told: false }; w.weight = w.slips = w.attacks = w.attacksMutate = true; w.deepen(); if (arm === 'boia') w.float();
  const from = years > 15 ? 15 : Math.floor(years / 2), day: Record<string, number[]> = {}, path: Record<string, number>[] = [], news: number[] = [], t0 = performance.now();
  for (let t = 1; t <= years * YEAR; t++) {
    w.step(); for (const e of w.events) if (e.type === 'baleia') news.push(+(t / YEAR).toFixed(2)); w.events.length = 0; if (t % DAY) continue;
    const c = w.creatures, swim = c.filter((x) => x.genome[G.aqua]! > SWIMS), big = c.filter((x) => x.genome[G.size]! > GIANT), giants = swim.filter((x) => x.genome[G.size]! > GIANT).length;
    const now: Record<string, number> = { nadadores: swim.length, gigantesNoMar: giants, gigantesEmTerra: big.length - giants, tamanhoNadadores: mean(swim.map((x) => x.genome[G.size]!)), mergulho: mean(swim.map((x) => x.genome[G.dive]!)), habitantes: c.length, especies: [...w.species.values()].filter((s) => s.recognised).length, modos: waysOfLife(c) };
    if (t % YEAR === 0) path.push(now); if (t > from * YEAR) for (const [k, v] of Object.entries(now)) (day[k] ??= []).push(v);
  }
  const sum = (k: string) => day[k]!.reduce((a, b) => a + b, 0);
  console.log(JSON.stringify({ seed, arm, ms: (performance.now() - t0) / (years * YEAR), parte: sum('nadadores') ? sum('gigantesNoMar') / sum('nadadores') : 0, ...Object.fromEntries(Object.entries(day).map(([k, v]) => [k, mean(v)])), noticias: news, caminho: path }));
}
function table(dir: string): void {
  type Row = Record<string, number> & { seed: number; arm: string };
  const rows = readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) as unknown as Row), of = (s: number, a: string) => rows.find((r) => r.seed === s && r.arm === a), show = (v: number) => v.toFixed(3);
  const seeds = [...new Set(rows.map((r) => r.seed))].filter((s) => of(s, 'boia') && of(s, 'sem'));
  for (const k of ['parte', 'gigantesNoMar', 'gigantesEmTerra', 'nadadores', 'tamanhoNadadores', 'mergulho', 'habitantes', 'especies', 'modos', 'ms']) {
    const a = seeds.map((s) => of(s, 'boia')![k]!), b = seeds.map((s) => of(s, 'sem')![k]!), d = a.map((v, i) => v - b[i]!), m = mean(d), se = Math.sqrt(d.reduce((s, x) => s + (x - m) ** 2, 0) / (d.length - 1) / d.length);
    console.log(`${k}: boia ${show(mean(a))}, sem ${show(mean(b))}, diferença ${show(m)} (erro-padrão ${show(se)}, ${(m / se).toFixed(2)}) | ${a.map(show).join(' ')} | ${b.map(show).join(' ')}`);
  }
}
