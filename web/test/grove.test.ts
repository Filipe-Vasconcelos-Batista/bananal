import assert from 'node:assert/strict';
import { test } from 'node:test';
import { bloomAngle, bloomColor, climeColor, fullness } from '../src/grove.ts';

test('sem clima nem época, os cachos têm o tamanho de sempre', () => { assert.equal(fullness(null, 500), 1); assert.equal(fullness([0.5, 0.5, 0.5, 0.5], 500), 1); });
test('os cachos enchem na época da árvore', () => {
  const tree = [0.5, 0.5, 0.5, 0.5, 0.5, 0.25], at = (year: number) => fullness(tree, year * 14400);
  assert.ok(at(0.25) > 1.15 && at(0.75) < 0.75); assert.ok(Math.abs(at(0.25) - at(7.25)) < 1e-9);
});
test('o frio e o calor têm cores opostas, e o meio-termo nenhuma', () => { assert.equal(climeColor(0.5), null); assert.equal(new Set([0, 0.3, 0.7, 1].map(climeColor)).size, 4); });
test('a flor lê-se como um relógio: a primavera em cima, o verão à direita', () => {
  const at = (e: number) => [Math.round(Math.cos(bloomAngle(e))), Math.round(Math.sin(bloomAngle(e)))]; assert.deepEqual(at(0), [0, -1]); assert.deepEqual(at(0.25), [1, 0]); assert.deepEqual(at(0.5), [0, 1]); assert.deepEqual(at(0.75), [-1, 0]);
  assert.equal(new Set([0.1, 0.3, 0.6, 0.9].map(bloomColor)).size, 4);
});
