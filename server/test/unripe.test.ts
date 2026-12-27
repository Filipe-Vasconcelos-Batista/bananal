import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BANANA, RIPE_AT, YEAR } from '../src/engine/config.ts';
import { F, yieldOf } from '../src/engine/flora.ts';
import { yields } from '../src/engine/unripe.ts';
import { World } from '../src/engine/world.ts';
import { welcome } from '../src/newcomers.ts';

const print = (w: World): string => JSON.stringify(w.save());
function island(seed: number, gene: number, astray = false): World { const w = new World(seed, true, 2); w.toughen(astray); const g = (v: readonly number[]) => v.map((x, k) => k === F.green ? gene : x); for (const t of w.trees) t.genes = g(t.genes!); for (let i = 0; i < w.nf; i++) w.fg[i * w.ng + F.green] = gene; return w; }
const ripe = (w: World, ticks: number): number => { for (let k = 0; k < ticks; k++) w.step(); const [n, r] = w.unripe!.year; assert.ok(n > 50); return r / n; };

test('a dureza perde-se à medida que amadurece, e madura não há diferença', () => {
  assert.equal(yields(0, 0), 1); assert.equal(yields(1, 1), 1); assert.equal(yields(1, 1.7), 1); assert.ok(yields(0.05, 0) < 0.3 && yields(0.05, 0) > 0.1); assert.ok(yields(0.5, 0.2) < yields(0.5, 0.8)); assert.ok(yields(0.6, 0) < yields(0.3, 0));
});
test('onde a fruta verde é dura, come-se mais madura', () => { const n = YEAR / 3; assert.ok(ripe(island(5, 1), n) > ripe(island(5, 0), n) + 0.1); });
test('paga-se em fruta', () => { const g = Array.from({ length: 13 }, () => 0.5); g[F.green] = 0; const h = [...g]; h[F.green] = 1; assert.ok(yieldOf(h, false) < yieldOf(g, false)); assert.ok(yieldOf(h, false) > yieldOf(g, false) * 0.85); });
test('guardar e retomar dá o mesmo', () => { const w = island(11, 0.4); for (let k = 0; k < RIPE_AT; k++) w.step(); const v = World.load(JSON.parse(print(w))); for (let k = 0; k < 500; k++) { w.step(); v.step(); } assert.equal(print(v), print(w)); });
test('sem a regra não fica rasto, e pode chegar a uma ilha já viva', () => {
  const w = new World(9, true, 2); for (let k = 0; k < 60; k++) w.step(); assert.ok(!('unripe' in w.save())); assert.deepEqual(welcome(w, ['travo']), ['travo']); assert.ok(w.trees.every((t) => t.genes![F.green] === 0)); assert.ok([...Array(w.nf).keys()].every((i) => w.fk[i] !== BANANA || w.fg[i * w.ng + F.green] === 0)); for (let k = 0; k < 60; k++) w.step(); assert.ok(World.load(JSON.parse(print(w))).unripe);
});
