import assert from 'node:assert/strict';
import { test } from 'node:test';
import { dots, infested, LOADED, type Ticks } from '../src/cleaning.ts';

test('só se veem carraças em quem está cheio, e cada vez mais', () => { assert.deepEqual([0, LOADED - 0.01, LOADED, 0.85, 1].map(dots), [0, 0, 2, 4, 5]); });
test('a ficha diz quantas tem, quem o limpou e se vive delas', () => {
  const o: Ticks = { load: 0.8, cost: 0.17, share: 0.4, picking: false, by: { id: 3, name: 'Tita' } };
  assert.match(infested(o), /muitas carraças.*17% das reservas.*limpo por Tita.*40% da energia/); assert.equal(infested({ ...o, load: 0, share: 0, by: null }), 'Quase não tem carraças.'); assert.match(infested({ ...o, share: null, load: 0.2, by: null }), /^Tem poucas carraças[^.]*\.$/);
});
