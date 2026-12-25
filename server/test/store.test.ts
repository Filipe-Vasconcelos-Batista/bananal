import assert from 'node:assert/strict';
import { test } from 'node:test';
import { dateOf, narrate } from '../src/chronicle.ts';
import { SEASON, YEAR } from '../src/engine/config.ts';
import { World } from '../src/engine/world.ts';
import { encodeFrame } from '../src/frame.ts';
import { Store } from '../src/store.ts';

test('datas em português', () => {
  assert.equal(dateOf(0), 'Ano 1, 1.º dia da primavera');
  assert.equal(dateOf(YEAR + SEASON), 'Ano 2, 1.º dia do verão');
});
test('todos os acontecimentos reais têm texto completo', () => {
  const w = new World(2), seen = new Set<string>();
  for (let i = 0; i < 45000; i++) {
    w.step();
    for (const e of w.events) {
      const n = narrate(e);
      assert.ok(n, `sem texto para ${e.type}`);
      assert.doesNotMatch(n.title + n.text, /undefined|null|NaN/);
      seen.add(e.type);
    }
    w.events.length = 0;
  }
  for (const t of ['espécie', 'extinção', 'ano', 'natal']) assert.ok(seen.has(t), `nunca aconteceu: ${t}`);
});
test('a base recupera o último instante e esquece o que veio depois', () => {
  const s = new Store(':memory:'), w = new World(4);
  for (let i = 0; i < 100; i++) w.step();
  const e = { type: 'x', title: 'a', text: 'b', weight: 1 as const, ref: null };
  s.add({ ...e, tick: 50 }); s.save(w.save()); s.add({ ...e, tick: 150 });
  assert.deepEqual(s.restore(), JSON.parse(JSON.stringify(w.save())));
  assert.deepEqual(s.entries(1e9, 10, 1).map((x) => x.tick), [50]);
});
test('o fotograma tem o tamanho anunciado', () => {
  const w = new World(4);
  for (let i = 0; i < 1000; i++) w.step();
  const f = encodeFrame(w);
  assert.equal(f.length, 12 + f.readUInt16LE(8) * 20 + f.readUInt16LE(10) * 6);
});
