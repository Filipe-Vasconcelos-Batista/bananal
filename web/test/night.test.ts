import test from 'node:test';
import assert from 'node:assert/strict';
import { dark, Daylight, ink } from '../src/night.ts';

/** Corre a luz a 60 imagens por segundo, com um fotograma do servidor a cada 80 ms, e devolve a tinta média de cada imagem. */
function run(ticksPerFrame: number, seconds: number, skip: number, hiccup = -1): { luz: number[]; fast: boolean } {
  const d = new Daylight(), luz: number[] = []; let tick = 0, sent = 0, fast = false;
  for (let now = 0; now < seconds * 1000; now += 1000 / 60) {
    // Um soluço: durante 400 ms não chega nada, e depois vem tudo junto.
    if (!(hiccup >= 0 && now > hiccup && now < hiccup + 400)) while (sent + 80 <= now) { sent += 80; tick += ticksPerFrame; }
    d.update(now, tick); if (now / 1000 > skip) { luz.push((d.west[0] + d.west[1] + d.west[2]) / 3); fast ||= d.fast; }
  }
  return { luz, fast };
}
const swing = (l: number[]) => Math.max(...l) - Math.min(...l);

test('a noite é escura à meia-noite, clara ao meio-dia e nunca dá saltos', () => {
  assert.deepEqual(ink(0.5), [255, 255, 255]); assert.equal(dark(0.5), 0); assert.equal(dark(0), 1);
  assert.deepEqual(ink(0), ink(1)); assert.deepEqual(ink(-0.01), ink(0.99));
  for (let p = 0; p < 1; p += 0.001) for (const j of [0, 1, 2]) assert.ok(Math.abs(ink(p + 0.001)[j]! - ink(p)[j]!) < 2.5);
});
test('a 1× e a 4× a luz segue a hora, mesmo com um soluço pelo meio', () => {
  for (const t of [2.4, 9.6]) assert.equal(run(t, 60, 0, 20000).fast, false);
  assert.ok(swing(run(9.6, 40, 5).luz) > 90);
});
test('a 16× e a 64× a luz não pisca', () => { for (const t of [38.4, 153.6]) assert.ok(swing(run(t, 30, 8).luz) < 1); });
