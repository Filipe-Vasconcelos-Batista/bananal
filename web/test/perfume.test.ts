import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PERFUME_COST } from '../../server/src/engine/flora.ts';
import { strength } from '../../server/src/engine/perfume.ts';
import { scent, SCENTED, threads } from '../src/perfume.ts';

test('os fios de cheiro só aparecem com algum perfume, e nunca são mais de quatro', () => {
  assert.equal(threads(0), 0); assert.equal(threads(SCENTED - 0.01), 0); assert.equal(threads(SCENTED), 1); assert.equal(threads(0.5), 3); assert.equal(threads(1), 4);
});
test('a ficha diz quanto cheira e quanto paga, com as contas do servidor', () => {
  assert.match(scent(0, 0.5), /não tem perfume/); assert.match(scent(1, 0.5), new RegExp(`${strength(1)} vezes mais.*com ${PERFUME_COST * 100}%`)); assert.match(scent(0.1, 0.5), new RegExp(`mais ${Math.round((strength(0.1) - 1) * 100)}%`)); assert.match(scent(0.02, 0.5), /menos de 1%/);
  assert.match(scent(0.7, 0.1), /Promete muito e dá pouco/); assert.doesNotMatch(scent(0.7, 0.6), /Promete/);
});
