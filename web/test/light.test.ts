import assert from 'node:assert/strict';
import { test } from 'node:test';
import { World } from '../../server/src/engine/world.ts';
import { encodeLight, LIGHT as SENT } from '../../server/src/frame.ts';
import { budget, frondsOf, laden, LIGHT, readLight, spread, THICK, thickness } from '../src/light.ts';

test('a página lê as contas que o servidor escreve, e elas batem certo', () => {
  assert.equal(LIGHT, SENT); const w = new World(5, true, 2); w.crowd(); const v = encodeLight(w)!; assert.equal(v.length, w.trees.length * LIGHT);
  w.trees.forEach((t, i) => { const s = readLight(v, i)!, b = w.ledger(i)!; assert.ok(Math.abs(s.light - b.light) < 0.006 && Math.abs(s.crown - t.crown!) < 0.006); if (b.left > 0) assert.ok(Math.abs(s.trunk + s.leaves + s.fruit + s.seeds - 1) < 0.03); assert.doesNotMatch(budget(t.tall!, s), /NaN|undefined/); });
  assert.equal(readLight(null, 0), null); assert.equal(readLight(v, w.trees.length), null);
});
test('uma copa densa vê-se maior e com mais folhas, a do meio é a de sempre, e quem não dá fruta não tem cachos', () => {
  assert.equal(frondsOf(thickness(0.5)), 8); assert.equal(spread(0.5), 1); assert.ok(spread(1) > spread(0)); assert.equal(thickness(1), THICK - 1); assert.equal(thickness(0), 0); for (let i = 0; i < THICK; i++) assert.ok(frondsOf(i) % 3);
  assert.equal(laden(0), 0); assert.ok(laden(0.4) > laden(0.1));
});
test('a frase diz a luz que chega e em que se gasta', () => {
  const s = { crown: 0.8, light: 0.6, trunk: 0.2, leaves: 0.5, fruit: 0.2, seeds: 0.1 };
  assert.match(budget(0.9, s), /muito alta \(90 em 100\), de copa densa\. Chega-lhe 60% da luz.*20% no tronco e 50% na copa\. Sobra 20% para fruta e 10% para sementes leves\.$/);
  assert.match(budget(0.5, { ...s, light: 1, fruit: 0, seeds: 0.3 }), /Nenhuma vizinha.*30% para sementes leves, que o vento leva, e nada para fruta/); assert.match(budget(0.1, { ...s, fruit: 0, seeds: 0 }), /não dá fruta nem sementes/);
});
