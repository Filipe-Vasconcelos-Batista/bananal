import assert from 'node:assert/strict';
import { test } from 'node:test';
import { narrate } from '../src/chronicle.ts';
import { distance, G } from '../src/engine/genome.ts';
import { trickle, gives, REACHES } from '../src/engine/share.ts';
import { World, type Creature } from '../src/engine/world.ts';
import { welcome } from '../src/newcomers.ts';
import { shares } from '../../web/src/share.ts';

const run = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } return w; }, print = (w: World) => JSON.stringify(w.save());
/** Dois bichos encostados, um cheio e outro quase vazio. */
function pair(share: number, own: number, twins = true): { w: World; a: Creature; b: Creature } {
  const w = run(new World(5), 300); w.divvy(); const [a, b] = w.creatures as [Creature, Creature]; w.creatures.length = 2; w.byId.clear(); w.byId.set(a.id, a); w.byId.set(b.id, b);
  if (twins) b.genome.set(a.genome); else for (let i = 0; i < 6; i++) b.genome[i] = 1 - a.genome[i]!; a.genome[G.share] = share; a.genome[G.own] = own; b.x = a.x + 1; b.y = a.y; a.energy = a.emax; b.energy = b.emax * 0.1; w.events.length = 0; w['index'](); return { w, a, b };
}
test('quem está mais cheio dá a quem está mais vazio, com perda, e nunca ao contrário', () => {
  assert.equal(trickle(1, 10, 100, 50, 100), 0); assert.equal(trickle(0, 90, 100, 10, 100), 0); assert.ok(trickle(1, 90, 100, 10, 100) > trickle(0.5, 90, 100, 10, 100));
  const { w, a, b } = pair(1, 0), had = [a.energy, b.energy]; w['passAround'](w.sharing!); const gave = had[0]! - a.energy, got = b.energy - had[1]!; assert.ok(gave > 0); assert.ok(Math.abs(got - gave * REACHES) < 1e-9); assert.ok(Math.abs(a.alms![0] - gave) < 1e-9 && a.alms![1] === 0);
  const none = pair(0, 0), e = none.b.energy; none.w['passAround'](none.w.sharing!); assert.equal(none.b.energy, e);
});
test('o segundo gene escolhe a quem', () => {
  const far = pair(1, 1, false); assert.ok(distance(far.a.genome, far.b.genome) > 0.5); assert.ok(!gives(far.a.genome, far.b.genome)); const e = far.b.energy; far.w['passAround'](far.w.sharing!); assert.equal(far.b.energy, e);
  far.a.genome[G.own] = 0; far.w['passAround'](far.w.sharing!); assert.ok(far.b.energy > e); const near = pair(1, 1); near.b.genome.set(near.a.genome); assert.ok(gives(near.a.genome, near.b.genome));
});
test('é notícia quando salva alguém que não é cria, e a ficha conta-o', () => {
  const { w, b } = pair(1, 0); for (let i = 0; i < 200 && !w.sharing!.told; i++) { b.energy = Math.min(b.energy, b.emax * 0.1); w['passAround'](w.sharing!); } const e = w.events.find((x) => x.type === 'repartir')!; assert.ok(e);
  const said = narrate(e)!; assert.doesNotMatch(said.text, /undefined|NaN/); assert.match(said.text, /ficou com menos/); assert.match(shares({ gene: 0.5, own: 0, gave: 0.3, got: 0 }), /seja quem for\. Já deu/); assert.equal(shares({ gene: 0, own: 0.5, gave: 0, got: 0 }), '');
});
test('liga-se num mundo vivo sem mudar nada, herda-se e guarda-se', () => {
  const w = run(new World(5), 600), plain = World.load(JSON.parse(print(w))); assert.deepEqual(welcome(w, ['repartir']), ['repartir']); w.events.length = 0; run(w, 200); run(plain, 200); assert.deepEqual(w.creatures.map((c) => [c.x, c.energy]), plain.creatures.map((c) => [c.x, c.energy]));
  for (const c of w.creatures) c.genome[G.share] = 0.7; run(w, 200); assert.ok(w.creatures.some((c) => c.alms)); const copy = World.load(JSON.parse(print(w))); assert.equal(print(copy), print(w)); assert.equal(print(run(copy, 150)), print(run(w, 150)));
});
