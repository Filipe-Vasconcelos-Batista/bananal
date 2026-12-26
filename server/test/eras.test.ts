import assert from 'node:assert/strict';
import { test } from 'node:test';
import { narrate } from '../src/chronicle.ts';
import { SEASON, W, YEAR } from '../src/engine/config.ts';
import { dawn, driftAt, ERAS, heatAt } from '../src/engine/eras.ts';
import { CLIMATE, World, type WorldEvent } from '../src/engine/world.ts';

const born = (seed: number, eras?: number) => { const w = new World(seed, true, 2); w.climate = { force: CLIMATE, years: 0, told: false, ...(eras && { eras }) }; return w; };
const run = (w: World, n: number) => { const all: WorldEvent[] = []; for (let i = 0; i < n; i++) { w.step(); all.push(...w.events); w.events.length = 0; } return all; };

test('o clima vai e volta, muda por degraus e nunca passa dos extremos', () => {
  assert.equal(driftAt(undefined, 99999), 0); assert.equal(driftAt(ERAS, 0), 0);
  assert.ok(Math.abs(driftAt(ERAS, ERAS / 4 * YEAR) - 1) < 1e-9); assert.ok(Math.abs(driftAt(ERAS, ERAS * 0.75 * YEAR) + 1) < 1e-9);
  assert.equal(driftAt(ERAS, 5 * SEASON), driftAt(ERAS, 6 * SEASON - 1));
  assert.equal(heatAt(W / 4, 9, 0), -0.5); assert.equal(heatAt(W, 9, 1), 1); assert.equal(heatAt(0, 9, 1), 0); assert.equal(heatAt(0, 9, -1), -1);
});
test('cada volta tem uma era quente e uma gelada', () => {
  const seen: string[] = []; for (let t = 1; t <= 2 * ERAS * YEAR; t++) { const d = dawn(ERAS, t); if (d) seen.push(d); }
  assert.deepEqual(seen, ['quente', 'gelada', 'quente', 'gelada']);
  assert.match(narrate({ tick: YEAR, type: 'era', data: { tipo: 'gelada' } })!.title, /gelada/);
});
test('guardar a meio de uma era não muda o futuro, e o mundo muda mesmo', () => {
  const a = born(4, 1), still = born(4), told = run(a, YEAR / 2 + 900); run(still, YEAR / 2 + 900);
  assert.ok(told.some((e) => e.type === 'era')); assert.notDeepEqual(a.save().creatures, still.save().creatures);
  const b = World.load(JSON.parse(JSON.stringify(a.save()))); assert.equal(b.climate!.eras, 1);
  assert.deepEqual(run(b, 5000), run(a, 5000)); assert.deepEqual(b.save(), a.save());
  assert.ok(!('eras' in still.save().climate!));
});
