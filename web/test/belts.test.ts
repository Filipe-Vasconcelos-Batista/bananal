import assert from 'node:assert/strict';
import { test } from 'node:test';
import { H, W, YEAR } from '../../server/src/engine/config.ts';
import * as engine from '../../server/src/engine/eras.ts';
import { across, frame, names, nearest, trace, up, walked, warm, ZONE, zones, type BeltsData, type Line } from '../src/belts.ts';
import { bandAt, driftAt, heatAt } from '../src/tide.ts';

const SEASON = YEAR / 4, line = (o: Partial<Line> & { id: number }): Line => ({ name: `Musa ${o.id}`, parent: 0, born: 0, died: null, now: 20, hue: 0.1, at: [], ...o });
const data = (): BeltsData => ({ now: 40 * SEASON, since: SEASON, equator: 0.7, eras: 4, ticks: Array.from({ length: 40 }, (_, i) => (i + 1) * SEASON), lines: [line({ id: 1, died: 20 * SEASON, now: 0, at: [[0, 20, 10, 0, 0, 100, 0], [5, 20, 20, 0, 0, 90, 5]] }), line({ id: 2, parent: 1, at: [[6, 14, 40, 0, 10, 20, 9], [39, 15, 44, 0, 10, 20, 9]] }), line({ id: 3, now: 50, at: [[39, 50, 45, 0, 0, 0, 0]] })] });

test('a página faz a mesma conta do calor que o motor', () => {
  for (const equator of [undefined, 0.68, 1]) for (const drift of [-1, -0.3, 0, 0.8]) for (let k = 0; k <= 10; k++) assert.equal(heatAt(W * k / 10, H * (10 - k) / 10, W, H, drift, equator), engine.heatAt(W * k / 10, H * (10 - k) / 10, drift, equator));
  for (const heat of [-0.9, -ZONE, 0, ZONE]) for (const drift of [-1, 0, 0.4, 1]) assert.equal(bandAt(heat, drift, 0.7), engine.bandAt(heat, drift, 0.7)); assert.equal(ZONE, engine.ZONE);
  for (const t of [0, 30000, 777777]) assert.equal(driftAt(60, t), engine.driftAt(60, t));
});
test('mais longe do equador é mais acima, e a mancha quente cabe sempre dentro da amena', () => {
  const d = data(), f = frame(d, 600, 300); assert.equal(across(f, f.from), 0); assert.equal(across(f, f.to), 600); assert.equal(up(f, 0), 300); assert.equal(up(f, 1), 0); assert.ok(up(f, 0.5) < up(f, 0.2)); assert.ok(f.top >= 0.6 && f.top <= 1);
  const ys = (s: string) => s.slice(1, -1).split('L').map((p) => +p.split(' ')[1]!), [mild, hot] = [ys(warm(f, d, -ZONE)), ys(warm(f, d, ZONE))]; assert.equal(mild.length, hot.length); mild.forEach((y, i) => assert.ok(y <= hot[i]! && y >= 0)); assert.ok(new Set(hot).size > 5);
  assert.equal(new Set(ys(warm(f, { ...d, eras: null }, 0)).slice(1, -1)).size, 1);
});
test('uma espécie nova sai de onde estava a mãe, e o dedo apanha a mais próxima', () => {
  const d = data(), f = frame(d, 600, 300), [a, b, c] = d.lines as [Line, Line, Line]; const own = trace(f, d, b, a); assert.ok(own.startsWith(`M${across(f, d.ticks[5]!).toFixed(1)} ${up(f, 0.2).toFixed(1)}`)); assert.equal(own.split('L').length, 3); assert.match(trace(f, d, c), /h\.01$/); assert.doesNotMatch(own, /NaN|undefined/);
  assert.deepEqual(nearest(f, d, across(f, d.ticks[6]!) + 3, up(f, 0.4), 20), { id: 2, k: 0 }); assert.equal(nearest(f, d, 300, 5, 20), null);
  const n = names(f, d, 16); assert.deepEqual(new Set(n.map((x) => x.l.id)), new Set([2, 3])); assert.ok(Math.abs(n[0]!.y - n[1]!.y) >= 16); assert.ok(n.every((x) => x.y > 0 && x.y < 300)); assert.equal(names({ ...f, h: 20 }, d, 16)[0]!.l.id, 3);
});
test('as frases somam cem, e só falam de auges onde há eras', () => {
  assert.equal(zones([0, 20, 0, 0, 20, 30, 0]), 'Em cada 100, 50 vivem no ameno, 30 vivem no quente e 20 vivem no frio.'); assert.equal(zones([0, 20, 0, 0, 0, 98, 0]), 'Vivem quase todos no quente.');
  assert.equal(walked([0, 1, 0, 0, 0, 0, 9], null, 0), ''); assert.match(walked([0, 1, 0, 0, 0, 0, 9], 60, 15 * YEAR), /último auge.*9% desse caminho para as pontas/); assert.match(walked([0, 1, 0, 0, 0, 0, -4], 60, 14 * YEAR), /princípio andaram 4% desse caminho para o equador/); assert.match(walked([0, 1, 0, 0, 0, 0, 1], 60, 0), /quase não saíram/);
});
