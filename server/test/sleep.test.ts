import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DAY } from '../src/engine/config.ts';
import { firstGenome } from '../src/engine/origin.ts';
import { Rng } from '../src/engine/rng.ts';
import { ASLEEP, AWAKE, DROWSY, HEAVY_LEGS, legs, tires } from '../src/engine/sleep.ts';
import { World } from '../src/engine/world.ts';
import { BODY, encodeFrame, SLEEP_AT } from '../src/frame.ts';

const one = (): { w: World; c: World['creatures'][number]; turn: (force: number) => void } => {
  const w = new World(4, false); w.spontaneous = false; w.tuck(); const i = w.terrain.land[Math.floor(w.terrain.land.length / 2)]!, c = w.spawn(firstGenome(new Rng(2)), (i % 96 + 0.5) * 20, (Math.floor(i / 96) + 0.5) * 20, null, 60);
  return { w, c, turn: (force) => { c.out[0] = force; w['slumber'](c, w.sleep!); } };
};
test('correr e pensar cansam mais, e só com muito sono pesam as pernas', () => { assert.ok(tires(1, 5) > tires(0, 5)); assert.ok(tires(0, 24) > tires(0, 5)); assert.ok(1 / tires(1, 24) > AWAKE / 2); assert.equal(legs(0.5), 1); assert.equal(legs(1), 1 - HEAVY_LEGS); });
test('quem para com sono adormece por escolha, e acorda descansado', () => {
  const { w, c, turn } = one(); turn(-1); assert.ok(!c.asleep); while (c.tired < DROWSY) turn(1); assert.ok(!c.asleep); turn(-1); assert.ok(c.asleep); assert.deepEqual(w.sleep!.year.slice(0, 2), [1, 0]);
  let n = 0; while (c.asleep) { turn(-1); n++; } assert.ok(n < ASLEEP * 0.5); assert.ok(c.tired < 0.05);
});
test('quem nunca para cai de sono em perto de um dia', () => { const { w, c, turn } = one(); let n = 0; while (!c.asleep) { turn(1); n++; } assert.ok(n > DAY / 2 && n < DAY); assert.deepEqual(w.sleep!.year.slice(0, 2), [0, 1]); });
test('a dormir não se mexe nem morde, gasta menos, e o mapa sabe', () => {
  const { w, c } = one(); c.tired = 0.9; c.asleep = true; const { x, y } = c; c.v = 0; w.tick = 1; w['index'](); for (let i = 0; i < 50; i++) { w.tick++; w['live'](c); } assert.deepEqual([c.x, c.y], [x, y]); assert.ok([...c.out].every((v) => v === 0));
  const f = encodeFrame(w); assert.ok(f[12 + SLEEP_AT]! > 128); assert.equal(f.length, 12 + BODY + w.nf * 6);
});
test('guardar ou observar a meio não muda o futuro, e fora da regra não fica rasto', () => {
  const w = new World(8, true, 2); w.weight = true; w.tuck(); w.blend(); for (let i = 0; i < 1800; i++) { w.step(); w.events.length = 0; } assert.ok(w.creatures.some((c) => c.asleep)); assert.ok(w.creatures.some((c) => !c.asleep));
  const b = World.load(JSON.parse(JSON.stringify(w.save()))); assert.ok(b.sleep); for (let i = 0; i < 1500; i++) { w.step(); b.step(); w.events.length = b.events.length = 0; if (i % 100 === 0) for (const c of b.creatures.slice(0, 4)) b.inspect(c.id); } assert.equal(JSON.stringify(b.save()), JSON.stringify(w.save()));
  const none = new World(8, true, 2); for (let i = 0; i < 300; i++) none.step(); const s = JSON.stringify(none.save()); assert.ok(!s.includes('"sleep"') && !s.includes('"tired"') && !s.includes('"asleep"'));
});
