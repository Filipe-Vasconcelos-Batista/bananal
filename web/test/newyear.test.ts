import assert from 'node:assert/strict';
import { test } from 'node:test';
import { AGAIN, burst, fly, LASTS, scene, sinceMidnight, WISH } from '../src/newyear.ts';
test('conta os últimos dez segundos, deseja o ano e acaba ao fim de um quarto de hora', () => {
  assert.equal(sinceMidnight(new Date(2026, 11, 31, 23, 59, 50)), -10); assert.equal(sinceMidnight(new Date(2027, 0, 1, 0, 0, 5)), 5); assert.ok(sinceMidnight(new Date(2027, 5, 1)) > LASTS);
  assert.equal(scene(-11), null); assert.deepEqual(scene(-10), { count: 10 }); assert.deepEqual(scene(-0.5), { count: 1 }); assert.equal(scene(0), 'voto'); assert.equal(scene(WISH), 'fogo'); assert.equal(scene(AGAIN * 5 + 1), 'voto'); assert.equal(scene(LASTS), null);
});
test('as faíscas caem e apagam-se todas', () => { let s = burst(0, 0, 200, () => 0.5); assert.ok(s.length > 20); for (let i = 0; i < 60; i++) s = fly(s, 0.05); assert.equal(s.length, 0); });
