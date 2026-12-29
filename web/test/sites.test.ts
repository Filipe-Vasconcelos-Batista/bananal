import assert from 'node:assert/strict';
import { test } from 'node:test';
import { crowd, Happenings, LINGERS, madeByLife, mood, sitesOf, type Going } from '../src/sites.ts';

const vent = (id: number, more: object = {}) => ({ id, label: `V${id}`, x: 10, y: 20, most: 100, reach: 40, pit: 0, on: false, quiet: 28, name: '', dead: -1, dry: true, hot: [], ...more });
test('de um vulcão diz-se se está acordado, a dormir ou apagado', () => {
  assert.equal(mood({ on: true, quiet: -1 })[0], 'acordado'); assert.equal(mood({ on: false, quiet: 28 })[0], 'a dormir há 7 anos'); assert.equal(mood({ on: false, quiet: 4 })[0], 'a dormir há um ano'); assert.equal(mood({ on: false, quiet: 1 })[0], 'a dormir há menos de um ano');
  assert.equal(mood({ on: false, quiet: 9, dead: 3 })[0], 'apagado'); assert.match(mood({ on: false, quiet: 9, dry: false })[1], /debaixo de água/);
});
test('primeiro os vulcões, com os acordados à frente e os apagados atrás, e depois as ilhas', () => {
  const l = sitesOf([{ name: 'Canela', x: 1, y: 2 }], null, { all: [vent(1, { dead: 2 }), vent(2), vent(3, { on: true })], skies: [] }); assert.deepEqual(l.map((s) => s.k), ['v3', 'v2', 'v1', 'i0']); assert.equal(l[3]!.note, 'ilha');
  assert.deepEqual(sitesOf(null, null, null), []); assert.equal(sitesOf(null, { x: 0, y: 0, most: 9, reach: 9, on: false, quiet: 4, name: 'Ilha Nova', hot: [] }, null)[0]!.k, 'v');
});
test('o que acontece aparece logo, fica enquanto durar, e não se repete', () => {
  const h = new Happenings(), fire = (x: number): Going => ({ kind: 'fogo', x, y: 0, span: 9, name: 'Fogo', text: '' }); assert.deepEqual(h.list(0), []); assert.equal(h.feed([fire(0)], 0), true); const k = h.list(0)[0]!.k;
  // Arde muito tempo e muda de sítio devagar: é sempre o mesmo fogo.
  for (let t = 200; t <= 90_000; t += 200) assert.equal(h.feed([fire(t / 60)], t), false); assert.deepEqual(h.list(90_000).map((s) => [s.k, s.x]), [[k, 1500]]);
  assert.equal(h.feed([], 90_000 + LINGERS - 1), false); assert.equal(h.feed([], 90_000 + LINGERS), true); assert.deepEqual(h.list(90_000 + LINGERS), []);
  h.feed([fire(0)], 100_000); h.feed([fire(2000)], 101_000); h.feed([fire(4000)], 102_000); assert.deepEqual(h.list(102_000).map((s) => s.x), [4000, 2000]);
});
test('a televisão pode ir ao sítio mais cheio de árvores do mar, de recife ou de troncos, se houver que cheguem', () => {
  const pile = (n: number, x: number): [number, number][] => Array.from({ length: n }, (_, i) => [x + i, 50]); assert.equal(crowd([], 300), null); assert.deepEqual(crowd([[10, 10], [20, 20], [5000, 5000]], 300), { x: 15, y: 15, n: 2 });
  const l = madeByLife([...pile(20, 1000), ...pile(13, 9000)], pile(5, 0), pile(12, 4000)); assert.deepEqual(l.map((s) => [s.k, Math.round(s.x)]), [['m', 1010], ['t', 4006]]); assert.match(l[0]!.note, /20 árvores/); assert.ok(l.every((s) => !s.k.startsWith('a') && !s.k.startsWith('v')));
});
