import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Critter } from '../src/net.ts';
import { drawWake, GIANT, Spouts, weighs, whale } from '../src/whales.ts';

const canvas = () => { const n: Record<string, number> = {}; return { n, g: new Proxy({}, { get: (_, k) => () => { n[k as string] = (n[k as string] ?? 0) + 1; }, set: () => true }) as CanvasRenderingContext2D }; };
const giant = (o: Partial<Critter> = {}) => ({ id: 1, x: 5, y: 5, r: 13, aqua: 0.9, under: false, ...o }) as Critter;

test('só é gigante da água quem é grande, nada bem e não está no ar', () => {
  assert.ok(whale(giant())); assert.ok(!whale(giant({ r: GIANT - 0.1 }))); assert.ok(!whale(giant({ aqua: 0.4 }))); assert.ok(!whale(giant({ aloft: true })));
  const { n, g } = canvas(); drawWake(g, 13, 1); assert.equal(n.stroke, 3);
});
test('há um repuxo quando um gigante vem à tona, e só nessa altura', () => {
  const drawn = (c: Critter) => { const s = new Spouts(); return (now: number) => { s.look(new Map([[1, c]]), now); const { n, g } = canvas(); s.draw(g, now, () => c); return n.arc ?? 0; }; };
  const c = giant(), at = drawn(c); assert.equal(at(0), 0); c.under = true; assert.equal(at(100), 0); c.under = false; assert.ok(at(200) > 0); assert.equal(at(3000), 0);
  const small = giant({ r: 8 }), of = drawn(small); small.under = true; of(0); small.under = false; assert.equal(of(100), 0);
});
test('a ficha diz o que gasta aqui e o que gastaria do outro lado', () => {
  const o = { land: 0.4, water: 0.22, pace: 1.3, wet: true }; assert.match(weighs(o), /^Na água pesa menos: .*22%.*em terra gastaria 40%/); assert.match(weighs({ ...o, wet: false }), /^Em terra paga.*40%.*na água gastaria 22%/); assert.equal(weighs({ ...o, water: 0.4 }), '');
});
