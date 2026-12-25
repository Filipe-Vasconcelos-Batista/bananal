import assert from 'node:assert/strict';
import { test } from 'node:test';
import { YEAR } from '../src/engine/config.ts';
import { decodeGenome, encodeGenome, G, randomGenome } from '../src/engine/genome.ts';
import { Rng } from '../src/engine/rng.ts';
import { World, type Species } from '../src/engine/world.ts';
import { museum, periodOf, type Museum } from '../src/museum.ts';
import { Store } from '../src/store.ts';

/** Uma ilha sem ninguém, parada no ano pedido. */
const at = (year: number) => { const w = new World(4); w.species.clear(); w.tick = (year - 1) * YEAR + 1; return w; };
const genome = (id: number) => randomGenome(new Rng(id));
const named = (s: Store, id: number, pai: number, born: number, died: number | null, pico = 20, nome = `E ${id}`) => {
  s.track({ tick: born + 1, type: 'espécie', data: { id, pai, nome, nasceu: born, genoma: encodeGenome(genome(id)) } });
  if (died !== null) s.track({ tick: died, type: 'extinção', data: { id, nome, pico } });
};
const alive = (w: World, id: number, parent: number, root: number, recognised = true, count = 20) => w.species.set(id, { id, parent, root, name: `E ${id}`, born: 0, count, peak: count, recognised, founder: genome(id) } satisfies Species);
const all = (m: Museum) => m.layers.flatMap((l) => l.fossils), find = (m: Museum, id: number) => all(m).find((f) => f.id === id)!;

