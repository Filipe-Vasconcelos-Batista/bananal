import assert from 'node:assert/strict';
import { test } from 'node:test';
import { World } from '../src/engine/world.ts';
import { narrate } from '../src/chronicle.ts';
import { bodyOf, glossary } from '../src/glossary.ts';
import { Store } from '../src/store.ts';
import { genesOf, GENE, LESS, MORE } from '../../web/src/genes.ts';
import { week } from '../src/week.ts';

test('o glossário conta as espécies vivas com nome, diz com quem cada uma se parece mais, e não mexe na ilha', () => {
  const w = new World(3, true, 2), store = new Store(':memory:'); for (let i = 0; i < 9000; i++) { w.step(); for (const e of w.events) { const n = narrate(e); if (n) store.add(n); } w.events.length = 0; }
  const was = JSON.stringify(w.save()), g = glossary(store, w, 'x'); assert.equal(JSON.stringify(w.save()), was); assert.ok(g.kinds.length >= 2);
  for (const k of g.kinds) {
    const all = w.creatures.filter((c) => c.species === k.id); assert.equal(k.count, all.length); assert.ok(Math.abs(k.genes[0]! - all.reduce((s, c) => s + c.genome[0]!, 0) / all.length) < 0.001);
    assert.ok(k.near !== k.id && g.kinds.some((o) => o.id === k.near)); assert.equal(k.genes.length, genesOf(g.regras as never).length);
  }
});
test('com as regras todas, cada gene tem nome e frase, e nenhum fica trocado', () => {
  const w = week(new World(2, true, 2)), store = new Store(':memory:'), which = genesOf(glossary(store, w, 'x').regras as never);
  assert.equal(bodyOf(w, new Float32Array(400)).length, which.length); for (const l of [MORE, LESS]) assert.equal(l.length, GENE.length);
});
