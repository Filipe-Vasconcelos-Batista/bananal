import assert from 'node:assert/strict';
import { test } from 'node:test';
import { narrate } from '../src/chronicle.ts';
import { DAY, SEASON, TILE, TW, YEAR } from '../src/engine/config.ts';
import { bed, HIGH, LOOK, MOST, NOTABLE, pool, TOIL, WOOD, WORK } from '../src/engine/dams.ts';
import { decodeGenome, encodeGenome, G, GENOME_LEN, NG, NH, NI } from '../src/engine/genome.ts';
import { World, type Creature } from '../src/engine/world.ts';
import { bodyOf } from '../src/glossary.ts';
import { TRAITS } from '../src/inventions.ts';
import { welcome } from '../src/newcomers.ts';

const run = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } return w; }, print = (w: World) => JSON.stringify(w.save());
const near = (a: number, b: number, e = 1e-6) => assert.ok(Math.abs(a - b) < e, `${a} ≠ ${b}`), at = (i: number) => [(i % TW + 0.5) * TILE, (Math.floor(i / TW) + 0.5) * TILE] as const;
/** Uma ilha sem ninguém, com o sítio do rio onde cabe o maior charco. */
function valley(adrift = false): { w: World; d: number } {
  const w = new World(3, false, 2); w.spontaneous = false; w.irrigate(); w.overgrow(); w.embank(adrift); const b = w.waters!; let d = -1, most = 0;
  b.fresh.forEach((f, i) => { const n = f === 1 && w.now!.fresh[i] === 1 ? pool(b, i, HIGH).length : 0; if (n > most) { most = n; d = i; } }); assert.ok(most >= NOTABLE); return { w, d };
}
/** Um bicho parado de boca fechada, ou não, e o que ele fez num instante. */
function one(w: World, i: number, gene: number, o: { mouth?: number; force?: number } = {}): Creature {
  const g = new Float32Array(GENOME_LEN), bias = NG + NI * NH; g[G.dam] = gene; g[bias + NH] = o.force ?? 0; g[bias + 2 * (NH + 1) + NH] = o.mouth ?? 0; return w.spawn(g, ...at(i), null, 50);
}
const still = (w: World, i: number, gene: number, o: { mouth?: number; force?: number } = {}) => { const c = one(w, i, gene, o), was = w.dams!.heap.reduce((a, v) => a + v, 0); w.tick++; w['index'](); w['live'](c); w['live'](c); const n = w.dams!.heap.reduce((a, v) => a + v, 0) - was; w.creatures.length = 0; return { n, c }; };

