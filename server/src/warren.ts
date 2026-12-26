/**
 * Um abrigo deixa os pequenos viver entre caçadores? Uma linha de JSON por ilha. Uso: warren [semente] [anos] [braço]
 *   braço: «abrigo» (a regra); «marca» (a mesma ilha, com as mesmas raízes, garras, tocas e sentidos, mas uma toca é só um buraco no chão: não
 *   esconde, não protege, não aquece, e também não tapa a vista nem impede de comer); ou «sem» (a ilha de sempre).
 * Com uma pasta em vez da semente, junta o que lá estiver e compara os braços, semente a semente. Conta do ano 16 em diante.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { DAY, YEAR } from './engine/config.ts';
import { partOf } from './engine/burrows.ts';
import { G } from './engine/genome.ts';
import { World } from './engine/world.ts';
import { waysOfLife } from './ways.ts';

/** Um corpo pequeno: o gene do tamanho no terço de baixo. */
const SMALL = 1 / 3;
const [what = '1191', years = '25', arm = 'abrigo'] = process.argv.slice(2), mean = (v: number[]) => v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0;
if (Number.isInteger(+what)) run(+what, +years); else table(what);

function run(seed: number, years: number): void {
  if (!['abrigo', 'marca', 'sem'].includes(arm)) throw new Error(`braço desconhecido: ${arm}`);
  const w = new World(seed); if (arm !== 'sem') w.burrow(arm === 'marca');
  const late = Math.min(15, years / 2) * YEAR, day: Record<string, number[]> = {}, path: Record<string, number>[] = [], dead = { fome: 0, velhice: 0, predacao: 0 }, news: number[] = [], t0 = performance.now(); let roots = 0, all = 0;
  for (let t = 1; t <= years * YEAR; t++) {
    w.step();
    for (const e of w.events) { if (e.type === 'toca antiga') news.push(+e.data.anos!); if (e.type === 'ano' && t > late) { for (const k of Object.keys(dead) as (keyof typeof dead)[]) dead[k] += +(e.data[k] ?? 0)!; if (w.burrows) { roots += w.burrows.last!.dug[0]; all += w.burrows.last!.dug[1]; } } }
    w.events.length = 0; if (t % DAY) continue;
    const c = w.creatures, part = (of: (x: typeof c[number]) => boolean) => c.filter(of).length / (c.length || 1), holes = w.burrows?.holes ?? [];
    const now: Record<string, number> = {
      pequenos: part((x) => x.genome[G.size]! < SMALL), habitantes: c.length, modos: waysOfLife(c), especies: [...w.species.values()].filter((s) => s.recognised).length, cacadores: part((x) => x.genome[G.diet]! > 0.45), nadadores: part((x) => x.genome[G.aqua]! > 0.6),
      escavar: mean(c.map((x) => x.genome[G.dig]!)), tamanho: mean(c.map((x) => x.genome[G.size]!)), numaToca: part((x) => x.den > 0), dormem: partOf(w.burrows?.slept ?? null) ?? partOf(w.burrows?.last?.slept ?? null) ?? 0, tocas: holes.length, idadeTocas: mean(holes.map((h) => (t - h.born) / YEAR)),
    };
    if (t % YEAR === 0) path.push(now); if (t > late) for (const [k, v] of Object.entries(now)) (day[k] ??= []).push(v);
  }
  const span = years - late / YEAR; console.log(JSON.stringify({ seed, arm, ms: (performance.now() - t0) / (years * YEAR), ...Object.fromEntries(Object.entries(day).map(([k, v]) => [k, mean(v)])), presas: dead.predacao / span, presasPorCabeca: dead.predacao / span / mean(day.habitantes!), raizes: all ? roots / all : 0, noticias: news, caminho: path }));
}
function table(dir: string): void {
  type Row = Record<string, number> & { seed: number; arm: string };
  const rows = readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) as unknown as Row), of = (s: number, a: string) => rows.find((r) => r.seed === s && r.arm === a), show = (v: number) => v.toFixed(3);
  for (const [one, two] of [['abrigo', 'marca'], ['abrigo', 'sem']] as const) {
    const seeds = [...new Set(rows.map((r) => r.seed))].filter((s) => of(s, one) && of(s, two)); if (seeds.length < 2) continue;
    for (const k of ['pequenos', 'habitantes', 'modos', 'especies', 'cacadores', 'nadadores', 'escavar', 'tamanho', 'numaToca', 'dormem', 'tocas', 'idadeTocas', 'presas', 'presasPorCabeca', 'raizes', 'ms']) {
      const a = seeds.map((s) => of(s, one)![k] ?? 0), b = seeds.map((s) => of(s, two)![k] ?? 0), d = a.map((v, i) => v - b[i]!), m = mean(d), se = Math.sqrt(d.reduce((s, x) => s + (x - m) ** 2, 0) / (d.length - 1) / d.length);
      console.log(`${k}: ${one} ${show(mean(a))}, ${two} ${show(mean(b))}, diferença ${show(m)} (erro-padrão ${show(se)}, ${(m / se).toFixed(2)}) | ${a.map(show).join(' ')} | ${b.map(show).join(' ')}`);
    }
    console.log('');
  }
}
