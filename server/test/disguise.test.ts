import assert from 'node:assert/strict';
import { test } from 'node:test';
import { H, TILE, TW, W } from '../src/engine/config.ts';
import { blends, GROUND, groundOf, looks, NEARER, seenFrom } from '../src/engine/disguise.ts';
import { G, NI } from '../src/engine/genome.ts';
import { firstGenome } from '../src/engine/origin.ts';
import { Rng } from '../src/engine/rng.ts';
import { World } from '../src/engine/world.ts';

test('a cor certa e estar quieto escondem, mostrar-se desfaz tudo', () => {
  GROUND.forEach((h, k) => { assert.equal(blends(h, k), 1); GROUND.forEach((_, j) => { if (j !== k) assert.equal(blends(h, j), 0); }); });
  assert.equal(seenFrom(1, 1, 0), NEARER); assert.equal(seenFrom(0, 1, 0), 1); assert.equal(seenFrom(1, 0, 0), 1); assert.equal(seenFrom(1, 1, 1), 1); assert.ok(looks(9, 1) > 9); assert.equal(looks(9, -1), 9); assert.equal(groundOf(0, 1), 0);
});
/** Dois bichos na mesma terra, um a olhar para o outro. */
const pair = (rule: boolean, away: number, still = 1, shown = 0) => {
  const w = new World(3, false, 2); w.spontaneous = false; if (rule) w.blend(); const i = w.terrain.land.find((t) => t % TW > 10 && t % TW < TW - 10 && [0, 1, 2, 3, 4, 5, 6].every((k) => w.terrain.land.includes(t + k)))!, x = (i % TW + 0.5) * TILE, y = (Math.floor(i / TW) + 0.5) * TILE;
  const g = firstGenome(new Rng(2)), a = w.spawn(g.slice(), x, y, null, 60); a.a = 0; const h = g.slice(), at = Math.floor(y / TILE) * TW + Math.floor((x + away) / TILE); h[G.hue] = GROUND[groundOf(w.terrain.elevation[at]!, w.terrain.fertility[at]!, w.sea)]!;
  const o = w.spawn(h, x + away, y, null, 60); o.still = still; o.out[4] = shown; w['index'](); const inp = new Float64Array(NI + w['extra'].length); w.sense(a, inp); return { near: inp[11]!, size: inp[14]!, w, a, o };
};
test('escondido só se vê de perto, e quem se mostra vê-se sempre e parece maior', () => {
  const { a, w } = pair(false, 40), far = Math.min(110, w.sees(a) * 0.8); assert.ok(far > w.sees(a) * NEARER);
  assert.ok(pair(false, far).near > 0); assert.equal(pair(true, far).near, 0); assert.ok(pair(true, far, 0).near > 0, 'a andar vê-se'); assert.ok(pair(true, far, 1, 1).near > 0); assert.ok(pair(true, w.sees(a) * NEARER * 0.8).near > 0);
  assert.ok(pair(true, far, 1, 1).size > pair(false, far, 1, 1).size); assert.equal(pair(true, far, 0).size, pair(false, far, 0).size);
});
test('estar quieto demora, e andar estraga', () => {
  const { w, o } = pair(true, 40, 0); const go = (n: number, push: number) => { for (let i = 0; i < n; i++) { o.out[0] = push; w.tick = o.id % 2 ? 2 * i : 2 * i + 1; w['index'](); w['live'](o); o.energy = o.emax; o.water = 1; } }; go(10, -1); assert.ok(o.still > 0.2 && o.still < 0.6); go(80, -1); assert.ok(o.still > 0.95); go(60, 1); assert.ok(o.still < 0.2);
});
test('guardar ou observar a meio não muda o futuro, e fora da regra não fica rasto', () => {
  const w = new World(8, true, 2); w.weight = true; w.acquaint(); w.darken(); w.blend(); for (let i = 0; i < 1500; i++) { w.step(); w.events.length = 0; } assert.ok(w.creatures.some((c) => c.still > 0.3));
  const b = World.load(JSON.parse(JSON.stringify(w.save()))); assert.ok(b.guise); for (let i = 0; i < 1500; i++) { w.step(); b.step(); w.events.length = b.events.length = 0; if (i % 100 === 0) for (const c of b.creatures.slice(0, 4)) b.inspect(c.id); } assert.equal(JSON.stringify(b.save()), JSON.stringify(w.save()));
  const none = new World(8, true, 2); for (let i = 0; i < 300; i++) none.step(); const s = JSON.stringify(none.save()); assert.ok(!s.includes('"guise"') && !s.includes('"still"')); void [W, H];
});
