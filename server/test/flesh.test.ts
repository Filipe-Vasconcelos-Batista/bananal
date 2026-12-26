import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DAY, MEAT, SEASON, YEAR } from '../src/engine/config.ts';
import { BUILDS, bodyOf, whole } from '../src/engine/flesh.ts';
import { encodeGenome, G } from '../src/engine/genome.ts';
import { firstGenome } from '../src/engine/origin.ts';
import { Rng } from '../src/engine/rng.ts';
import { World } from '../src/engine/world.ts';

const meat = (w: World) => { let v = 0; for (let i = 0; i < w.nf; i++) if (w.fk[i] === MEAT) v += w.fv[i]!; return v; };
/** O que deixa um bicho que recebeu isto ao nascer e morre logo, já sem reservas. */
function corpse(rule: boolean, given: number, ate = 0): number {
  const w = new World(3, false); w.spontaneous = false; if (rule) w.thrift(); const c = w.spawn(firstGenome(new Rng(2)), 1000, 700, null, given);
  if (ate) (w as unknown as { fed(c: unknown, gain: number): void }).fed(c, ate); c.energy = 0; const before = meat(w); (w as unknown as { die(c: unknown, why: string): void }).die(c, 'fome'); return meat(w) - before;
}
test('uma cria que morre à fome sem ter comido deixa só parte do que recebeu; quem comeu bem deixa o corpo inteiro', () => {
  const size = firstGenome(new Rng(2))[G.size]!, full = whole(size);
  assert.ok(Math.abs(corpse(false, 20) - full) < 4, 'sem a regra deixa sempre o corpo inteiro'); assert.ok(full > 20, 'e isso é mais do que recebeu');
  assert.ok(Math.abs(corpse(true, 20) - 20 * BUILDS) < 0.01); assert.ok(Math.abs(corpse(true, 20, 2000) - full) < 4);
  for (const grown of [0, 5, 40, 400, 4000]) assert.ok(bodyOf(size, grown) + 0.5 * grown <= grown || grown === 0, 'com metade das reservas, nunca deixa mais do que recebeu');
});
test('a conta soma o que cada um comeu, guarda-se com a ilha e não muda o futuro de quem a vê; sem a regra não há rasto dela', () => {
  const w = new World(7), go = (x: World, n: number) => { for (let i = 0; i < n; i++) { x.step(); x.events.length = 0; } }; w.thrift(); go(w, SEASON);
  assert.ok(w.creatures.length > 0 && w.creatures.every((c) => c.grown! >= 0) && w.creatures.some((c) => c.eaten > 0 && c.grown! > c.emax));
  const b = World.load(JSON.parse(JSON.stringify(w.save()))); assert.equal(b.flesh, true); assert.deepEqual(b.save(), w.save()); go(w, SEASON); go(b, SEASON); assert.deepEqual(b.save(), w.save());
  const plain = new World(7); go(plain, 3000); const s = plain.save(); assert.ok(!('flesh' in s) && s.creatures.every((c) => !('grown' in c)));
});
test('sozinha: onde ninguém volta do mar, um modo de vida perdido não regressa, e isso guarda-se com a ilha', () => {
  const come = (alone: boolean) => { const w = new World(5); w.alone = alone; for (let i = 0; i < 200 && !w.creatures.length; i++) w.step(); const g = firstGenome(new Rng(2)); w.ways = [{ genome: encodeGenome(g), seen: -3 * YEAR }, null, null]; let n = 0; for (let i = 0; i < 2 * DAY; i++) { w.step(); n += w.events.filter((e) => e.type === 'jangada').length; w.events.length = 0; } return [n, w] as const; };
  assert.equal(come(false)[0], 1); const [n, w] = come(true); assert.equal(n, 0); assert.equal(World.load(JSON.parse(JSON.stringify(w.save()))).alone, true); assert.ok(!('alone' in come(false)[1].save()));
});
