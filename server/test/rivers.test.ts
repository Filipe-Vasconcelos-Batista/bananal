import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SEA, TH, TW } from '../src/engine/config.ts';
import { drain, LAKE, nearestFresh, SPRING } from '../src/engine/rivers.ts';
import { makeTerrain } from '../src/engine/terrain.ts';

for (const seed of [2026, 12, 841]) test(`a água doce da ilha ${seed} desce sempre, chega toda ao mar e repete-se igual`, () => {
  const { elevation } = makeTerrain(seed), r = drain(elevation), n = TW * TH; assert.deepEqual(drain(elevation), r);
  let fallen = 0, arrived = 0;
  for (let i = 0; i < n; i++) {
    const to = r.down[i]!; if (to < 0) { assert.ok(elevation[i]! <= SEA); assert.equal(r.fresh[i], 0); arrived += r.flow[i]!; continue; }
    fallen++; assert.ok(r.level[to]! <= r.level[i]!); assert.ok(r.level[i]! >= elevation[i]!); assert.ok(r.flow[to]! > r.flow[i]! || r.down[to]! < 0);
    let at = i, steps = 0; while (r.down[at]! >= 0) { at = r.down[at]!; assert.ok(++steps < n); }
  }
  assert.equal(arrived, fallen);
  for (let i = 0; i < n; i++) if (r.fresh[i] === 1 && r.down[i]! >= 0 && r.down[r.down[i]!]! >= 0) assert.ok(r.fresh[r.down[i]!], 'um rio não acaba no meio da terra');
  assert.ok(r.fresh.some((v) => v === 1) && r.fresh.some((v) => v === 2));
});
test('uma cova enche até ao sítio mais baixo da borda, e a água sai por aí', () => {
  const e = new Float32Array(TW * TH), at = (x: number, y: number) => y * TW + x;
  for (let y = 10; y < 40; y++) for (let x = 10; x < 60; x++) e[at(x, y)] = 0.8;
  for (let y = 20; y < 26; y++) for (let x = 20; x < 28; x++) e[at(x, y)] = 0.5;
  e[at(23, 23)] = SEA - 0.1; for (let y = 26; y < 40; y++) e[at(24, y)] = 0.7;
  const r = drain(e); assert.equal(r.fresh[at(23, 23)], 2, 'uma cova abaixo do mar, no meio da terra, é doce'); assert.ok(Math.abs(r.level[at(22, 22)]! - 0.7) < 1e-6); assert.equal(r.fresh[at(15, 15)], 0);
  assert.equal(r.fresh.filter((v) => v === 2).length, 48); assert.ok(48 >= LAKE); assert.ok(r.flow[at(24, 39)]! >= 48 && 48 < SPRING);
});
test('com mais chuva a norte, os rios do norte levam mais água', () => {
  const { elevation } = makeTerrain(12), even = drain(elevation), north = drain(elevation, SEA, (i) => 2 * (1 - (i / TW | 0) / TH));
  const mouths = (r: ReturnType<typeof drain>, top: boolean) => { let s = 0; for (let i = 0; i < TW * TH; i++) if (r.down[i]! < 0 && (i / TW < TH / 2) === top) s += r.flow[i]!; return s; };
  assert.ok(mouths(north, true) > mouths(even, true)); assert.ok(mouths(north, false) < mouths(even, false));
});
test('de cada sítio com caminho por terra sabe-se onde fica a água doce mais próxima, e o mar não conta', () => {
  const { elevation } = makeTerrain(841), { fresh } = drain(elevation), near = nearestFresh(fresh, elevation); let dry = 0;
  for (let i = 0; i < TW * TH; i++) { if (fresh[i]) assert.equal(near[i], i); else if (elevation[i]! <= SEA) assert.equal(near[i], -1); else if (near[i]! < 0) dry++; else assert.ok(fresh[near[i]!]); }
  assert.ok(dry < 400, 'só ilhéus ficam sem água: ' + dry);
});
