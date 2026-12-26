import assert from 'node:assert/strict';
import { test } from 'node:test';
import { G, GENOME_LEN } from '../src/engine/genome.ts';
import { WAY_OF, waysOfLife } from '../src/ways.ts';

test('um modo de vida conta quando há gente que chegue, e o nome da espécie não interessa', () => {
  const some = (n: number, diet: number, aqua: number, size: number) => Array.from({ length: n }, () => { const genome = new Float32Array(GENOME_LEN); genome[G.diet] = diet; genome[G.aqua] = aqua; genome[G.size] = size; return { genome }; });
  assert.equal(waysOfLife([]), 0); assert.equal(waysOfLife(some(WAY_OF - 1, 0, 0, 0)), 0); assert.equal(waysOfLife(some(500, 0, 0, 0)), 1);
  assert.equal(waysOfLife([...some(WAY_OF, 0, 0, 0), ...some(WAY_OF, 0.5, 0, 0), ...some(WAY_OF, 1, 0, 0), ...some(WAY_OF, 1, 1, 0), ...some(WAY_OF, 1, 1, 1), ...some(WAY_OF, 1, 1, 0.99)]), 5);
});