test('museu vazio: as camadas existem, sem fósseis nem recordes', () => {
  const s = new Store(':memory:'), w = at(1);
  assert.deepEqual(museum(s, w), { now: 1, living: 0, total: 0, period: 10, longest: 0, largest: 0, layers: [{ from: 1, to: 10, fossils: [], hidden: 0 }] });
  named(s, 1, 0, 0, null); alive(w, 1, 0, 0);
  const m = museum(s, w); assert.equal(m.total, 0); assert.equal(m.living, 1); assert.equal(all(m).length, 0);
});
test('cada fóssil fica na camada do ano em que a espécie acabou', () => {
  const s = new Store(':memory:');
  named(s, 1, 0, 5, 10 * YEAR - 1); named(s, 2, 0, 5, 10 * YEAR); named(s, 3, 0, 5, 34 * YEAR); named(s, 4, 0, 5, 12 * YEAR);
  const m = museum(s, at(35));
  assert.deepEqual(m.layers.map((l) => [l.from, l.to, l.fossils.map((f) => f.id)]), [[1, 10, [1]], [11, 20, [2, 4]], [21, 30, []], [31, 40, [3]]]);
  assert.ok(Math.abs(find(m, 3).look.hue - decodeGenome(encodeGenome(genome(3)))[G.hue]!) < 0.001);
});
test('as camadas engrossam com a idade da ilha e nunca são demasiadas', () => {
  assert.deepEqual([1, 120, 150, 151, 300, 301, 750, 751].map((y) => periodOf(y)), [10, 10, 10, 20, 20, 50, 50, 100]);
  for (let y = 1; y < 1e6; y = Math.ceil(y * 1.3)) assert.ok(Math.ceil(y / periodOf(y)) <= 15);
});
test('a descendência distingue vivos, extintos e nenhuns', () => {
  const s = new Store(':memory:'), w = at(20);
  named(s, 1, 0, 0, YEAR); named(s, 2, 1, 10, 2 * YEAR); named(s, 3, 2, 20, 3 * YEAR); named(s, 4, 1, 30, null); alive(w, 4, 1, 1); named(s, 5, 0, 40, YEAR);
  const m = museum(s, w);
  assert.deepEqual(find(m, 1).heirs, { names: ['E 4'], living: 1, unnamed: 0, gone: 2 });
  assert.deepEqual(find(m, 2).heirs, { names: [], living: 0, unnamed: 0, gone: 1 }); assert.equal(find(m, 2).from, 'E 1');
  assert.deepEqual(find(m, 5).heirs, { names: [], living: 0, unnamed: 0, gone: 0 }); assert.equal(find(m, 5).from, '');
});
test('a descendência passa por espécies sem nome, vivas ou já esquecidas', () => {
  const s = new Store(':memory:'), w = at(20);
  // 1 → 2 (viva, sem nome) → 3 (viva, com nome). 4 → 5 (sem nome, já desapareceu sem deixar registo) → 6 (viva, com nome). 7 → 8 (viva, sem nome).
  named(s, 1, 0, 0, YEAR); alive(w, 2, 1, 1, false, 3); named(s, 3, 1, 10, null); alive(w, 3, 2, 1);
  named(s, 4, 0, 0, YEAR); named(s, 6, 4, 10, null); alive(w, 6, 5, 4);
  named(s, 7, 0, 0, YEAR); alive(w, 8, 7, 7, false, 2);
  // 9 só ganhou nome depois de nascer a filha 10: a base liga 10 à avó, mas a ilha sabe que a mãe é a 9.
  named(s, 9, 0, 0, YEAR); named(s, 10, 0, 10, null); alive(w, 10, 9, 0);
  const m = museum(s, w), h = (id: number) => find(m, id).heirs;
  assert.deepEqual(h(1), { names: ['E 3'], living: 1, unnamed: 1, gone: 0 });
  assert.deepEqual(h(4), { names: ['E 6'], living: 1, unnamed: 0, gone: 0 });
  assert.deepEqual(h(7), { names: [], living: 0, unnamed: 1, gone: 0 });
  assert.deepEqual(h(9), { names: ['E 10'], living: 1, unnamed: 0, gone: 0 });
  assert.equal(m.total, 4); assert.equal(m.living, 3); assert.ok(all(m).every((f) => ![2, 5, 8].includes(f.id)));
});
test('espécies com o mesmo nome continuam a ser espécies diferentes', () => {
  const s = new Store(':memory:'), w = at(20);
  named(s, 1, 0, 0, YEAR, 30, 'Zebunax natalis'); named(s, 2, 1, 10, 9 * YEAR, 50, 'Zebunax natalis'); named(s, 3, 0, 20, null, 0, 'Zebunax natalis'); alive(w, 3, 0, 0);
  const m = museum(s, w); assert.deepEqual(all(m).map((f) => [f.id, f.peak]), [[1, 30], [2, 50]]);
  assert.equal(find(m, 1).heirs.gone, 1); assert.equal(find(m, 1).heirs.living, 0); assert.equal(find(m, 2).heirs.gone, 0);
});
test('os recordes e o limite: o que não cabe conta-se, e as recordistas nunca faltam', () => {
  const s = new Store(':memory:');
  for (let id = 1; id <= 300; id++) named(s, id, id - 1, id * 100, id * 100 + YEAR + (id % 30) * YEAR, 20 + id % 40);
  named(s, 301, 0, 0, 39 * YEAR, 12); named(s, 302, 0, 39 * YEAR, 40 * YEAR, 999);
  const w = at(42), m = museum(s, w, 60);
  assert.equal(m.longest, 301); assert.equal(m.largest, 302); assert.ok(find(m, 301) && find(m, 302));
  assert.ok(all(m).length <= 60); assert.equal(all(m).length + m.layers.reduce((n, l) => n + l.hidden, 0), 302); assert.equal(m.total, 302);
  assert.equal(museum(s, w).layers.reduce((n, l) => n + l.hidden, 0), 0);
  assert.equal(find(m, all(m)[0]!.id).heirs.gone, 300 - all(m)[0]!.id);
});
test('visitar o museu não muda a ilha', () => {
  const s = new Store(':memory:'), w = new World(2), twin = new World(2);
  for (let i = 0; i < 6000; i++) { w.step(); twin.step(); for (const e of w.events) s.track(e); w.events.length = twin.events.length = 0; if (i % 500 === 0) museum(s, w); }
  assert.deepEqual(w.save(), twin.save());
});
