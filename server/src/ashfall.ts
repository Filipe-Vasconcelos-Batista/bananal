/**
 * Depois de a cinza tapar o sol há mais espécies? Uma linha de JSON por ilha. Uso: ashfall [semente] [anos] [braço] [ano da erupção] [força]
 *   braço: «tapa» (a cinza chega ao céu: falta luz e arrefece) ou «limpo» (a mesma erupção, no mesmo sítio, com a mesma lava e a mesma cinza no chão, mas o céu fica limpo).
 * Com uma pasta em vez da semente, junta o que lá estiver e compara os braços, semente a semente.
 *
 * Até à erupção a ilha é a mesma nos dois braços, bicho a bicho. Não há mais nenhum vulcão, nem este torna a acordar.
 * A medida: quantas espécies com nome há vivas, vistas uma vez por dia nos últimos cinco anos.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { DAY, YEAR } from './engine/config.ts';
import type { Crater } from './engine/craters.ts';
import { RAIN } from './engine/rain.ts';
import { World } from './engine/world.ts';

const [what = '2101', years = '30', arm = 'tapa', bursts = '10', force = '14'] = process.argv.slice(2), LAST = 5, SOON = 2, LIMIT = 2.78, PAIRS = 5, ARMS = ['tapa', 'limpo'];
const mean = (v: number[]) => v.length ? v.reduce((a, b) => a + b, 0) / v.length : NaN, neat = (v: number) => Math.round(v * 1e4) / 1e4;
if (Number.isInteger(+what)) run(+what, +years, +bursts * YEAR); else table(what);

function run(seed: number, years: number, at: number): void {
  if (!ARMS.includes(arm)) throw new Error(`não conheço: ${arm}`);
  const w = new World(seed, true, 2), t0 = performance.now(); w.climate = { force: 0.6, years: 0, told: false }; w.rain = RAIN; w.slips = true; w.swallow(); w.gale(); w.irrigate(); w.salty = true; w.warm(); w.pasture(); w.burrow(); w.overgrow(); w.crack();
  const c = w.craters!; c.next = Infinity; const end = years * YEAR, all: Record<string, number[]> = {}, add = (k: string, v: number) => { (all[k] ??= []).push(v); }, path: number[][] = [], dead: Record<string, number> = { fome: 0, frio: 0, lava: 0, sede: 0, predacao: 0 }, named = () => [...w.species.values()].filter((s) => s.recognised && s.count);
  let split = '', where = '', was = new Set<number>(), least = Infinity, dim = 0, gone = 0, fresh = 0;
  for (let t = 1; t <= end; t++) {
    if (t === at + 1) {
      split = `${w.creatures.length} ${w.nextId} ${w.rng.s.join(' ')} ${w.trees.length} ${w.brush!.wood.reduce((a, v) => a + v, 0)}`; c.clear = arm === 'limpo'; let v: Crater | null = null; for (let k = 0; !v && k < 50; k++) v = c.open(w); if (!v) throw new Error('não há onde abrir');
      c.wake(w, v, +force); c.next = v.ends = Infinity; where = `${v.x},${v.y} ${v.sea ? 'mar' : 'terra'}`; was = new Set(named().map((s) => s.id)); add('antes', w.creatures.length); add('especiesAntes', was.size);
    }
    w.step(); if (c.all.length) c.all[0]!.next = Infinity;
    for (const e of w.events) if (e.type === 'ano' && t > at && t <= at + SOON * YEAR) for (const k of Object.keys(dead)) dead[k]! += +(e.data[k] ?? 0)!; w.events.length = 0;
    if (t % DAY) continue; if (t > at && w['dim'] < 0.99) dim++;
    const n = named(); if (t > at && t <= at + SOON * YEAR) { add('logo', w.creatures.length); add('especiesLogo', n.length); least = Math.min(least, w.creatures.length); }
    if (t > end - LAST * YEAR) { add('especies', n.length); add('bichos', w.creatures.length); add('arvores', w.trees.length); add('maior', Math.max(0, ...n.map((s) => s.count)) / Math.max(1, w.creatures.length)); }
    if (t === end) { const now = new Set(n.map((s) => s.id)); gone = [...was].filter((i) => !now.has(i)).length; fresh = [...now].filter((i) => !was.has(i)).length; }
    if (t % YEAR === 0) path.push([w.creatures.length, n.length]);
  }
  console.log(JSON.stringify({ seed, arm, onde: where, ...Object.fromEntries(Object.entries(all).map(([k, v]) => [k, mean(v)])), minimo: least, diasEscuros: dim, perdidas: gone, novas: fresh, ...dead, anos: path, partida: split, ms: neat((performance.now() - t0) / end) }));
}
function table(dir: string): void {
  type Row = Record<string, number> & { arm: string; partida: string; onde: string; anos: number[][] };
  const rows = readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) as Row), seeds = [...new Set(rows.map((r) => r.seed!))];
  for (const r of rows) console.log(r.seed, r.arm, r.onde, '| bichos/espécies por ano', r.anos.map((a) => a.join('/')).join(' '));
  for (const r of rows) if (rows.some((q) => q.seed === r.seed && (q.partida !== r.partida || q.onde !== r.onde))) throw new Error(`os dois braços de ${r.seed} não partiram da mesma ilha`);
  for (const k of ['especies', 'bichos', 'logo', 'minimo', 'especiesLogo', 'antes', 'especiesAntes', 'perdidas', 'novas', 'maior', 'arvores', 'fome', 'frio', 'sede', 'predacao', 'lava', 'diasEscuros', 'ms']) {
    const pairs = seeds.map((s) => ARMS.map((a) => rows.find((r) => r.seed === s && r.arm === a)?.[k])).filter((p): p is [number, number] => p[0] != null && p[1] != null), d = pairs.map(([a, b]) => a - b); if (!d.length) continue;
    const m = mean(d), se = Math.sqrt(d.reduce((a, x) => a + (x - m) ** 2, 0) / (d.length - 1) / d.length), z = m / se;
    console.log(`${k}: tapa ${mean(pairs.map((p) => p[0])).toFixed(3)}, limpo ${mean(pairs.map((p) => p[1])).toFixed(3)}, diferença ${m.toFixed(3)} (erro-padrão ${se.toFixed(3)}, ${z.toFixed(2)}) por semente ${pairs.map((p) => `${p[0].toFixed(2)}/${p[1].toFixed(2)}`).join(' ')}`);
    if (k === 'especies') console.log(`  → ${d.length} pares: ${d.length < PAIRS ? 'são poucos' : z > LIMIT ? 'sim' : z < -LIMIT ? 'ao contrário' : 'não sei'}`);
  }
}
