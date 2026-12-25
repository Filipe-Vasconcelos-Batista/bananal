import assert from 'node:assert/strict';
import { test } from 'node:test';
import { narrate } from '../src/chronicle.ts';
import { YEAR } from '../src/engine/config.ts';
import { burden, nimble } from '../src/engine/weight.ts';
import { World, type WorldEvent } from '../src/engine/world.ts';

const run = (w: World, n: number) => { const all: WorldEvent[] = []; for (let i = 0; i < n; i++) { w.step(); all.push(...w.events); w.events.length = 0; } return all; };

test('até ao meio não muda nada; daí para cima paga-se e fica-se lento', () => {
  for (const s of [0, 0.2, 0.5]) { assert.ok(Math.abs(burden(s) - (0.021 + 0.022 * s)) < 1e-12); assert.ok(Math.abs(nimble(s) - (0.9 + 0.2 * s)) < 1e-12); }
  assert.ok(burden(1) > 2 * (0.021 + 0.022)); assert.ok(nimble(1) < nimble(0));
  for (let s = 0; s < 1; s += 0.05) assert.ok(burden(s + 0.05) > burden(s));
});
test('guarda-se com a ilha, guardar a meio não muda o futuro, e sem a regra não há rasto', () => {
  assert.ok(!('weight' in new World(3).save()));
  const a = new World(6), plain = new World(6); a.weight = true; run(a, 4000); run(plain, 4000);
  assert.notDeepEqual(a.save().creatures, plain.save().creatures);
  const b = World.load(JSON.parse(JSON.stringify(a.save()))); assert.equal(b.weight, true);
  assert.deepEqual(run(b, 3000), run(a, 3000)); assert.deepEqual(b.save(), a.save());
  assert.match(narrate({ tick: YEAR, type: 'princípio', data: { peso: 1 } })!.text, /paga o seu peso/);
});
