import assert from 'node:assert/strict';
import { test } from 'node:test';
import { narrate } from '../src/chronicle.ts';
import { BANANA, SEASON, TILE, TW } from '../src/engine/config.ts';
import { encodeGenome, G, GENOME_LEN, NG, NH, NI, OUTPUTS } from '../src/engine/genome.ts';
import { digest, GROW, HERD, HERD_DAYS, SWEEP } from '../src/engine/grass.ts';
import { BARE, bears, browse, EXPOSED, FOLIAGE, NECK_KEEP, statureOf, taller, TALL_STEP, within } from '../src/engine/leaves.ts';
import { RAIN } from '../src/engine/rain.ts';
import { Rng } from '../src/engine/rng.ts';
import { reachOf } from '../src/engine/wings.ts';
import { World } from '../src/engine/world.ts';
import { BODY, encodeFrame, encodeLeaves, leafStats, NECK_AT } from '../src/frame.ts';

const run = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } return w; };
const print = (w: World) => JSON.stringify(w.save()), near = (a: number, b: number, e = 1e-6) => assert.ok(Math.abs(a - b) <= e, `${a} e ${b}`);
const leafy = (w: World) => { w.leaf(); return w; };
/** O viés de uma saída, que vem depois dos pesos dos neurónios para ela. */
const bias = (o: string) => NG + NI * NH + OUTPUTS.indexOf(o as never) * (NH + 1) + NH;
/** Um bicho parado debaixo da única árvore de uma ilha sem mais nada. */
function giraffe(size: number, neck: number, tall = 0.5) {
  const w = leafy(new World(3, false, true)); w.spontaneous = false; w.trees.length = 0; w.treesRev++;
  const at = w.terrain.land.find((i) => w.terrain.fertility[i]! > 0.5 && w.sprout((i % TW + 0.5) * TILE, (Math.floor(i / TW) + 0.5) * TILE))!, t = w.trees[0]!; t.tall = tall;
  const g = new Float32Array(GENOME_LEN); g[G.size] = size; g[G.neck] = neck; g[bias('reproduzir')] = -3; const c = w.spawn(g, t.x, t.y, null, 1000); w['index']();
  return { w, t, c, at, live: (walk = 0, bite = -1) => { c.energy = c.emax / 2; w.tick += (w.tick + c.id) % 2 ? 2 : 1; c.out.fill(0); c.out[0] = walk; c.out[2] = bite; const e = c.energy; w['live'](c); return c.energy - e; } };
}

