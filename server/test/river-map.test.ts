import assert from 'node:assert/strict';
import { test } from 'node:test';
import { arrange, countAt, DAY, hit, layout, years, YEAR, type Current, type RiverData } from '../../web/src/river.ts';
import { Rng } from '../src/engine/rng.ts';

/** Uma história inventada: espécies que nascem de outras, crescem, encolhem e acabam. */
function invent(seed: number): RiverData {
  const rng = new Rng(seed), n = 3 + Math.floor(rng.next() * 60), ticks = Array.from({ length: n }, (_, i) => (i + 5) * DAY), currents: Current[] = [];
  for (let id = 1, many = Math.floor(rng.next() * 30); id <= many; id++) {
    const start = Math.floor(rng.next() * n), size = 1 + Math.floor(rng.next() * (n - start)), parent = rng.next() < 0.7 ? Math.floor(rng.next() * id) : 0;
    currents.push({ id, name: 'Bananus primus', parent, from: '', born: 0, died: null, now: 0, peak: 0, hue: rng.next(), start, counts: Array.from({ length: size }, () => Math.floor(rng.next() * 60)) });
  }
  return { now: ticks.at(-1)!, since: ticks[0]!, ticks, currents, others: ticks.map(() => Math.floor(rng.next() * 20)), folded: 0 };
}
const near = (a: number, b: number, what: string) => assert.ok(Math.abs(a - b) < 1e-6, `${what}: ${a} e ${b}`);

test('no rio nenhuma corrente se perde, se sobrepõe ou mente na largura', () => {
  for (let seed = 1; seed <= 200; seed++) {
    const d = invent(seed), down = seed % 2 === 0, [length, breadth] = down ? [600, 300] : [1300, 700], l = layout(d, length, breadth, down);
    assert.deepEqual(l.bands.map((b) => b.id).sort((a, b) => a - b), [0, ...d.currents.map((c) => c.id)]);
    d.ticks.forEach((_, i) => {
      let at = l.bands[0]!.lo[i]!; assert.ok(at >= -1e-6);
      for (const b of l.bands) {
        const c = d.currents.find((x) => x.id === b.id), count = c ? countAt(c, i) : d.others[i]!;
        near(b.lo[i]!, at, 'encosta à anterior'); near(b.hi[i]! - b.lo[i]!, count * l.scale, 'largura'); at = b.hi[i]!;
        if (count * l.scale >= 10) assert.equal(hit(l, i, (b.lo[i]! + b.hi[i]!) / 2), b.id);
      }
      assert.ok(at <= breadth + 1e-6);
    });
    for (const b of l.bands) {
      assert.doesNotMatch(b.path, /NaN|Infinity|undefined/);
      if (b.label) assert.ok(b.label.t > 0 && b.label.t < length && b.label.c > 0 && b.label.c < breadth);
    }
  }
});

test('cada família fica junta no rio', () => {
  for (let seed = 1; seed <= 200; seed++) {
    const { currents } = invent(seed), order = arrange(currents), up = new Map(currents.map((c) => [c.id, c.parent]));
    const inside = (id: number, root: number): boolean => id === root || (up.get(id) ? inside(up.get(id)!, root) : false);
    for (const c of currents) { const at = order.flatMap((id, i) => inside(id, c.id) ? [i] : []); assert.equal(at.at(-1)! - at[0]! + 1, at.length, `semente ${seed}, família de ${c.id}`); }
  }
});

test('a escala dos anos não amontoa e acerta no início de cada ano', () => {
  for (const span of [1, 7, 33, 129, 3088]) {
    const m = years(3 * YEAR, (3 + span) * YEAR, 1300, 80); assert.ok(m.length > 0);
    m.forEach((x, i) => { near(x.at, (x.year - 4) / span * 1300, 'ano'); if (i) assert.ok(x.at - m[i - 1]!.at >= 80 - 1e-6); });
  }
});
