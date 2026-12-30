import assert from 'node:assert/strict';
import { test } from 'node:test';
import { AMONG, dynasty, hail, RECENT, type Row } from '../src/dynasty.ts';
import { YEAR } from '../src/engine/config.ts';

/** Dez espécies antigas, a 20 que nasce no ano 100 da espécie 1, e três filhas dela. */
const old: Row[] = Array.from({ length: 10 }, (_, k) => ({ id: k + 1, name: `Vetus ${k}`, born: k, died: null })), rows: Row[] = [...old, { id: 20, name: 'Nova prima', born: 100 * YEAR, died: 108 * YEAR }, ...[21, 22, 23].map((id) => ({ id, name: `Filia ${id}`, born: 105 * YEAR, died: null }))];
const up = (id: number) => id > 20 ? 20 : id === 20 ? 1 : 0, now = 110 * YEAR, living = (each: number) => new Map([[2, 50], [21, each], [22, each], [23, each]]);
test('diz quando metade dos vivos descende de uma espécie nova, mesmo que ela já tenha acabado', () => {
  const d = dynasty(rows, up, living(20), now)!; assert.equal(d.id, 20); assert.equal(d.kinds, 3); assert.equal(d.among, 10); assert.ok(Math.abs(d.share - 60 / 110) < 1e-9);
  assert.match(hail({ ...d, share: 1 }, now).text, /Hoje descendem dela todos os bichos do mundo, repartidos por 3/);
  assert.match(hail(d, now).text, /Há 10 anos .* Nova prima, ao lado de outras 10\. Hoje 55 em cada cem/); assert.equal(dynasty(rows, up, living(10), now), null, 'ainda não é metade');
});
test('não repete a mesma, não vale para uma antiga, nem num mundo com pouca gente ao lado', () => {
  assert.equal(dynasty(rows, up, living(20), now, 101 * YEAR), null); assert.equal(dynasty(rows, up, living(20), 100 * YEAR + RECENT), null); assert.equal(dynasty(rows.slice(10 - AMONG + 1), up, living(20), now), null);
  assert.equal(dynasty(rows, up, new Map([[21, 90], [2, 10]]), now), null, 'uma espécie só com muita gente não é uma família'); assert.equal(dynasty([], up, new Map(), now), null);
});
