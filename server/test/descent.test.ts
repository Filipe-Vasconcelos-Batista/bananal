import assert from 'node:assert/strict';
import { test } from 'node:test';
import { descent, changes, prune, trunks, type Kin } from '../src/descent.ts';
import { YEAR } from '../src/engine/config.ts';
import { encodeGenome, G, randomGenome } from '../src/engine/genome.ts';
import { Rng } from '../src/engine/rng.ts';
import { World, type Species } from '../src/engine/world.ts';
import { Store } from '../src/store.ts';

const kin = (id: number, parent: number, died: number | null, peak = 20): Kin => ({ id, parent, born: id * 10, died, peak });
const at = (year: number) => { const w = new World(4); w.species.clear(); w.creatures.length = 0; w.tick = (year - 1) * YEAR + 1; return w; };
const genome = (id: number) => randomGenome(new Rng(id));
const named = (s: Store, id: number, pai: number, born: number, died: number | null, pico = 20) => {
  s.track({ tick: born + 1, type: 'espécie', data: { id, pai, nome: `E ${id}`, nasceu: born, genoma: encodeGenome(genome(id)) } });
  if (died !== null) s.track({ tick: died, type: 'extinção', data: { id, nome: `E ${id}`, pico } });
};
const alive = (w: World, id: number, parent: number, root: number, recognised = true, peak = 20) => w.species.set(id, { id, parent, root, name: `E ${id}`, born: 0, count: 20, peak, recognised, founder: genome(id) } satisfies Species);

test('o antepassado comum é o mais novo de que descendem todas as vivas', () => {
  const t = trunks([kin(1, 0, 90), kin(2, 1, 95), kin(3, 1, 40), kin(4, 2, null), kin(5, 2, 99), kin(6, 5, null), kin(7, 3, 60)]);
  assert.deepEqual(t.families, [{ root: 1, last: 2, living: 2 }]); assert.deepEqual([...t.heirs].sort((a, b) => a[0] - b[0]), [[1, 2], [2, 2], [4, 1], [5, 1], [6, 1]]);
});
test('uma antepassada ainda viva conta-se a si própria', () => assert.deepEqual(trunks([kin(1, 0, null), kin(2, 1, null), kin(3, 1, null)]).families, [{ root: 1, last: 1, living: 3 }]));
test('dois troncos vivos, com quem chegou de jangada', () => {
  assert.deepEqual(trunks([kin(1, 0, 90), kin(2, 1, null), kin(3, 0, 80), kin(4, 3, null), kin(5, 3, null), kin(6, 0, 70)]).families, [{ root: 3, last: 3, living: 2 }, { root: 1, last: 2, living: 1 }]);
  assert.deepEqual(trunks([]).families, []); assert.deepEqual(trunks([kin(1, 0, 5)]).families, []);
});
test('corta-se pelo máximo de bichos, nunca as antepassadas das vivas, e diz-se o que falta', () => {
  const rows = [kin(1, 0, 50, 5), kin(2, 1, null, 9), kin(3, 1, 60, 8), kin(4, 3, 70, 100), kin(5, 0, 60, 40), kin(6, 0, 60, 30)], { heirs } = trunks(rows);
  const p = prune(rows, heirs, 5); assert.deepEqual([...p.kept].sort(), [1, 2, 3, 4, 5]); assert.deepEqual([p.hidden, p.under], [1, 30]);
  assert.equal(prune(rows, heirs, 100).hidden, 0); assert.ok(prune(rows, heirs, 0).kept.has(1)); assert.deepEqual(prune([], new Map(), 5), { kept: new Set(), hidden: 0, under: 0 });
});
test('só se diz que mudou o que se nota, e a cor não conta', () => {
  const a = new Float32Array(genome(1)), b = a.slice(); b[G.size]! += 0.3; b[G.aqua]! -= 0.5; b[G.speed]! += 0.05; b[G.hue]! += 0.9; assert.deepEqual(changes(a, b), [-G.aqua - 1, G.size + 1]); assert.deepEqual(changes(a, a), []);
});
test('um mundo sem ninguém, e um com gente: vivas, extintas, gémeas e mães sem nome', () => {
  const none = descent(new Store(':memory:'), at(1)); assert.deepEqual([none.total, none.living, none.lost, none.families, none.twigs], [0, 0, 0, [], []]);
  const s = new Store(':memory:'), w = at(20);
  named(s, 1, 0, 0, 2 * YEAR, 50); named(s, 2, 1, YEAR, null); alive(w, 2, 1, 1, true, 77); named(s, 3, 1, YEAR, 3 * YEAR); named(s, 6, 1, 4 * YEAR, null); alive(w, 5, 2, 2, false); alive(w, 6, 5, 2); named(s, 7, 0, 5 * YEAR, 6 * YEAR);
  const d = descent(s, w), of = (id: number) => d.twigs.find((t) => t[0] === id)!;
  assert.deepEqual([d.total, d.living, d.lost, d.hidden], [5, 2, 2, 0]); assert.equal(of(2)[5], 77);
  // A 6 nasceu da 5, que ainda não tem nome, e por ela descende da 2.
  assert.equal(of(6)[1], 2); assert.deepEqual([of(1)[6], of(2)[6], of(3)[6], of(7)[6]], [2, 2, 0, 0]);
  assert.deepEqual(d.families.map((f) => [f.root.id, f.last.id, f.living]), [[1, 2, 2]]);
  const late = descent(s, w, 5); assert.deepEqual(late.twigs.map((t) => t[0]), [2, 6]); assert.equal(late.total, 5); assert.equal(late.families[0]!.root.id, 1);
});
test('ver a árvore não muda a ilha', () => {
  const s = new Store(':memory:'), w = new World(2), twin = new World(2);
  for (let i = 0; i < 6000; i++) { w.step(); twin.step(); for (const e of w.events) s.track(e); w.events.length = twin.events.length = 0; if (i % 500 === 0) descent(s, w, 0, 1200, 0); }
  assert.deepEqual(w.save(), twin.save());
});
