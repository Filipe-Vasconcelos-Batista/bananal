import assert from 'node:assert/strict';
import { test } from 'node:test';
import { HOLE as SENT } from '../../server/src/frame.ts';
import { ROOM, SLOWER } from '../../server/src/engine/burrows.ts';
import { burrows, drawBurst, HOLE, peepers, readHoles, type Digger } from '../src/burrows.ts';
import type { Critter } from '../src/net.ts';

test('as tocas chegam como o servidor as manda, e cada um espreita da sua, num lugar só dele', () => {
  assert.equal(HOLE, SENT); assert.deepEqual(readHoles([3, 100, 200, 2, 150]), [{ id: 3, x: 100, y: 200, n: 2, wide: 1.5 }]); assert.deepEqual(readHoles([]), []);
  const holes = readHoles([1, 100, 100, ROOM, 100, 2, 160, 100, 0, 100]), c = (id: number, x: number, denned = true) => ({ id, x, y: 100, denned }) as Critter;
  const seen = peepers([...Array.from({ length: ROOM }, (_, i) => c(i, 95 + i)), c(9, 100, false)], holes); assert.equal(seen.length, ROOM); assert.equal(new Set(seen.map((p) => `${p.x} ${p.y}`)).size, ROOM); for (const p of seen) assert.ok(Math.hypot(p.x - 100, p.y - 100) < 8);
  assert.deepEqual(peepers([c(1, 400)], holes).map((p) => p.x), [400]);
});
test('a ficha diz o que as garras dão e custam, de que vive e se cabe', () => {
  const o: Digger = { claws: 1, inside: true, others: 1, digging: false, fits: true, share: 0.4 }; assert.match(burrows(o), new RegExp(`100%.*${Math.round(SLOWER * 100)}% da velocidade.*40% da energia.*com mais um`));
  assert.match(burrows({ ...o, claws: 0, inside: false, fits: false, share: 0 }), /^Não tem garras para escavar\. É grande de mais/); assert.match(burrows({ ...o, others: 0 }), /sozinho/);
});
test('onde há emboscadas, a ficha diz se está à espera e se se denunciou', () => {
  const o: Digger = { claws: 0, inside: true, others: 0, digging: false, fits: true, share: null }; assert.doesNotMatch(burrows(o), /boca aberta|Atacou/); assert.match(burrows({ ...o, lurks: true, bared: false }), /boca aberta/); assert.match(burrows({ ...o, lurks: true, bared: true }), /Atacou há pouco.*todos o veem/); assert.doesNotMatch(burrows({ ...o, inside: false, lurks: false, bared: false }), /Atacou/);
  const calls: number[] = [], g = new Proxy({ globalAlpha: 1 } as Record<string, unknown>, { get: (t, k) => k === 'arc' ? (x: number, y: number) => calls.push(Math.hypot(x, y)) : k in t ? t[k as string] : () => {}, set: (t, k, v) => { t[k as string] = v; return true; } }) as unknown as CanvasRenderingContext2D;
  drawBurst(g, 0, 0.1); const close = Math.max(...calls); calls.length = 0; drawBurst(g, 0, 0.9); assert.ok(calls.length > 5 && Math.max(...calls) > close);
});
