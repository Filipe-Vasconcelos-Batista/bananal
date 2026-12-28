import assert from 'node:assert/strict';
import { test } from 'node:test';
import { shares } from '../../web/src/share.ts';
import { narrate } from '../src/chronicle.ts';
import { blow } from '../src/engine/defend.ts';
import { G } from '../src/engine/genome.ts';
import { World, type Creature } from '../src/engine/world.ts';
import { welcome } from '../src/newcomers.ts';

const run = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } return w; }, print = (w: World) => JSON.stringify(w.save());
/** Um que morde, um mordido, e `n` ao lado com o gene `gene`. */
function scene(n: number, gene: number, own = 0): { w: World; c: Creature; o: Creature; by: Creature[] } {
  const w = run(new World(5), 300); w.divvy(); w.standUp(); const [c, o, ...by] = w.creatures.slice(0, n + 2) as [Creature, Creature, ...Creature[]]; w.creatures.length = n + 2; w.byId.clear();
  for (const x of w.creatures) { w.byId.set(x.id, x); x.x = c.x; x.y = c.y; x.parent = 0; x.asleep = false; x.hid = c.hid; x.under = c.under; x.health = 1; x.energy = x.emax; x.r = 7; x.shell = 0; } for (const x of by) { x.genome.set(o.genome); x.genome[G.defend] = gene; x.genome[G.own] = own; }
  w.events.length = 0; w['index'](); return { w, c, o, by };
}
const bitten = (s: ReturnType<typeof scene>, ticks: number) => { for (let i = 0; i < ticks; i++) { s.w['muggings'].push([s.c, s.o]); s.w['rally'](s.w.defending!); } };
test('quem está ao lado bate em quem morde, paga por isso, e um corpo grande quase não sente', () => {
  assert.ok(blow(1, 5, 10) < blow(1, 10, 10) && blow(0, 9, 9) === 0); const s = scene(2, 1); bitten(s, 5); assert.ok(s.c.health < 1 && s.c.health > 0); assert.equal(s.o.health, 1); for (const x of s.by) { assert.ok(x.health < 1 && x.energy < x.emax); assert.ok(1 - x.health < 1 - s.c.health); }
  const none = scene(2, 0); bitten(none, 5); assert.equal(none.c.health, 1); assert.equal(none.by[0]!.energy, none.by[0]!.emax); const far = scene(1, 1); far.by[0]!.x += 60; far.w['index'](); bitten(far, 5); assert.equal(far.c.health, 1);
});
test('só se atira por quem é parecido, se for desses, e o primeiro atacante morto é notícia uma vez', () => {
  const picky = scene(1, 1, 1); for (let i = 0; i < 6; i++) picky.o.genome[i] = 1 - picky.by[0]!.genome[i]!; bitten(picky, 5); assert.equal(picky.c.health, 1);
  const s = scene(3, 1); bitten(s, 40); assert.ok(s.c.health <= 0); const e = s.w.events.filter((x) => x.type === 'defender'); assert.equal(e.length, 1); assert.equal(e[0]!.data['eram'], 3); assert.doesNotMatch(narrate(e[0]!)!.text, /undefined|NaN/); assert.equal(s.w.defending!.felled, 1); assert.match(shares({ gene: 0, own: 0, gave: 0, got: 0, defend: 0.5 }), /Atira-se a quem/);
});
test('liga-se num mundo vivo sem mudar nada, herda-se e guarda-se', () => {
  const w = run(new World(5), 600); w.divvy(); const plain = World.load(JSON.parse(print(w))), at = (v: World) => v.creatures.map((c) => [c.x, c.energy]); assert.deepEqual(welcome(w, ['defender']), ['defender']); w.events.length = 0; assert.deepEqual(at(run(w, 1)), at(run(plain, 1)));
  for (const c of w.creatures) c.genome[G.defend] = 0.7; run(w, 1500); assert.ok(w.defending!.blows > 0); const copy = World.load(JSON.parse(print(w))); assert.ok(print(copy) === print(w)); assert.ok(print(run(copy, 150)) === print(run(w, 150)));
});
