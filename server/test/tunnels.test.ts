import assert from 'node:assert/strict';
import { test } from 'node:test';
import { narrate } from '../src/chronicle.ts';
import { middle, type Hole } from '../src/engine/burrows.ts';
import { DAY, TW } from '../src/engine/config.ts';
import { G, GENOME_LEN } from '../src/engine/genome.ts';
import { Noise } from '../src/engine/noise.ts';
import { BELOW, stays } from '../src/engine/tunnels.ts';
import { World, type Creature } from '../src/engine/world.ts';
import { welcome } from '../src/newcomers.ts';

const print = (w: World) => JSON.stringify(w.save()), run = (w: World, n: number) => { for (let i = 0; i < n; i++) w.step(); return w; };
/** Um bicho com garras numa toca no meio de boa terra. `go` anda com esta força, sem pensar. */
function mole(gene: number, rule = true, claws = 1) {
  const w = new World(3, false); w.burrow(); if (rule) w.delve(); w.spontaneous = false; w.nf = 0; const { roots } = w.burrows!, near = [-3, -2, -1, 0, 1, 2, 3];
  const at = roots.findIndex((_, i) => near.every((dy) => near.every((dx) => roots[i + dy * TW + dx]! > 0.4))), { x, y } = middle(at), h: Hole = { id: w.burrows!.next++, at, x, y, born: 0, used: 0, n: 0 }; w.burrows!.holes.push(h); w['holeAt'].set(at, h);
  const put = (dx = 0): Creature => { const g = new Float32Array(GENOME_LEN); g[G.size] = 0.3; g[G.dig] = claws; g[G.mole] = gene; g[G.vision] = g[G.fov] = 1; const c = w.spawn(g, x + dx, y, null, 60); c.stage = 99; return c; };
  const go = (c: Creature, force: number, n: number) => { for (let i = 0; i < n; i++) { w.tick += (w.tick + c.id) % 2 ? 2 : 1; c.out.fill(0); c.out[0] = force; c.out[2] = -1; c.a = 0; c.energy = 60; w['index'](); w['live'](c); } };
  return { w, h, put, go };
}
test('quem tem o gene sai devagar por baixo, e volta à luz se empurrar com força', () => {
  assert.ok(stays(0.5, 0.4)); assert.ok(!stays(0.5, 0.6)); assert.ok(!stays(0, 0)); assert.ok(!stays(-0.5, 0));
  const { w, h, put, go } = mole(0.6), c = put(); go(c, 0, 2); assert.equal(c.den, h.id); go(c, 0.5, 900); assert.equal(c.hid, BELOW); assert.equal(c.den, 0); assert.equal(h.n, 0); const x = c.x; assert.ok(x > h.x + 20);
  go(c, 0.5, 40); assert.ok(c.x > x); assert.equal(c.hid, BELOW); assert.ok(c.tubers[0] >= 0); assert.ok(w.save().creatures.some((k) => k.below)); go(c, 1, 1); assert.equal(c.hid, 0); assert.ok(!w.save().creatures.some((k) => 'below' in k));
});
test('sem a regra, sem o gene ou com ele negativo sai-se sempre para a luz', () => {
  for (const [gene, rule] of [[0.6, false], [0, true], [-0.6, true]] as const) { const { h, put, go } = mole(gene, rule), c = put(); go(c, 0, 2); assert.equal(c.den, h.id); for (let i = 0; i < 90 && c.den; i++) go(c, 0.5, 10); assert.equal(c.den, 0); assert.equal(c.hid, 0); }
});
test('come raízes e a árvore de cima fica a dever, e quem anda cá fora ouve-o', () => {
  const { w, h, put, go } = mole(0.6), c = put(); go(c, 0, 2); c.x = h.x + 45; w['leaveHole'](c); c.hid = BELOW; w.trees = [[-1, -1], [0, -1], [1, -1], [-1, 0], [0, 0], [1, 0], [-1, 1], [0, 1], [1, 1]].map(([a, b]) => ({ ...w.trees[0]!, owes: 0, x: c.x + a! * 20, y: c.y + b! * 20 })); w.treesRev++; const had = w.burrows!.roots.reduce((a, v) => a + v, 0);
  c.energy = 5; w.tick += 2; c.out.fill(0); c.out[2] = -1; w['index'](); w['live'](c); assert.ok(w.burrows!.roots.reduce((a, v) => a + v, 0) < had); assert.ok(w.trees.some((t) => t.owes! > 0)); c.v = 1; const noise = new Noise(); assert.ok(noise.of(w, c) > 0); c.hid = 7; assert.equal(noise.of(w, c), 0);
});
test('liga-se num mundo vivo, guarda-se, e retomar a meio dá o mesmo', () => {
  assert.throws(() => new World(3, false).delve(), /tocas/); const w = new World(11, true, 2); w.burrow(); run(w, 200); assert.deepEqual(welcome(w, ['tuneis']), ['tuneis']); for (const c of w.creatures) { c.genome[G.dig] = 0.8; c.genome[G.mole] = 0.8; w['derive'](c); }
  run(w, 600); const b = World.load(JSON.parse(print(w))); assert.equal(print(b), print(w)); assert.equal(print(run(b, DAY)), print(run(w, DAY)));
  assert.match(narrate({ type: 'túneis', tick: 0, data: { quantos: 6, id: 1, nome: 'Rosa', especie: 'Talpa prima', onde: 'no leste' } })!.text, /6 bichos/);
});
