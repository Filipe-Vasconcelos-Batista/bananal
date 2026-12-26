import assert from 'node:assert/strict';
import { test } from 'node:test';
import { decodeSheet, encodeSheet } from '../../server/src/atlas.ts';
import { World } from '../../server/src/engine/world.ts';
import { encodeFilm } from '../../server/src/frame.ts';
import { changes, openSheet, pickEvery, readDots, span, sums, type Scene } from '../src/decades.ts';
import { YEAR } from '../src/river.ts';

const flat = (o: Partial<Scene>): Scene => ({ tick: 0, tw: 2, th: 2, sea: 90, relief: Uint8Array.from([10, 10, 100, 120]), grass: null, trees: [], who: [], ...o });
const crowd = (...species: number[]): Scene['who'] => species.map((s) => [0, 0, 0, s]);
test('a página lê uma folha tal como a ilha a escreve, com e sem erva', async () => {
  for (const grass of [false, true]) {
    const w = new World(5, true, 2); if (grass) w.pasture(); for (let i = 0; i < 50; i++) w.step();
    const body = encodeSheet(w), here = await openSheet(new Uint8Array(body).buffer), there = decodeSheet(body); assert.equal(!!here.grass, grass);
    assert.deepEqual([here.tick, here.tw, here.th, here.sea, here.trees, here.who, [...here.relief!], here.grass && [...here.grass]], [there.tick, there.tw, there.th, there.sea, there.trees, there.who, [...there.relief], there.grass && [...there.grass]]);
    const [dots] = readDots(new Uint8Array(encodeFilm(w)).buffer, here.tw, here.th); assert.equal(dots!.tick, w.tick); assert.equal(dots!.who.length, w.creatures.length); assert.equal(sums(dots!).arvores, null);
    dots!.who.forEach(([t], i) => { const [u] = here.who[i]!; assert.ok(Math.abs(t % here.tw - u % here.tw) <= 1 && Math.abs(Math.floor(t / here.tw) - Math.floor(u / here.tw)) <= 1); });
  }
});
test('escolhe-se de dez em dez anos, com o primeiro e o último', () => {
  const t = Array.from({ length: 34 }, (_, i) => (i + 3) * YEAR); assert.deepEqual(pickEvery(t, 10).map((x) => x / YEAR), [3, 13, 23, 33, 36]); assert.deepEqual(pickEvery(t, 1), t); assert.deepEqual(pickEvery([7], 10), [7]); assert.deepEqual(pickEvery([], 10), []);
  assert.deepEqual([span(0, 10 * YEAR), span(0, YEAR), span(5, 9)], ['Em 10 anos', 'Num ano', 'Em menos de um ano']);
});
test('o que mudou são só contas entre duas imagens', () => {
  const a = flat({ who: crowd(1, 1, 2, 3, 0), trees: [1, 2] }), b = flat({ who: crowd(1, 4), trees: [1], relief: Uint8Array.from([10, 100, 100, 120]) });
  assert.deepEqual(changes(a, b), ['Os bichos passaram de 5 para 2.', 'Das 3 espécies com nome, 2 já não estavam cá.', 'Há uma espécie com nome que antes não havia.', 'As árvores passaram de 2 para 1.', 'A terra passou de 50% para 75% do mapa.']);
  assert.deepEqual(changes(a, a), ['Os bichos eram tantos como antes: 5.', 'As espécies com nome são as mesmas.']);
  assert.deepEqual(changes(flat({ relief: null, who: crowd(0) }), b), ['Os bichos passaram de 1 para 2.'], 'de um ano sem mapa só se comparam os bichos');
  assert.deepEqual(changes(flat({ grass: Uint8Array.from([0, 0, 0, 0]) }), flat({ grass: Uint8Array.from([0, 0, 0, 3]) })).at(-1), 'A terra com erva passou de 0% para 50%.');
});
