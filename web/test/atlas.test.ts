import assert from 'node:assert/strict';
import { test } from 'node:test';
import { farthest, landShare, paintRelief, tone } from '../src/atlas.ts';
test('a água, a praia e a neve têm cores diferentes, e a costa é onde a altura passa de zero', () => { assert.equal(new Set([tone(-0.3), tone(-0.01), tone(0.01), tone(0.6)]).size, 4); assert.equal(tone(0), tone(-0.01)); });
test('conta-se a terra e a distância', () => { assert.equal(landShare(Uint8Array.from([10, 92, 93, 200]), 92), 0.5); assert.equal(farthest([[1, 0, 0, 3], [2, 3, 4, 3], [3, 0, 1, 3]]), 5); assert.equal(farthest([]), 0); });
test('com o chão nu a terra é rocha, coberta tem a cor de sempre, e o mar não muda', () => {
  const paint = (cover?: number) => { const img = { data: new Uint8ClampedArray(4 * 4 * 4) } as unknown as ImageData; paintRelief(img, Uint8Array.from([20, 20, 150, 150]), 92, 2, 2, 2, null, cover === undefined ? null : new Uint8Array(4).fill(cover)); return [[...img.data.slice(0, 3)], [...img.data.slice(60, 63)]]; };
  const plain = paint(), bare = paint(0), full = paint(7); assert.deepEqual(full, plain); assert.deepEqual(bare[0], plain[0]); assert.notDeepEqual(bare[1], plain[1]); assert.ok(bare[1]![0]! > bare[1]![1]!, 'a rocha não é verde');
});
