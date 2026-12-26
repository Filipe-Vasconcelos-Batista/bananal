import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SWIMMER, treads } from '../../server/src/engine/brine.ts';
import { G } from '../../server/src/engine/genome.ts';
import { walks } from '../src/ashore.ts';
import { strays } from '../src/first.ts';
import { amendLawn, lawn, readLawn } from '../src/lawn.ts';

const say = (legs: number, share: number | null = 0.4) => walks({ legs, share, wet: false, eating: false, pace: [treads(legs, false), treads(legs, true)] });
test('a ficha diz que patas tem e o que lhe dão', () => {
  assert.match(say(0), /^Não tem patas: em terra anda de rastos, a 20% .* 40% da energia veio das árvores\.$/); assert.match(say(0.2), /cotos.* a 36%/); assert.match(say(0.5), /patas curtas.* a 60% .*na água perdem-lhe 13%/); assert.match(say(1), /boas patas.* a 100%/); assert.match(say(0, null), /Ainda não comeu nada/);
});
test('quando os primeiros já nadavam bem, nadar bem não é novidade, e nadar mal é', () => {
  const g = [...SWIMMER]; assert.equal(strays(g, SWIMMER), 'Ainda é quase igual aos primeiros bichos da ilha.'); g[G.aqua] = 0.3; assert.match(strays(g, SWIMMER), /mas já nada pior\.$/);
});
test('o prado traz as algas marcadas à parte da erva', () => {
  readLawn(String.fromCharCode(48 + (64 | 5 << 3), 48 + (3 << 3 | 2), 48)); assert.deepEqual([...lawn.tall], [5, 3, 0]); assert.deepEqual([...lawn.sea], [1, 0, 0]); assert.deepEqual([...lawn.worn], [0, 2, 0]); amendLawn([0, 64 | 1 << 3]); assert.deepEqual([lawn.tall[0], lawn.sea[0]], [1, 1]);
});
