/**
 * Se a vida começar no mar, é a seleção que a põe em terra, ou o acaso? Uma linha de JSON por ilha. Uso: landfall [semente] [anos] [braço]
 *   braço: «patas» (a regra) ou «dormentes» (a mesma ilha, em que o gene muda e se vê mas não faz nada: todos andam em terra como se não o tivessem).
 * Com uma pasta em vez da semente, junta o que lá estiver e compara os braços, semente a semente. Conta do ano 16 em diante.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { DAY, YEAR } from './engine/config.ts';
import { G } from './engine/genome.ts';
import { World } from './engine/world.ts';
import { waysOfLife } from './ways.ts';

const [what = '1351', years = '25', arm = 'patas'] = process.argv.slice(2), mean = (v: number[]) => v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0;
const NEWS = ['terra firme', 'das árvores', 'de volta ao mar', 'jangada'], MEASURES = ['patas', 'patasTerra', 'patasMar', 'terra', 'nadar', 'habitantes', 'especies', 'modos', 'deTerra', 'regressadas', 'dasArvores', 'algas', 'ms'];
if (Number.isInteger(+what)) run(+what, +years); else table(what);

function run(seed: number, years: number): void {
  if (!['patas', 'dormentes'].includes(arm)) throw new Error(`braço desconhecido: ${arm}`);
  const w = new World(seed, true, 2); w.climate = { force: 0.6, years: 0, told: false }; w.weight = w.slips = true; w.spring(); w.legsNumb = arm === 'dormentes';
  const from = years > 15 ? 15 : Math.floor(years / 2), day: Record<string, number[]> = {}, path: Record<string, number>[] = [], news: [string, number][] = [], back = new Set<string>(), t0 = performance.now(), shoal = w.terrain.shallow.length;
  let took: number | null = null;
  for (let t = 1; t <= years * YEAR; t++) {
    w.step(); for (const e of w.events) if (NEWS.includes(e.type)) news.push([e.type === 'jangada' ? `jangada de ${e.data.modo}` : e.type, +(t / YEAR).toFixed(2)]); w.events.length = 0;
    if (t % DAY) continue; const c = w.creatures, legs = (v: typeof c) => mean(v.map((x) => x.genome[G.legs]!)), dry = c.filter((x) => !w['bathing'](x)), wet = c.filter((x) => w['bathing'](x)), kinds = [...w.species.values()].filter((s) => s.recognised);
    if (took === null && c.length >= 60 && c.some((x) => x.gen > 3)) took = +(t / YEAR).toFixed(2);
    // Voltou ao mar quem descende de uma espécie de terra com patas, e vive na água há um ano com metade delas ou menos.
    for (const s of kinds) if ((s.back ?? 0) >= 12) back.add(s.name);
    const now: Record<string, number> = { patas: legs(c), patasTerra: legs(dry), patasMar: legs(wet), terra: c.length ? dry.length / c.length : 0, nadar: mean(c.map((x) => x.genome[G.aqua]!)), habitantes: c.length, especies: kinds.length, modos: waysOfLife(c), deTerra: kinds.filter((s) => (s.ashore ?? 0) >= 12).length, regressadas: kinds.filter((s) => (s.back ?? 0) >= 12).length, dasArvores: mean(c.filter((x) => x.basket[1] > 0).map((x) => x.basket[0] / x.basket[1])), algas: w.brine!.algae.reduce((a, b) => a + b, 0) / shoal };
    if (t % YEAR === 0) path.push(Object.fromEntries(Object.entries({ ...now, tentativas: w.brine!.tries }).map(([k, v]) => [k, +v.toFixed(3)]))); if (t > from * YEAR) for (const [k, v] of Object.entries(now)) (day[k] ??= []).push(v);
  }
  console.log(JSON.stringify({ seed, arm, ms: (performance.now() - t0) / (years * YEAR), pegou: took, tentativas: w.brine!.tries, ...Object.fromEntries(Object.entries(day).map(([k, v]) => [k, mean(v)])), voltaram: [...back], noticias: news, caminho: path }));
}
function table(dir: string): void {
  type Row = Record<string, number> & { seed: number; arm: string; pegou: number | null; voltaram: string[]; noticias: [string, number][] };
  const rows = readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) as unknown as Row), of = (s: number, a: string) => rows.find((r) => r.seed === s && r.arm === a), show = (v: number) => v.toFixed(3);
  const seeds = [...new Set(rows.map((r) => r.seed))].filter((s) => of(s, 'patas') && of(s, 'dormentes'));
  for (const k of MEASURES) {
    const a = seeds.map((s) => of(s, 'patas')![k]!), b = seeds.map((s) => of(s, 'dormentes')![k]!), d = a.map((v, i) => v - b[i]!), m = mean(d), se = Math.sqrt(d.reduce((s, x) => s + (x - m) ** 2, 0) / (d.length - 1) / d.length);
    console.log(`${k}: patas ${show(mean(a))}, dormentes ${show(mean(b))}, diferença ${show(m)} (erro-padrão ${show(se)}, ${(m / se).toFixed(2)}) | ${a.map(show).join(' ')} | ${b.map(show).join(' ')}`);
  }
  for (const r of rows) console.log(r.seed, r.arm, `pegou no ano ${r.pegou ?? 'nunca'}, ao ${r.tentativas}.º antepassado | voltaram ao mar: ${r.voltaram.length} | notícias:`, r.noticias.map(([k, t]) => `${k} ${t}`).join(', ') || '-');
}
