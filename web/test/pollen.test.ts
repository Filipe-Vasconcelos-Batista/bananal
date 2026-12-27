import assert from 'node:assert/strict';
import { test } from 'node:test';
import { NECTAR_REACH } from '../../server/src/engine/insects.ts';
import { abloom, drawPollen, family, GRAINS, REACH, trip, whither } from '../src/pollen.ts';
test('a ficha diz onde estão os pais, e se ainda lá estão', () => {
  assert.equal(REACH, NECTAR_REACH); assert.match(family(0, [], 0, 0), /Não se sabe/); assert.equal(whither(0, -100), 'a 100 passos para norte'); assert.equal(whither(50, 50), 'a 70 passos para sueste'); assert.match(whither(-3, 0), /menos de 10 passos para oeste/);
  assert.match(family([100, 0], [100, 0], 0, 0), /Só tem mãe, que está a 100 passos para leste/); const both = family([100, 0, 0, 200], [100, 0], 0, 0); assert.match(both, /A mãe, que deu a fruta, está a 100/); assert.match(both, /O pai.* estava, e já morreu, a 200 passos para sul/);
});
test('os grãos vão de uma árvore para outra diferente, e sem movimento ficam parados', () => {
  assert.equal(trip(1, 1, 1), null); for (let i = 0; i < 200; i++) { const [a, b] = trip(i, i * 3, 4)!; assert.ok(a !== b && a >= 0 && b >= 0 && a < 4 && b < 4); } assert.ok(abloom(0.5, 0.6) && !abloom(0.5, 0));
  const draw = (t: number | null, spots: number[]) => { const at: number[][] = []; const g = new Proxy({}, { get: (_, k) => (...a: number[]) => { if (k === 'arc') at.push(a.slice(0, 2)); }, set: () => true }) as CanvasRenderingContext2D; drawPollen(g, 4, 50, 50, spots, t); return at; };
  assert.equal(draw(null, [0, 0]).length, 0); assert.equal(draw(null, [0, 0, 100, 0]).length, GRAINS); assert.deepEqual(draw(null, [0, 0, 100, 0]), draw(null, [0, 0, 100, 0])); assert.ok([1, 2, 3, 4].some((t) => draw(t, [0, 0, 100, 0]).length > 0));
});
