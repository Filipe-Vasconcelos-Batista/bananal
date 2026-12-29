import assert from 'node:assert/strict';
import { test } from 'node:test';
import { TH, TILE, TW, YEAR } from '../src/engine/config.ts';
import { CYCLE, GROWS, LASTS, lift, news, RAISED, rangeOf, REMAINS, resting, stature, sunkTo, SUNK } from '../src/engine/crust.ts';
import { REACH, swell, TURN } from '../src/engine/ebb.ts';
import { firstGenome } from '../src/engine/origin.ts';
import { narrate } from '../src/chronicle.ts';
import { Rng } from '../src/engine/rng.ts';
import { World } from '../src/engine/world.ts';

test('o mar começa em cima, fica em baixo a meio do ciclo e volta', () => { assert.ok(Math.abs(lift(0) + SUNK) < 1e-9); assert.ok(Math.abs(lift(CYCLE / 2) - RAISED) < 1e-9); assert.ok(Math.abs(lift(CYCLE) - lift(0)) < 1e-9); assert.deepEqual(news(5, CYCLE / 2).map((n) => n.type).filter((t) => t !== 'serra'), ['mar baixo']); });
test('uma serra cresce, gasta-se e desaparece, e levanta o chão só ao pé dela', () => {
  assert.equal(stature(0), 0); assert.ok(stature(GROWS) > 0.999); assert.equal(stature(LASTS), 0); for (let a = 1; a < LASTS; a++) assert.ok(Math.abs(stature(a) - stature(a - 1)) < 0.03);
  const r = rangeOf(7, 0), root = new Float32Array(TW * TH).fill(0.4), year = Math.floor(r.start) + GROWS, e = resting(root, 7, year); assert.ok(Math.max(...e) > 0.4 + lift(year) + 0.2); assert.ok(e.filter((v) => Math.abs(v - 0.4 - lift(year)) < 1e-3).length > 1000); assert.deepEqual([...resting(root, 7, year)], [...e]);
});
test('a maré dá a volta duas vezes por dia', () => { assert.equal(swell(0), 0); assert.ok(Math.abs(swell(TURN / 4) - REACH) < 1e-9); assert.ok(Math.abs(swell(TURN * 0.75) + REACH) < 1e-9); });
test('começa com menos terra, e há menos mar século e meio depois', () => {
  const a = new World(4, true, 2), before = a.terrain.land.length; a.rise(); assert.ok(a.terrain.land.length < before * 0.85); assert.ok(a.trees.length > 5); assert.ok(a.geo);
});
test('com a água em cima molha-se quem estava na areia, e sem marés não', () => {
  const w = new World(4, false); w.spontaneous = false; const e = w.terrain.elevation, i = e.findIndex((v) => v > w.sea + 0.004 && v < w.sea + 0.012), c = w.spawn(firstGenome(new Rng(2)), (i % TW + 0.5) * TILE, (Math.floor(i / TW) + 0.5) * TILE, null, 60);
  w.tick = TURN / 4; assert.equal(w['bathing'](c), false); w.swash(); assert.equal(w['bathing'](c), true); w.tick = TURN * 0.75; assert.equal(w['bathing'](c), false);
});
test('guardar ou observar a meio não muda o futuro, e fora da regra não fica rasto', () => {
  const w = new World(8, true, 2); w.weight = true; w.irrigate(); w.rise(); w.swash(); w.tick = YEAR / 4 - 400; for (let i = 0; i < 401; i++) { w.step(); w.events.length = 0; }
  const b = World.load(JSON.parse(JSON.stringify(w.save()))); assert.ok(b.crust && b.ebb); for (const x of [w, b]) x.tick = YEAR / 2 - 300; for (let i = 0; i < 700; i++) { w.step(); b.step(); w.events.length = b.events.length = 0; if (i % 100 === 0) for (const c of b.creatures.slice(0, 4)) b.inspect(c.id); } assert.equal(JSON.stringify(b.save()), JSON.stringify(w.save()));
  const s = JSON.stringify(new World(8, true, 2).save()); assert.ok(!s.includes('"crust"') && !s.includes('"ebb"'));
});
test('a terra que resta é notícia uma vez por marca, ao descer e ao voltar, e nunca no primeiro ano em que se olha', () => {
  assert.equal(sunkTo(36, null), 0); assert.equal(sunkTo(7.5, null), 2); assert.equal(sunkTo(4.9, 2), 3); assert.equal(sunkTo(5.2, 3), 3, 'um palmo de praia não conta'); assert.equal(sunkTo(6.3, 3), 2); assert.equal(sunkTo(0, 2), REMAINS.length); assert.equal(sunkTo(30, 5), 0);
  const w = new World(4, true, 2); w.rise(); const look = (h: number) => { w.terrain.elevation = w.terrain.elevation.map((_, i) => i % 100 < h ? w.sea + 0.1 : w.sea - 0.1); w.events.length = 0; w['countLand'](); return w.events.map((e) => narrate(e)!); };
  assert.deepEqual(look(7), []); assert.deepEqual(look(6), []); const down = look(4); assert.equal(down.length, 1); assert.match(down[0]!.text, /não chega a 5 em cada cem .*Estão em terra \d+ dos \d+ bichos/); assert.equal(w.save().remains, 3); assert.equal(World.load(JSON.parse(JSON.stringify(w.save()))).remains, 3);
  const up = look(9); assert.match(up[0]!.text, /mais de 5 de cada cem/); assert.doesNotMatch(up[0]!.text + down[0]!.text, /undefined|NaN/);
});
