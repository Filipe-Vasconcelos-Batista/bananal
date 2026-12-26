import assert from 'node:assert/strict';
import { test } from 'node:test';
import { G, randomGenome, SLIP } from '../src/engine/genome.ts';
import { Rng } from '../src/engine/rng.ts';
import { World } from '../src/engine/world.ts';

/** Quanto muda, em média, um gene do corpo e um peso do cérebro numa cria de quem tem este gene da mutação. */
const change = (slips: boolean, m: number, armour = false): number[] => {
  const w = new World(4); w.slips = slips; w.armourMutates = armour; const mum = randomGenome(new Rng(1)); mum[G.mutation] = m; mum[G.size] = mum[G.shell] = 0.5; const kept = mum.slice();
  let body = 0, brain = 0, late = 0; for (let k = 0; k < 4000; k++) { const g = w['child'](mum, null); body += Math.abs(g[G.size]! - 0.5); late += Math.abs(g[G.shell]! - 0.5); w['nextId']++; for (let i = mum.length - 50; i < mum.length; i++) brain += Math.abs(g[i]! - mum[i]!) / 50; }
  assert.deepEqual(mum, kept); return [body, brain, late];
};
test('onde nenhuma cópia é perfeita, um gene baixo já não trava as crias, nem no corpo nem no cérebro nem nos genes à parte', () => {
  const low = change(false, 0, true), held = change(true, 0, true), half = change(false, SLIP, true), high = change(true, 0.9, true), free = change(false, 0.9, true);
  for (let i = 0; i < 3; i++) { assert.ok(held[i]! > low[i]! * 1.5); assert.ok(Math.abs(held[i]! / half[i]! - 1) < 0.1); }
  assert.deepEqual(high, free);
});
test('guarda-se com a ilha, e sem a regra não há rasto', () => {
  assert.ok(!('slips' in new World(3).save()));
  const a = new World(6); a.slips = true; for (let i = 0; i < 4000; i++) { a.step(); a.events.length = 0; }
  const b = World.load(JSON.parse(JSON.stringify(a.save()))); assert.equal(b.slips, true);
  for (const w of [a, b]) for (let i = 0; i < 2000; i++) { w.step(); w.events.length = 0; }
  assert.deepEqual(b.save(), a.save());
});
