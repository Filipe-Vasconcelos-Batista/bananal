import assert from 'node:assert/strict';
import { test } from 'node:test';
import { narrate } from '../src/chronicle.ts';
import { SEASON, YEAR } from '../src/engine/config.ts';
import { Gas, NOTCH, PUFFS, season, SEEPS, SHOWS, UTMOST, warmth } from '../src/engine/gas.ts';
import { driftAt } from '../src/engine/eras.ts';
import { World } from '../src/engine/world.ts';
import { encodeCraters } from '../src/frame.ts';

const run = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } return w; }, print = (w: World) => JSON.stringify(w.save());
const old = () => World.load(JSON.parse(print(run(new World(11, true, 2), 600)))), years = (g: Gas, n: number, land = 100) => { for (let i = 0; i < n * 4; i++) g.turn(i * SEASON, land); return g; };

test('com o gás de sempre o calor é o de sempre, e nunca passa do máximo', () => { assert.equal(warmth(1), 0); assert.ok(warmth(2) > 0.1); assert.ok(warmth(0.5) < -0.1); assert.equal(warmth(1e9), UTMOST); assert.ok(warmth(1.01) === 0 && NOTCH > 0); });
test('uma erupção enorme aquece durante gerações, e depois passa', () => {
  const g = new Gas(100); g.puff(4 / PUFFS); assert.equal(g.turn(0, 100), 'aquece'); assert.ok(g.warm >= SHOWS); const hot = g.warm; years(g, 30); assert.ok(g.warm > 0.1 && g.warm < hot); years(g, 300); assert.ok(g.warm < 0);
});
test('sem erupções o ar fica com muito menos gás; com mais terra a chuva leva mais, com menos leva menos', () => {
  const left = (land: number) => years(new Gas(100), 600, land).amount; assert.ok(Math.abs(left(100) - SEEPS) < 0.01); assert.ok(left(250) < left(100)); assert.ok(left(20) > left(100)); assert.ok(season(5, 1) < 5);
});
test('é notícia quando muda, e não repete', () => {
  const g = new Gas(100); g.puff(4 / PUFFS); const said: string[] = []; for (let i = 0; i < 1600; i++) { const s = g.turn(i * SEASON, 100); if (s) said.push(s); } assert.equal(said[0], 'aquece'); assert.equal(said[1], 'volta'); assert.ok(said.length <= 3);
  for (const como of ['aquece', 'arrefece', 'volta']) assert.ok(narrate({ tick: YEAR, type: 'estufa', data: { como } })!.text.length > 60);
});
test('sem a regra não deixa rasto; ligada aquece os sítios, e a página recebe o mesmo calor', () => {
  const a = old(); assert.doesNotMatch(print(a), /"gas"/); const w = old(); w.crack(); const luck = [...w.rng.s]; w.swelter(); assert.deepEqual([...w.rng.s], luck); assert.equal(w.drift, driftAt(w.climate!.eras, w.tick)); const x = 500, y = 700, was = w.heat(x, y);
  w.gas!.puff(6 / PUFFS); run(w, SEASON + 5); assert.ok(w.gas!.warm > 0.2); assert.ok(w.heat(x, y) > was); const c = encodeCraters(w)!; assert.ok(Math.abs(w.drift - (driftAt(w.climate!.eras, w.tick) - w['chill'] + c.gas!.at(-1)![1])) < 1e-9);
  const b = World.load(JSON.parse(print(w))); assert.equal(b.drift, w.drift); assert.equal(print(run(b, 400)), print(run(w, 400)));
});
