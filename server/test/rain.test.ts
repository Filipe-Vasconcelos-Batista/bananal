import assert from 'node:assert/strict';
import { test } from 'node:test';
import { narrate } from '../src/chronicle.ts';
import { DAY, H, YEAR } from '../src/engine/config.ts';
import { RAIN, rainAt } from '../src/engine/rain.ts';
import { World } from '../src/engine/world.ts';

const run = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } return w; };
/** Média de três dias, que é a volta inteira dos aguaceiros. */
const mean = (y: number, root = 0.5) => [0, 1, 2].reduce((s, d) => s + rainAt(RAIN, y, d * DAY, root), 0) / 3;

test('chove mais a norte, e a ilha toda dá a mesma fruta', () => {
  assert.ok(Math.abs(mean(0) - 1.6) < 1e-9); assert.ok(Math.abs(mean(H) - 0.4) < 1e-9);
  let s = 0; for (let i = 0; i < 100; i++) s += mean((i + 0.5) / 100 * H); assert.ok(Math.abs(s / 100 - 1) < 1e-9);
});
test('a sul a fruta vem num dia em cada três, a norte vem sempre', () => {
  assert.deepEqual([0, 1, 2].map((d) => rainAt(RAIN, H, d * DAY, 0.5) > 0), [true, false, false]);
  assert.equal(new Set([0, 1, 2].map((d) => rainAt(RAIN, 0, d * DAY, 0.5))).size, 1);
});
test('a raiz funda só ajuda onde falta água', () => {
  assert.equal(mean(0, 1), mean(0, 0)); assert.ok(mean(H, 1) > 2.9 * mean(H, 0));
});
test('a regra guarda-se com a ilha, e sem ela não há rasto', () => {
  assert.ok(!('rain' in new World(3).save()));
  const a = new World(4, true, 2); a.rain = RAIN; run(a, 3000); const b = World.load(JSON.parse(JSON.stringify(a.save())));
  assert.equal(b.rain, RAIN); assert.deepEqual(run(b, 1500).save(), run(a, 1500).save());
  assert.match(narrate({ tick: YEAR, type: 'princípio', data: { chuva: 1 } })!.text, /A norte chove muito, a sul quase nada/);
});
