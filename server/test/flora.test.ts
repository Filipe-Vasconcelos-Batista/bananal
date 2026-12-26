import assert from 'node:assert/strict';
import { test } from 'node:test';
import { narrate } from '../src/chronicle.ts';
import { BANANA, RIPE_AT, YEAR } from '../src/engine/config.ts';
import { F, lasts, MEAN, meanFlora, mutateFlora, opens, pulpOf, withers, yieldOf } from '../src/engine/flora.ts';
import { G, NG, randomGenome } from '../src/engine/genome.ts';
import { Rng } from '../src/engine/rng.ts';
import { World, type Creature } from '../src/engine/world.ts';
import { encodeFrame } from '../src/frame.ts';

const run = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } return w; };
const print = (w: World) => JSON.stringify(w.save());
const near = (a: number, b: number, e = 1e-9) => assert.ok(Math.abs(a - b) < e, `${a} e ${b}`);
/** Uma ilha vazia com um bicho parado em terra boa, e uma banana com estes genes debaixo dele. */
function meal(genes: number[], size = 0.5, age = RIPE_AT, flora = true): { w: World; c: Creature } {
  const w = new World(3, false, flora), g = randomGenome(new Rng(2)); g.fill(0); g[G.size] = size; w.spontaneous = false;
  const t = w.terrain.land.reduce((a, b) => w.terrain.fertility[b]! > w.terrain.fertility[a]! ? b : a), x = (t % 120 + 0.5) * 20, y = (Math.floor(t / 120) + 0.5) * 20;
  const c = w.spawn(g, x, y, null, 20); w.tick = 5000; c.born = 5000;
  w.addFood(BANANA, x, y, 0, 5000 - age, genes);
  return { w, c };
}

