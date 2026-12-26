import assert from 'node:assert/strict';
import { test } from 'node:test';
import { encodeGenome, G, GENES, randomGenome } from '../src/engine/genome.ts';
import { Rng } from '../src/engine/rng.ts';
import { World } from '../src/engine/world.ts';
import { converge, inventions, meet, trace, TRAITS, wayOf, type Named } from '../src/inventions.ts';
import { Store } from '../src/store.ts';

/** Uma árvore escrita à mão: número, mãe, quanto tem, e quando nasceu e recebeu nome, que por omissão é logo a seguir. */
type Leaf = [id: number, parent: number, value: number, born?: number, named?: number];
const T = { key: 'x', of: (g: ArrayLike<number>) => g[0]!, from: 0.6, under: 0.3 };
const grow = (leaves: Leaf[]) => ({ rows: leaves.map(([id, parent, , born = id * 10, recognised = born + 1]): Named => ({ id, parent, name: `E ${id}`, born, recognised, died: null, peak: 20 })), genes: new Map(leaves.map(([id, , v]) => [id, [v]])) });
const run = (leaves: Leaf[], living: [number, number][] = []) => { const { rows, genes } = grow(leaves); return trace(T, rows, genes, new Map(living.map(([id, v]) => [id, [v]]))); };

test('duas linhas que ganham o mesmo são duas invenções, e perde-se uma vez', () => {
  const t = run([[1, 0, 0.1], [2, 1, 0.7], [3, 1, 0.2], [4, 3, 0.8], [5, 2, 0.9], [6, 2, 0.1], [7, 6, 0.2]], [[5, 0.9], [7, 0.2]]);
  assert.deepEqual(t.marks.map((m) => [m.id, m.born, m.came, m.heirs, m.living]), [[2, 20, false, 1, 1], [4, 40, false, 0, 0]]);
  assert.deepEqual([t.lost, t.living, t.late], [1, 1, 0]);
});
test('andar à volta do limite não é inventar outra vez, mas perder a sério e voltar a ter é', () => {
  const flicker = run([[1, 0, 0.5], [2, 1, 0.65], [3, 2, 0.55], [4, 3, 0.65], [5, 4, 0.4], [6, 5, 0.61]]);
  assert.deepEqual(flicker.marks.map((m) => [m.id, m.heirs]), [[2, 4]]); assert.equal(flicker.lost, 0);
  const back = run([[1, 0, 0.5], [2, 1, 0.65], [3, 2, 0.2], [4, 3, 0.5], [5, 4, 0.7]]);
  assert.deepEqual(back.marks.map((m) => m.id), [2, 5]); assert.equal(back.lost, 1);
});
test('quem não tem mãe conhecida já chegou assim, e não inventou nada', () => {
  assert.deepEqual(run([[1, 0, 0.9], [2, 1, 0.8], [5, 4, 0.7]]).marks.map((m) => [m.id, m.came, m.heirs]), [[1, true, 1], [5, true, 0]]);
});
test('uma filha que nasce antes de a mãe ter nome não conta como outra invenção', () => {
  const close: Leaf[] = [[1, 0, 0.1], [2, 1, 0.7, 20, 90], [3, 1, 0.8, 50, 60]], apart: Leaf[] = [[1, 0, 0.1], [2, 1, 0.7, 20, 40], [3, 1, 0.8, 50, 60]];
  assert.deepEqual(run(close).marks.map((m) => [m.id, m.heirs]), [[2, 1]]); assert.deepEqual(run(apart).marks.map((m) => m.id), [2, 3]);
});
test('das vivas conta o que têm hoje, e à parte quem só o ganhou depois de ter nome', () => {
  const t = run([[1, 0, 0.1], [2, 1, 0.7], [3, 1, 0.5]], [[2, 0.5], [3, 0.65]]);
  assert.deepEqual([t.marks[0]!.living, t.living, t.late], [0, 1, 1]);
});

/** Um corpo sem mais nada além do que se pede. */
const body = (o: Partial<Record<keyof typeof G, number>>) => { const g = new Array<number>(GENES.length).fill(0); for (const [k, v] of Object.entries(o)) g[G[k as keyof typeof G]] = v; return g; };
test('encontra a antepassada comum, e o par que chegou ao mesmo por dois caminhos', () => {
  const { rows } = grow([[1, 0, 0], [2, 1, 0], [3, 1, 0], [4, 2, 0], [5, 3, 0], [6, 2, 0], [7, 0, 0]]), by = new Map(rows.map((r) => [r.id, r]));
  const m = meet(4, 5, by)!; assert.deepEqual([m.from.id, m.a.id, m.b.id], [1, 2, 3]); assert.equal(meet(4, 7, by), null); assert.equal(meet(4, 2, by), null);
  const land = body({ size: 0.5 }), bird = body({ size: 0.5, wings: 0.9 }), fish = body({ size: 0.5, aqua: 0.9 }), genes = new Map<number, number[]>([[1, land], [2, land], [3, land], [4, bird], [5, bird], [6, bird], [7, bird]]);
  assert.deepEqual([wayOf(land), wayOf(bird), wayOf(fish)], [[1, 0, 1], [0, 0, 1], [2, 0, 1]]);
  // A 4 e a 5 encontram-se na 1, que vivia em terra. A 7 não é parente de ninguém.
  assert.deepEqual(converge(rows, genes, new Map([[4, bird], [5, bird], [7, bird]])), [{ a: 4, b: 5, from: 1, parted: 20, way: [0, 0, 1], was: [1, 0, 1] }]);
  // Se a antepassada já voava, não há nada de extraordinário em as duas voarem.
  assert.deepEqual(converge(rows, new Map(genes).set(1, bird), new Map([[4, bird], [5, bird]])), []);
  // Quase no mesmo sítio, de um lado e do outro de um corte, não é viver de outra maneira.
  const a = body({ size: 0.5, diet: 0.59 }), b = body({ size: 0.5, diet: 0.62 }); assert.deepEqual(converge(rows, new Map([[1, a], [2, a], [3, a], [4, b], [5, b]]), new Map([[4, b], [5, b]])), []);
});
test('num mundo a sério só aparecem as regras que ele tem, e o vazio lê-se', () => {
  const w = new World(4), s = new Store(':memory:'); w.wings = true;
  assert.deepEqual(TRAITS.filter((t) => t.on(w)).map((t) => t.key), ['voar', 'nadar', 'carne', 'gigante', 'minúsculo']);
  const v = inventions(s, w); assert.equal(v.named, 0); assert.ok(v.traits.every((t) => !t.marks.length && !t.lost)); assert.deepEqual(v.pairs, []);
  const t = new Store(':memory:'), g = randomGenome(new Rng(1)); g[G.wings] = 1; g[G.size] = 0.5; t.track({ tick: 5, type: 'espécie', data: { id: 1, pai: 0, nome: 'E', nasceu: 1, genoma: encodeGenome(g) } });
  assert.deepEqual(inventions(t, w).traits[0]!.marks.map((m) => [m.id, m.came]), [[1, true]]);
});
