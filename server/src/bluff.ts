/**
 * Mostrar-se maior faz os outros afastarem-se? Uma linha de JSON por ilha. Uso: bluff [semente] [anos] [braço]
 *   braço: «vista» (a regra) ou «invisivel» (a juba custa o mesmo, mas todos veem o tamanho verdadeiro).
 * Com uma pasta em vez da semente, junta o que lá estiver e compara os braços, semente a semente. Contam os últimos dez anos.
 *
 * A primeira vez que um bicho vê outro como vizinho mais próximo, sem ser da família, mede-se durante um segundo, ou até à primeira dentada, quanto
 * anda para longe dele, em partes da sua velocidade máxima. O recuo é essa medida com quem estava eriçado, menos a mesma com quem não estava.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { DAY, YEAR } from './engine/config.ts';
import { swollen } from './engine/display.ts';
import { G } from './engine/genome.ts';
import { family, World, type Creature } from './engine/world.ts';

const [what = '1711', years = '25', arm = 'vista'] = process.argv.slice(2), WATCH = 30, LATE = 10, ARMS = ['vista', 'invisivel'];
/** Conta como eriçado quem cresce à vista pelo menos isto, e como normal quem cresce menos do que isto. Entre os dois não conta. */
const PUFFED = 0.1, FLAT = 0.02;
/** A juba de todos os que nascem do nada, nos dois braços: a pergunta é o que fazem os outros, e não se a juba aparece. */
const BORN = 0.5;
/** Encontros de cada lado sem os quais uma ilha não conta, e o limite em erros-padrão para cinco pares. */
const LEAST = 200, LIMIT = 2.78, PAIRS = 5;
const mean = (v: number[]) => v.length ? v.reduce((a, b) => a + b, 0) / v.length : NaN;
if (Number.isInteger(+what)) run(+what, +years); else table(what);

