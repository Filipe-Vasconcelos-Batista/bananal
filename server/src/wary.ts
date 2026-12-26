/**
 * Há medo antes do mal? Uma linha de JSON por ilha. Uso: wary [semente] [anos] [braço]
 *   braço: «certo»; «baralhado» (a opinião que cada um sente é a de outra cor) ou «sem» (a ilha de sempre, sem encontros).
 * Com uma pasta em vez da semente, junta o que lá estiver e compara «certo» com «baralhado», semente a semente.
 *
 * Só contam bichos que já foram mordidos. A primeira vez que um deles vê, como vizinho mais próximo, alguém de outra espécie que nunca o mordeu,
 * mede-se durante um segundo, ou até à primeira dentada, quanto anda para longe dele, em partes da sua velocidade máxima. E compara-se
 * quem tem uma cor que já o mordeu com quem tem outra cor.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { DAY, YEAR } from './engine/config.ts';
import { NEAR } from './engine/encounters.ts';
import { G } from './engine/genome.ts';
import { FAMILIES, familyOf } from './engine/insects.ts';
import { wayOf, World, type Creature } from './engine/world.ts';

const [what = '1031', years = '25', arm = 'certo'] = process.argv.slice(2), WATCH = 30, LATE = 10;
/** Menos encontros do que isto num dos lados não chegam para uma ilha contar. */
const LEAST = 200;
/** Limite de 95% dos dois lados, por número de pares. */
const LIMIT = [NaN, NaN, 12.71, 4.3, 3.18, 2.78];
if (Number.isInteger(+what)) run(+what, +years); else table(what);

