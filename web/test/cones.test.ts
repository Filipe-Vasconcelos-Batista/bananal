import assert from 'node:assert/strict';
import { test } from 'node:test';
import { bides, drawCones, drawShoots, readCones } from '../src/cones.ts';

/** Um lápis que só toma nota do que lhe pedem. */
const pencil = () => { const log: string[] = []; return { log, g: new Proxy({}, { get: (_, k) => (...a: unknown[]) => { log.push(`${String(k)} ${a.join(' ')}`); }, set: () => true }) as CanvasRenderingContext2D }; };
test('lê-se a letra de cada árvore, e sem a regra não há nada', () => {
  assert.deepEqual(readCones('0'), { full: 0, fresh: false }); assert.deepEqual(readCones('7'), { full: 7, fresh: false }); assert.deepEqual(readCones('r'), { full: 0, fresh: true }); assert.deepEqual(readCones(undefined), { full: 0, fresh: false });
});
test('a ficha diz quanto guarda, se tem pinhas e de onde veio', () => {
  assert.equal(bides(0, readCones('0')), 'Não guarda sementes em pinhas.'); assert.equal(new Set([0.1, 0.4, 0.9].map((v) => bides(v, readCones('0')))).size, 3); assert.match(bides(0.4, readCones('3')), /pinhas fechadas na copa/); assert.match(bides(0.4, readCones('r')), /^Nasceu há pouco/);
});
test('quem guarda mais tem mais pinhas à vista, e quem não guarda não tem nenhuma', () => {
  const n = (letter: string) => { const p = pencil(); drawCones(p.g, readCones(letter), 10, 20, 90); return p.log.filter((l) => l.startsWith('translate')).length; }; assert.deepEqual(['0', '1', '9', 'r'].map(n), [0, 1, 9, 0]);
});
test('os rebentos só abanam se o tempo andar', () => { const at = (t: number) => { const p = pencil(); drawShoots(p.g, 10, 20, t, 2); return p.log.join(); }; assert.equal(at(0), at(0)); assert.notEqual(at(0), at(1)); });
