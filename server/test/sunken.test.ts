import assert from 'node:assert/strict';
import { test } from 'node:test';
import { narrate } from '../src/chronicle.ts';
import { DAY, TILE, TW, YEAR } from '../src/engine/config.ts';
import { randomGenome } from '../src/engine/genome.ts';
import { Rng } from '../src/engine/rng.ts';
import { FOREST, LASTS, MOST, SHELTERS, Sunken } from '../src/engine/sunken.ts';
import { tileAt } from '../src/engine/terrain.ts';
import { World } from '../src/engine/world.ts';
import { welcome } from '../src/newcomers.ts';

const run = (w: World, n: number) => { for (let i = 0; i < n; i++) w.step(); return w; }, print = (w: World) => JSON.stringify(w.save());
/** A terra baixa até o mar tapar esta parte dela. */
const lower = (w: World, by: number) => w.reland(w.terrain.elevation.map((v) => Math.max(0, v - by)));

test('a madeira dá abrigo muitos anos, apodrece na água, e em seco perde-se', () => {
  const v = new Sunken(); v.sink(7, 0.6); assert.ok(v.stands(7)); assert.deepEqual([v.trunks(), v.rev, v.all], [[7], 1, 1]); for (let i = 0; i < 9; i++) v.sink(8, 1); assert.equal(v.wood.get(8), MOST);
  let rot = 0; const days = YEAR / DAY, had = v.wood.get(7)! + v.wood.get(8)!; for (let i = 0; i < 10 * days; i++) v.wear(() => true, (_, m) => { rot += m; }); assert.ok(v.stands(7) && rot > 0 && v.wood.get(7)! + v.wood.get(8)! < had);
  for (let i = 0; i < 2 * LASTS * days; i++) v.wear(() => true, () => {}); assert.ok(!v.stands(7) && v.wood.get(8)! > 0); assert.deepEqual(Sunken.load(JSON.parse(JSON.stringify(v.save()))).save(), v.save());
  v.wear(() => false, () => assert.fail('em seco não apodrece na água')); assert.equal(v.wood.size, 0); const twig = new Sunken(); twig.sink(1, 0.5, 0.1); assert.ok(twig.wood.get(1)! < SHELTERS && !twig.trunks().length);
});
test('quando o mar tapa uma floresta os troncos ficam onde ela estava, e é notícia uma vez', () => {
  const w = new World(5); w.mould(); w.founder(); const before = w.trees.map((t) => tileAt(t.x, t.y)), n = before.length; assert.ok(n > FOREST); w.events.length = 0; lower(w, 0.12);
  const under = before.filter((i) => w.terrain.elevation[i]! <= w.sea); assert.ok(under.length >= FOREST, `${under.length}`); assert.equal(w.trunks!.all, under.length); assert.ok(under.every((i) => w.trunks!.wood.has(i)));
  lower(w, 0.05); const said = w.events.filter((e) => e.type === 'floresta afogada'); assert.equal(said.length, 1); const text = narrate(said[0]!)!.text; assert.match(text, /troncos/); assert.doesNotMatch(text, /undefined|NaN/);
});
test('entre os troncos uma boca grande não chega a um corpo pequeno', () => {
  const w = new World(5); w.mould(); w.founder(); lower(w, 0.12); const i = w.trunks!.trunks().find((k) => w.terrain.elevation[k]! <= w.sea)!, [o, c] = [0, 1].map((k) => w.spawn(randomGenome(new Rng(k + 1)), 100, 100, null, 40)) as [World['creatures'][0], World['creatures'][0]];
  o.x = (i % TW + 0.5) * TILE; o.y = (Math.floor(i / TW) + 0.5) * TILE; o.r = 4; c.r = 10; assert.equal(w['cranny'](o, c), 0); w.trunks!.wood.delete(i); assert.equal(w['cranny'](o, c), 1);
});
test('liga-se num mundo vivo sem mudar nada, e guarda-se', () => {
  const w = run(new World(5), 600), plain = World.load(JSON.parse(print(w))); assert.deepEqual(welcome(w, ['troncos']), ['troncos']); const at = (v: World) => v.creatures.map((c) => [c.x, c.energy]); assert.deepEqual(at(run(w, 100)), at(run(plain, 100)));
  if (!w.geo) w.mould(); lower(w, 0.1); assert.ok(w.trunks!.wood.size); const copy = World.load(JSON.parse(print(w))); assert.equal(print(copy), print(w)); assert.equal(print(run(copy, 1300)), print(run(w, 1300)));
});
