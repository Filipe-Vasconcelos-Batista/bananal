import assert from 'node:assert/strict';
import { test } from 'node:test';
import { narrate } from '../src/chronicle.ts';
import { TILE, TW } from '../src/engine/config.ts';
import { catching, Fire, LASTS, perishes, SODDEN, tinder } from '../src/engine/fire.ts';
import { F } from '../src/engine/flora.ts';
import { tileAt } from '../src/engine/terrain.ts';
import { World } from '../src/engine/world.ts';
import { welcome } from '../src/newcomers.ts';

const state = (w: World): string => JSON.stringify(w.save());
function island(seed = 7): World { const w = new World(seed, true, 2); w.ignite(); for (let i = 0; i < 40; i++) w.step(); return w; }
/** Terra seca, com lenha por todo o lado. */
function dry(w: World): void { w.weather = 'seca'; w.brush!.wood = w.brushCaps().map((v) => v ? 1 : 0); }
const inland = (w: World): number => w.terrain.land.find((i) => [i, i + 1, i - 1, i + TW, i - TW, i + 2, i - 2].every((k) => w.brush!.wood[k]!))!;

test('só pega o que há e está seco', () => {
  assert.equal(tinder(0, 0, 0), 0); assert.equal(tinder(1, 1, SODDEN), 0); assert.ok(tinder(1, 0, 0.1) > tinder(1, 0, 0.4)); assert.ok(tinder(0.2, 1, 0.1) > tinder(0.2, 0, 0.1));
  assert.ok(catching(0.5, 1) > catching(0.5, 0) && catching(0.5, 0) > catching(0.5, -1)); assert.ok(catching(1, 1) <= 1 && catching(1, -1) >= 0); assert.ok(perishes(0) > perishes(0.5) && perishes(1) > 0);
});
test('o fogo passa às casas do lado, apaga-se sozinho e deixa o chão limpo', () => {
  const w = island(); dry(w); const i = inland(w), f = w.fire!; f.strike(w, i); let most = 0; for (let k = 0; k < 6000 && f.burning.size; k++) { w.step(); most = Math.max(most, f.burning.size); }
  assert.equal(f.burning.size, 0); assert.ok(f.year[1] > 5 && most > 2); assert.ok(w.brush!.wood[i]! < 0.2);
  for (const k of f.burning.keys()) assert.ok(w.terrain.elevation[k]! > w.sea);
});
test('molhado não arde, e a água não deixa passar', () => {
  const w = island(), f = w.fire!; w.brush!.wood.fill(0); w.grass?.lawn.fill(0); f.strike(w, inland(w) ?? w.terrain.land[0]!); for (let k = 0; k < LASTS + 20; k++) { w.brush!.wood.fill(0); w.step(); } assert.equal(f.burning.size, 0); assert.equal(f.year[1], 1);
});
test('quem está em cima do lume queima-se, quem está numa toca não, e morre disso', () => {
  const w = island(), c = w.creatures[0]!; dry(w); const i = inland(w); c.x = (i % TW + 0.5) * TILE; c.y = (Math.floor(i / TW) + 0.5) * TILE; w.fire!.strike(w, tileAt(c.x, c.y));
  assert.ok(w.fire!.burns(w, c)); c.hid = 1; assert.ok(!w.fire!.burns(w, c)); c.hid = 0; c.health = 0.01; w.fire!.step(w, w.brush!); assert.ok(c.health <= 0); w.step(); assert.equal(w.year.fogo, 1);
});
test('sente-se o calor do lado de onde vem', () => {
  const w = island(); dry(w); const c = w.creatures[0]!, f = w.fire!, i = inland(w); f.burning.set(i, w.tick + 60); c.a = 0; c.x = (i % TW + 0.5) * TILE; c.y = (Math.floor(i / TW) + 0.5) * TILE - 40;
  f.feel(c); assert.ok(f.felt[0] > 0 && f.felt[1] > 0); c.y += 80; f.feel(c); assert.ok(f.felt[1] < 0); c.y -= 40; c.x -= 60; f.feel(c); assert.ok(f.felt[2] > 0); c.x -= 300; f.feel(c); assert.deepEqual([...f.felt], [0, 0, 0]);
});
test('com cortiça escapam mais árvores, e só depois de haver fogo é que ela muda', () => {
  const lost = (cork: number): number => { const w = island(3); dry(w); for (const t of w.trees) t.genes = t.genes!.map((v, k) => k === F.cork ? cork : v); const all = [...w.trees]; w.trees = Array.from({ length: 200 }, (_, k) => ({ ...all[k % all.length]! })); for (const i of new Set(w.trees.map((t) => tileAt(t.x, t.y)))) w.fire!.strike(w, i); return w.fire!.year[3]; };
  assert.ok(lost(1) < lost(0) / 3); const w = new World(5, true, 2); for (let k = 0; k < 30; k++) w.step(); assert.ok(w.trees.every((t) => t.genes!.length === 6)); w.ignite(); assert.ok(w.trees.every((t) => t.genes![F.cork] === 0));
});
test('guardar e retomar a meio de um fogo dá o mesmo', () => {
  const w = island(11); dry(w); w.fire!.strike(w, inland(w)); for (let k = 0; k < 25; k++) w.step(); const s = JSON.parse(state(w)); assert.ok(s.fire.burning.length); const v = World.load(s); for (let k = 0; k < 400; k++) { w.step(); v.step(); } assert.equal(state(v), state(w));
});
test('sem a regra nada muda, e pode chegar a uma ilha já viva', () => {
  const w = new World(9); for (let k = 0; k < 50; k++) w.step(); assert.ok(!('fire' in w.save())); assert.deepEqual(welcome(w, ['fogo']), ['fogo']); assert.ok(w.fire && w.brush); for (let k = 0; k < 50; k++) w.step(); assert.deepEqual(welcome(w, ['fogo']), []); assert.ok(Fire.load(w.fire!.save()));
});
test('a crónica conta um fogo grande', () => {
  const e = narrate({ tick: 100, type: 'fogo', data: { casas: 90, onde: 'na serra', arvores: 3, mortos: 0, horas: 5, tempo: 'seca' } })!; assert.match(e.text, /90 casas/); assert.match(e.text, /3 árvores/); assert.match(e.text, /escaparam/);
});
