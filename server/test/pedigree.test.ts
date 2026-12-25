import assert from 'node:assert/strict';
import { test } from 'node:test';
import { World } from '../src/engine/world.ts';
import { Pedigree } from '../src/pedigree.ts';

test('o registo civil acerta nos parentes, não cresce sem fim e não altera o mundo', () => {
  const w = new World(6), alone = new World(6); let p = new Pedigree(w), top = 0;
  for (let i = 1; i <= 30000; i++) { w.step(); alone.step(); p.watch(w); if (i % 1200 === 0) { p.prune(w); top = Math.max(top, p.size); } if (i === 20000) p = new Pedigree(w, JSON.parse(JSON.stringify(p.save()))); }
  w.events.length = alone.events.length = 0; assert.equal(JSON.stringify(w.save()), JSON.stringify(alone.save()));
  assert.ok(top < 9000, `${top} registos`);
  let withLine = 0;
  for (const c of w.creatures) {
    const f = p.family(w, c.id)!; if (f.ancestors.length >= 5) withLine++;
    if (c.parent) assert.equal(f.ancestors[0]?.id, c.parent);
    f.ancestors.forEach((a, i) => assert.equal(a.gen, c.gen - i - 1));
    assert.equal(f.children.length, w.creatures.filter((o) => o.parent === c.id).length); assert.ok(f.descendants >= f.children.length);
  }
  assert.ok(withLine > w.creatures.length / 2); assert.equal(p.family(w, 999999999), null);
});
