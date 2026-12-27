import assert from 'node:assert/strict';
import { test } from 'node:test';
import { H, TH, TW, W } from '../src/engine/config.ts';
import { THIN } from '../src/engine/brine.ts';
import { BEAT, type Depths } from '../src/engine/depths.ts';
import { ARRIVES, FISH, hits, LEAST, leftOver, live, MOST, newcomer, settle, shoaling, SPLIT, WEAN, type FishGenes, type Fishery, type Living, type Sea } from '../src/engine/fish.ts';
import { Rng } from '../src/engine/rng.ts';
import { narrate } from '../src/chronicle.ts';
import { World } from '../src/engine/world.ts';

const water = (v: number, tick = 0): Sea => ({ tick, beat: BEAT, algae: new Float32Array(TW * TH).fill(v), wet: () => true, shore: [TW * 5 + 5], due: false });
const fish = (genes: FishGenes = [0, 0, 0]): Living => { const s = { ...newcomer(1, W / 2, H / 2, 0), genes }; settle(s); return s; };
const total = (s: Living) => s.top + s.low, weigh = (sea: Sea) => sea.algae.reduce((a, v) => a + v, 0) * THIN;
const run = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } return w; };
const born = () => { const w = new World(5, false); w.spring(); w.school(); return w; };

test('um cardume não cresce do nada: sem algas passa fome e acaba', () => {
  const s = fish(), sea = water(0), rng = new Rng(1); let n = 0, was = total(s); while (live(s, sea, rng)) { assert.ok(total(s) < was); was = total(s); assert.ok(++n < 2000); } assert.ok(total(s) < LEAST);
});
test('o que ganha sai das algas, e nunca é mais do que elas perderam', () => {
  const s = fish(), sea = water(0.8), rng = new Rng(2); for (let i = 0; i < 40; i++) { const a = weigh(sea), t = total(s); live(s, sea, rng); assert.ok(total(s) - t <= a - weigh(sea) + 1e-3); } assert.ok(total(s) > ARRIVES);
});
test('grande, parte-se em dois, com a mesma energia ao todo', () => {
  const s = { ...fish(), top: SPLIT * 1.2 }, d = { shoals: [s] } as unknown as Depths, f: Fishery = { next: 2, told: [] }; shoaling(d, f, water(0), new Rng(3));
  assert.equal(d.shoals.length, 2); assert.deepEqual(d.shoals.map((x) => x.id), [1, 2]); assert.ok(d.shoals.reduce((a, x) => a + x.top + x.low, 0) < SPLIT * 1.2); assert.ok(d.shoals.length <= MOST);
});
test('quem foge afasta-se de quem mordeu, e paga por isso', () => {
  const calm = fish(), shy = fish([1, 0, 0]); for (const s of [calm, shy]) { s.bx = s.x - 10; s.by = s.y; s.bt = 0; }
  const x = shy.x; live(calm, water(0.8, 10), new Rng(4)); live(shy, water(0.8, 10), new Rng(4)); assert.ok(shy.x - x > 15); assert.ok(total(shy) < total(calm));
});
test('apertado é mais difícil de apanhar e come menos; em baixo não se come', () => {
  assert.equal(hits(fish()), 1); assert.ok(hits(fish([0, 1, 0])) < 0.5); const grown = (g: FishGenes) => { const s = fish(g), sea = water(0.8), rng = new Rng(5); for (let i = 0; i < 20; i++) live(s, sea, rng); return total(s); };
  assert.ok(grown([0, 1, 0]) < grown([0, 0, 0])); assert.ok(grown([0, 0, 1]) < grown([0, 0, 0])); assert.ok(fish([0, 0, 1]).low > 0 && fish().low === 0); assert.equal(FISH.deep, 2);
});
test('sem nenhum, a corrente só traz outro quando é altura', () => {
  const d = { shoals: [] } as unknown as Depths, f: Fishery = { next: 7, told: [] }; shoaling(d, f, water(1), new Rng(6)); assert.equal(d.shoals.length, 0); shoaling(d, f, { ...water(1), due: true }, new Rng(6)); assert.equal(d.shoals[0]!.id, 7);
});
test('o mundo nasce com um só cardume, e gravar e voltar a abrir não muda nada', () => {
  const a = run(born(), 900); assert.ok(a.depths!.shoals.length >= 1); assert.ok(a.depths!.shoals.every((s) => (s as Living).genes.length === 3));
  const b = World.load(JSON.parse(JSON.stringify(a.save()))); run(a, 400); run(b, 400); assert.equal(JSON.stringify(b.save()), JSON.stringify(a.save()));
});
test('precisa das algas do mar', () => { assert.throws(() => new World(5, false).school(), /algas/); });
test('a crónica diz o que mudou nos cardumes, uma vez por cada coisa', () => {
  const w = born(), d = w.depths!; d.shoals = Array.from({ length: 9 }, (_, i) => ({ ...fish([0.5, 0, 0]), id: i + 1 })); w.events.length = 0; w['lookForSchooling'](d); w['lookForSchooling'](d);
  assert.equal(w.events.length, 1); assert.match(narrate(w.events[0]!)!.text, /afastam/);
});
test('num mundo que já tinha cardumes, a comida grátis apaga-se aos poucos', () => {
  const f: Fishery = { next: 2, told: [], old: 2, until: WEAN }; assert.equal(leftOver(f, 0), 1); assert.equal(leftOver(f, WEAN / 2), 0.5); assert.equal(leftOver(f, WEAN), 0); assert.equal(leftOver({ next: 1, told: [] }, 0), 0);
  const after = (id: number, tick: number) => { const s = { ...fish(), id }; shoaling({ shoals: [s] } as unknown as Depths, f, water(0, tick), new Rng(1)); return total(s); };
  assert.ok(after(1, 0) > ARRIVES); assert.ok(after(1, WEAN) < ARRIVES); assert.ok(after(2, 0) < ARRIVES);
});
