/**
 * A forma do corpo ajusta-se ao sítio onde se vive? Uma linha de JSON por ilha. Uso: silhouettes [semente] [anos] [braço]
 *   braço: «certo» (a regra), «trocado» (os mesmos genes, mas cada um vive toda a vida com a física de outro à sorte) ou «sem» (sem a regra, só para medir o custo).
 * Com uma pasta em vez da semente, junta o que lá estiver e compara os braços, semente a semente. Conta do ano 16 em diante, ou da segunda metade se forem menos anos.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { DAY, YEAR } from './engine/config.ts';
import { buildOf, describe, meanShape, shapeOf } from './engine/shape.ts';
import { World, type Creature } from './engine/world.ts';
import { waysOfLife } from './ways.ts';

/** De quantos em quantos instantes se vê onde está cada um, quantas vezes é preciso tê-lo visto, e a parte delas a partir da qual vive na água. */
const LOOK = 97, SEEN = 10, LIVES = 0.5;
/** Bichos por dia, em média, em cada meio, sem os quais um par não conta, e o limite em erros-padrão para cinco pares. */
const LEAST = 10, LIMIT = 2.78, PAIRS = 5, ARMS = ['certo', 'trocado', 'sem'] as const;
const [what = '1811', years = '25', arm = 'certo'] = process.argv.slice(2), mean = (v: number[]) => v.length ? v.reduce((a, b) => a + b, 0) / v.length : NaN;
if (Number.isInteger(+what)) run(+what, +years); else table(what);

function run(seed: number, years: number): void {
  if (!ARMS.includes(arm as typeof ARMS[number])) throw new Error(`braço desconhecido: ${arm}`);
  const w = new World(seed, true, 2); w.weight = w.slips = true; w.deepen(); w.float(); w.warm(); if (arm !== 'sem') w.sculpt(arm === 'trocado');
  const from = (years > 15 ? 15 : Math.floor(years / 2)) * YEAR, where = new WeakMap<Creature, [wet: number, all: number]>(), path: (number | null)[][] = [], day: Record<string, number[]> = {}, t0 = performance.now(); let news: [number, string] | null = null, rafts = 0;
  /** por meio, terra e água: quantos se viram, e a soma do que deslizam, dos cinco genes, do que viram e do que guardam calor */
  const sums = [0, 1].map(() => new Array<number>(9).fill(0)), now = [0, 1].map(() => new Array<number>(9).fill(0));
  for (let t = 1; t <= years * YEAR; t++) {
    w.step(); for (const e of w.events) { if (e.type === 'silhueta') news = [+(t / YEAR).toFixed(2), String(e.data.forma)]; if (e.type === 'jangada') rafts++; } w.events.length = 0;
    if (t % LOOK === 0) for (const c of w.creatures) { let k = where.get(c); if (!k) where.set(c, k = [0, 0]); k[1]++; if (w['bathing'](c)) k[0]++; }
    if (t % DAY) continue;
    for (const c of w.creatures) {
      const k = where.get(c); if (!k || k[1] < SEEN) continue; const s = shapeOf(c.genome), b = buildOf(s), to = +(k[0] / k[1] > LIVES), v = [1, b.glide, ...s, b.turn, b.keep];
      v.forEach((x, i) => { now[to]![i]! += x; if (t > from) sums[to]![i]! += x; });
    }
    if (t > from) for (const [k, v] of Object.entries({ habitantes: w.creatures.length, especies: [...w.species.values()].filter((s) => s.recognised).length, modos: waysOfLife(w.creatures) })) (day[k] ??= []).push(v);
    if (t % YEAR === 0) { path.push([w.creatures.length, ...now.flatMap((n) => [Math.round(n[0]! / (YEAR / DAY)), n[0] ? +(n[1]! / n[0]!).toFixed(3) : null])]); for (const n of now) n.fill(0); }
  }
  const at = (m: number, i: number) => sums[m]![0] ? sums[m]![i]! / sums[m]![0]! : null, gap = (i: number) => sums[0]![0] && sums[1]![0] ? at(1, i)! - at(0, i)! : null, days = years * YEAR / DAY - from / DAY;
  const kinds = [...w.species.values()].filter((s) => s.recognised).sort((a, b) => b.count - a.count).slice(0, 8).map((s) => { const l = w.creatures.filter((c) => c.species === s.id), m = meanShape(l); return [s.name, l.length, l.filter((c) => w['bathing'](c)).length, m.map((v) => +v.toFixed(2)), describe(m)]; });
  console.log(JSON.stringify({ seed, arm, ajuste: gap(1), naAgua: sums[1]![0]! / days, emTerra: sums[0]![0]! / days, deslizaAgua: at(1, 1), deslizaTerra: at(0, 1), comprido: gap(2), frente: gap(3), cauda: gap(4), barbatanas: gap(5), compridoAgua: at(1, 2), compridoTerra: at(0, 2), caudaAgua: at(1, 4), caudaTerra: at(0, 4), barbatanasAgua: at(1, 5), barbatanasTerra: at(0, 5), viraTerra: at(0, 7), guardaTerra: at(0, 8), ...Object.fromEntries(Object.entries(day).map(([k, v]) => [k, mean(v)])), jangadas: rafts, noticia: news, formas: kinds, caminho: path, ms: (performance.now() - t0) / (years * YEAR) }));
}
function table(dir: string): void {
  type Row = Record<string, number | null> & { seed: number; arm: string };
  const rows = readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) as Row), of = (s: number, a: string) => rows.find((r) => r.seed === s && r.arm === a), show = (v: number | null) => (v ?? NaN).toFixed(4);
  for (const r of rows) { console.log(r.seed, r.arm, 'jangadas', r.jangadas, 'notícia', JSON.stringify(r.noticia), 'habitantes, em terra e quanto deslizam, na água e quanto deslizam', JSON.stringify(r.caminho)); for (const k of r.formas as unknown as unknown[][]) console.log('   ', JSON.stringify(k)); }
  const pairs = [...new Set(rows.map((r) => r.seed))].map((s) => [of(s, 'certo'), of(s, 'trocado')] as const).filter((p): p is readonly [Row, Row] => !!p[0] && !!p[1]), full = pairs.filter((p) => p.every((r) => r.naAgua! >= LEAST && r.emTerra! >= LEAST));
  for (const k of ['ajuste', 'naAgua', 'emTerra', 'deslizaAgua', 'deslizaTerra', 'comprido', 'frente', 'cauda', 'barbatanas', 'compridoAgua', 'compridoTerra', 'caudaAgua', 'caudaTerra', 'barbatanasAgua', 'barbatanasTerra', 'viraTerra', 'guardaTerra', 'habitantes', 'especies', 'modos', 'ms']) {
    const used = (k === 'ajuste' ? full : pairs).filter((p) => p.every((r) => r[k] !== null)), a = used.map((p) => p[0][k]!), b = used.map((p) => p[1][k]!), d = a.map((x, i) => x - b[i]!), m = mean(d), se = Math.sqrt(d.reduce((s, x) => s + (x - m) ** 2, 0) / (d.length - 1) / d.length);
    console.log(`${k}: certo ${show(mean(a))}, trocado ${show(mean(b))}, diferença ${show(m)} (erro-padrão ${show(se)}, ${(m / se).toFixed(2)}) por semente ${d.map(show).join(' ')} | ${a.map(show).join(' ')} | ${b.map(show).join(' ')}`);
    if (k === 'ajuste') console.log(`  → ${used.length} pares: ${used.length < PAIRS || !(Math.abs(m / se) > LIMIT) ? 'não sei' : m > 0 ? 'sim' : 'ao contrário'}`);
  }
}
