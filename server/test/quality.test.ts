import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ALGA, BANANA, MEAT, SEASON } from '../src/engine/config.ts';
import { G } from '../src/engine/genome.ts';
import { firstGenome } from '../src/engine/origin.ts';
import { COMMON, HOLDS, RATES } from '../src/engine/quality.ts';
import { Rng } from '../src/engine/rng.ts';
import { World } from '../src/engine/world.ts';

const go = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } };
/** A matéria que ficou a quem comeu um só alimento, por cada unidade de energia que ganhou. */
function bite(kind: number, even = false): number {
  const w = new World(3, false); w.spontaneous = false; w.nourish(even); const g = firstGenome(new Rng(2)); g[G.diet] = 0.4; const c = w.spawn(g, 1000, 700, null, 5), had = c.energy;
  w.nf = 0; w.addFood(kind, c.x, c.y, 20, -600); (w as unknown as { eat(c: unknown, i: number, lands: boolean): number }).eat(c, 0, false); assert.ok(c.energy > had); return c.stuff / (c.energy - had);
}
test('a fruta enche pouco a reserva, as algas mais e a carne muito; no controlo enchem todas o mesmo', () => {
  const near = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-9, `${a} ${b}`);
  near(bite(BANANA), RATES[0]); near(bite(ALGA), RATES[1]); near(bite(MEAT), RATES[2]); for (const k of [BANANA, ALGA, MEAT]) near(bite(k, true), COMMON);
});
/** Uma mãe com vontade e energia, e esta parte da reserva cheia: quantas crias teve, a matéria que gastou e a energia que deu. */
function births(rule: boolean, full: number): [kids: number, spent: number, given: number] {
  const w = new World(3, false); w.spontaneous = false; if (rule) w.nourish(); const c = w.spawn(firstGenome(new Rng(2)), 1000, 700, null, 1000), had = c.stuff = full * HOLDS * c.emax;
  let given = 0; const spawn = w.spawn; w.spawn = function (...a) { given = a[4] / 0.9; return spawn.apply(this, a); };
  // Só pensa instante sim, instante não: num deles vale a vontade que aqui se põe.
  for (let k = 0; k < 2 && !c.kids; k++) { c.cooldown = 0; c.energy = c.emax; c.out.fill(0); c.out[3] = 1; w.nf = 0; w.step(); } return [c.kids, had - c.stuff, given];
}
test('uma cria custa tanta matéria como a energia que se lhe dá, e sem ela não nasce', () => {
  assert.equal(births(false, 0)[0], 1, 'sem a regra nasce na mesma'); assert.equal(births(true, 0.05)[0], 0);
  const [kids, spent, given] = births(true, 1); assert.equal(kids, 1); assert.ok(given > 0 && Math.abs(spent - given) < 1e-6, `${spent} ${given}`);
});
test('a conta guarda-se com a ilha e não muda o futuro de quem a vê; nunca passa do que cabe; sem a regra não há rasto dela', () => {
  const w = new World(7); w.nourish(); go(w, SEASON);
  assert.ok(w.creatures.length > 0 && w.creatures.every((c) => c.stuff >= 0 && c.stuff <= HOLDS * c.emax + 1e-9) && w.creatures.some((c) => c.stuff > 0));
  const b = World.load(JSON.parse(JSON.stringify(w.save()))); assert.equal(b.quality, true); assert.deepEqual(b.save(), w.save()); go(w, SEASON); for (let i = 0; i < SEASON; i++) { b.step(); b.events.length = 0; if (i % 97 === 0) b.inspect(b.creatures[0]?.id ?? 0); } assert.deepEqual(b.save(), w.save());
  const plain = new World(7); go(plain, 3000); const s = plain.save(); assert.ok(!('quality' in s) && s.creatures.every((c) => !('stuff' in c))); assert.equal(plain.creatures.length ? plain.inspect(plain.creatures[0]!.id)!.stuff : null, null);
});
