import assert from 'node:assert/strict';
import { test } from 'node:test';
import { feathers, LEAST, sizeAt, STAGES, stageOf, strides } from '../src/engine/childhood.ts';
import { DAY, SEASON } from '../src/engine/config.ts';
import { BUILDS, whole } from '../src/engine/flesh.ts';
import { G } from '../src/engine/genome.ts';
import { firstGenome } from '../src/engine/origin.ts';
import { Rng } from '../src/engine/rng.ts';
import { World, type Creature } from '../src/engine/world.ts';
import { BODY, encodeFrame, STAGE_AT } from '../src/frame.ts';

type Inner = { fed(c: Creature, gain: number): void };
const go = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } };
/** Um bicho sozinho, com estes genes, que recebeu `given` ao nascer. */
function lone(rule: boolean, given: number, genes: Partial<Record<keyof typeof G, number>> = {}): { w: World; c: Creature } {
  const w = new World(3, false); w.spontaneous = false; w.wings = true; w.weight = true; w.thrift(); if (rule) w.rear();
  const g = firstGenome(new Rng(2)); for (const [k, v] of Object.entries({ size: 0.5, ...genes })) g[G[k as keyof typeof G]] = v!; return { w, c: w.spawn(g, 1000, 700, null, given) };
}
test('os degraus sobem com o que se recebe, chegam a adulto quando o corpo está feito, e nunca descem', () => {
  for (const size of [0, 0.2, 0.5, 1]) {
    const need = whole(size) / BUILDS; let last = 0; assert.equal(stageOf(size, 0), LEAST); assert.equal(stageOf(size, need * 0.999), STAGES - 1); assert.equal(stageOf(size, need * 1.0001), STAGES); assert.equal(sizeAt(size, STAGES), size);
    for (let k = 0; k <= 100; k++) { const s = stageOf(size, need * k / 100); assert.ok(s >= last); last = s; }
  }
  assert.ok(strides(LEAST) < strides(STAGES) && strides(STAGES) === 1 && feathers(STAGES) === 1);
});
test('nasce pequeno, mais lento e a gastar menos; com o que come fica igual a quem nasce feito', () => {
  const kid = lone(true, 40), full = lone(false, 40), a = kid.c, b = full.c, body = (c: Creature) => [c.r, c.size, c.emax, c.vmax, c.upkeep, c.wing, c.lift, c.reach, c.range, c.life];
  assert.ok(a.r < b.r * 0.7 && a.emax < b.emax && a.vmax < b.vmax && a.upkeep < b.upkeep && a.range === b.range && a.life === b.life && a.energy === 40);
  const more = lone(true, 80).c; assert.ok(more.r > a.r, 'quem recebe mais ao nascer nasce maior');
  (kid.w as unknown as Inner).fed(a, 60); assert.ok(a.r > lone(true, 40).c.r && a.stage < STAGES); (kid.w as unknown as Inner).fed(a, 2000); assert.equal(a.stage, STAGES); assert.deepEqual(body(a), body(b));
});
test('quem há de voar não voa ao nascer', () => {
  const { w, c } = lone(true, 40, { wings: 1, size: 0.3 }), grown = lone(false, 40, { wings: 1, size: 0.3 }).c; assert.ok(grown.lift >= 1 && c.lift < 1); (w as unknown as Inner).fed(c, 2000); assert.equal(c.lift, grown.lift);
});
test('nem o mais pequeno nem o mais mal servido nasce com um corpo impossível', () => {
  for (const size of [0, 0.5, 1]) for (const given of [0.01, 5, 300]) { const { c } = lone(true, given, { size }); assert.ok(c.r > 1 && c.emax > 5 && c.vmax > 0 && c.upkeep > 0 && c.size >= 0 && c.energy <= c.emax, `${size} ${given}`); }
});
test('só um adulto tem crias, e uma cria não serve de par', () => {
  const births = (rule: boolean, fill: number) => {
    const { w, c } = lone(rule, 200); (w as unknown as Inner).fed(c, fill); w.fk.fill(0); w.nf = 0; c.cooldown = 0; c.energy = c.emax; c.genome.fill(0, G.pattern + 1); w.express = () => c.genome; (w as unknown as { index(): void }).index();
    (w as unknown as { live(c: Creature): void }).live.call(Object.assign(w, { sense() { /* fica com o que já decidiu */ } }), Object.assign(c, { id: 1, out: Float32Array.from([0, 0, 0, 1, 0, 0, 0]) })); return w.creatures.length - 1;
  };
  assert.equal(births(false, 0), 1); assert.equal(births(true, 0), 0); assert.equal(births(true, 2000), 1);
});
test('a ilha guarda-se a meio do crescimento, e nem guardar nem observar muda o futuro', () => {
  const w = new World(7); w.weight = true; w.rear(); go(w, SEASON + 7); assert.ok(w.flesh && w.creatures.some((c) => c.stage < STAGES) && w.creatures.some((c) => c.stage === STAGES));
  const b = World.load(JSON.parse(JSON.stringify(w.save()))); assert.equal(b.childhood, true); assert.deepEqual(b.save(), w.save()); assert.deepEqual(b.creatures.map((c) => [c.stage, c.r, c.vmax, c.upkeep]), w.creatures.map((c) => [c.stage, c.r, c.vmax, c.upkeep]));
  for (let i = 0; i < 2 * DAY; i++) { go(w, 1); go(b, 1); if (i % 200 === 0) for (const c of b.creatures) b.inspect(c.id); } assert.deepEqual(b.save(), w.save());
  const c = w.creatures.find((x) => x.stage < STAGES)!, i = w.creatures.indexOf(c), f = encodeFrame(w); assert.equal(f[12 + i * BODY + STAGE_AT], Math.round(c.stage / STAGES * 255)); assert.equal(w.inspect(c.id)!.childhood!.length, c.stage / STAGES);
});
test('sem a regra não há rasto dela', () => {
  const w = new World(7); w.thrift(); go(w, 3000); const s = w.save(); assert.ok(!('childhood' in s) && s.creatures.every((c) => !('stage' in c) && !('size' in c))); assert.ok(w.creatures.every((c) => c.stage === STAGES && c.size === c.genome[G.size] && w.inspect(c.id)!.childhood === null));
});
