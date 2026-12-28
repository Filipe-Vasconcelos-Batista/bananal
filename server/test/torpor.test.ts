import assert from 'node:assert/strict';
import { test } from 'node:test';
import { narrate } from '../src/chronicle.ts';
import { G } from '../src/engine/genome.ts';
import { firstGenome } from '../src/engine/origin.ts';
import { Rng } from '../src/engine/rng.ts';
import { DEEPEST, HUDDLE, pulse, REWARM } from '../src/engine/torpor.ts';
import { World } from '../src/engine/world.ts';
import { stride } from '../src/engine/atonce.ts';
import { welcome } from '../src/newcomers.ts';
import { dozes } from '../../web/src/torpor.ts';

const one = (): { w: World; c: World['creatures'][number]; turn: (force: number) => void } => {
  const w = new World(4, false); w.spontaneous = false; w.tuck(); w.numbDown(); const i = w.terrain.land[Math.floor(w.terrain.land.length / 2)]!, c = w.spawn(firstGenome(new Rng(2)), (i % 96 + 0.5) * 20, (Math.floor(i / 96) + 0.5) * 20, null, 60);
  return { w, c, turn: (force) => { c.out[0] = force; w['slumber'](c, w.sleep!); } };
};
const print = (w: World) => JSON.stringify(w.save()), run = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } return w; };
test('só abranda quem tem o gene e adormece com fome', () => { assert.equal(pulse(0, 0.1), 1); assert.equal(pulse(1, 0.9), 1); assert.equal(pulse(1, 0.1), 1 - DEEPEST); assert.ok(pulse(0.5, 0.1) > pulse(1, 0.1)); });
test('a dormir fundo gasta muito menos e dorme muito mais, e acordar custa', () => {
  const nap = (gene: number) => { const { w, c, turn } = one(); c.genome[G.torpor] = gene; c.asleep = true; c.tired = 0.9; c.energy = c.emax * 0.3; w['index'](); let n = 0; while (c.asleep && n < 9000) { turn(-1); n++; } const woke = c.energy; c.asleep = true; c.energy = c.emax * 0.3; const had = c.energy; for (let i = 0; i < 20; i++) w.move(c, stride()); return { n, woke: 0.3 - woke / c.emax, spent: had - c.energy }; };
  const light = nap(0), deep = nap(1); assert.ok(deep.n > light.n * 8, `${deep.n} ${light.n}`); assert.ok(deep.spent < light.spent * 0.2); assert.equal(light.woke, 0); assert.ok(Math.abs(deep.woke - REWARM) < 1e-6);
});
test('é notícia uma vez, e a ficha di-lo', () => {
  const { w, c } = one(); for (let i = 1; i < HUDDLE; i++) w.spawn(c.genome, c.x, c.y, null, 60).species = c.species; w.species.get(c.species)!.recognised = true; w['lookForHuddle'](w.torpor!); assert.ok(!w.torpor!.told);
  for (const o of w.creatures) { o.genome[G.torpor] = 0.8; o.asleep = true; o.energy = o.emax * 0.2; } w.events.length = 0; w['lookForHuddle'](w.torpor!); const text = narrate(w.events.find((e) => e.type === 'hibernar')!)!.text; assert.match(text, /Ninguém lhes disse/); assert.doesNotMatch(text, /undefined|NaN/);
  assert.match(dozes({ asleep: true, torpor: 0.5, pulse: 0.54 }), /54%/); assert.equal(dozes({ asleep: true, torpor: 0, pulse: 1 }), '');
});
test('liga-se num mundo vivo sem mudar nada, herda-se e guarda-se', () => {
  const w = new World(8, true, 2); w.tuck(); run(w, 900); const plain = World.load(JSON.parse(print(w))); assert.deepEqual(welcome(w, ['hibernar']), ['hibernar']); w.events.length = 0; const at = (v: World) => v.creatures.map((c) => [c.x, c.energy]); assert.deepEqual(at(run(w, 1)), at(run(plain, 1)));
  for (const c of w.creatures) { c.genome[G.torpor] = 0.8; c.energy *= 0.4; } run(w, 600); assert.ok(w.creatures.some((c) => w['beats'](c) < 1)); const copy = World.load(JSON.parse(print(w))); assert.equal(print(copy), print(w)); assert.equal(print(run(copy, 150)), print(run(w, 150)));
});
