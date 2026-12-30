import assert from 'node:assert/strict';
import { test } from 'node:test';
import { lens, wrapUp } from '../src/sphere.ts';
const N = 41, mid = Math.floor(N / 2) * N + Math.floor(N / 2);
test('ao meio está o equador de frente, para a direita é leste, e fora da bola não há nada', () => {
  const l = lens(N, 0); assert.ok(Math.abs(l.row[mid]! - 0.5) < 1e-6 && Math.abs(l.turn[mid]!) < 1e-6); assert.ok(l.turn[mid + 8]! > 0 && l.turn[mid - 8]! < 0); assert.ok(l.row[mid - 10 * N]! < 0.5 && l.row[mid + 10 * N]! > 0.5); assert.equal(l.row[0], -1); assert.equal(l.edge[0], 0);
  for (let i = 0; i < l.row.length; i++) if (l.row[i]! >= 0) assert.ok(l.row[i]! <= 1 && Math.abs(l.turn[i]!) <= 0.5 && l.lit[i]! > 0 && l.lit[i]! <= 1);
  assert.ok(lens(N, 0.3).row[mid]! < 0.5, 'inclinado, o norte vem para a frente');
});
test('uma volta inteira volta ao mesmo, e a costura do mapa não deixa buraco', () => {
  const l = lens(N, 0.3), w = 36, h = 20, skin = new Uint8ClampedArray(w * h * 4).map((_, i) => i % 4 === 3 ? 255 : 60 + Math.floor(i / 4) % w * 5), a = new Uint8ClampedArray(N * N * 4), b = a.slice(); wrapUp(a, l, skin, w, h, 0.25); wrapUp(b, l, skin, w, h, -2.75); assert.deepEqual(a, b);
  wrapUp(a, l, skin, w, h, 0); for (let i = 0; i < l.row.length; i++) assert.equal(a[i * 4 + 3]! > 0 && a[i * 4]! === 0, false);
});
