import assert from 'node:assert/strict';
import { test } from 'node:test';
import { narrate } from '../src/chronicle.ts';
import { H, W, YEAR } from '../src/engine/config.ts';
import { APART, CROWD, LATER } from '../src/engine/dawn.ts';
import { blankInputs, extrasOf, NO, think } from '../src/engine/genome.ts';
import { firstGenome } from '../src/engine/origin.ts';
import { Rng } from '../src/engine/rng.ts';
import { World } from '../src/engine/world.ts';

const world = (seed: number) => { const w = new World(seed, true, 2); w.weight = true; w.climate = { force: 0.6, years: 0, told: false }; w.minds = w.mindsMutate = true; w.hoard(); w.delay(LATER); return w; };
/** Vai ao fim do ano `y` sem o viver, com a gente que se quiser. */
const skip = (w: World, y: number) => { w.tick = y * YEAR - 1; w.step(); };
const crowd = (w: World, n: number) => { if (!w.creatures.length) w.spawn(firstGenome(new Rng(7), true), W / 2, H / 2, null, 60); for (let i = 0; w.creatures.length < n; i++) { const c = w.creatures[i % w.creatures.length]!; w.spawn(c.genome.slice(), c.x, c.y, c, 60); } };

test('chegam uma de cada vez, pela ordem, com tempo entre elas e só com gente que chegue', () => {
  const w = world(3); assert.ok(!w.stomach && !w.warmth && !w.quality);
  const come = () => [w.stomach, w.warmth, w.quality].map(Number).join('');
  crowd(w, CROWD + 40); skip(w, APART - 1); assert.equal(come(), '000', 'ainda é cedo'); const all = w.creatures; w.creatures = all.slice(0, 20); skip(w, APART); assert.equal(come(), '000', 'são poucos'); w.creatures = all;
  crowd(w, CROWD + 40); w.events.length = 0; skip(w, APART + 1); assert.equal(come(), '100'); assert.ok(w.events.some((e) => e.type === 'dificuldade' && e.data.qual === 'estomago'));
  crowd(w, CROWD + 40); skip(w, 2 * APART); assert.equal(come(), '100'); crowd(w, CROWD + 40); skip(w, 2 * APART + 1); assert.equal(come(), '110'); crowd(w, CROWD + 40); skip(w, 3 * APART + 1); assert.equal(come(), '111'); assert.equal(w.dawn, null); assert.ok(!('dawn' in w.save()));
});
test('quem está vivo pensa o mesmo no dia em que chega um sentido novo, e guardar a meio não muda o futuro', () => {
  const w = world(5); crowd(w, CROWD + 60); w.tick = APART * YEAR - 1;
  const before = w.creatures.slice(0, 40).map((c) => ({ c, g: c.genome })), had = w.extras; w['harden']({ next: [...LATER], last: -APART }); assert.notEqual(w.extras, had);
  for (const { c, g } of before) { assert.equal(extrasOf(c.genome), w.extras); assert.equal(c.mind, c.genome); const a = new Float32Array(NO), b = new Float32Array(NO); think(g, blankInputs(g).fill(0.4), a); think(c.genome, blankInputs(c.genome).fill(0.4), b); assert.deepEqual([...a], [...b]); }
  for (const s of w.species.values()) assert.equal(extrasOf(s.founder), w.extras);
  // Outra vez, agora a passar pelo dia da mudança a sério, com e sem guardar antes.
  const v = world(6); v.tick = APART * YEAR - 40; crowd(v, CROWD + 300); const copy = () => World.load(JSON.parse(JSON.stringify(v.save()))), a = copy(), b = copy();
  const run = (x: World, n: number) => { for (let i = 0; i < n; i++) { x.step(); x.events.length = 0; } return x; }; run(a, 300); const c = run(World.load(JSON.parse(JSON.stringify(run(b, 100).save()))), 200); assert.ok(a.stomach); assert.equal(JSON.stringify(a.save()), JSON.stringify(c.save()));
});
test('a crónica conta cada uma', () => {
  for (const qual of LATER) { const n = narrate({ tick: 9, type: 'dificuldade', data: { qual, vivos: 300, faltam: 1 } })!; assert.ok(n.title); assert.doesNotMatch(n.title + n.text, /undefined|NaN|null/); }
});
