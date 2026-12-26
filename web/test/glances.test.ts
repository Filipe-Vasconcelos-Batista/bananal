import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FAMILIES as KINDS, familyOf } from '../../server/src/engine/insects.ts';
import { GLANCE as SENT } from '../../server/src/frame.ts';
import { FAMILIES, GLANCE, readGlances, said } from '../src/glances.ts';

test('a página lê os olhares como o servidor os manda, e chama às cores o que elas são', () => {
  assert.equal(GLANCE, SENT); assert.deepEqual(FAMILIES.map(([, hue]) => familyOf(hue / 360)), [...Array(KINDS).keys()]);
  assert.deepEqual(readGlances([7, 9, 1, 8, 7, 4]), [{ id: 7, other: 9, kind: 1 }, { id: 8, other: 7, kind: 4 }]); assert.deepEqual(readGlances([]), []);
});
test('a ficha diz o que pensa de cada cor, e as que ainda não encontrou', () => {
  const none = [0, 0, 0, 0, 0, 0]; assert.match(said({ views: none, known: none }), /Ainda não tem opinião.*ao pé de ninguém/);
  assert.match(said({ views: [0.3, -0.8, 0, 0, 0, 0], known: [1, 0.05, 0.9, 1, 0, 0] }), /^Dos bichos amarelos, aprendeu que mordem; dos bichos vermelhos, desconfia que o deixam em paz\. Ainda não esteve ao pé de bichos azuis e rosa\./);
});
