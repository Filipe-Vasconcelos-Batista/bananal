import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SEA, TH, TW } from '../src/engine/config.ts';
import { erode, heave } from '../src/engine/erosion.ts';
import { drain } from '../src/engine/rivers.ts';
import { makeTerrain } from '../src/engine/terrain.ts';

const sum = (e: Float32Array) => e.reduce((a, b) => a + b, 0), land = (e: Float32Array) => e.filter((v) => v > SEA).length;
test('a água muda a terra de sítio sem a criar nem a perder', () => {
  const e = makeTerrain(841).elevation.slice(), before = e.slice(); let moved = 0; for (let k = 0; k < 20; k++) moved += erode(e);
  assert.ok(moved > 1); assert.notDeepEqual(e, before); assert.ok(Math.abs(sum(e) - sum(before)) < 1e-3); assert.ok(e.every((v) => v >= 0 && v <= 1));
});
test('ao fim de um século os rios mudaram, ainda há rios e lagos, a ilha tem quase o mesmo tamanho e tudo se repete igual', () => {
  const live = (years: number) => { const root = makeTerrain(5).elevation, e = root.slice(); for (let k = 0; k < years * 4; k++) { erode(e); heave(e, root, 5, k / 4); } return e; };
  const e = live(100), root = makeTerrain(5).elevation, was = drain(root).fresh, now = drain(e).fresh; assert.deepEqual(live(100), e);
  let same = 0, rivers = 0; for (let i = 0; i < TW * TH; i++) if (was[i] === 1) { rivers++; if (now[i] === 1) same++; }
  assert.ok(same < rivers / 2); assert.ok(now.includes(1) && now.includes(2)); assert.ok(Math.abs(land(e) / land(root) - 1) < 0.25); assert.ok(Math.max(...e) > 0.8);
});
