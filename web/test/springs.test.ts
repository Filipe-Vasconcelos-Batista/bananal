import assert from 'node:assert/strict';
import { test } from 'node:test';
import { census, comes, coverOf, LINES, lineColor, OUTSIDE, readLines, richOf, stone } from '../src/springs.ts';

test('cada fonte tem a sua cor, e quem veio de fora nenhuma delas', () => { assert.equal(new Set([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(lineColor)).size, 10); assert.equal(lineColor(undefined), OUTSIDE); assert.equal(lineColor(1), LINES[0]); });
test('a mensagem das linhas lê-se aos pares, e os de fora contam-se no fim', () => {
  const m = readLines([7, 1, 9, 2, 12, 2, 15, 0]); assert.equal(m.get(9), 2); assert.deepEqual(census(m, 4), [1, 2, 0, 0, 1]); assert.deepEqual(census(readLines([]), 2), [0, 0, 0]);
});
test('um byte leva o que a terra rende e quanto está coberta', () => { assert.equal(richOf(31 << 3), 255); assert.equal(coverOf(7), 255); assert.equal(richOf(7), 0); assert.equal(coverOf(31 << 3), 0); });
test('a terra coberta tem a cor de sempre, e a nua é igual fosse qual fosse a cor', () => {
  assert.deepEqual(stone([10, 200, 30], 0.5, 1, false), [10, 200, 30]); assert.deepEqual(stone([10, 200, 30], 0.5, 0, false), stone([90, 90, 90], 0.5, 0, false));
  assert.notDeepEqual(stone([10, 200, 30], 0.5, 0, false), stone([10, 200, 30], 0.5, 0, true));
});
test('o bicho diz de onde vem', () => { assert.match(comes('Fonte Clara'), /linha das mães.*Fonte Clara/); assert.match(comes(''), /fora/); });
