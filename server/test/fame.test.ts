import assert from 'node:assert/strict';
import { test } from 'node:test';
import { shares } from '../../web/src/share.ts';
import { narrate } from '../src/chronicle.ts';
import { esteem, FACES, witness } from '../src/engine/fame.ts';
import { G } from '../src/engine/genome.ts';
import type { Debt } from '../src/engine/repay.ts';
import { World, type Creature } from '../src/engine/world.ts';
import { welcome } from '../src/newcomers.ts';

const run = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } return w; }, print = (w: World) => JSON.stringify(w.save());
/** Três bichos iguais e encostados: um que dá, um que leva, e um que está a ver. */
function trio(gene: number): { w: World; a: Creature; b: Creature; c: Creature } {
  const w = run(new World(5), 300); w.divvy(); w.heed(); const [a, b, c] = w.creatures as [Creature, Creature, Creature]; w.creatures.length = 3; w.byId.clear();
  for (const o of w.creatures) { w.byId.set(o.id, o); o.genome.set(a.genome); o.genome[G.share] = o.genome[G.own] = 0; o.x = a.x; o.y = a.y; o.parent = 0; o.asleep = false; o.hid = a.hid; o.under = a.under; delete o.made; } b.x += 1; c.y += 1;
  a.genome[G.share] = 1; c.genome[G.fame] = gene; w.events.length = 0; w['index'](); return { w, a, b, c };
}
const feed = (w: World, from: Creature, to: Creature, idle: Creature) => { from.energy = from.emax; to.energy = to.emax * 0.1; idle.energy = idle.emax; w['passAround'](w.sharing!); };
test('dá menos a quem viu só levar, e a um desconhecido ou a quem dá, tudo', () => {
  const s: Debt[] = [[7, 0, 50], [8, 50, 10], [9, 0, 5]]; assert.equal(esteem(1, undefined, 7, 100), 1); assert.equal(esteem(1, s, 1, 100), 1); assert.equal(esteem(1, s, 7, 100), 0); assert.equal(esteem(1, s, 8, 100), 1); assert.equal(esteem(1, s, 9, 100), 0.5); assert.equal(esteem(0, s, 7, 100), 1);
  for (let i = 20; i < 40; i++) witness(s, i, 1, 0); assert.equal(s.length, FACES);
});
test('quem vê e repara fecha a mão a quem nunca lhe fez nada, e é notícia uma vez', () => {
  const given = (gene: number, asleep = false) => { const { w, a, b, c } = trio(gene); c.asleep = asleep; for (let i = 0; i < 60; i++) feed(w, a, b, c); assert.equal(!!c.seen?.length, gene > 0 && !asleep); c.asleep = false; a.genome[G.share] = 0; c.genome[G.share] = 1; feed(w, c, b, a); feed(w, c, b, a); return { much: c.emax - c.energy, news: w.events.filter((e) => e.type === 'fama') }; };
  const cold = given(1), kind = given(0), slept = given(1, true); assert.equal(cold.much, 0); assert.ok(kind.much > 0); assert.equal(slept.much, kind.much); assert.equal(cold.news.length, 1); assert.equal(kind.news.length, 0);
  assert.doesNotMatch(narrate(cold.news[0]!)!.text, /undefined|NaN/); assert.match(shares({ gene: 0.5, own: 0, gave: 0, got: 0, fame: 0.5, seen: 3, shunned: 1 }), /Viu 3 a dar ou a levar, e a um dá menos por isso/);
});
test('liga-se num mundo vivo sem mudar nada, herda-se e guarda-se', () => {
  const w = run(new World(5), 600); w.divvy(); const plain = World.load(JSON.parse(print(w))), at = (v: World) => v.creatures.map((c) => [c.x, c.energy]); assert.deepEqual(welcome(w, ['fama']), ['fama']); w.events.length = 0; assert.deepEqual(at(run(w, 1)), at(run(plain, 1)));
  for (const c of w.creatures) c.genome[G.share] = c.genome[G.fame] = 0.7; run(w, 200); assert.ok(w.creatures.some((c) => c.seen?.length)); const copy = World.load(JSON.parse(print(w))); assert.ok(print(copy) === print(w)); assert.ok(print(run(copy, 150)) === print(run(w, 150)));
});