interface Watch { c: Creature; o: Creature; x: number; y: number; ux: number; uy: number; from: number; bad: boolean; hurt: boolean }
function run(seed: number, years: number): void {
  if (!['certo', 'baralhado', 'sem'].includes(arm)) throw new Error(`braço desconhecido: ${arm}`);
  const w = new World(seed), late = Math.max(0, years - LATE) * YEAR; if (arm !== 'sem') w.acquaint();
  // Cada um sente sempre a opinião de uma mesma cor trocada, nunca a certa.
  if (arm === 'baralhado') w.regard = (c, f) => c.memory.views[(f + 1 + c.id % (FAMILIES - 1)) % FAMILIES]!;
  const foes = new Map<number, { ids: Set<number>; colours: Set<number> }>(), known = new Map<number, Set<number>>(), watching = new Map<number, Watch>();
  const sum = { bad: 0, nBad: 0, other: 0, nOther: 0, hurtBad: 0, hurtOther: 0 }, seen = { all: 0, some: 0, stranger: 0 }, days = { n: 0, pop: 0, all: 0, species: 0, ways: [0, 0, 0], wise: 0 }, news = { evitam: 0, deixam: 0 }, dead = { fome: 0, velhice: 0, predacao: 0 };
  const close = (v: Watch) => {
    watching.delete(v.c.id); const t = w.tick - v.from; if (t < 1) return;
    const away = ((v.c.x - v.x) * v.ux + (v.c.y - v.y) * v.uy) / (t * v.c.vmax);
    if (v.bad) { sum.bad += away; sum.nBad++; if (v.hurt) sum.hurtBad++; } else { sum.other += away; sum.nOther++; if (v.hurt) sum.hurtOther++; }
  };
  w.bitten = (c, by) => {
    let f = foes.get(c.id); if (!f) foes.set(c.id, f = { ids: new Set(), colours: new Set() }); f.ids.add(by.id); f.colours.add(familyOf(by.genome[G.hue]!));
    const v = watching.get(c.id); if (v) { v.hurt = true; close(v); }
  };
  w.met = (c, o) => {
    if (w.tick <= late) return; seen.all++; if (o) { seen.some++; if (o.species !== c.species) seen.stranger++; }
    if (!o || o.species === c.species) return; let before = known.get(c.id); if (!before) known.set(c.id, before = new Set()); if (before.has(o.id)) return; before.add(o.id); if (watching.has(c.id)) return;
    const f = foes.get(c.id), d = Math.hypot(c.x - o.x, c.y - o.y); if (!f || f.ids.has(o.id) || d < c.r + o.r + 15) return;
    watching.set(c.id, { c, o, x: c.x, y: c.y, ux: (c.x - o.x) / d, uy: (c.y - o.y) / d, from: w.tick, bad: f.colours.has(familyOf(o.genome[G.hue]!)), hurt: false });
  };
  for (let t = 1; t <= years * YEAR; t++) {
    w.step();
    for (const e of w.events) if (e.type === 'ano') for (const k of Object.keys(dead) as (keyof typeof dead)[]) dead[k] += +(e.data[k] ?? 0)!; else if (e.type === 'evitam-se') news.evitam++; else if (e.type === 'já não se evitam') news.deixam++;
    w.events.length = 0;
    for (const v of [...watching.values()]) if (w.tick - v.from >= WATCH || !w.byId.has(v.c.id)) close(v);
    if (t % DAY) continue;
    for (const m of [foes, known]) for (const id of m.keys()) if (!w.byId.has(id)) m.delete(id);
    if (t <= 3 * YEAR) continue;
    const n = [0, 0, 0]; for (const c of w.creatures) { n[wayOf(c.genome)]!++; if (c.memory.views.some((v) => v < -0.1)) days.wise++; } const ok = [n[0]! >= 5, n[1]! >= 15, n[2]! >= 15];
    days.n++; days.pop += w.creatures.length; ok.forEach((x, k) => { if (x) days.ways[k]!++; }); if (ok.every((x) => x)) days.all++; for (const s of w.species.values()) if (s.recognised) days.species++;
  }
  console.log(JSON.stringify({ seed, arm, perto: NEAR, mordeu: sum.bad / sum.nBad, naoMordeu: sum.other / sum.nOther, vezes: [sum.nBad, sum.nOther], medo: sum.bad / sum.nBad - sum.other / sum.nOther, dentada: [sum.hurtBad / sum.nBad, sum.hurtOther / sum.nOther],
    outra: seen.stranger / seen.some, ve: seen.some / seen.all, escaldados: days.wise / days.pop, pop: days.pop / days.n, especies: days.species / days.n, convivem: days.all / days.n, cacadores: days.ways[0]! / days.n, nadadores: days.ways[1]! / days.n, terrestres: days.ways[2]! / days.n, mortos: dead, noticias: news }));
}
function table(dir: string): void {
  type Row = Record<string, number> & { seed: number; arm: string; vezes: [number, number] };
  const mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length, show = (v: number) => v.toFixed(4);
  const rows = readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) as Row), of = (seed: number, a: string) => rows.find((r) => r.seed === seed && r.arm === a);
  const pairs = [...new Set(rows.map((r) => r.seed))].map((s) => [of(s, 'certo'), of(s, 'baralhado')] as const).filter((p): p is readonly [Row, Row] => !!p[0] && !!p[1]), full = pairs.filter((p) => p.every((r) => Math.min(...r.vezes) >= LEAST));
  for (const r of rows) console.log(r.seed, r.arm, 'encontros', r.vezes.join(' e '), JSON.stringify(r.noticias), 'mortos', JSON.stringify(r.mortos));
  for (const k of ['medo', 'mordeu', 'naoMordeu', 'outra', 've', 'escaldados', 'pop', 'especies', 'convivem', 'cacadores', 'nadadores', 'terrestres']) {
    const used = ['medo', 'mordeu', 'naoMordeu'].includes(k) ? full : pairs, a = used.map((p) => p[0][k]!), b = used.map((p) => p[1][k]!), d = a.map((x, i) => x - b[i]!), m = mean(d), se = Math.sqrt(d.reduce((s, x) => s + (x - m) ** 2, 0) / (d.length - 1) / d.length);
    console.log(`${k}: certo ${show(mean(a))}, baralhado ${show(mean(b))}, diferença ${show(m)} (erro-padrão ${show(se)}, ${(m / se).toFixed(2)}) por semente ${d.map(show).join(' ')}`);
    if (k === 'medo') console.log(`  → ${used.length} pares: ${Math.abs(m / se) < (LIMIT[used.length] ?? NaN) || used.length < 3 ? 'não sei' : m > 0 ? 'sim' : 'ao contrário'}`);
  }
}