interface Watch { c: Creature; o: Creature; x: number; y: number; ux: number; uy: number; from: number; puffed: boolean; larger: boolean }
function run(seed: number, years: number): void {
  if (!ARMS.includes(arm)) throw new Error(`braço desconhecido: ${arm}`);
  const w = new World(seed, true, 2), late = Math.max(0, years - LATE) * YEAR, t0 = performance.now(); w.climate = { force: 0.6, years: 0, told: false }; w.weight = w.slips = w.breath = w.breathMutates = true; w.hive(); w.irrigate(); w.deepen(); w.swallow(); w.gale(); w.acquaint(); w.level(); w.thrift(); w.alone = true; w.flaunt(arm === 'invisivel');
  const spawn = w.spawn.bind(w); w.spawn = (g, x, y, parent, ...rest) => { if (!parent) { g = g.slice(); g[G.mane] = BORN; } return spawn(g, x, y, parent, ...rest); };
  const known = new Map<number, Set<number>>(), watching = new Map<number, Watch>(), away = { puffed: [0, 0], flat: [0, 0], puffedLarger: [0, 0], flatLarger: [0, 0] }, bites = { puffed: 0, flat: 0 }, dead: Record<string, number> = {}, day: Record<string, number[]> = {}, add = (k: string, v: number) => (day[k] ??= []).push(v); let news: number | null = null;
  const close = (v: Watch) => {
    watching.delete(v.c.id); const t = w.tick - v.from; if (t < 1) return; const far = ((v.c.x - v.x) * v.ux + (v.c.y - v.y) * v.uy) / (t * v.c.vmax);
    for (const k of [v.puffed ? 'puffed' : 'flat', ...(v.larger ? [v.puffed ? 'puffedLarger' : 'flatLarger'] : [])] as (keyof typeof away)[]) { away[k][0]! += far; away[k][1]!++; }
  };
  w.bitten = (c, by) => {
    const v = watching.get(c.id), u = watching.get(by.id); if (v) close(v); if (u && u.o === c) { bites[u.puffed ? 'puffed' : 'flat']++; close(u); }
  };
  w.met = (c, o) => {
    if (w.tick <= late || !o || family(c, o)) return; let before = known.get(c.id); if (!before) known.set(c.id, before = new Set()); if (before.has(o.id)) return; before.add(o.id); if (watching.has(c.id)) return;
    const d = Math.hypot(c.x - o.x, c.y - o.y), up = swollen(o.genome[G.mane]!, o.out[4]!); if (d < c.r + o.r + 15 || up >= FLAT && up < PUFFED) return;
    watching.set(c.id, { c, o, x: c.x, y: c.y, ux: (c.x - o.x) / d, uy: (c.y - o.y) / d, from: w.tick, puffed: up >= PUFFED, larger: c.r > o.r });
  };
  for (let t = 1; t <= years * YEAR; t++) {
    w.step(); for (const e of w.events) { if (e.type === 'pareceu maior') news = +(t / YEAR).toFixed(2); if (e.type === 'ano' && t > late) for (const k of ['fome', 'velhice', 'predacao']) dead[k] = (dead[k] ?? 0) + +(e.data[k] ?? 0)!; } w.events.length = 0;
    for (const v of [...watching.values()]) if (w.tick - v.from >= WATCH || !w.byId.has(v.c.id)) close(v);
    if (t % DAY) continue; for (const id of known.keys()) if (!w.byId.has(id)) known.delete(id);
    if (t <= late) continue; const all = w.creatures; add('habitantes', all.length); if (!all.length) continue;
    add('juba', mean(all.map((c) => c.genome[G.mane]!))); add('mostram', mean(all.map((c) => Math.max(0, c.out[4]!)))); add('cresce', mean(all.map((c) => swollen(c.genome[G.mane]!, c.out[4]!))));
  }
  const of = ([sum, n]: number[]) => sum! / n!;
  console.log(JSON.stringify({ seed, arm, recuo: of(away.puffed) - of(away.flat), ericado: of(away.puffed), normal: of(away.flat), vezes: [away.puffed[1], away.flat[1]], recuoMaiores: of(away.puffedLarger) - of(away.flatLarger), vezesMaiores: [away.puffedLarger[1], away.flatLarger[1]], mordidos: bites.puffed / away.puffed[1]! - bites.flat / away.flat[1]!, ...Object.fromEntries(Object.entries(day).map(([k, v]) => [k, mean(v)])), mortos: dead, noticia: news, ms: (performance.now() - t0) / (years * YEAR) }));
}
function table(dir: string): void {
  type Row = Record<string, number> & { seed: number; arm: string; vezes: [number, number]; mortos: unknown; noticia: number | null };
  const rows = readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) as Row), of = (s: number, a: string) => rows.find((r) => r.seed === s && r.arm === a), show = (v: number) => (v ?? NaN).toFixed(4);
  for (const r of rows) console.log(r.seed, r.arm, 'encontros', r.vezes.join(' e '), 'notícia', r.noticia, 'mortos', JSON.stringify(r.mortos));
  const pairs = [...new Set(rows.map((r) => r.seed))].map((s) => [of(s, 'vista'), of(s, 'invisivel')] as const).filter((p): p is readonly [Row, Row] => !!p[0] && !!p[1]), full = pairs.filter((p) => p.every((r) => Math.min(...r.vezes) >= LEAST));
  for (const k of ['recuo', 'ericado', 'normal', 'recuoMaiores', 'mordidos', 'juba', 'mostram', 'cresce', 'habitantes', 'ms']) {
    const used = k === 'recuo' ? full : pairs, a = used.map((p) => p[0][k]!), b = used.map((p) => p[1][k]!), d = a.map((x, i) => x - b[i]!), m = mean(d), se = Math.sqrt(d.reduce((s, x) => s + (x - m) ** 2, 0) / (d.length - 1) / d.length);
    console.log(`${k}: vista ${show(mean(a))}, invisível ${show(mean(b))}, diferença ${show(m)} (erro-padrão ${show(se)}, ${(m / se).toFixed(2)}) por semente ${d.map(show).join(' ')} | ${a.map(show).join(' ')} | ${b.map(show).join(' ')}`);
    if (k === 'recuo') console.log(`  → ${used.length} pares: ${used.length < PAIRS || !(Math.abs(m / se) > LIMIT) ? 'não sei' : m > 0 ? 'sim' : 'ao contrário'}`);
  }
}
