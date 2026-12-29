import assert from 'node:assert/strict';
import { test } from 'node:test';
import { narrate } from '../src/chronicle.ts';
import { DAY, SEA, TILE, TW } from '../src/engine/config.ts';
import { F } from '../src/engine/flora.ts';
import { randomGenome } from '../src/engine/genome.ts';
import { Rng } from '../src/engine/rng.ts';
import { CRADLE, cradled, SPREAD } from '../src/engine/stilts.ts';
import { World } from '../src/engine/world.ts';
import { welcome } from '../src/newcomers.ts';

const run = (w: World, n: number) => { for (let i = 0; i < n; i++) w.step(); return w; }, print = (w: World) => JSON.stringify(w.save());
/** Um mundo com uma só árvore, dentro do mar baixo. */
function one() {
  const w = new World(3, false, 2); w.spontaneous = false; w.silt(); w.entangle(); w.trees = []; w.treesRev++; const i = w.terrain.shallow.find((k) => SEA - w.terrain.elevation[k]! > 0.01 && SEA - w.terrain.elevation[k]! < 0.03)!, x = (i % TW + 0.5) * TILE, y = (Math.floor(i / TW) + 0.5) * TILE;
  assert.ok(w.sprout(x, y, Array.from({ length: w.ng }, (_, k) => k === F.mud ? 1 : 0.5))); const t = w.trees[0]!; delete t.size; t.dies = 1e9; return { w, x, y, t };
}
test('entre as raízes de uma árvore do mar uma boca grande não chega a um corpo pequeno, e o abrigo é do tamanho dela', () => {
  const { w, x, y, t } = one(), [o, c] = [0, 1].map((k) => w.spawn(randomGenome(new Rng(k + 1)), 100, 100, null, 40)) as [World['creatures'][0], World['creatures'][0]]; o.x = x; o.y = y; o.r = 4; c.r = 10;
  assert.equal(w['cranny'](o, c), 0); o.r = 10; c.r = 4; assert.equal(w['cranny'](o, c), 1, 'quem é grande não se esconde'); assert.ok(w.amongRoots(x + SPREAD - 1, y) && !w.amongRoots(x + SPREAD + 1, y));
  t.size = 0.2; assert.ok(w.amongRoots(x, y) && !w.amongRoots(x + SPREAD / 2, y), 'uma pequena esconde pouco'); w.trees = []; w.treesRev++; assert.ok(!w.amongRoots(x, y), 'morreu a árvore, acabou o abrigo');
  const dry = one(); dry.w.terrain.elevation = dry.w.terrain.elevation.map(() => SEA + 0.01); assert.ok(!dry.w.amongRoots(dry.x, dry.y), 'em terra não');
});
test('só é um berçário se as crias lá pararem bem mais do que os crescidos', () => {
  assert.ok(cradled([CRADLE, 20], [10, 40])); assert.ok(!cradled([CRADLE - 1, 12], [0, 40])); assert.ok(!cradled([30, 60], [20, 40])); assert.ok(!cradled([30, 60], [0, 3]), 'com três crescidos não se sabe');
  const e = narrate({ type: 'berçário', tick: 0, data: { crias: 20, todas: 50, adultos: 12 } })!; assert.match(e.text, /Das 50 crias .* 20 estão .* 12 em cada cem/);
});
test('liga-se num mundo vivo, guarda-se, e retomar a meio dá o mesmo', () => {
  assert.ok(!('stilts' in run(new World(6, true, 2), 60).save())); const w = new World(11, true, 2); w.gale(); w.crowd(); w.raise(); run(w, 300); assert.deepEqual(welcome(w, ['raizes']), ['raizes']); assert.ok(w.mangroves && w.stilts);
  run(w, 137); const b = World.load(JSON.parse(print(w))); assert.equal(print(b), print(w)); assert.equal(print(run(b, DAY)), print(run(w, DAY)));
});
