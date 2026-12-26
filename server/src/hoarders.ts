/**
 * Onde se pode enterrar fruta, a evolução quer guardar? Uma linha de JSON por ilha. Uso: hoarders [semente] [anos] [braço]
 *   braço: «lembra» (a regra) ou «esquece» (a mesma ilha, em que quem enterra não sente o que é seu nem o encontra melhor do que os outros).
 * Com uma pasta em vez da semente, junta o que lá estiver e compara os braços, semente a semente. Conta do ano 16 em diante.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { DAY, YEAR } from './engine/config.ts';
import { G } from './engine/genome.ts';
import { contentAt } from './engine/larder.ts';
import { World } from './engine/world.ts';
import { waysOfLife } from './ways.ts';

const [what = '1391', years = '25', arm = 'lembra'] = process.argv.slice(2), mean = (v: number[]) => v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0;
if (Number.isInteger(+what)) run(+what, +years); else table(what);

function run(seed: number, years: number): void {
  if (!['lembra', 'esquece'].includes(arm)) throw new Error(`braço desconhecido: ${arm}`);
  const w = new World(seed, true, 2); w.climate = { force: 0.6, years: 0, told: false }; w.weight = w.slips = w.breath = w.breathMutates = true; w.irrigate(); w.swallow(); w.gale(); w.level(); w.hoard(arm === 'esquece');
  const from = years > 15 ? 15 : Math.floor(years / 2), day: Record<string, number[]> = {}, n = { enterrados: 0, seus: 0, alheios: 0, rebentos: 0 }, caminho: number[] = [], t0 = performance.now(); let winter = 0, own = 0, news = 0;
  for (let t = 1; t <= years * YEAR; t++) {
    // O que se comeu no inverno apaga-se no fim dele: lê-se um instante antes.
    if (t % YEAR === 0 && t > from * YEAR) for (const c of w.creatures) { own += c.winter[0]; winter += c.winter[1]; }
    w.step();
    for (const e of w.events) { if (e.type === 'despensa') news = t / YEAR; if (e.type !== 'ano') continue; caminho.push(+mean(w.creatures.map((c) => c.genome[G.hoard]!)).toFixed(3)); if (t > from * YEAR) { n.enterrados += +e.data.guardados!; n.seus += +e.data.seus!; n.alheios += +e.data.alheios!; n.rebentos += +e.data.rebentos!; } }
    w.events.length = 0; if (t % DAY || t <= from * YEAR) continue;
    const c = w.creatures, k = c.length || 1;
    for (const [key, v] of Object.entries({ gene: mean(c.map((x) => x.genome[G.hoard]!)), saciados: c.filter((x) => x.energy > x.emax * contentAt(x.genome[G.hoard]!)).length / k, cheios: c.filter((x) => x.energy > 0.8 * x.emax).length / k, boca: c.filter((x) => x.out[2]! > 0.3).length / k, debaixo: w.larder!.all.length, habitantes: c.length, arvores: w.trees.length, modos: waysOfLife(c) })) (day[key] ??= []).push(v);
  }
  const y = years - from; console.log(JSON.stringify({ seed, arm, ms: (performance.now() - t0) / (years * YEAR), ...Object.fromEntries(Object.entries(day).map(([k, v]) => [k, mean(v)])), enterrados: n.enterrados / y, seus: n.seus / y, alheios: n.alheios / y, roubo: n.alheios / (n.seus + n.alheios || 1), rebentos: n.rebentos / y, inverno: own / (winter || 1), noticia: news, caminho }));
}
function table(dir: string): void {
  type Row = Record<string, number> & { seed: number; arm: string };
  const rows = readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) as unknown as Row), of = (s: number, a: string) => rows.find((r) => r.seed === s && r.arm === a)!, show = (v: number) => v.toFixed(3);
  const seeds = [...new Set(rows.map((r) => r.seed))].filter((s) => of(s, 'lembra') && of(s, 'esquece')); if (seeds.length < 2) return;
  for (const k of ['gene', 'saciados', 'cheios', 'boca', 'debaixo', 'enterrados', 'seus', 'alheios', 'roubo', 'rebentos', 'inverno', 'arvores', 'habitantes', 'modos', 'ms']) {
    const a = seeds.map((s) => of(s, 'lembra')[k]!), b = seeds.map((s) => of(s, 'esquece')[k]!), d = a.map((v, i) => v - b[i]!), m = mean(d), se = Math.sqrt(d.reduce((s, x) => s + (x - m) ** 2, 0) / (d.length - 1) / d.length);
    console.log(`${k}: lembra ${show(mean(a))}, esquece ${show(mean(b))}, diferença ${show(m)} (erro-padrão ${show(se)}, ${(m / se).toFixed(2)}) | ${a.map(show).join(' ')} | ${b.map(show).join(' ')}`);
  }
}
