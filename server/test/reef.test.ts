import assert from 'node:assert/strict';
import { test } from 'node:test';
import { narrate } from '../src/chronicle.ts';
import { BIG, reaches, Reef } from '../src/engine/reef.ts';
import { SWIMMER } from '../src/engine/brine.ts';
import { DAY, TILE, TW, YEAR } from '../src/engine/config.ts';
import { G, randomGenome } from '../src/engine/genome.ts';
import { Rng } from '../src/engine/rng.ts';
import { tileAt } from '../src/engine/terrain.ts';
import { World } from '../src/engine/world.ts';
import { welcome } from '../src/newcomers.ts';

const sea = (): World => { const w = new World(3, false); w.spring(); w.spontaneous = false; w.school(); w.sift(); w.moor(); w.cement(); return w; };
const run = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } return w; }, print = (w: World) => JSON.stringify(w.save());
function put(w: World, anchor: number, deep = false, sieve = 1) {
  const on = w.terrain.elevation.findIndex((v, i) => v <= w.sea && i % TW > 6 && i % TW < TW - 6 && i > TW * 6 && w['isDeep']((i % TW + 0.5) * TILE, (Math.floor(i / TW) + 0.5) * TILE) === deep && w['isDeep']((i % TW + 1.5) * TILE, (Math.floor(i / TW) + 0.5) * TILE) === deep), g = randomGenome(new Rng(2)); g.fill(0); g.set(SWIMMER); g[G.size] = 0.5; g[G.sieve] = sieve; g[G.anchor] = anchor;
  const c = w.spawn(g, (on % TW + 0.5) * TILE, (Math.floor(on / TW) + 0.5) * TILE, null, 40); c.out.fill(0); return c;
}
test('a concha cresce com o tempo e com o tamanho, faz pedra, e o mar desfá-la', () => {
  const r = new Reef(); r.lay(5, 10, 0.2); assert.deepEqual(r.stone(), []); r.lay(5, 10, 0.3); assert.deepEqual([r.stone(), r.rev], [[5], 1]); r.lay(6, 5, 0.5); assert.deepEqual(r.stone(), [5]); for (let i = 0; i < 50; i++) r.lay(5, 10, 1); assert.equal(r.shells.get(5), 3);
  r.wear(20); assert.deepEqual(r.stone(), [5]); r.wear(20); assert.deepEqual([r.stone(), r.rev], [[], 2]); assert.deepEqual(Reef.load(r.save()).save(), r.save());
});
test('na pedra uma boca grande não chega a um corpo pequeno, e uma pequena chega', () => { assert.equal(reaches(4, 10), 0); assert.equal(reaches(4, 4), 1); assert.equal(reaches(9, 12), 1); });
test('quem está preso faz concha, e solto não', () => {
  const w = sea(), c = put(w, 0.62), i = tileAt(c.x, c.y); w.tick = 60; w['accrete'](w.reef!); const got = w.reef!.shells.get(i)!; assert.ok(got > 0); c.out[0] = 1; w['accrete'](w.reef!); assert.equal(w.reef!.shells.get(i), got);
  w.rocksNow()[i] = 0; c.out[0] = 0.9; assert.ok(!w.moored(c)); w.reef!.lay(i, 10, 1); assert.equal(w.rocksNow()[i], 1); assert.ok(w.moored(c), 'a pedra agarra melhor'); const o = put(w, 0); o.r = 4; c.r = 10; assert.equal(w['cranny'](o, c), 0);
});
test('o primeiro recife é notícia uma vez', () => {
  const w = sea(), c = put(w, 0.8), i = tileAt(c.x, c.y); for (let k = 0; k < BIG; k++) w.reef!.lay(i + k % 3 + TW * Math.floor(k / 3), 10, 1); w.events.length = 0; w.tick = DAY; w['accrete'](w.reef!); w['accrete'](w.reef!); const said = w.events.filter((e) => e.type === 'recife'); assert.equal(said.length, 1);
  const text = narrate(said[0]!)!.text; assert.match(text, /ainda lá vivem/); assert.doesNotMatch(text, /undefined|NaN/); assert.ok(YEAR > DAY);
});
test('liga-se num mundo vivo sem mudar nada, e guarda-se', () => {
  const w = new World(3, false); w.spring(); run(w, 900); const plain = World.load(JSON.parse(print(w))); welcome(plain, ['prender']); assert.deepEqual(welcome(w, ['prender', 'recifes']), ['prender', 'recifes']); w.events.length = 0; const at = (v: World) => v.creatures.map((c) => [c.x, c.energy]); assert.deepEqual(at(run(w, 1)), at(run(plain, 1)));
  for (const c of w.creatures) c.genome[G.anchor] = 0.9; run(w, 120); w.reef!.lay(tileAt(w.creatures[0]!.x, w.creatures[0]!.y), 10, 1); const copy = World.load(JSON.parse(print(w))); assert.equal(print(copy), print(w)); assert.equal(print(run(copy, 150)), print(run(w, 150))); assert.ok(w.reef!.shells.size > 1);
});