test('quem está parado à beira do rio de boca fechada larga paus, na medida do gene, e paga-os', () => {
  const { w, d } = valley(); w.brush!.wood.fill(0.5); const a = still(w, d, 0.2), b = still(w, d, 0.8); assert.ok(a.n > 0); near(b.n / a.n, 4, 1e-3); assert.ok(b.n <= 0.8 * 2 / WORK + 1e-7);
  near(a.c.energy - still(w, d, 0).c.energy, -a.n * TOIL, 1e-4); assert.equal(still(w, d, 0).n, 0); assert.equal(still(w, d, 1, { mouth: 3 }).n, 0); assert.equal(still(w, d, 1, { force: 3 }).n, 0);
  const dry = w.terrain.land.find((i) => !w.now!.bank[i])!; assert.equal(still(w, dry, 1).n, 0);
});
test('os paus vêm do mato, ou de uma árvore que os paga em fruta, e sem lenha não há paus', () => {
  const { w, d } = valley(); w.trees = []; w.treesRev++; const all = () => w.brush!.wood.reduce((a, v) => a + v, 0);
  w.brush!.wood.fill(0); assert.equal(still(w, d, 1).n, 0); w.brush!.wood[d + 1] = 0.5; const was = all(), n = still(w, d, 1).n; assert.ok(n > 0); near(was - all(), n * WOOD, 1e-6);
  w.brush!.wood.fill(0); w.trees = [{ x: at(d)[0], y: at(d)[1], dies: Infinity }]; w.treesRev++; assert.ok(still(w, d, 1).n > 0); assert.ok(w.trees[0]!.owes! > 0);
});
test('atrás dos paus a água sobe conforme o relevo, com um tamanho que tem fim, e volta ao leito quando apodrecem', () => {
  const { w, d } = valley(), b = w.waters!, before = w.now!.fresh.slice(); assert.deepEqual(pool(b, d, 0), pool(b, d, 0).filter((i) => b.level[i]! <= b.level[d]!));
  let last = 0; for (const h of [0.1, 0.3, 0.6, 1]) { const p = pool(b, d, HIGH * h); assert.ok(p.length >= last && p.length <= MOST); assert.ok(p.every((i) => b.level[i]! <= b.level[d]! + HIGH * h)); last = p.length; }
  w.dams!.heap[d] = 1; w.trees = pool(b, d, HIGH).map((i) => ({ x: at(i)[0], y: at(i)[1], dies: Infinity })); w.treesRev++; const n = w.trees.length;
  w.tick = LOOK; w['dammed'](w.dams!); const wet = [...w.dams!.of.keys()]; assert.ok(wet.length >= NOTABLE); assert.ok(wet.every((i) => w.now!.fresh[i] === 2 && w.now!.bank[i] && !w.lawnCaps()[i] && !w.brushCaps()[i])); assert.equal(w.trees.length, n - wet.length); assert.deepEqual(w.waters, b);
  const news = w.events.filter((e) => e.type === 'represa'); assert.equal(news.length, 1); assert.match(narrate(news[0]!)!.text, new RegExp(`${wet.length} casas`));
  for (let k = 0; k < 10 * 30; k++) w['dammed'](w.dams!); assert.equal(w.dams!.of.size, 0); assert.deepEqual(w.now!.fresh, before); assert.equal(w.events.filter((e) => e.type === 'represa').length, 1);
});
test('numa seca o charco fica mas não sobe, e poucos paus já guardam o sítio do rio', () => {
  const { w, d } = valley(), dams = w.dams!; dams.heap[d] = 0.1; w['dammed'](dams); assert.ok(dams.of.has(d));
  const flow = w.waters!.flow[d]!; w.waters!.flow[d] = 110; w.weather = 'seca'; w['flood'](); assert.equal(w.now!.fresh[d], 2); const held = dams.held[d]!; dams.heap[d] = 1; w['dammed'](dams); near(dams.held[d]!, held); assert.equal(w.now!.fresh[d], 2);
  w.weather = 'normal'; w.waters!.flow[d] = flow; w['flood'](); w['dammed'](dams); assert.ok(dams.held[d]! > 0.9);
  // O rio foi para outro lado: os paus ficam em seco.
  w.waters!.flow[d] = 5; w['flood'](); w['dammed'](dams); assert.ok(!bed(w.waters!, d)); assert.equal(dams.of.size, 0); assert.ok(dams.heap[d]! > 0);
});
test('quem larga paus num charco engrossa a represa dele, e se a corrente os levar custam o mesmo e não seguram nada', () => {
  const { w, d } = valley(); w.brush!.wood.fill(0.5); w.dams!.heap[d] = 0.9; w['dammed'](w.dams!); const far = w.dams!.pools.get(d)!.at(-1)!, was = w.dams!.heap[d]!; const { n } = still(w, far, 1); assert.ok(n > 0); near(w.dams!.heap[d]! - was, n);
  const o = valley(true); o.w.brush!.wood.fill(0.5); o.w.dams!.heap[d] = 0.9; o.w['dammed'](o.w.dams!); assert.equal(o.w.dams!.of.size, 0); assert.ok(o.w.dams!.heap[d]! > 0.8); const v = valley(); v.w.brush!.wood.fill(0.5); o.w.dams!.heap.fill(0); const a = still(v.w, d, 1), b = still(o.w, d, 1); near(a.n, b.n, 1e-3);
});
test('desligada não muda nada, ligá-la não gasta a sorte da ilha, e o gene só conta onde há a regra', () => {
  const w = new World(12, true, 2); w.irrigate(); run(w, 2000); assert.doesNotMatch(print(w), /"dams"/); assert.ok(w.creatures.every((c) => c.genome[G.dam] === 0)); assert.equal(w.inspect(w.creatures[0]!.id)!.dams, null); const trait = TRAITS.find((t) => t.key === 'obra')!; assert.ok(!trait.on(w));
  const was = print(w), n = bodyOf(w, w.creatures[0]!.genome).length; w.embank(); assert.equal(print(w).replace('"dams":{"heaps":[],"year":[0,0],"last":null,"told":false},', ''), was); assert.equal(bodyOf(w, w.creatures[0]!.genome).length, n + 1); assert.ok(trait.on(w)); assert.deepEqual(Object.keys(w.inspect(w.creatures[0]!.id)!.dams!), ['gene', 'laying', 'pond']);
  assert.throws(() => new World(9, true, 2).embank(), /rios/); const old = new World(9, true, 2); old.irrigate(); assert.deepEqual(welcome(old, ['represas']), ['represas']); assert.deepEqual(welcome(old, ['represas']), []);
  const g = w.creatures[0]!.genome.slice(); g[G.dam] = 0.4; near(decodeGenome(encodeGenome(g))[G.dam]!, 0.4, 1e-6);
});
test('guarda-se e volta igual, com charcos, com a terra a mudar, e com todos a agir ao mesmo tempo', () => {
  for (const [mould, unison] of [[true, false], [false, true]]) {
    const w = new World(11, true, 2); w.irrigate(); w.pasture(); w.burrow(); w.overgrow(); if (mould) w.mould(); if (unison) w.unison(); w.embank(); for (const c of w.creatures) c.genome[G.dam] = 1;
    w.waters!.fresh.forEach((f, i) => { if (f === 1 && i % 5 === 0) w.dams!.heap[i] = 1; }); run(w, SEASON - DAY + 137); assert.ok(w.dams!.of.size > 0);
    const b = World.load(JSON.parse(print(w))); assert.equal(print(b), print(w)); assert.deepEqual([...b.dams!.of], [...w.dams!.of]); assert.deepEqual(b.now, w.now); assert.equal(print(run(b, 2 * DAY)), print(run(w, 2 * DAY)));
  }
  const w = new World(11, true, 2); w.irrigate(); w.embank(); run(w, YEAR / 2); assert.ok(w.creatures.some((c) => c.genome[G.dam]! > 0));
});
