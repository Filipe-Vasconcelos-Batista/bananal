import assert from 'node:assert/strict';
import { test } from 'node:test';
import { narrate } from '../src/chronicle.ts';
import { graze, LEFT, noBeetles, ROLLS } from '../src/engine/beetles.ts';
import { MINERAL, noDung } from '../src/engine/dung.ts';
import { nectarOf, scrapOf, type Swarm } from '../src/engine/insects.ts';
import { World } from '../src/engine/world.ts';
import { welcome } from '../src/newcomers.ts';

const run = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } return w; }, print = (w: World) => JSON.stringify(w.save()), sum = (a: Float32Array) => a.reduce((x, y) => x + y, 0);
const swarm = (roll: number): Swarm => ({ id: 1, x: 205, y: 205, size: 50, honey: 0, genes: [0, 0, 0, 0], roll, born: 0 });
test('come o que está fresco, leva parte para casa, e a terra não perde nem ganha', () => {
  const d = noDung(400), b = noBeetles(), s = swarm(1), i = 10 * 20 + 12; d.fresh[i] = 0.02; d.chem[i] = 1.02; const total = sum(d.chem), got = graze(b, d, s, 20, 20, 20);
  assert.ok(Math.abs(got - 0.02 / MINERAL * LEFT) < 1e-4); assert.ok(d.fresh[i]! < 1e-6); assert.ok(Math.abs(d.chem[210]! - 1 - 0.02 * ROLLS) < 1e-5); assert.ok(Math.abs(sum(d.chem) - total) < 1e-4); assert.equal(graze(b, d, s, 20, 20, 20), 0); assert.equal(graze(b, d, swarm(0), 20, 20, 20), 0);
  assert.equal(nectarOf(swarm(1)), 0); assert.equal(nectarOf(swarm(0.5)), 0.5); assert.equal(scrapOf({ ...swarm(0.25), genes: [1, 0, 0, 0] }), 0.75);
});
test('começa a zero, liga-se num mundo vivo sem mudar nada, herda-se, é notícia e guarda-se', () => {
  const w = new World(5); w.hive(); w.manure(); run(w, 600); const plain = World.load(JSON.parse(print(w))), at = (v: World) => [v.creatures.map((c) => [c.x, c.energy]), v.insects!.swarms.map((s) => s.size)]; assert.deepEqual(welcome(w, ['escaravelhos']), ['escaravelhos']); w.events.length = 0; assert.deepEqual(at(run(w, 1)), at(run(plain, 1)));
  assert.ok(w.insects!.swarms.every((s) => !s.roll)); for (const s of w.insects!.swarms) { s.roll = 0.8; s.size = 59; } w.dung!.fresh.fill(0.05); run(w, 60); assert.ok(w.beetles!.ate > 0 && w.beetles!.rolled > 0); assert.ok(w.insects!.swarms.some((s) => s.born > 600 && s.roll && s.roll !== 0.8));
  w.events.length = 0; w['lookForBeetles'](w.beetles!); const e = w.events.find((x) => x.type === 'escaravelhos')!; assert.doesNotMatch(narrate(e)!.text, /undefined|NaN/);
  const copy = World.load(JSON.parse(print(w))); assert.ok(print(copy) === print(w)); assert.ok(print(run(copy, 200)) === print(run(w, 200)));
});
