import assert from 'node:assert/strict';
import { test } from 'node:test';
import { anchors, code, decode, formed, NEUTRAL } from '../src/outline.ts';

test('o número de uma forma lê-se e escreve-se, e a zero é o corpo de sempre', () => {
  assert.equal(code([0, 0, 0, 0, 0]), NEUTRAL); assert.deepEqual(decode(NEUTRAL), [0, 0, 0, 0, 0]); for (const s of [[1, -1, 1, 0, -1], [-3 / 7, 2 / 7, 0, 1, 0]]) assert.deepEqual(decode(code(s)), s);
});
test('as peças andam para o sítio certo do corpo novo', () => {
  const long = anchors([0.8, 0, 0, 0, 0], 1.12, 0.92), wide = anchors([-0.8, 0, 0, 0, 0], 1.12, 0.92), fins = anchors([0, 0, 0, 0.9, 0], 1.12, 0.92);
  assert.ok(long.at(1.12) > 1.4 && long.k(0) < 0.8); assert.ok(wide.at(1.12) < 0.9 && wide.k(0) > 1.25); assert.ok(fins.k(0) < 1.05, 'uma pata não vai para a ponta de uma barbatana');
  for (const s of [[0.8, 0, 1, 0.5, 0.4], [-1, 1, 1, 1, -1], [1, -1, 0, 1, 1]]) for (const x of [-0.7, -0.4, 0, 0.4, 0.6]) assert.ok(anchors(s, 1.47, 0.72).k(x) > 0.05 && anchors(s, 1.12, 0.92).k(x) < 4, `${s} ${x}`);
});
test('a ficha diz a forma, o que ela dá e o que custa', () => {
  const b = { v: [0.5, 0.3, 0.5, 0, 0], says: 'corpo comprido, mais largo à frente, com cauda', glide: 1.3, turn: 0.8, steer: 0.8, keep: 0.9 };
  assert.equal(formed(b), 'Tem o corpo comprido, mais largo à frente, com cauda. Comparado com o corpo de sempre: 30% mais depressa a nadar, 20% mais devagar a virar-se.'); assert.match(formed(b, true), /10% menos calor guardado/); assert.match(formed({ ...b, steer: 0.95 }), /vira-se a 95%/);
  assert.match(formed({ v: [0, 0, 0, 0, 0], says: 'corpo como o de sempre', glide: 1, turn: 1, steer: 1, keep: 1 }), /como sempre se mexeram/);
});
