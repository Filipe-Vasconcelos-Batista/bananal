import assert from 'node:assert/strict';
import { test } from 'node:test';
import { farthest, landShare, tone } from '../src/atlas.ts';
test('a água, a praia e a neve têm cores diferentes, e a costa é onde a altura passa de zero', () => { assert.equal(new Set([tone(-0.3), tone(-0.01), tone(0.01), tone(0.6)]).size, 4); assert.equal(tone(0), tone(-0.01)); });
test('conta-se a terra e a distância', () => { assert.equal(landShare(Uint8Array.from([10, 92, 93, 200]), 92), 0.5); assert.equal(farthest([[1, 0, 0, 3], [2, 3, 4, 3], [3, 0, 1, 3]]), 5); assert.equal(farthest([]), 0); });
