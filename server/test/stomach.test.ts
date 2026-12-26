import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ALGA, BANANA, MEAT, RIPE_AT, SEASON } from '../src/engine/config.ts';
import { EXTRA } from '../src/engine/extra.ts';
import { decodeGenome, encodeGenome, G, NG, randomGenome } from '../src/engine/genome.ts';
import { bodyOf } from '../src/engine/flesh.ts';
import { GREENS, PROTEIN, SUGAR } from '../src/engine/quality.ts';
import { Rng } from '../src/engine/rng.ts';
import { COMMON, digestInto, digestion, emptyBelly, filled, keeps, TABLE } from '../src/engine/stomach.ts';
import { World, type Creature } from '../src/engine/world.ts';

const go = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } };
const near = (a: number, b: number, e = 1e-4) => assert.ok(Math.abs(a - b) < e, `${a} ${b}`);
type Inner = { eat(c: Creature, i: number, lands: boolean): number; digest(c: Creature): void; die(c: Creature, why: string): void };
/** Um bicho sozinho numa ilha com barriga, com pouca energia. */
function alone(genes: Partial<Record<keyof typeof G, number>> = {}, even = false): { w: World; c: Creature; in_: Inner } {
  const w = new World(3, false); w.spontaneous = false; w.satiate(even); const g = randomGenome(new Rng(2)); g[G.size] = 0.5; g[G.diet] = 0.5; for (const [k, v] of Object.entries(genes)) g[G[k as keyof typeof G]] = v;
  const c = w.spawn(g, 1000, 700, null, 5); w.nf = 0; return { w, c, in_: w as unknown as Inner };
}
test('a carne enche pouco, a fruta mais e a verdura muito; no controlo é tudo igual', () => {
  assert.ok(TABLE[PROTEIN].bulk < TABLE[SUGAR].bulk && TABLE[SUGAR].bulk < TABLE[GREENS].bulk); assert.ok(TABLE[SUGAR].time < TABLE[GREENS].time);
  for (const f of [SUGAR, GREENS, PROTEIN] as const) { assert.equal(digestion(f, true), COMMON); near(keeps(TABLE[f], 1), 1); }
  const room = (kind: number) => { const { w, c, in_ } = alone(); w.addFood(kind, c.x, c.y, 13, w.tick - RIPE_AT); in_.eat(c, 0, false); return filled(c.belly) / (kind === BANANA ? 42 : 13); };
  near(room(MEAT), TABLE[PROTEIN].bulk); near(room(BANANA), TABLE[SUGAR].bulk); near(room(ALGA), TABLE[GREENS].bulk);
});
test('o que se come só vira energia aos poucos, e nunca dá mais do que a comida tinha', () => {
  for (const kind of [BANANA, ALGA, MEAT]) for (const gut of [0, 0.5, 1]) {
    const { w, c, in_ } = alone({ gut, diet: kind === MEAT ? 1 : 0, aqua: 1 }), had = c.energy, food = kind === BANANA ? 42 : kind === ALGA ? 13 : 20; w.addFood(kind, c.x, c.y, 20, w.tick - RIPE_AT); in_.eat(c, 0, false);
    assert.equal(c.energy, had, 'nada logo'); in_.digest(c); const first = c.energy - had; assert.ok(first > 0 && first < food / 4, `${first}`); for (let k = 0; k < 2000; k++) in_.digest(c); assert.equal(filled(c.belly), 0); assert.ok(c.energy - had <= food + 1e-6 && c.energy - had > food * 0.7, `${kind} ${gut} ${c.energy - had}`);
  }
});
test('de barriga cheia não cabe mais, e o resto da comida fica para os outros', () => {
  const { w, c, in_ } = alone(); let n = 0; while (filled(c.belly) < c.holds * 0.97) { w.nf = 0; w.addFood(BANANA, c.x, c.y, 0, w.tick - RIPE_AT); in_.eat(c, 0, false); n++; }
  assert.ok(n > 1); near(filled(c.belly), c.holds, 1e-6); assert.equal(w.fk[0], BANANA); const left = w['foodEnergy'](0); assert.ok(left > 0 && left < 42); near(n * 42 - left, c.holds / TABLE[SUGAR].bulk, 0.01);
  const other = w.spawn(c.genome.slice(), c.x, c.y, null, 5); in_.eat(other, 0, false); near(filled(other.belly), left * TABLE[SUGAR].bulk, 0.01); assert.equal(w.fk[0], 0);
});
test('com as reservas cheias a digestão espera', () => {
  const b = emptyBelly(), out: [number, number, number] = [0, 0, 0]; b.room[0] = b.food[0] = 30; assert.equal(digestInto(b, 60, 0, false, out), 0); assert.equal(filled(b), 30);
  const got = digestInto(b, 60, 0.01, false, out); near(got, 0.01, 1e-9); near(30 - b.food[0], got, 1e-9);
});
test('o gene dá mais lugar e aproveita melhor a verdura, e paga-se em gasto e em velocidade, em linha reta', () => {
  const [a, b, c] = [0, 0.5, 1].map((gut) => alone({ gut }).c) as [Creature, Creature, Creature];
  for (const k of ['holds', 'upkeep', 'vmax'] as const) near(b[k], (a[k] + c[k]) / 2, 1e-9); assert.ok(c.holds > a.holds && c.upkeep > a.upkeep && c.vmax < a.vmax);
  assert.ok(keeps(TABLE[GREENS], 1) > keeps(TABLE[GREENS], 0));
});
test('o que está por digerir na hora da morte perde-se: o corpo nunca deixa mais do que recebeu', () => {
  const { w, c, in_ } = alone(); w.thrift(); c.grown = c.energy; const got = c.energy; w.addFood(BANANA, c.x, c.y, 0, w.tick - RIPE_AT); in_.eat(c, 0, false); assert.equal(c.grown, got); w.nf = 0; w.creatures.length = 0;
  in_.die(c, 'fome'); let meat = 0; for (let i = 0; i < w.nf; i++) meat += w.fv[i]!; assert.ok(meat <= bodyOf(0.5, got) + got * 0.5 + 1e-6 && meat <= got, `${meat} ${got}`);
});
test('a matéria para crias chega com a digestão, e não à boca', () => {
  const { w, c, in_ } = alone(); w.nourish(); w.addFood(MEAT, c.x, c.y, 20); in_.eat(c, 0, false); assert.equal(c.stuff, 0); in_.digest(c); assert.ok(c.stuff > 0);
});
test('sente-se quão cheia está a barriga, e só onde ela existe', () => {
  assert.equal(EXTRA.at(-1)!.name, 'barriga: cheia'); assert.ok(EXTRA.length < 31); const { w, c } = alone(), feel = EXTRA.at(-1)!; assert.equal(feel.feel(w, c, null), 0); c.belly.room[0] = c.holds; assert.equal(feel.feel(w, c, null), 1); assert.equal(feel.on(new World(3, false)), false);
});
test('o gene começa a zero em todos, vem no fim e não se escreve enquanto lá estiver', () => {
  const g = randomGenome(new Rng(2)); assert.equal(G.gut, NG - 1); assert.equal(g[G.gut], 0); const short = encodeGenome(g).length; g[G.gut] = 0.25; assert.ok(encodeGenome(g).length > short); assert.deepEqual(decodeGenome(encodeGenome(g)), g);
});
test('a barriga guarda-se com a ilha e não muda o futuro de quem a vê; sem a regra não há rasto dela', () => {
  const w = new World(7); w.satiate(); go(w, SEASON); assert.ok(w.creatures.some((c) => filled(c.belly) > 0) && w.creatures.every((c) => filled(c.belly) <= c.holds * 1.001)); assert.ok(w.fl.subarray(0, w.nf).some((v) => v < 1));
  const b = World.load(JSON.parse(JSON.stringify(w.save()))); assert.equal(b.stomach, true); assert.deepEqual(b.save(), w.save()); go(w, SEASON); for (let i = 0; i < SEASON; i++) { b.step(); b.events.length = 0; if (i % 97 === 0) b.inspect(b.creatures[0]?.id ?? 0); } assert.deepEqual(b.save(), w.save());
  assert.ok(w.creatures.some((c) => c.genome[G.gut]! > 0));
  const plain = new World(7); go(plain, 3000); const s = plain.save(); assert.ok(!('stomach' in s) && !('left' in s.food) && s.creatures.every((c) => !('belly' in c) && !('holds' in c)));
});