test('sem a regra não há nada dela; com ela nascem todas as árvores a meio e ninguém tem pescoço', () => {
  const w = run(new World(12, true, true), 3000); assert.doesNotMatch(print(w), /"leaves"|"fodder"|"tall"/); assert.deepEqual(leafStats(w), { altura: null, pescoco: null }); assert.equal(w.inspect(w.creatures[0]!.id)!.leaves, null);
  const a = new World(12, true, true), b = leafy(new World(12, true, true)); assert.deepEqual(a.rng.s, b.rng.s); assert.ok(b.trees.every((t) => t.tall === 0.5 && t.leaves === 1)); assert.deepEqual(leafStats(b), { altura: 50, pescoco: null });
  assert.deepEqual(a.creatures.map((c) => encodeGenome(c.genome)), b.creatures.map((c) => encodeGenome(c.genome))); assert.equal(leafy(new World(12)).flora, true);
});
test('cada bocadinho de pescoço chega a mais folhas e a mais fruta, sem vale, e paga-se em gasto e em dentadas', () => {
  const necks = Array.from({ length: 21 }, (_, i) => i / 20);
  for (const size of [0.2, 0.5, 0.9]) for (const tall of [0, 0.5, 1]) {
    const got = necks.map((n) => browse(9, 1, 1, statureOf(size, n), tall)); got.forEach((v, i) => assert.ok(!i || v > got[i - 1]!));
    // E, com o preço descontado, quem come numa árvore do meio ganha logo com o primeiro bocadinho.
    if (tall === 0.5 && size > 0.4) { const net = necks.slice(0, 5).map((n) => giraffe(size, n).live()); net.forEach((v, i) => assert.ok(!i || v > net[i - 1]!, `tamanho ${size}, pescoço ${necks[i]}: ${v}`)); }
  }
  assert.ok(within(statureOf(1, 0), 0.5) >= 0.5 - 1e-9 && within(statureOf(0.3, 0), 1) < 0.05); assert.ok(reachOf(0.5, 0, 0.5) > reachOf(0.5, 0)); assert.equal(reachOf(0.5, 0.2, 0), reachOf(0.5, 0.2));
  const plain = giraffe(0.5, 0).c, long = giraffe(0.5, 1), seen = long.w.inspect(long.c.id)!.leaves!; near(long.c.upkeep, plain.upkeep * (1 + NECK_KEEP), 1e-9); near(seen.harm, EXPOSED);
});
test('comer despe a árvore, a árvore despida dá menos fruta e volta a crescer; no controlo não paga nada', () => {
  const { w, t, c, live } = giraffe(0.9, 0.3), took = browse(c.r, 1, 1, c.stature, 0.5); live(); near(1 - t.leaves!, took / FOLIAGE, 1e-9); near(c.fodder[0], took * digest(c.r, 0), 1e-6); assert.equal(c.fodder[0], c.fodder[1]); assert.equal(w.leaves!.year[0], c.fodder[0]);
  const had = c.fodder[0]; live(0, 1); live(1); assert.equal(c.fodder[0], had);
  near(bears(0.5, 0), BARE); near(bears(0.5, 1), 1); assert.ok(bears(1, 1) < 1 && bears(0, 1) > 1);
  // A mesma árvore durante uma estação, sempre despida ou sempre cheia, com a regra e no controlo.
  const fruit = (leaves: number, free: boolean) => { const k = giraffe(0.5, 0); k.w.leavesFree = free; let n = 0; const add = k.w.addFood.bind(k.w); k.w.addFood = (...a) => { if (a[0] === BANANA) n++; add(...a); }; for (let i = 0; i < 40000; i++) { k.w.trees.length = 1; k.t.leaves = leaves; k.w['stepPlants'](); } return n; };
  const full = fruit(1, false), bare = fruit(0, false); assert.ok(full > 50 && bare < full * 0.45, `${full} e ${bare}`); assert.equal(fruit(0, true), full);
  t.leaves = 0; let rounds = 0; while (t.leaves! < 0.9 && rounds < 1e4) { const v = t.leaves!; w['flush'](); assert.ok(t.leaves! > v && t.leaves! <= 1); rounds++; } assert.ok(rounds * SWEEP > SEASON, `${rounds * SWEEP} instantes a ${GROW}`);
});
test('a altura passa da mãe para a filha, com uma pequena mudança', () => {
  const rng = new Rng(5), n = 4000, kids = Array.from({ length: n }, () => taller(0.6, rng)), m = kids.reduce((a, b) => a + b) / n; near(m, 0.6, 0.01); near(Math.sqrt(kids.reduce((a, b) => a + (b - m) ** 2, 0) / n), TALL_STEP, 0.01); assert.ok(Array.from({ length: 500 }, () => taller(1, rng)).every((v) => v <= 1));
  const { w, t } = giraffe(0.5, 0, 0.9), spot = w.terrain.land.find((i) => Math.hypot((i % TW + 0.5) * TILE - t.x, (Math.floor(i / TW) + 0.5) * TILE - t.y) > 300)!; w.addFood(BANANA, t.x, t.y, 0, w.tick, t.genes, 0, t.tall); assert.ok(Math.abs(w.fh[w.nf - 1]! - 0.9) < 1e-6);
  let kid; for (const i of w.terrain.land.slice(w.terrain.land.indexOf(spot))) if (w.sprout((i % TW + 0.5) * TILE, (Math.floor(i / TW) + 0.5) * TILE, t.genes, 0.9)) { kid = w.trees.at(-1)!; break; } assert.ok(kid && kid !== t && kid.leaves === 1 && Math.abs(kid.tall! - 0.9) < 0.45);
});
for (const [name, more] of [['sozinha', () => {}], ['com todas as outras', (w: World) => { w.climate = { force: 0.6, years: 0, told: false, eras: 20 }; w.tropics(); w.rain = RAIN; w.warm(); w.scented(); w.blend(); w.swash(); w.tuck(); w.weight = w.slips = w.breath = w.breathMutates = w.wings = w.wingsMutate = w.armour = w.armourMutates = w.attacks = w.attacksMutate = w.minds = w.mindsMutate = true; w.deceive(); w.hive(); w.acquaint(); w.mould(); w.pasture(); w.band(); }]] as const) test(`guardar ou observar a meio não muda o futuro: ${name}`, () => {
  const first = new World(11, true, name === 'sozinha' ? true : 2); more(first); const a = run(leafy(first), SEASON - 431), b = World.load(JSON.parse(print(a))); assert.equal(print(b), print(a)); assert.ok(a.trees.some((t) => t.leaves! < 1) && a.trees.some((t) => t.tall !== 0.5));
  const told: string[][] = [[], []];
  for (let i = 0; i < SEASON + 900; i++) { [a, b].forEach((w, k) => { w.step(); for (const e of w.events) told[k]!.push(JSON.stringify(e)); w.events.length = 0; }); if (i % 50 === 0) { leafStats(b); encodeLeaves(b); encodeFrame(b); for (const c of b.creatures.slice(0, 3)) b.inspect(c.id); } }
  assert.equal(print(b), print(a)); assert.deepEqual(told[1], told[0]);
});
test('a primeira espécie que vive de folhas é notícia uma só vez, e a página recebe o pescoço e as copas', () => {
  const w = leafy(new World(3, false, true)), g = new Float32Array(GENOME_LEN); g[G.size] = 0.9; g[G.neck] = 0.6; const first = w.spawn(g, 1200, 700, null, 100); for (let i = 1; i < HERD; i++) w.spawn(g, 1200, 700, first, 100); w.events.length = 0;
  for (const c of w.creatures) c.fodder = [30, 40]; const news = () => w.events.filter((e) => e.type === 'folhagem'); for (let d = 1; d < HERD_DAYS; d++) w['lookForHerd'](w.leaves!, true); assert.equal(news().length, 0); w['lookForHerd'](w.leaves!, true); assert.equal(news().length, 1); assert.ok(w.leaves!.told);
  assert.match(narrate(news()[0]!)!.text, /vive sobretudo das folhas das bananeiras: 12 em 12\. O pescoço comprido/);
  const v = leafy(new World(3, true, true)); v.spawn(g, 1200, 700, null, 100); const b = encodeFrame(v); assert.equal(b.length, 12 + v.creatures.length * BODY + v.nf * 6); assert.equal(b[12 + (v.creatures.length - 1) * BODY + NECK_AT], 153);
  v.trees[0]!.leaves = 0.34; assert.equal(encodeLeaves(v).v.length, v.trees.length); assert.equal(encodeLeaves(v).v[0], '3');
});
