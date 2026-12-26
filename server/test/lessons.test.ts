import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SEASON } from '../src/engine/config.ts';
import { G } from '../src/engine/genome.ts';
import { apply, learnFrom, learned, MOST, newLore } from '../src/engine/lessons.ts';
import { Rng } from '../src/engine/rng.ts';
import { World } from '../src/engine/world.ts';

/** Quem vira ao acaso, e só come depois de avançar bastante para o lado que sente (`way` 1) ou para o outro (−1). O que aprendeu ao fim de uma vida. */
function school(gene: number, way: number, meal: number, seed: number): number {
  const l = newLore(2, 1), inp = new Float64Array(2), out = new Float32Array(3), rng = new Rng(seed); let drift = 0, gone = 0, side = 1; inp[1] = 1;
  for (let i = 0; i < 5000; i++) { if (i % 60 === 0) side = rng.chance(0.5) ? 1 : -1; inp[0] = side * 0.6; drift = 0.9 * drift + 0.44 * (rng.next() * 2 - 1); out[0] = 0.5; out[1] = drift; out[2] = 0; apply(l, inp, out); gone = Math.max(0, gone + out[1]! * side * way); if (gone > 15) { gone = 0; l.joy = meal; } learnFrom(l, 1, gene); }
  return l.w[2]!;
}
test('quem come depois de avançar para um lado aprende a virar para lá, e sem o gene ou sem prémio não aprende nada', () => {
  for (const seed of [1, 2, 3, 4, 5]) for (const gene of [0.1, 0.5, 1]) { assert.ok(school(gene, 1, 0.05, seed) > 0.1, `${gene} ${seed}`); assert.ok(school(gene, -1, 0.05, seed) < -0.1, `${gene} ${seed}`); }
  assert.equal(school(0, 1, 0.05, 1), 0); assert.equal(school(1, 1, 0, 1), 0);
});
test('a dor desaprende o que se estava a fazer, e nada passa do limite', () => {
  const l = newLore(1, 1), inp = new Float64Array([1]), out = new Float32Array([0, 1, 0]); for (let i = 0; i < 20; i++) apply(l, inp, out); learnFrom(l, 0.8, 1); assert.ok(l.w[1]! < 0); assert.ok(learned(l) > 0);
  for (let i = 0; i < 5000; i++) { out[1] = 1; apply(l, inp, out); l.joy = i % 2; learnFrom(l, 0.8, 1); assert.ok(Math.abs(out[1]!) <= 1); } for (const v of l.w) assert.ok(Math.abs(v) <= MOST);
});
test('sem a regra não fica rasto; com ela a cria nasce sem saber nada, e guardar a meio não muda nada', () => {
  assert.doesNotMatch(JSON.stringify(new World(3).save()), /"lessons"|"lore"/);
  const w = new World(7); w.gale(); w.teach(); const go = (x: World, n: number) => { for (let i = 0; i < n; i++) { x.step(); x.events.length = 0; } }; go(w, SEASON);
  w.creatures.forEach((c, i) => { if (i % 2) c.genome[G.learn] = 0.6; }); go(w, 600); const wise = w.creatures.filter((c) => c.lore && learned(c.lore) > 0); assert.ok(wise.length > 5, `só ${wise.length}`); assert.ok(w.inspect(wise[0]!.id)!.lessons!.learned > 0);
  const kid = w.spawn(wise[0]!.genome, wise[0]!.x, wise[0]!.y, wise[0]!, 50); assert.equal(kid.lore, null);
  const b = World.load(JSON.parse(JSON.stringify(w.save()))); assert.deepEqual(b.save(), w.save()); for (let i = 0; i < SEASON; i++) { w.step(); b.step(); assert.deepEqual(b.events, w.events); w.events.length = b.events.length = 0; if (i % 100 === 0) for (const c of b.creatures.slice(0, 5)) b.inspect(c.id); } assert.deepEqual(b.save(), w.save());
});
