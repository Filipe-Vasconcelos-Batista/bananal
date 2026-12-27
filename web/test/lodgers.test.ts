import assert from 'node:assert/strict';
import { test } from 'node:test';
import { lodges, readLodged } from '../src/lodgers.ts';

test('lê quem tem larva, quem tem adultos e quem tem os dois', () => { const m = readLodged([5, 40, 0, 6, -1, 2, 7, 0, 1]); assert.deepEqual(m.get(5), [0.4, 0]); assert.deepEqual(m.get(6), [null, 2]); assert.deepEqual(m.get(7), [0, 1]); assert.equal(m.size, 3); });
test('diz o que cada hóspede faz a quem o leva', () => {
  assert.match(lodges({ larva: null, worms: 0, legs: 1, eyes: 1, keep: 0 }), /Não tem hóspedes/); assert.match(lodges({ larva: 0.6, worms: 0, legs: 0.7, eyes: 0.7, keep: 0.23 }), /30% mais devagar.*gasta mais 23%/);
  assert.match(lodges({ larva: 0, worms: 0, legs: 1, eyes: 1, keep: 0.05 }), /quase não mexe/); const both = lodges({ larva: 0.6, worms: 1, legs: 1, eyes: 1, keep: 0.28 }); assert.match(both, /não lhe muda nada/); assert.match(both, /um parasita adulto/); assert.match(lodges({ larva: null, worms: 3, legs: 1, eyes: 1, keep: 0.15 }), /3 parasitas adultos/);
});
