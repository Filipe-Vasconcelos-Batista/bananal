import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DAY, SEASON, YEAR } from '../src/engine/config.ts';
import { G, NG } from '../src/engine/genome.ts';
import { World } from '../src/engine/world.ts';
import { count, CUB, HOUR, Kept, meansOf, noToll, sownOf, spanOf, type Toll, treesOf } from '../src/lifespan.ts';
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
test('vê quem uma cria tinha às quatro horas, e não conta a que não chegou lá nem a de quem não se sabe', () => {
  const k = new Kept(), t = noToll(), at = CUB * HOUR, body = (stay: number) => { const g = new Float32Array(NG); g[G.stay] = stay; return g; }, living = new Map([[1, { id: 1, born: 0, parent: 0, genome: body(0.5) }], [9, { id: 9, born: 0, parent: 0, genome: body(0) }]]), who = (id: number, parent: number, sire?: number) => ({ id, born: 0, parent, genome: body(id === 3 ? 0.4 : 0), ...(sire && { sire }) });
  k.pass(t, who(2, 9), at - 1, living); k.pass(t, who(3, 77), at - 1, living); assert.equal(t.kept, undefined);
  k.pass(t, who(10, 1), DAY, living); k.pass(t, who(11, 1), at, living); k.pass(t, who(12, 2), DAY, living); k.pass(t, who(13, 3), DAY, living); k.pass(t, who(14, 3, 1), at, living); k.pass(t, who(15, 500), DAY, living); k.pass(t, who(16, 10), DAY, living);
  assert.deepEqual(t.kept, { mae: [3, 2], outro: [2, 1], nenhum: [1, 1] }); assert.deepEqual(t.minded, { mae: [2, 1], outro: [1, 0], nenhum: [1, 1] }); k.forget(at); k.pass(t, who(17, 3), DAY, living); assert.deepEqual((t as Toll).kept?.nenhum, [1, 1]);
});
test('guarda a média de cada gene, e cala os que ninguém tem', () => {
  const g = (size: number, tend: number) => { const v = new Float32Array(NG); v[G.size] = size; v[G.tend] = tend; return { genome: v }; };
  assert.deepEqual(meansOf([g(0.2, -0.5), g(0.6, 0.1)]), { tamanho: 0.4, zelar: -0.2 }); const s = new Store(':memory:'); s.gauge(SEASON, { zelar: -0.2 }); s.gauge(SEASON * 2, {});
});
test('a média dos genes das árvores guarda-se à parte da dos bichos, sem os que dão a volta', () => {
  const g = (mud: number) => { const v = Array.from({ length: 18 }, () => 0); v[3] = 0.9; v[14] = mud; return { genes: v }; };
  assert.deepEqual(treesOf([g(0.2), g(0.8)], 1), { 'árvore: lodo': 0.5, 'árvores no mar': 0.5 }); assert.deepEqual(treesOf([{}], 0), {});
});

test('quem semeou as árvores conta-se por estação, e à parte as que pegaram no mar', () => {
  const none = { eaten: 0, forgotten: 0, blown: 0, stored: 0, freed: 0 }, w = { sown: { ...none, eaten: 5, blown: 2 }, sownAtSea: { ...none, eaten: 3 } };
  assert.deepEqual(sownOf(w), { 'semeadas: barriga': 5, 'semeadas no mar: barriga': 3, 'semeadas: vento': 2 });
  assert.deepEqual(sownOf(w), {}, 'a estação seguinte começa do zero');
});
