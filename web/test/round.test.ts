import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { Camera, inside } from '../src/camera.ts';
import { strands } from '../src/quakes.ts';
import { beside, column, gap, near, OVER, spin, turnsOf, wrap } from '../src/round.ts';
import { crossed, farthest } from '../src/atlas.ts';
import { crowd } from '../src/sites.ts';

const W = 2400, TW = 120;
afterEach(() => spin(0));
test('sem volta, tudo fica como estava', () => {
  assert.equal(gap(2300), 2300); assert.equal(wrap(-5), -5); assert.equal(near(10, 2390), 10); assert.equal(column(-1, TW), 0); assert.equal(beside(119, 1, 0, TW), 120);
  assert.deepEqual(turnsOf(-500, 5000), [0]); assert.equal(inside({ x: 0, y: 700, zoom: 1 }, 800, 600, W, 1500).x, 400);
});
test('com volta, vai-se sempre pelo lado mais perto', () => {
  spin(W); assert.equal(gap(2390), -10); assert.equal(gap(-2390), 10); assert.equal(gap(300), 300); assert.equal(near(5, 2395), 2405); assert.equal(near(5, 7195), 7205);
  assert.equal(wrap(-5), 2395); assert.equal(wrap(2400), 0); assert.ok(wrap(-1e-18) < W); assert.equal(beside(119, 1, 0, TW), 0); assert.equal(beside(120, -1, 1, TW), 359);
});
test('o mundo só se desenha as vezes que se vê', () => {
  spin(W); assert.deepEqual(turnsOf(1000, 1500), [0]); assert.deepEqual(turnsOf(-100, 700), [-W, 0]); assert.deepEqual(turnsOf(1900, 2500), [0, W]); assert.deepEqual(turnsOf(W - OVER - 500, W - OVER - 1), [0]);
  // Cada ponto do ecrã cai sempre dentro de uma das vezes.
  for (let a = 0; a < W; a += 97) { const all = turnsOf(a, a + 3000); for (let x = a; x <= a + 3000; x += 50) assert.ok(all.some((s) => x >= s && x < s + W)); }
});
test('a câmara atravessa a costura em vez de correr o mapa todo', () => {
  spin(W); const c = new Camera({ x: 2300, y: 700, zoom: 2 }), to = { x: 100, y: 700, zoom: 2 }, span = c.go(to, 0, 800); let last = 2300;
  for (let t = 0; t <= span + 500; t += 16) { const { x } = c.move(to, t, 800, 0.35); assert.ok(x > last - 1 && x < 2501); last = x; } assert.ok(Math.abs(last - 2500) < 1);
  assert.equal(inside({ x: 0, y: 700, zoom: 1 }, 800, 600, W, 1500).x, 0);
});
test('o que está dos dois lados da costura está junto', () => {
  spin(W); const lines = strands([117, 118, 119, 0, 1, 2], TW, 20, 1); assert.equal(lines.length, 2); for (const l of lines) for (const p of l) assert.ok(p.x > -20 && p.x < W + 20);
  const c = crowd([[2390, 700], [2380, 700], [10, 700], [20, 700]], 300)!; assert.equal(c.n, 4); assert.ok(Math.abs(gap(c.x)) < 1);
});
test('o rasto de uma espécie não risca o mapa quando passa a costura', () => {
  spin(1000); assert.ok(crossed(980, 20)); assert.ok(!crossed(100, 300)); assert.equal(farthest([[1, 980, 0], [2, 20, 0], [3, 60, 0]] as never), 80); spin(0); assert.ok(!crossed(980, 20)); assert.equal(farthest([[1, 980, 0], [2, 20, 0]] as never), 960);
});
