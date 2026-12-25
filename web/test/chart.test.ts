import assert from 'node:assert/strict';
import { test } from 'node:test';
import { H, height, spread, trace } from '../src/chart.ts';
import type { Stat } from '../src/net.ts';
import { parted, seaAt } from '../src/tide.ts';

const YEAR = 14400, SEASON = YEAR / 4, tide = { top: 0.42, period: 40, split: 0.4 };
test('as faixas são os períodos em que o mar está acima do nível que parte a terra', () => {
  const all = parted(tide, 0, 130 * YEAR); assert.equal(all.length, 3);
  for (let s = 0; s < 130 * YEAR; s += SEASON) assert.equal(all.some(([a, b]) => s >= a && s < b), seaAt(tide, s) >= tide.split, String(s / YEAR));
  assert.ok(all.every(([a, b], i) => a - all[0]![0] === i * 40 * YEAR && b - a > 10 * YEAR));
});
test('as faixas cortam-se pelo tempo que se mostra, e sem mar que parta não há nenhuma', () => {
  assert.deepEqual(parted(tide, 19 * YEAR, 21 * YEAR), [[19 * YEAR, 21 * YEAR]]); assert.deepEqual(parted(tide, 0, YEAR), []);
  assert.deepEqual(parted(null, 0, 99 * YEAR), []); assert.deepEqual(parted({ ...tide, split: null }, 0, 99 * YEAR), []);
});
test('onde falta uma medida a linha parte-se, e nunca vai a zero', () => {
  const rows = [10, 20, null, 30, null, 0].map((lados, tick) => ({ tick, lados }) as Stat), d = trace(rows, 'lados', (t) => t, 100);
  assert.equal(d.match(/M/g)!.length, 3); assert.equal(d.match(/L/g)!.length, 1); assert.ok(!d.includes('NaN') && !d.includes('null'));
  assert.equal(height(-3, 100), height(0, 100)); assert.ok(height(100, 100) >= 0 && height(0, 100) < H);
});
test('as etiquetas não se tapam nem saem do gráfico, e ficam pela ordem das linhas', () => {
  for (const at of [[40, 41], [2, 2, 3], [82, 81, 80, 79], [10, 70]]) {
    const out = spread(at), order = at.map((_, i) => i).sort((a, b) => out[a]! - out[b]!);
    assert.ok(out.every((y) => y >= 8 && y <= H - 8), String(out)); assert.ok(order.every((i, k) => !k || out[i]! - out[order[k - 1]!]! >= 17 && at[i]! >= at[order[k - 1]!]!), String(out));
  }
});
