/** Quantas maneiras de viver há num mundo já guardado, em amostras do mesmo número de bichos, para um mundo grande não ganhar só por ter mais gente. Não simula nada: node src/sample.ts <base.db> [bichos] */
import { DatabaseSync } from 'node:sqlite';
import { rmSync } from 'node:fs';
import { Rng } from './engine/rng.ts';
import { World } from './engine/world.ts';
import { Store } from './store.ts';
import { wayOfLife, waysOfLife } from './ways.ts';

const [file, size = '200'] = process.argv.slice(2), DRAWS = 400, copy = `/tmp/amostra-${process.pid}.db`;
new DatabaseSync(file!, { readOnly: true }).exec(`VACUUM INTO '${copy}'`);
const w = World.load(new Store(copy).restore()!); rmSync(copy, { force: true });
const all = w.creatures.map((c) => ({ genome: c.genome })), n = Math.min(+size, all.length), rng = new Rng(1);
/** Quantas maneiras há, contando mais as que têm mais gente: oito iguais são 8, uma enorme e sete raras são pouco mais de 1. */
const effective = (v: typeof all): number => { const k = new Map<number, number>(); for (const c of v) { const x = wayOfLife(c.genome); k.set(x, (k.get(x) ?? 0) + 1); } return Math.exp(-[...k.values()].reduce((s, m) => s + m / v.length * Math.log(m / v.length), 0)); };
let ways = 0, eff = 0;
for (let r = 0; r < DRAWS; r++) {
  for (let i = 0; i < n; i++) { const j = i + Math.floor(rng.next() * (all.length - i)); [all[i], all[j]] = [all[j]!, all[i]!]; }
  const v = all.slice(0, n); ways += waysOfLife(v) / DRAWS; eff += effective(v) / DRAWS;
}
console.log(`ano ${Math.floor(w.tick / 14400)}, ${all.length} bichos, ${waysOfLife(all)} maneiras de viver; em ${n} bichos: ${ways.toFixed(1)}, ou ${eff.toFixed(1)} se contarem pelo peso`);
