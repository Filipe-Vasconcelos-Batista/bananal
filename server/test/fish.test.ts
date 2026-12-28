import assert from 'node:assert/strict';
import { test } from 'node:test';
import { H, TH, TW, W } from '../src/engine/config.ts';
import { BEAT, type Depths } from '../src/engine/depths.ts';
import { ARRIVES, FISH, hits, isLiving, LEAST, live, MOST, SCATTERED, newcomer, settle, shoaling, SPLIT, type FishGenes, type Fishery, type Living, type Sea, SOUP } from '../src/engine/fish.ts';
import { outside, ROCKY, ROOM, SLIPS, STUCK } from '../src/engine/rocks.ts';
import { Rng } from '../src/engine/rng.ts';
import { narrate } from '../src/chronicle.ts';
import { World } from '../src/engine/world.ts';

const water = (v: number, tick = 0): Sea => ({ tick, beat: BEAT, soup: new Float32Array(TW * TH).fill(v), rock: new Uint8Array(TW * TH), wet: () => true, shore: [TW * 5 + 5], due: false });
const fish = (genes: FishGenes = [0, 0, 0]): Living => { const s = { ...newcomer(1, W / 2, H / 2, 0), genes }; settle(s); return s; };
const total = (s: Living) => s.top + s.low, weigh = (sea: Sea) => sea.soup.reduce((a, v) => a + v, 0) * SOUP;
const run = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } return w; };
const born = () => { const w = new World(5, false); w.spring(); w.school(); return w; };

test('um cardume não cresce do nada: sem plâncton passa fome e acaba', () => {
  const s = fish(), sea = water(0), rng = new Rng(1); let n = 0, was = total(s); while (live(s, sea, rng)) { assert.ok(total(s) < was); was = total(s); assert.ok(++n < 2000); } assert.ok(total(s) < LEAST);
});
test('o que ganha sai do plâncton, e nunca é mais do que ele perdeu', () => {
  const s = fish(), sea = water(0.8), rng = new Rng(2); for (let i = 0; i < 40; i++) { const a = weigh(sea), t = total(s); live(s, sea, rng); assert.ok(total(s) - t <= a - weigh(sea) + 1e-3); } assert.ok(total(s) > ARRIVES);
});
test('grande, parte-se em dois, com a mesma energia ao todo', () => {
  const s = { ...fish(), top: SPLIT * 1.2 }, d = { shoals: [s] } as unknown as Depths, f: Fishery = { next: 2, told: [] }; shoaling(d, f, water(0), new Rng(3));
  assert.equal(d.shoals.length, 2); assert.deepEqual(d.shoals.map((x) => x.id), [1, 2]); assert.ok(d.shoals.reduce((a, x) => a + x.top + x.low, 0) < SPLIT * 1.2); assert.ok(d.shoals.length <= MOST);
});
test('com o mar cheio, o cardume mais fraco junta-se ao que ia dividir-se, e nada se perde', () => {
  const list = Array.from({ length: MOST }, (_, i) => ({ ...fish(), id: i + 1, top: i ? 100 : SPLIT + 10 })); list[7]!.top = 20; const d = { shoals: list } as unknown as Depths, sum = () => d.shoals.reduce((a, x) => a + x.top + x.low, 0), was = sum(); shoaling(d, { next: MOST + 1, told: [] }, water(0), new Rng(3));
  assert.equal(d.shoals.length, MOST); assert.ok(!d.shoals.some((s) => s.id === 8)); assert.ok(d.shoals.some((s) => s.id === MOST + 1)); assert.ok(was - sum() < was * 0.02);
});
test('quem foge afasta-se de quem mordeu, e paga por isso', () => {
  const calm = fish(), shy = fish([1, 0, 0]); for (const s of [calm, shy]) { s.bx = s.x - 10; s.by = s.y; s.bt = 0; }
  const x = shy.x; live(calm, water(0.8, 10), new Rng(4)); live(shy, water(0.8, 10), new Rng(4)); assert.ok(shy.x - x > 15); assert.ok(total(shy) < total(calm));
});
test('apertado é mais difícil de apanhar e come menos; em baixo não se come', () => {
  assert.ok(hits(fish([0, 1, 0])) < 0.5 * hits(fish())); const grown = (g: FishGenes) => { const s = fish(g), sea = water(0.8), rng = new Rng(5); for (let i = 0; i < 20; i++) live(s, sea, rng); return total(s); };
  assert.ok(grown([0, 1, 0]) < grown([0, 0, 0])); assert.ok(grown([0, 0, 1]) < grown([0, 0, 0])); assert.ok(fish([0, 0, 1]).low > 0 && fish().low === 0); assert.equal(FISH.deep, 2);
});
test('quanto menos peixes restam, mais difícil é apanhar um', () => { const at = (top: number) => hits({ ...fish(), top }); assert.equal(at(SCATTERED), 0.5); assert.ok(at(SCATTERED / 10) < 0.2 * at(SCATTERED)); assert.ok(at(0) === 0); });
test('com poucos, a corrente só traz outro quando é altura', () => {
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
test('no meio das algas é mais difícil de apanhar, e os antigos são o que eram', () => { assert.ok(hits(fish(), 1) < 0.5 * hits(fish())); assert.equal(hits({ id: 1, x: 0, y: 0, a: 0, top: 9, low: 0 }, 1), 1); });
test('no mar largo vive-se de plâncton, que cresce com o sol, só no mar, e se gasta ao ser comido', () => {
  const w = born(), sum = () => w.soup!.reduce((a, v) => a + v, 0), n = sum(); run(w, 600); assert.ok(sum() > n); assert.ok(w.soup!.every((v, i) => v <= 1 && (w.terrain.elevation[i]! <= w.sea || v === 0)));
});
test('num mundo que já tinha cardumes, eles ficam onde estão e passam a ter de comer', () => {
  const w = new World(5, false); w.spring(); w.deepen(); run(w, 40); const was = w.depths!.shoals.map((s) => [s.id, s.x, s.y]); assert.ok(was.length > 3); w.school(); const now = w.depths!.shoals; for (const [id, x, y] of was) { const s = now.find((s) => s.id === id)!; assert.deepEqual([s.x, s.y], [x, y]); } assert.equal(now.length, was.length); assert.ok(now.every((s) => isLiving(s) && s.top + s.low < SPLIT));
  const b = World.load(JSON.parse(JSON.stringify(w.save()))); run(w, 300); run(b, 300); assert.equal(JSON.stringify(b.save()), JSON.stringify(w.save()));
});
test('as rochas estão onde o fundo é íngreme, e nas fendas só entra quem é pequeno', () => {
  const w = born(), rock = w.rocksNow(), n = rock.reduce((a, v) => a + v, 0), all = w.terrain.shallow.length; assert.ok(n > all * ROCKY * 0.8 && n < all * ROCKY * 1.3, `${n} em ${all}`); assert.ok(w.terrain.shallow.some((i) => !rock[i]));
  assert.equal(outside(100, true, STUCK), 100 - ROOM); assert.equal(outside(20, true, 12), 0); assert.equal(outside(20, true, SLIPS), 20); assert.equal(outside(20, false, 12), 20);
  assert.equal(new World(5, false).rocksNow().some((v) => v), false);
});
test('quem foge vai para as rochas, se as vir, e lá fica', () => {
  const s = fish([1, 0, 0]), sea = water(0.8, 10), rng = new Rng(7); sea.rock.fill(1); s.bt = 0; const { x, y } = s; live(s, sea, rng); assert.deepEqual([s.x, s.y], [x, y]);
});
