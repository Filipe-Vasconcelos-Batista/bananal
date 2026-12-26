import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SEA, TH, TW } from '../src/engine/config.ts';
import { erode, heave, waves } from '../src/engine/erosion.ts';
import { drain } from '../src/engine/rivers.ts';
import { makeTerrain } from '../src/engine/terrain.ts';

const sum = (e: Float32Array) => e.reduce((a, b) => a + b, 0), land = (e: Float32Array) => e.filter((v) => v > SEA).length;
test('a água e as ondas mudam a terra de sítio sem a criarem nem a perderem', () => {
  const e = makeTerrain(841).elevation.slice(), before = e.slice(); let moved = 0; for (let k = 0; k < 20; k++) { const w = drain(e); moved += erode(e, w); assert.ok(waves(e, w) > 0); }
  assert.ok(moved > 1); assert.notDeepEqual(e, before); assert.ok(Math.abs(sum(e) - sum(before)) < 1e-3); assert.ok(e.every((v) => v >= 0 && v <= 1));
});
/** Casas de terra encostadas ao mar. */
const coast = (e: Float32Array) => { const { down } = drain(e); let n = 0; down.forEach((to, i) => { if (to >= 0 && [1, -1, TW, -TW].some((d) => down[i + d]! < 0)) n++; }); return n; };
test('ao fim de um século os rios mudaram, ainda há rios e lagos, a ilha tem quase o mesmo tamanho, a costa as suas baías, e tudo se repete igual', () => {
  const live = (seed: number, years: number) => { const root = makeTerrain(seed).elevation, e = root.slice(); for (let k = 0; k < years * 4; k++) { const w = drain(e); erode(e, w); waves(e, w); heave(e, root, seed, k / 4); } return e; };
  assert.deepEqual(live(5, 10), live(5, 10));
  for (const seed of [5, 841]) {
    const e = live(seed, 100), root = makeTerrain(seed).elevation, was = drain(root).fresh, now = drain(e).fresh; let same = 0, rivers = 0; for (let i = 0; i < TW * TH; i++) if (was[i] === 1) { rivers++; if (now[i] === 1) same++; }
    assert.ok(same < rivers / 2); assert.ok(now.includes(1) && now.includes(2)); assert.ok(Math.abs(land(e) / land(root) - 1) < 0.1); assert.ok(coast(e) > coast(root) * 0.8); assert.ok(Math.max(...e) > 0.8);
  }
});
