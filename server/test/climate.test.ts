import assert from 'node:assert/strict';
import { test } from 'node:test';
import { narrate } from '../src/chronicle.ts';
import { W, YEAR } from '../src/engine/config.ts';
import { G } from '../src/engine/genome.ts';
import { CLIMATE, World } from '../src/engine/world.ts';

const run = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } return w; };
const cold = (seed: number) => { const w = new World(seed); w.climate = { force: CLIMATE, years: 0, told: false }; return w; };

test('sem clima, a ilha guarda-se como dantes; com clima, leva-o consigo e o futuro é o mesmo', () => {
  assert.ok(!('climate' in new World(3).save())); assert.equal(World.load(new World(3).save()).climate, null);
  const a = run(cold(3), 1500), b = World.load(JSON.parse(JSON.stringify(a.save())));
  assert.equal(b.climate!.force, CLIMATE); run(a, 1500); run(b, 1500); assert.deepEqual(b.save(), a.save());
  assert.notDeepEqual(run(new World(3), 3000).save().creatures, a.save().creatures);
});
test('no frio o pequeno gasta mais, no quente gasta mais o grande, e a meio tanto faz', () => {
  /** Energia gasta num instante por um bicho deste tamanho, neste sítio, com clima e sem ele. */
  const extra = (size: number, x: number) => {
    const spent = [true, false].map((k) => { const w = k ? cold(5) : new World(5); w.creatures.length = 0; w.nf = 0; w.spontaneous = false; const c = w.spawn(new Float32Array(new World(5).creatures[0]?.genome.length ?? 308).fill(0), x, 700, null, 1000); c.genome[G.size] = size; w['derive'](c); c.energy = c.emax * 0.5; w['index'](); const e = c.energy; w['live'](c); return e - c.energy; });
    return spent[0]! - spent[1]!;
  };
  assert.ok(extra(0.1, 50) > 0); assert.ok(extra(0.9, 50) < 0); assert.ok(extra(0.1, W - 50) < 0); assert.ok(extra(0.9, W - 50) > 0); assert.ok(Math.abs(extra(0.9, W / 2)) < 1e-9);
});
test('a crónica conta a adaptação uma só vez, e só se durar', () => {
  const w = cold(7); w.creatures.length = 0; w.byId.clear(); const g = new Float32Array(new World(7).creatures[0]?.genome.length ?? 308);
  for (let i = 0; i < 40; i++) { const x = g.slice(); x[G.size] = i % 2 ? 0.3 : 0.7; w.spawn(x, i % 2 ? W - 100 : 100, 700, null, 50); }
  const told = () => { w.events.length = 0; w['compareSides'](w.climate!); return w.events.filter((e) => e.type === 'adaptação'); };
  assert.equal(told().length, 0); assert.equal(told().length, 0); const [e] = told(); assert.ok(e); assert.match(narrate(e)!.text, /oeste gelado/); assert.equal(told().length, 0);
});
test('o princípio diz se a ilha tem clima', () => {
  const at = (clima: number) => narrate({ tick: YEAR, type: 'princípio', data: { clima } })!.text;
  assert.match(at(1), /a leste faz sempre calor/); assert.doesNotMatch(at(0), /calor/);
});
