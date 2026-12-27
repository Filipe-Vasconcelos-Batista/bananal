import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BRIM, lightAt, takes } from '../src/engine/clearing.ts';
import { MAX_TREES, TILE, TW } from '../src/engine/config.ts';
import { tileAt } from '../src/engine/terrain.ts';
import { World } from '../src/engine/world.ts';

const run = (w: World, n: number) => { for (let i = 0; i < n; i++) w.step(); return w; };
test('ao sol pega sempre, e tanto menos quanto mais perto, mais alta e mais densa for a vizinha', () => {
  assert.equal(takes(lightAt([], 100, 100)), 1); assert.equal(lightAt([{ x: 100, y: 500 }], 100, 100), 1);
  const one = (x: number, tall = 0.5, crown = 0.5) => lightAt([{ x, y: 100, tall, crown }], 100, 100);
  assert.ok(one(150) < one(180)); assert.ok(one(150, 0.9) < one(150, 0.1)); assert.ok(one(150, 0.5, 0.9) < one(150, 0.5, 0.1)); assert.ok(lightAt([{ x: 150, y: 100 }, { x: 50, y: 100 }], 100, 100) < one(150));
});
test('com clareiras uma floresta cheia ainda deixa pegar longe dela, e sem elas não', () => {
  const free = (on: boolean) => {
    const w = new World(41, true, 2); if (on) w.clear(); const good = w.terrain.land.filter((i) => w.terrain.fertility[i]! > 0.3);
    // Uma floresta de faz de conta, toda no mesmo canto, com mais árvores do que o máximo de sempre.
    const at = good[0]!; w.trees = Array.from({ length: MAX_TREES }, () => ({ x: (at % TW) * TILE, y: Math.floor(at / TW) * TILE, dies: 1e9, genes: w.trees[0]!.genes! })); let n = 0;
    for (const i of good) { const x = (i % TW + 0.5) * TILE, y = (Math.floor(i / TW) + 0.5) * TILE; if (tileAt(x, y) === i && w.sprout(x, y)) n++; } return n;
  };
  assert.equal(free(false), 0); assert.ok(free(true) > 5);
});
test('gravar e retomar dá o mesmo, e pode juntar-se a uma ilha já viva', () => {
  const w = run(new World(42, true, 2), 500); w.clear(); run(w, 500); const back = World.load(JSON.parse(JSON.stringify(w.save()))); assert.equal(back.clearings, true); run(w, 1500); run(back, 1500);
  assert.equal(JSON.stringify(back.save()), JSON.stringify(w.save())); assert.ok(w.trees.length < BRIM); assert.equal(new World(42).save().clearings, undefined);
});
