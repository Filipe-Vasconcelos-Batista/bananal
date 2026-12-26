import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DAY, SEA, SEASON, TILE, TW } from '../src/engine/config.ts';
import { randomGenome } from '../src/engine/genome.ts';
import { Rng } from '../src/engine/rng.ts';
import { BELLY, dunged, GUT } from '../src/engine/seeds.ts';
import { World, type Creature } from '../src/engine/world.ts';

const at = (i: number) => [(i % TW + 0.5) * TILE, (Math.floor(i / TW) + 0.5) * TILE] as const;
/** Uma ilha sem árvores nem bichos, só com um, e as sementes que se lhe derem. */
function lone(): { w: World; c: Creature; rich: number; wet: number } {
  const w = new World(3, false); w.spontaneous = false; w.trees = []; w.nf = 0; w.creatures.length = 0; w.swallow(); const f = w.terrain.fertility, rich = f.indexOf(Math.max(...f)), wet = w.terrain.elevation.findIndex((e) => e < SEA - 0.05);
  const [x, y] = at(rich); return { w, c: w.spawn(randomGenome(new Rng(1)), x, y, null, 100), rich, wet };
}
test('a semente nasce onde estiver quem a comeu quando a larga, e nunca antes', () => {
  const { w, c, rich } = lone(); for (let i = 0; i < 40; i++) w.seeds!.push({ by: c.id, due: 50 + i });
  w.tick = 49; w['drop'](w.seeds!); assert.equal(w.trees.length, 0); assert.equal(w.seeds!.length, 40);
  w.tick = 100; w['drop'](w.seeds!); assert.equal(w.seeds!.length, 0); assert.equal(w.trees.length, 1); assert.deepEqual([w.trees[0]!.x, w.trees[0]!.y], [...at(rich)]);
});
test('no mar perde-se, e quem morre larga ali as que levava e só essas', () => {
  const { w, c, wet } = lone(); [c.x, c.y] = at(wet); for (let i = 0; i < 40; i++) w.seeds!.push({ by: c.id, due: 1 }); w.tick = 5; w['drop'](w.seeds!); assert.equal(w.trees.length + w.seeds!.length, 0);
  const b = lone(); for (let i = 0; i < 40; i++) b.w.seeds!.push({ by: b.c.id, due: 9e9 }); b.w.seeds!.push({ by: 999, due: 9e9 }); b.w['drop'](b.w.seeds!, b.c); assert.equal(b.w.trees.length, 1); assert.deepEqual(b.w.seeds!.map((s) => s.by), [999]);
});
test('o estrume ajuda, mas não faz milagres', () => { assert.equal(dunged(0), 0); assert.equal(dunged(1), 1); assert.ok(dunged(0.4) > 0.4); assert.ok(GUT[0] < GUT[1] && GUT[1] < 3 * DAY); });
test('sem a regra não fica rasto; com ela viajam sementes com os genes da mãe, e guardar a meio não muda nada', () => {
  assert.ok(!('seeds' in new World(3).save())); const w = new World(7, true, 2); w.swallow(); let most = 0;
  for (let i = 0; i < SEASON * 2; i++) { w.step(); w.events.length = 0; most = Math.max(most, w.seeds!.length); for (const c of i % 200 ? [] : w.creatures) assert.ok(w.inspect(c.id)!.seeds! <= BELLY); }
  assert.ok(most > 3, `só ${most}`); assert.ok(w.sown.eaten > 0); const b = World.load(JSON.parse(JSON.stringify(w.save()))); b.sown = { ...w.sown }; assert.deepEqual(b.save(), w.save());
  for (let i = 0; i < SEASON; i++) { w.step(); b.step(); assert.deepEqual(b.events, w.events); w.events.length = b.events.length = 0; } assert.deepEqual(b.save(), w.save());
});
