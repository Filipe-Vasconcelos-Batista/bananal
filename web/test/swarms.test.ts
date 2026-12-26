import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FAMILIES as KINDS, familyOf } from '../../server/src/engine/insects.ts';
import { SWARM as SENT } from '../../server/src/frame.ts';
import { FAMILIES, heard, readSwarms, SWARM, workers } from '../src/swarms.ts';

test('a página lê os enxames como o servidor os manda, e conhece as mesmas famílias de cores', () => {
  assert.equal(SWARM, SENT); assert.equal(FAMILIES.length, KINDS); FAMILIES.forEach(([, hue], i) => assert.equal(familyOf(hue / 360), i));
  const [a, b] = readSwarms([7, 100, 200, 40, 12, 255, 30, 90, 5, 8, 1, 2, 3, 0, 0, 0, 0, 0]); assert.deepEqual(a, { id: 7, x: 100, y: 200, size: 40, honey: 12, hue: 1, sting: 0.3, diet: 0.9, victim: 5 }); assert.equal(b!.id, 8); assert.deepEqual(readSwarms([]), []);
});
test('a ficha só fala das cores de que já há opinião, da mais forte para a mais fraca', () => {
  assert.match(heard([0, 0, 0.05, 0, 0, 0]), /Ainda não tem opinião/); const said = heard([0.3, 0, 0, 0, -0.7, 0]); assert.match(said, /^Dos enxames azuis, aprendeu que faz mal; dos enxames vermelhos, desconfia que faz bem\./); assert.doesNotMatch(said, /verdes/);
});
test('ao longe desenham-se menos operárias, e há sempre algumas', () => { assert.ok(workers(60, 0.4) <= 6); assert.ok(workers(60, 2) > 10); assert.ok(workers(3, 0.4) >= 3); });
