/**
 * As marés apressam a saída do mar? Uma linha de JSON por ilha. Uso: ebbtide [semente] [anos] [braço]
 *   braço: «mares» (duas por dia) ou «parado» (a mesma ilha sem elas).
 * Com uma pasta em vez da semente, junta o que lá estiver e compara os braços, semente a semente. Conta do ano 4 em diante.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { DAY, YEAR } from './engine/config.ts';
import { G } from './engine/genome.ts';
import { World } from './engine/world.ts';

const [what = '1661', years = '10', arm = 'mares'] = process.argv.slice(2), mean = (v: number[]) => v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0;
if (Number.isInteger(+what)) run(+what, +years); else table(what);

function run(seed: number, years: number): void {
  if (!['mares', 'parado'].includes(arm)) throw new Error(`braço desconhecido: ${arm}`);
  const w = new World(seed, true, 2); w.climate = { force: 0.6, years: 0, told: false }; w.weight = w.slips = true; w.spring(); if (arm === 'mares') w.swash();
  const day: Record<string, number[]> = {}, path: number[] = [], t0 = performance.now(), from = years > 3 ? 3 : 0; let took: number | null = null, ashore: number | null = null;
  for (let t = 1; t <= years * YEAR; t++) {
    w.step(); for (const e of w.events) if (e.type === 'terra firme') ashore ??= +(t / YEAR).toFixed(2); w.events.length = 0;
    // De 150 em 150 instantes, para apanhar a maré em todas as alturas.
    if (t % (DAY / 8)) continue; const c = w.creatures, legs = mean(c.map((x) => x.genome[G.legs]!)); if (took === null && c.length >= 60 && c.some((x) => x.gen > 3)) took = +(t / YEAR).toFixed(2); if (t % YEAR === 0) path.push(+legs.toFixed(3));
    if (t > from * YEAR) for (const [k, v] of Object.entries({ patas: legs, terra: c.length ? c.filter((x) => !w['bathing'](x)).length / c.length : 0, habitantes: c.length, nadar: mean(c.map((x) => x.genome[G.aqua]!)) })) (day[k] ??= []).push(v);
  }
  console.log(JSON.stringify({ seed, arm, ms: (performance.now() - t0) / (years * YEAR), pegou: took, terraFirme: ashore, tentativas: w.brine!.tries, ...Object.fromEntries(Object.entries(day).map(([k, v]) => [k, mean(v)])), caminho: path }));
}
function table(dir: string): void {
  type Row = Record<string, number> & { seed: number; arm: string; caminho: number[] };
  const rows = readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) as unknown as Row), of = (s: number, a: string) => rows.find((r) => r.seed === s && r.arm === a)!, show = (v: number) => v.toFixed(3);
  const seeds = [...new Set(rows.map((r) => r.seed))].filter((s) => of(s, 'mares') && of(s, 'parado')); if (seeds.length < 2) return;
  for (const k of ['patas', 'terra', 'habitantes', 'nadar', 'ms']) {
    const a = seeds.map((s) => of(s, 'mares')[k]!), b = seeds.map((s) => of(s, 'parado')[k]!), d = a.map((v, i) => v - b[i]!), m = mean(d), se = Math.sqrt(d.reduce((s, x) => s + (x - m) ** 2, 0) / (d.length - 1) / d.length);
    console.log(`${k}: marés ${show(mean(a))}, parado ${show(mean(b))}, diferença ${show(m)} (erro-padrão ${show(se)}, ${(m / se).toFixed(2)}) | ${a.map(show).join(' ')} | ${b.map(show).join(' ')}`);
  }
  for (const r of rows) console.log(r.seed, r.arm, `pegou ${r.pegou}, terra firme ${r.terraFirme}, antepassado ${r.tentativas} | patas por ano ${r.caminho.join(' ')}`);
}
