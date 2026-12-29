import assert from 'node:assert/strict';
import { test } from 'node:test';
import { narrate } from '../src/chronicle.ts';
import { DAY, SEA } from '../src/engine/config.ts';
import { DRIES, LANDED, parches } from '../src/engine/drying.ts';
import { G, randomGenome } from '../src/engine/genome.ts';
import { Rng } from '../src/engine/rng.ts';
import { World } from '../src/engine/world.ts';
import { welcome } from '../src/newcomers.ts';

const run = (w: World, n: number) => { for (let i = 0; i < n; i++) w.step(); return w; }, print = (w: World) => JSON.stringify(w.save());
/** Quanta água gasta num instante, parado em terra seca, quem nada isto. */
function spends(w: World, aqua: number, dry: boolean): number {
  const g = randomGenome(new Rng(1)); g[G.aqua] = aqua; if (dry) w.parch(); else w.drying = null; const c = w.spawn(g, 100, 100, null, 40)!; c.water = 0.8; w['drink'](c, 0, false, 0); return 0.8 - c.water;
}
test('em terra seca mais quem é feito para nadar, e quem tem pele de terra não dá por nada', () => {
  const w = new World(3, false, 2); w.spontaneous = false; w.irrigate(); w.step(); w.terrain.elevation = w.terrain.elevation.map(() => SEA + 0.2); w['now']!.bank.fill(0 as never);
  const plain = spends(w, 1, false); assert.ok(plain > 0); assert.ok(Math.abs(spends(w, 1, true) / plain - (1 + DRIES)) < 1e-6); assert.ok(Math.abs(spends(w, 0, true) / plain - 1) < 1e-6); assert.ok(parches(0.5) - 1 < (parches(1) - 1) / 3, 'meio peixe seca bem menos de metade');
});
test('a primeira família com corpo de terra é notícia uma vez', () => {
  const w = new World(3, false, 2); w.spontaneous = false; w.parch(); const g = randomGenome(new Rng(2)); g[G.aqua] = 0.1; w['lookForLandBodies'](w.drying!); assert.equal(w.drying!.told, false);
  for (let i = 0; i < LANDED; i++) { const c = w.spawn(g, 100, 100, null, 40); c.species = w.creatures[0]!.species; } w['lookForLandBodies'](w.drying!); assert.equal(w.drying!.told, true);
  w.parch(); assert.equal(w.drying!.told, true, 'onde já havia não é notícia'); assert.match(narrate({ type: 'corpo de terra', tick: 0, data: { especie: 'Rana prima', vivos: 14, nada: 31 } })!.text, /Os 14 .* 31 de cem/);
});
test('liga-se num mundo vivo, guarda-se, e retomar a meio dá o mesmo', () => {
  assert.ok(!('drying' in run(new World(6, true, 2), 60).save())); const w = new World(11, true, 2); w.irrigate(); run(w, 300); assert.deepEqual(welcome(w, ['secar']), ['secar']);
  run(w, 137); const b = World.load(JSON.parse(print(w))); assert.equal(print(b), print(w)); assert.equal(print(run(b, DAY)), print(run(w, DAY)));
});
