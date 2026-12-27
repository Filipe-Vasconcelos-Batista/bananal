import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FRESH, LASTS, middleOf, onFault, Shock, STAGE, strands, sway, SWAY, type Tremor } from '../src/quakes.ts';

const quake = (force = 9, at = 1000): Tremor => ({ at, force, wave: 0, spots: [100, 100, 300, 200, 100, 100] });
test('o meio fica mais perto de onde soltou mais', () => { assert.deepEqual(middleOf(quake()), { x: 125, y: 100 }); });
test('a câmara só vai aos que se sentem e que foram há pouco', () => {
  assert.equal(onFault(null, 5, 1), null); assert.equal(onFault(quake(1), 1001, 1), null); assert.ok(onFault(quake(), 1001, 1)); assert.equal(onFault(quake(), 1001 + STAGE, 1), null); assert.ok(onFault(quake(), 1001 + STAGE, 4));
});
test('o ecrã abana pouco, cada vez menos, e acaba no sítio', () => {
  const top = (from: number, near = true): number => { let m = 0; for (let t = from; t < from + 400; t++) { const p = sway(60, t, near); m = Math.max(m, Math.abs(p.x), Math.abs(p.y)); } return m; };
  assert.ok(top(0) <= SWAY && top(0) > 1); assert.ok(top(2000) < top(0)); assert.ok(top(0, false) < top(0) / 2); assert.deepEqual(sway(60, LASTS, true), { x: 0, y: 0 });
});
test('cada terramoto vê-se uma vez, e um antigo não se mostra ao abrir a página', () => {
  const s = new Shock(false), q = quake(); assert.equal(s.look(null, 900, 1, 0), -1); assert.equal(s.look(q, 1010, 1, 100), 0); assert.equal(s.look(q, 1020, 1, 600), 500); assert.equal(s.look(q, 1200, 1, 100 + LASTS), -1); assert.equal(s.look(quake(9, 1300), 1301, 1, 9000), 0);
  assert.equal(new Shock(false).look(q, 1001 + FRESH, 1, 0), -1); assert.deepEqual(new Shock(true).shift(q, 10, true), { x: 0, y: 0 });
});
test('uma borda sai em linhas seguidas, e parte-se onde há um buraco', () => {
  const l = strands([0, 1, 2, 3, 4, 5, 6, 7, 8, 30, 31, 32, 33, 34], 100, 20); assert.equal(l.length, 2); assert.deepEqual(l[0]![0], { x: 10, y: 10 }); assert.deepEqual(l[0]!.at(-1), { x: 170, y: 10 });
});
