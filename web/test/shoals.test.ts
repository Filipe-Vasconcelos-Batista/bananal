import assert from 'node:assert/strict';
import { test } from 'node:test';
import { HOLD } from '../../server/src/engine/depths.ts';
import { SHOAL as SENT } from '../../server/src/frame.ts';
import type { Critter } from '../src/net.ts';
import { Bubbles, drawCatch, drawShoal, gulls, plunges, readShoals, SHOAL } from '../src/shoals.ts';

/** Uma tela que só conta quantas vezes se chama cada coisa. */
const canvas = () => { const n: Record<string, number> = {}; return { n, g: new Proxy({}, { get: (_, k) => () => { n[k as string] = (n[k as string] ?? 0) + 1; }, set: () => true }) as CanvasRenderingContext2D }; };

test('os cardumes chegam como o servidor os manda, e onde comeram há menos riscos, mas nunca nenhum', () => {
  assert.equal(SHOAL, SENT); assert.deepEqual(readShoals([7, 100, 200, 50, 100]), [{ id: 7, x: 100, y: 200, top: 0.5, low: 1 }]); assert.deepEqual(readShoals([]), []);
  const lines = (top: number, low: number) => { const { n, g } = canvas(); drawShoal(g, { id: 1, x: 0, y: 0, top, low }, 1, 1); return n.lineTo ?? 0; }; assert.ok(lines(0, 0) > 0); assert.ok(lines(0.5, 0.5) > lines(0, 0) && lines(0.5, 0.5) < lines(1, 1)); assert.ok(lines(1, 1) < 40);
});
test('há bolhas quando alguém vem à tona, e só nessa altura', () => {
  const b = new Bubbles(), c = { id: 1, x: 5, y: 5, r: 9, under: false } as Critter, drawn = (now: number) => { b.look([c], now); const { n, g } = canvas(); b.draw(g, now, () => true); return n.arc ?? 0; };
  assert.equal(drawn(0), 0); c.under = true; assert.equal(drawn(100), 0); c.under = false; assert.ok(drawn(200) > 0); assert.ok(drawn(900) > 0); assert.equal(drawn(2000), 0);
});
test('a ficha diz de que vive e quanto tempo aguenta', () => {
  assert.match(plunges({ share: null, dive: 0, under: false, air: 1 }), /Ainda não comeu nada\. Não mergulha/); assert.match(plunges({ share: 0.4, dive: 1, under: true, air: 0.5 }), new RegExp(`40% .*água ${Math.round(HOLD / 30)} segundos.*terra`)); assert.match(plunges({ share: 0.4, dive: 0.05, under: false, air: 1 }), /menos de um segundo/); assert.match(plunges({ share: 0, dive: 0.11, under: false, air: 1 }), /quase nada.* 1 segundo,/);
});
test('quem pesca a voar leva um peixe na boca, e a ficha diz quanto já apanhou', () => {
  const { n, g } = canvas(); drawCatch(g, 9, 0.3); assert.ok(n.ellipse === 1 && n.fill === 1);
  assert.equal(gulls({ flies: false, share: 0, fishing: false }), ''); assert.equal(gulls({ flies: false, share: null, fishing: false }), ''); assert.match(gulls({ flies: true, share: null, fishing: false }), /^Pode apanhar.*quase não/);
  assert.equal(gulls({ flies: true, share: 0.4, fishing: true }), 'Anda a pescar sem pousar. Apanhou no mar, a voar, 40% do que já comeu.'); assert.match(gulls({ flies: false, share: 0.2, fishing: false }), /^Apanhou.*20%/);
});
