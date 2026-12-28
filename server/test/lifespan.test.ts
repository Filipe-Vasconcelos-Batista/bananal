import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SEASON, YEAR } from '../src/engine/config.ts';
import { World } from '../src/engine/world.ts';
import { count, HOUR, noToll, spanOf } from '../src/lifespan.ts';
import { Store } from '../src/store.ts';

test('conta metade, os que chegam a uma estação e a fome, só com um ano inteiro e mortes que cheguem', () => {
  const t = noToll(); for (let i = 0; i < 100; i++) count(t, i < 60 ? 5 * HOUR : i < 80 ? 30 * HOUR : SEASON + 10, i < 75 ? 'fome' : 'velhice'); const none = { vida: null, estacao: null, fome: null };
  assert.deepEqual(spanOf([t, t, t, t]), { vida: 5, estacao: 20, fome: 75 }); assert.deepEqual(spanOf([t, t, t]), none); assert.deepEqual(spanOf([noToll(), noToll(), noToll(), t]), none);
});
test('o mundo avisa de cada morte sem mudar nada, e a base guarda as estações e esquece o que veio depois', () => {
  const a = new World(5), b = new World(5), t = noToll(); let told = 0; a.passed = (c, cause) => { told++; count(t, a.tick - c.born, cause); }; for (let i = 0; i < 2000; i++) { a.step(); b.step(); } assert.ok(told > 0); assert.equal(JSON.stringify(a.save()), JSON.stringify(b.save()));
  assert.equal(told, Object.values(a.year).reduce((s: number, v) => s + (v as number), 0) - a.year.births - a.year.spontaneous); const s = new Store(':memory:'); for (let k = 1; k <= 6; k++) s.bury(k * SEASON, { ages: { [k]: 100 }, hunger: 50 });
  assert.deepEqual(s.span(YEAR * 2), { vida: 4, estacao: 0, fome: 50 }); assert.deepEqual(s.span(SEASON * 3).vida, null);
});
