import assert from 'node:assert/strict';
import { test } from 'node:test';
import { feeds } from '../src/grass.ts';
import { amendTufts, lawn, readTufts } from '../src/lawn.ts';

test('a rijeza chega toda e depois aos poucos, e só se pinta o que mudou', () => {
  readTufts('0120'); assert.deepEqual([...lawn.tough], [0, 1, 2, 0]); assert.deepEqual([...lawn.stale], [1, 2]); lawn.stale.clear(); amendTufts([1, 1, 3, 3]); assert.deepEqual([...lawn.tough], [0, 1, 2, 3]); assert.deepEqual([...lawn.stale], [3]); lawn.stale.clear();
});
test('a ficha diz se a erva é rija, e onde não há o gene não fala disso', () => {
  const say = (rija?: number, here = 0.5) => feeds({ share: 0.2, worth: 1, here, ...(rija !== undefined && { rija }) }); assert.doesNotMatch(say(), /rija/); assert.doesNotMatch(say(0.05), /rija/); assert.match(say(0.2), /um pouco rija/); assert.match(say(0.7), /É rija/); assert.doesNotMatch(say(0.7, 0), /rija/);
});
