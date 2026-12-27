import assert from 'node:assert/strict';
import { test } from 'node:test';
import { World } from '../../server/src/engine/world.ts';
import { encodeWinter } from '../../server/src/frame.ts';
import { bald, drawFrond, drawLitter, falls, partOf, PARTS, seasons, STAGES, stageOf } from '../src/winter.ts';

test('a página lê as letras que o servidor escreve: a cair, nua e a rebentar', () => {
  const w = new World(5, true, 2); assert.equal(encodeWinter(w), null); w.crowd(); w.overwinter(); const [a, b, c, d] = w.trees; a!.bare = 0.2; a!.cold = 0.1; b!.bare = 1; b!.cold = 0.3; c!.bare = 0.9; d!.bare = 0.25;
  const v = encodeWinter(w)!; assert.equal(v.length, w.trees.length); assert.deepEqual([...v.slice(0, 5)].map(stageOf), ['amarela', 'nua', 'botões', 'rebentos', 'cheia']); assert.equal(stageOf(undefined), 'cheia');
  assert.deepEqual([...'0123456789'].map(stageOf).filter((s, i, all) => s !== all[i - 1]), ['cheia', 'amarela', 'vermelha', 'rala', 'nua']);
});
test('caem tantas folhas quanto o gene manda, e quem o tem a zero fica como sempre', () => {
  for (const n of [5, 7, 8, 10, 13]) { const many = (part: number) => Array.from({ length: n }, (_, i) => falls(i, n, part)).filter(Boolean).length; assert.equal(many(0), 0); assert.equal(many(PARTS), n); assert.ok(Math.abs(many(PARTS / 2) - n / 2) <= 0.5); }
  assert.equal(partOf(0.05), 0); assert.equal(partOf(1), PARTS); assert.ok(bald('nua', PARTS) && !bald('nua', 1) && !bald('cheia', PARTS));
});
test('cada altura desenha-se de maneira diferente, e sempre igual', () => {
  const draw = (f: (g: CanvasRenderingContext2D) => void) => { const log: unknown[] = [], g = new Proxy({}, { get: (_, k) => (...a: unknown[]) => { log.push(k, ...a); }, set: (_, k, v) => { log.push(k, v); return true; } }) as CanvasRenderingContext2D; f(g); return JSON.stringify(log); };
  const all = STAGES.slice(1).map((s) => draw((g) => { for (let i = 0; i < 8; i++) drawFrond(g, s, i, 80); drawLitter(g, s, PARTS); })); assert.equal(new Set(all).size, STAGES.length - 1); assert.equal(draw((g) => drawLitter(g, 'nua', 2)), draw((g) => drawLitter(g, 'nua', 2)));
});
test('a ficha só fala do gene a quem o tem', () => { assert.equal(seasons(0, 'cheia'), ''); assert.match(seasons(0, 'nua'), /queimando/); assert.match(seasons(1, 'nua'), /todas/); assert.match(seasons(0.5, 'amarela'), /metade/); assert.match(seasons(0.5, 'rebentos'), /rebentar/); });
