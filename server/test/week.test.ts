import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DAY, SEASON, YEAR } from '../src/engine/config.ts';
import { World } from '../src/engine/world.ts';
import { encodeFrame } from '../src/frame.ts';
import { encodeSheet } from '../src/atlas.ts';
import { narrate } from '../src/chronicle.ts';
import { week } from '../src/week.ts';

test('o mundo da semana, com todas as regras, guarda-se e retoma-se igual, e tudo o que lá acontece tem texto', () => {
  const w = week(new World(2, true, 2)); assert.equal(w.trees.length, 0); assert.equal(w.springs!.wells.length, 4);
  for (let i = 0; i < SEASON + 2 * DAY; i++) { w.step(); for (const e of w.events) if (e.type !== 'ano') { const said = narrate(e); if (said) assert.doesNotMatch(said.title + said.text, /undefined|NaN|null/); } w.events.length = 0; } assert.ok(w.creatures.length > 20);
  const b = World.load(JSON.parse(JSON.stringify(w.save()))); b.parasites = true; for (const x of [w, b]) x.tick = YEAR - 300;
  for (let i = 0; i < 700; i++) { w.step(); b.step(); assert.deepEqual(b.events, w.events); w.events.length = b.events.length = 0; if (i % 100 === 0) { for (const c of b.creatures.slice(0, 4)) b.inspect(c.id); encodeFrame(b); encodeSheet(b); } }
  assert.equal(JSON.stringify(b.save()), JSON.stringify(w.save()));
});
