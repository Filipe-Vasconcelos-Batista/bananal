import assert from 'node:assert/strict';
import { test } from 'node:test';
import { narrate } from '../src/chronicle.ts';
import { alike, Blight, fits, plotAt, STAYS, TOLL, WIDTH, type Stand } from '../src/engine/blight.ts';
import { DAY, TILE } from '../src/engine/config.ts';
import { F } from '../src/engine/flora.ts';
import { World } from '../src/engine/world.ts';
import { encodeSick } from '../src/frame.ts';
import { welcome } from '../src/newcomers.ts';

const print = (w: World) => JSON.stringify(w.save()), run = (w: World, n: number) => { for (let i = 0; i < n; i++) w.step(); return w; };
/** Um pomar quadrado, com uma árvore a cada três casas. */
const orchard = (hue: (i: number) => number, side = 14): Stand[] => Array.from({ length: side * side }, (_, i) => ({ x: 200 + i % side * 3 * TILE, y: 200 + Math.floor(i / side) * 3 * TILE, dies: 1e12, genes: [0.5, 0.5, 0.5, hue(i)] }));
const plague = (all: Stand[], seed: number): number => { const b = new Blight(seed); b.arrive(all[90]!, 0, F.hue); for (let d = 1; d < 400 && b.now; d++) b.day(all.filter((t) => t.dies >= d * DAY - 1), d * DAY, F.hue); return all.filter((t) => t.dies < 1e12).length; };

test('a chave serve na sua cor, cada vez menos nas do lado, e a roda não tem pontas', () => {
  assert.equal(fits(0.3, 0.3), 1); assert.ok(fits(0.3, 0.3 + WIDTH / 2) > 0.4 && fits(0.3, 0.3 + WIDTH / 2) < 0.6); assert.equal(fits(0.3, 0.3 + WIDTH * 1.01), 0); assert.ok(Math.abs(fits(0.99, 0.01) - fits(0.49, 0.51)) < 1e-9);
  assert.equal(alike(3, 0, 3), 1); assert.equal(alike(0, 0, 5), 0);
});
test('leva um pomar todo igual, e num pomar misturado leva poucas', () => {
  let same = 0, mixed = 0; for (let s = 1; s <= 5; s++) { same += plague(orchard(() => 0.4), s); mixed += plague(orchard((i) => i * 0.381966 % 1), s); }
  assert.ok(same > 5 * 196 * 0.8, String(same)); assert.ok(mixed < same / 3, `${mixed} ${same}`);
});
test('fica no chão, apanha quem lá nasce se for parecido, e ao fim de dois anos já não', () => {
  const b = new Blight(4), t = (hue: number): Stand => ({ x: 500, y: 500, dies: 1e12, genes: [0.5, 0.5, 0.5, hue] }); b.soil.set(plotAt(500, 500), { key: 0.4, until: STAYS });
  const a = t(0.4), c = t(0.9); b.born(a, 10, F.hue); b.born(c, 10, F.hue); assert.ok(a.sick); assert.ok(!c.sick); const late = t(0.4); b.born(late, STAYS, F.hue); assert.ok(!late.sick); assert.equal(b.soil.size, 0);
});
test('numa ilha viva: ninguém cai de repente, as doentes veem-se e morrem, e gravar e retomar dá o mesmo', () => {
  const w = run(new World(7, true, 2), 50); assert.ok(!('blight' in w.save())); assert.equal(encodeSick(w), null); const n = w.trees.length; assert.deepEqual(welcome(w, ['fungo']), ['fungo']); assert.equal(w.trees.length, n); assert.throws(() => new World(7).rot(), /genes/);
  for (const t of w.trees) t.genes = t.genes!.map((v, k) => k === F.hue ? 0.2 : v); w.blight!.arrive(w.trees[0]!, w.tick, F.hue); assert.match(encodeSick(w)!, /^10+$/);
  run(w, DAY * 4); assert.ok(w.blight!.year[0] > 1 || w.blight!.now === null); const v = World.load(JSON.parse(print(w))); assert.equal(print(v), print(w)); run(v, DAY * 2 + 7); run(w, DAY * 2 + 7); assert.equal(print(v), print(w)); assert.ok(w.blight!.year[1] > 0);
});
test('também se conta quando não pega', () => {
  const w = run(new World(7, true, 2), 20), b = w.blight = new Blight(1); b.arrive(w.trees[0]!, w.tick, F.hue); b.now!.dead = 1; for (const t of w.trees) delete t.sick; w.events.length = 0; w['rotting'](b);
  assert.deepEqual(w.events.map((e) => e.type), ['fungo que não pegou']); assert.match(narrate(w.events[0]!)!.text, /ela morreu/); assert.equal(b.now, null);
});
test('é notícia quando já levou muitas, e quando se acaba', () => {
  const w = run(new World(7, true, 2), 20), b = w.blight = new Blight(1), tell = () => { w.events.length = 0; w['rotting'](b); return w.events.filter((e) => e.type === 'fungo'); }; assert.equal(tell().length, 0);
  b.arrive(w.trees[0]!, w.tick, F.hue); b.now!.dead = TOLL; b.now!.x = TOLL; const [first] = tell(); assert.match(narrate(first!)!.text, new RegExp(`já matou ${TOLL}.*mesma família`)); assert.equal(tell().length, 0);
  for (const t of w.trees) delete t.sick; const [end] = tell(); assert.match(narrate(end!)!.title, /acabou/); assert.match(narrate(end!)!.text, /Eram quase todas/); assert.equal(b.now, null);
});
