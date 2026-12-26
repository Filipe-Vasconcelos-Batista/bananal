import assert from 'node:assert/strict';
import { test } from 'node:test';
import { reek } from '../src/engine/breeze.ts';
import { BANANA, MEAT, RIPE_AT, SEASON } from '../src/engine/config.ts';
import { EXTRA } from '../src/engine/extra.ts';
import { F, genesOf, PERFUME_COST, yieldOf } from '../src/engine/flora.ts';
import { G, MOST, randomGenome } from '../src/engine/genome.ts';
import { calm, carry, cols, FAINTEST, rising, SCENT, smelt, spot, strength, STRONGEST, whiffAt } from '../src/engine/perfume.ts';
import { Rng } from '../src/engine/rng.ts';
import { World } from '../src/engine/world.ts';

const go = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } }, print = (w: World) => JSON.stringify(w.save());
const island = (seed = 7, mazed = false) => { const w = new World(seed, true, 2); w.scented(mazed); return w; };
const still = { angle: 0, force: 0 }, sum = (f: Float32Array) => f.reduce((a, b) => a + b, 0);

test('o ar fino anda com o vento, enfraquece, sai do mapa, e parado fica onde está', () => {
  let f = calm(SCENT); const n = cols(SCENT), at = spot(SCENT, 1010, 710); f[at] = 100; const k = Math.exp(-SCENT.gust / SCENT.linger);
  const same = carry(f, still, SCENT); assert.ok(Math.abs(same[at]! - 100 * k) < 1e-3); assert.ok(Math.abs(sum(same) - 100 * k) < 1e-3);
  for (let i = 0; i < 4; i++) f = carry(f, { angle: 0, force: 1 }, SCENT); assert.ok(Math.abs(sum(f) - 100 * k ** 4) < 0.01); let x = 0; f.forEach((v, i) => { x += v * (i % n); }); assert.ok(x / sum(f) > at % n + 3);
  for (let i = 0; i < 400; i++) f = carry(f, { angle: 0, force: 1 }, SCENT); assert.equal(sum(f), 0);
});
test('entre os pedaços o cheiro muda aos poucos, e muito fraco não se sente', () => {
  const f = calm(SCENT); f[spot(SCENT, 1000, 700)] = 1; const c = (v: number) => (Math.floor(v / SCENT.cell) + 0.5) * SCENT.cell, x = c(1000), y = c(700);
  assert.ok(Math.abs(whiffAt(f, SCENT, x, y) - 1) < 1e-6); let last = 1; for (let d = 5; d <= SCENT.cell; d += 5) { const v = whiffAt(f, SCENT, x + d, y); assert.ok(v < last); last = v; }
  assert.equal(smelt(FAINTEST * 0.99), 0); assert.ok(smelt(1) > smelt(0.1)); assert.ok(Number.isFinite(whiffAt(f, SCENT, 0, 0)) && Number.isFinite(whiffAt(f, SCENT, 2399, 1499)));
});
test('todas as árvores começam sem perfume, e o gene só muda nas filhas', () => {
  const w = island(); assert.equal(w.ng, genesOf(2) + 1); assert.ok(w.air && w.seeds); for (const t of w.trees) { assert.equal(t.genes!.length, 7); assert.equal(t.genes![F.perfume], 0); }
  const plain = new World(7, true, 2); w.trees.forEach((t, i) => assert.deepEqual(t.genes!.slice(0, 6), plain.trees[i]!.genes)); for (let i = 0; i < w.nf; i++) if (w.fk[i] === BANANA) assert.deepEqual([...w.fg.subarray(i * 7, i * 7 + 6)], [...plain.fg.subarray(i * 6, i * 6 + 6)]);
  w.irrigate(); assert.ok(w.trees.every((t) => t.genes!.length === 7 && t.genes![F.perfume] === 0)); go(w, SEASON * 5); assert.ok(w.trees.some((t) => t.genes![F.perfume]! > 0)); assert.ok(w.trees.every((t) => t.genes!.length === 7));
  assert.throws(() => new World(3, true, 1).scented()); assert.throws(() => new World(3).scented());
});
test('o perfume paga-se em fruta, em linha reta, e nada o prende à polpa', () => {
  const y = (p: number, pulp = 0.5) => yieldOf([pulp, 0.5, 0.5, 0.5, 0.5, 0.5, p], false); assert.equal(y(0), yieldOf([0.5, 0.5, 0.5, 0.5, 0.5, 0.5], false));
  assert.ok(Math.abs(y(0.5) - (y(0) + y(1)) / 2) < 1e-12); assert.ok(Math.abs(y(1) / y(0) - (1 - PERFUME_COST)) < 1e-12); assert.equal(strength(0), 1); assert.equal(strength(1), STRONGEST); assert.ok(y(1, 0) > 0);
});
test('a fruta perfumada cheira mais, e a carne cheira como sempre', () => {
  const smell = (p: number, kind = BANANA) => { const w = island(); w.trees = []; w.nf = 0; w.addFood(kind, 1000, 700, 10, w.tick - RIPE_AT, [0, 0.5, 0.5, 0.5, 0.5, 0.5, p]); w['stir'](w.air!); return sum(kind === MEAT ? w.air!.meat : w.air!.fruit); };
  assert.ok(Math.abs(smell(0) - reek(BANANA, 1)) < 1e-6); assert.ok(Math.abs(smell(1) / smell(0) - STRONGEST) < 1e-4); assert.equal(smell(1, MEAT), smell(0, MEAT));
});
test('sente-se se o cheiro sobe ou desce, e à sorte quem tem o nariz trocado', () => {
  assert.equal(EXTRA[30]!.name, 'cheiro da comida: sobe ou desce'); assert.ok(EXTRA.length <= MOST); assert.equal(EXTRA[30]!.on(new World(3, false)), false);
  assert.equal(rising(1, -1), 0); assert.equal(rising(FAINTEST / 2, 0), 0); assert.equal(rising(1, 1), 0); assert.ok(rising(1.1, 1) > 0 && rising(1.1, 1) < 1); assert.equal(rising(2, 1), 1); assert.equal(rising(1, 2), -1);
  const feel = (mazed: boolean) => { const w = island(5, mazed), g = randomGenome(new Rng(1)); g[G.diet] = 0; const c = w.spawn(g, 1000, 700, null, 50); w.air!.fruit.fill(1); c.aroma = 0.5; return Array.from({ length: 60 }, () => { w.tick++; w['scentOnWind'](c, w.air!); return [w.whiffed[1], w.waftage[1]] as const; }); };
  assert.ok(feel(false).every(([up]) => up === 1)); const ups = feel(true).filter(([up]) => up > 0).length; assert.ok(ups > 15 && ups < 45, `${ups}`);
  const a = feel(false), b = feel(true); assert.ok(b.some(([, s], i) => Math.sign(s) !== Math.sign(a[i]![1])) && b.every(([, s], i) => Math.abs(Math.abs(s) - Math.abs(a[i]![1])) < 1e-9));
});
test('a regra guarda-se, guardar ou observar a meio não muda o futuro, e sem ela não há rasto', () => {
  const w = island(); go(w, SEASON + 137); assert.ok(sum(w.air!.fruit) > 0); assert.ok(w.creatures.some((c) => c.aroma > 0));
  const b = World.load(JSON.parse(print(w))); assert.equal(b.perfume, true); assert.equal(b.ng, 7); assert.equal(print(b), print(w));
  go(w, SEASON); for (let i = 0; i < SEASON; i++) { b.step(); b.events.length = 0; if (i % 97 === 0) for (const c of b.creatures.slice(0, 5)) b.inspect(c.id); } assert.equal(print(b), print(w));
  const plain = new World(7, true, 2); plain.gale(); go(plain, 3000); const s = plain.save(); assert.ok(!('perfume' in s) && s.trees.every((t) => t.genes!.length === 6) && s.creatures.every((c) => !('aroma' in c)));
});
