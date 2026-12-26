/**
 * Se todos começarem com o mesmo corpo, há no fim tantos modos de vida? Uma linha de JSON por ilha. Uso: firsts [semente] [anos] [braço]
 *   braço: «iguais» (a regra) ou «sorte» (a mesma ilha, em que o corpo de quem nasce do nada é ao acaso).
 * Com uma pasta em vez da semente, junta o que lá estiver e compara os braços, semente a semente. Conta do ano 16 em diante.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { DAY, YEAR } from './engine/config.ts';
import { G } from './engine/genome.ts';
import { UNLIKE } from './engine/origin.ts';
import { World } from './engine/world.ts';
import { waysOfLife } from './ways.ts';

const [what = '1311', years = '25', arm = 'iguais'] = process.argv.slice(2), mean = (v: number[]) => v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0;
if (Number.isInteger(+what)) run(+what, +years); else table(what);

function run(seed: number, years: number): void {
  if (!['iguais', 'sorte'].includes(arm)) throw new Error(`braço desconhecido: ${arm}`);
  const w = new World(seed, true, 2); w.climate = { force: 0.6, years: 0, told: false }; w.weight = w.slips = true; if (arm === 'iguais') w.level();
  // Só para contar: sem recomeçar a contagem quando há uma Eva, as casas dizem de quantos bichos sem mãe descendem os vivos. As jangadas contam como um cada. Não gasta dados.
  w['lookForEve'] = () => {};
  const from = years > 15 ? 15 : Math.floor(years / 2), day: Record<string, number[]> = {}, path: Record<string, number>[] = [], first: Record<string, number> = {}, news: [string, number][] = [], t0 = performance.now();
  for (let t = 1; t <= years * YEAR; t++) {
    w.step(); for (const e of w.events) if (e.type === 'já diferentes' || e.type === 'jangada') news.push([e.type === 'jangada' ? String(e.data.modo) : `${e.data.nada ? 'nada ' : ''}${e.data.grande ? 'grande ' : ''}${e.data.carne ? 'carne' : ''}`.trim(), +(t / YEAR).toFixed(2)]);
    w.events.length = 0; if (t % DAY) continue;
    const c = w.creatures, part = (gene: number, over: number) => c.length ? c.filter((x) => x.genome[gene]! > over).length / c.length : 0;
    const now: Record<string, number> = { modos: waysOfLife(c), habitantes: c.length, especies: [...w.species.values()].filter((s) => s.recognised).length, nadam: part(G.aqua, UNLIKE.swim), grandes: part(G.size, UNLIKE.large), carne: part(G.diet, UNLIKE.meat), familias: new Set(c.map((x) => x.house)).size };
    for (let k = 1; k <= 3; k++) if (now.modos! >= k) first[k] ??= +(t / YEAR).toFixed(2);
    if (t % YEAR === 0) path.push({ ...now, doNada: w.year.spontaneous }); if (t > from * YEAR) for (const [k, v] of Object.entries(now)) (day[k] ??= []).push(v);
  }
  console.log(JSON.stringify({ seed, arm, ms: (performance.now() - t0) / (years * YEAR), ...Object.fromEntries(Object.entries(day).map(([k, v]) => [k, mean(v)])), primeiro: first, noticias: news, caminho: path }));
}
function table(dir: string): void {
  type Row = Record<string, number> & { seed: number; arm: string; primeiro: Record<string, number>; noticias: [string, number][] };
  const rows = readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) as unknown as Row), of = (s: number, a: string) => rows.find((r) => r.seed === s && r.arm === a), show = (v: number) => v.toFixed(3);
  const seeds = [...new Set(rows.map((r) => r.seed))].filter((s) => of(s, 'iguais') && of(s, 'sorte'));
  for (const k of ['modos', 'habitantes', 'especies', 'nadam', 'grandes', 'carne', 'familias', 'ms']) {
    const a = seeds.map((s) => of(s, 'iguais')![k]!), b = seeds.map((s) => of(s, 'sorte')![k]!), d = a.map((v, i) => v - b[i]!), m = mean(d), se = Math.sqrt(d.reduce((s, x) => s + (x - m) ** 2, 0) / (d.length - 1) / d.length);
    console.log(`${k}: iguais ${show(mean(a))}, sorte ${show(mean(b))}, diferença ${show(m)} (erro-padrão ${show(se)}, ${(m / se).toFixed(2)}) | ${a.map(show).join(' ')} | ${b.map(show).join(' ')}`);
  }
  for (const r of rows) console.log(r.seed, r.arm, 'primeiro ano com 1, 2 e 3 modos:', [1, 2, 3].map((k) => r.primeiro[k] ?? '-').join(' '), '| notícias:', r.noticias.map(([k, t]) => `${k} ${t}`).join(', ') || '-');
}