test('sem flora não fica rasto dela, e o dado das plantas nem se mexe', () => {
  const w = run(new World(21), 2000), s = w.save();
  assert.equal(s.flora, undefined); assert.equal(s.food.genes, undefined); assert.ok(s.trees.every((t) => !('genes' in t)));
  assert.deepEqual(w['floraRng'].s, new World(21, false)['floraRng'].s);
  assert.ok(encodeFrame(w).length > 12); assert.equal(w.pulp(0), 1);
});
test('com genes médios, uma árvore é a de sempre', () => {
  assert.equal(yieldOf(MEAN, false), 1); assert.equal(yieldOf(MEAN, true), 1); assert.equal(pulpOf(0.5), 1); assert.equal(lasts(0.5), 1); assert.equal(withers(0.5), 0);
  for (const size of [0, 0.5, 1]) assert.equal(opens(0.5, size), 1);
  const a = meal([...MEAN]), b = meal([...MEAN], 0.5, RIPE_AT, false); a.w.step(); b.w.step(); assert.equal(a.c.energy, b.c.energy); assert.ok(a.c.eaten);
});
test('uma ilha antiga abre com genes médios, com as mesmas árvores e a mesma fruta', () => {
  const s = JSON.parse(print(run(new World(22), 3000))), w = World.load(s); w.flora = true;
  assert.deepEqual(meanFlora(w.trees), [0.5, 0.5, 0.5]); assert.equal(w.trees.length, s.trees.length);
  for (let i = 0; i < w.nf; i++) { assert.equal(w.pulp(i), 1); assert.deepEqual(w['fruitGenes'](i), [...MEAN]); }
  while (w.trees.length > 60) w.trees.pop(); const old = w.trees.length;
  for (let i = 0; i < 40; i++) w['sproutAnywhere'](); run(w, 200);
  const fresh = w.trees.slice(old); assert.ok(fresh.length && fresh.every((t) => t.genes!.every((v) => Math.abs(v - 0.5) < 0.5)) && fresh.some((t) => t.genes!.join() !== MEAN.join()));
});
test('guardar a meio não muda o futuro, com flora ligada', () => {
  for (const at of [3000, YEAR + 50]) {
    const a = run(new World(23, true, true), at), b = World.load(JSON.parse(print(a)));
    assert.equal(print(b), print(a)); assert.equal(print(run(b, 3000)), print(run(a, 3000)));
  }
});
test('a polpa não cria nem gasta comida, nem sementes', () => {
  const per = (p: number) => yieldOf([p, 0.5, 0.5, 0], false) * pulpOf(p);
  for (const p of [0, 0.2, 0.7, 1]) near(per(p), 1);
  // E o que se come é mesmo o anunciado.
  const e = [0, 0.5, 1].map((p) => { const { w, c } = meal([p, 0.5, 0.5, 0]), before = c.energy; w.step(); return c.energy - before; });
  const base = meal([...MEAN]); base.w.nf = 0; const start = base.c.energy; base.w.step(); const cost = start - base.c.energy;
  near((e[0]! + cost) * 2, e[1]! + cost, 1e-6); near(e[2]! + cost, (e[1]! + cost) * 2, 1e-6);
  // Numa ilha inteira só de árvores, a energia que cai é a mesma com frutos grandes ou pequenos.
  const fallen = (p: number) => { const w = new World(24, false, true); w.spontaneous = false; for (let i = 0; i < 100; i++) w['sproutAnywhere'](); for (const t of w.trees) { t.genes = [p, 0.5, 0.5, 0]; t.dies = Infinity; }
    let s = 0; const add = w.addFood.bind(w); w.addFood = (k, ...r) => { if (k === BANANA) s += pulpOf(p); else add(k, ...r); }; for (let i = 0; i < 4000; i++) w['stepPlants'](); return s / w.trees.length; };
  const small = fallen(0), big = fallen(1); assert.ok(Math.abs(small / big - 1) < 0.1, `${small} e ${big}`);
});
test('casca e raiz têm um preço', () => {
  assert.ok(yieldOf([0.5, 1, 0.5, 0], false) < 1 && lasts(1) > 1 && opens(1, 0.1) < 0.05 && opens(1, 1) === 1);
  assert.ok(yieldOf([0.5, 0.5, 1, 0], false) < 1 && yieldOf([0.5, 0.5, 1, 0], true) > 1.9 && withers(0) > 0 && withers(1) === 0);
  const soft = meal([0.5, 0, 0.5, 0], 0), hard = meal([0.5, 1, 0.5, 0], 0); soft.w.step(); hard.w.step(); assert.equal(soft.c.eaten, 1); assert.equal(hard.c.eaten, 0);
});
test('a árvore que nasce de fruta comida herda de quem foi comido, ou ao acaso no controlo', () => {
  const born = (random: boolean) => { let own = 0, all = 0;
    for (let k = 0; k < 4000 && all < 40; k++) {
      const { w, c } = meal([1, 0, 1, 0.1], 0.5); w.rng = new Rng(k); w.randomSeeds = random;
      for (let i = 0; i < 30; i++) w.addFood(BANANA, c.x + 300, c.y + 300, 0, 5000 - RIPE_AT, [0, 1, 0, 0.6]);
      w.step(); assert.equal(c.eaten, 1);
      if (w.sown.eaten) { all++; if (w.trees.at(-1)!.genes![F.pulp]! > 0.5) own++; }
    }
    assert.equal(all, 40); return own; };
  assert.equal(born(false), 40); assert.ok(born(true) < 15);
});
test('mudar um gene fica entre 0 e 1 e não puxa para lado nenhum', () => {
  const rng = new Rng(5); let s = 0;
  for (let i = 0; i < 4000; i++) { const g = mutateFlora(MEAN, rng); s += g[0]!; assert.ok(mutateFlora([0, 1, 0.5, 0.999], rng).every((v) => v >= 0 && v <= 1)); assert.equal(g.length, 4); }
  near(s / 4000, 0.5, 0.01); assert.ok(NG > 0);
});
test('a crónica só fala das bananeiras quando mudaram muito, e uma vez', () => {
  const w = new World(25, true, true), look = () => { w['lookAtTrees'](); return w.events.splice(0).filter((e) => e.type === 'bananeiras'); };
  const set = (v: number) => { for (const t of w.trees) t.genes = [0.5, v, 0.5, 0]; };
  set(0.3); assert.equal(look().length, 0); set(0.7); w.tick = 4 * YEAR; assert.equal(look().length, 0); w.tick = 6 * YEAR;
  const [e] = look(); assert.match(narrate(e!)!.text, /casca mais grossa do que há 6 anos\. .* de 30 para 70/); assert.equal(look().length, 0);
});
test('com todas as regras ligadas, guardar a meio também não muda o futuro', () => {
  const a = new World(5, true, 2, true); a.climate = { force: 0.6, years: 0, told: false }; a.warm(); a.scented(); run(a, 9000);
  const b = World.load(JSON.parse(print(a)));
  assert.equal(b.flora, true); assert.equal(print(b), print(a)); assert.equal(print(run(b, 3000)), print(run(a, 3000)));
});
