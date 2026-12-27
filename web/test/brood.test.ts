import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Following, LOST, readBrood, type Pair } from '../src/brood.ts';
import { youth } from '../src/young.ts';
import { encodeBrood } from '../../server/src/frame.ts';
import { World } from '../../server/src/engine/world.ts';

const pair: Pair[] = [{ kid: 2, parent: 1 }];
/** Quem o gerou anda para a direita, dez de cada vez. `kid` diz onde está a cria e para onde olha. */
function walk(kid: (i: number, px: number) => { x: number; y: number; a: number }, n = 12, step = 10): Pair[] {
  const f = new Following(); for (let i = 0; i < n; i++) { const px = 100 + i * step; f.look([...pair], (id) => id === 1 ? { x: px, y: 100, a: 0 } : kid(i, px)); } return f.now();
}
test('só anda atrás quem sai do sítio com quem o gerou, virado para ele', () => {
  assert.deepEqual(walk((_, px) => ({ x: px - 40, y: 100, a: 0 })), pair);
  assert.deepEqual(walk((_, px) => ({ x: px - 40, y: 100, a: Math.PI })), [], 'de costas para ele não o segue');
  assert.deepEqual(walk(() => ({ x: 90, y: 100, a: 0 })), [], 'ficou para trás');
  assert.deepEqual(walk(() => ({ x: 60, y: 100, a: 0 }), 12, 0), [], 'dois parados lado a lado não são um a seguir o outro');
  const f = new Following(); for (let i = 0; i < 60; i++) { const px = 100 + Math.min(i, 12) * 10; f.look([...pair], (id) => ({ x: id === 1 ? px : px - 40, y: 100, a: 0 })); if (i === 12) assert.deepEqual(f.now(), pair); } assert.deepEqual(f.now(), [], 'pararam os dois há muito');
  assert.deepEqual(walk((i, px) => ({ x: px - (i === 11 ? LOST + 10 : 40), y: 100, a: 0 })), [], 'perdeu-o no fim');
});
test('o servidor só diz quem é cria e tem quem a gerou por perto, e nada onde a regra não existe', () => {
  const w = new World(5); assert.deepEqual(encodeBrood(w), []); w.belittle(); for (let i = 0; i < 2400; i++) { w.step(); w.events.length = 0; }
  const pairs = readBrood(encodeBrood(w)); assert.ok(pairs.length > 0); for (const { kid, parent } of pairs) { const c = w.byId.get(kid)!; assert.equal(c.parent, parent); assert.ok(w.suckles(c) && w.byId.has(parent)); }
});
test('as proporções de cria vão-se com o crescimento, e um adulto não as tem', () => {
  assert.equal(youth(undefined), 0); assert.equal(youth(1), 0); let last = 1; for (let k = 7; k < 20; k++) { const y = youth(k / 20); assert.ok(y > 0 && y <= last); last = y; }
});
