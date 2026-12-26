import assert from 'node:assert/strict';
import { test } from 'node:test';
import { narrate } from '../src/chronicle.ts';
import { encodeFrame, encodeGlances } from '../src/frame.ts';
import { DAY, SEASON } from '../src/engine/config.ts';
import { doubt, impression, LIMIT, parted, PATIENCE, SHADE, SPLIT, type Couple } from '../src/engine/courtship.ts';
import { distance, encodeGenome, G, GENOME_LEN, inherit, NG, NH, NI, OUTPUTS, type Genome } from '../src/engine/genome.ts';
import { RAIN } from '../src/engine/rain.ts';
import { Rng } from '../src/engine/rng.ts';
import { World, type Creature } from '../src/engine/world.ts';

const run = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } return w; };
const print = (w: World) => JSON.stringify(w.save()), near = (a: number, b: number, e = 1e-6) => assert.ok(Math.abs(a - b) <= e, `${a} e ${b}`);
/** Tudo menos os genomas e o que só existe com a regra. */
const strict = (w: World) => print(w).replace(/"genome":"[^"]+"|"founder":"[^"]+"|"genoma":"[^"]+"/g, '').replace(/"courtship":\[\],|"wait":0,/g, '');
const numb = (seed: number) => { const w = new World(seed); w.choose(); w.courtNumb = true; return w; };
const bias = (o: (typeof OUTPUTS)[number]) => NG + NI * NH + OUTPUTS.indexOf(o) * (NH + 1) + NH;
/** Dois bichos parados e encostados numa ilha vazia. Só o primeiro quer ter crias. */
function two(mine: (g: Genome) => void, his: (g: Genome) => void = () => {}): { w: World; c: Creature; o: Creature; births: (Creature | null)[] } {
  const w = new World(3, false); w.spontaneous = false; w.choose(); const births: (Creature | null)[] = []; w.wed = (_, mate) => { births.push(mate); };
  const make = (set: (g: Genome) => void, x: number) => { const g = new Float32Array(GENOME_LEN); g[G.size] = g[G.breath] = 0.5; set(g); const c = w.spawn(g, 1200 + x, 750, null, 1000); c.cooldown = 0; return c; };
  return { w, c: make((g) => { g[bias('reproduzir')] = 4; mine(g); }, 0), o: make((g) => { g[bias('reproduzir')] = -4; his(g); }, 8), births };
}

test('recusar cresce em linha reta com a exigência e com a distância à cor de que se gosta', () => {
  const g = new Float32Array(NG); g[G.fancy] = 0.98; assert.equal(doubt(g, 0.5), 0);
  for (const q of [0.1, 0.5, 1]) { g[G.choosy] = q; near(doubt(g, g[G.fancy]!), 0); near(doubt(g, g[G.fancy]! + SHADE / 2 - 1), q / 2); near(doubt(g, 0.5), q); }
  const v = Array.from({ length: 4000 }, (_, i) => impression(7, i, i % 13)); near(v.reduce((a, b) => a + b) / v.length, 0.5, 0.02); near(v.filter((x) => x < 0.1).length / v.length, 0.1, 0.02); assert.equal(impression(7, 1, 2), impression(7, 1, 2)); assert.notEqual(impression(7, 1, 2), impression(7, 2, 1));
  // O gosto é uma cor: dá a volta, em vez de ficar preso na ponta.
  const mum = new Float32Array(GENOME_LEN), rng = new Rng(1), kid = mum.slice(); mum[G.mutation] = 1; mum[G.fancy] = 0.01; let round = 0; for (let i = 0; i < 500; i++) { inherit(G.fancy, kid, mum, null, rng); if (kid[G.fancy]! > 0.8) round++; } assert.ok(round > 5);
});
test('sem exigência aceita-se o primeiro que servir, seja de que espécie for, mas nunca um genoma longe de mais', () => {
  const near1 = two(() => {}, (g) => { g[G.hue] = 0.5; }); near1.o.species = 99; near1.w.species.set(99, { ...near1.w.species.get(1)!, id: 99, count: 1 }); run(near1.w, 1); assert.deepEqual(near1.births, [near1.o]); assert.deepEqual(encodeGlances(near1.w), [near1.c.id, near1.o.id, 5]);
  const far = two(() => {}, (g) => { for (let i = 0; i < G.hue; i++) g[i] = 1; }); assert.ok(distance(far.c.genome, far.o.genome) > LIMIT); run(far.w, 1); assert.deepEqual(far.births, [null]); assert.deepEqual(encodeGlances(far.w), []);
});
test('basta um dos dois recusar, e quem não encontra par espera conforme a exigência e só depois tem a cria sozinho', () => {
  const picky = (g: Genome) => { g[G.choosy] = 1; g[G.fancy] = 0.5; };
  const me = two(picky); run(me.w, PATIENCE); assert.deepEqual(me.births, []); assert.equal(me.c.wait, PATIENCE); run(me.w, 1); assert.deepEqual(me.births, [null]); assert.equal(me.c.wait, 0);
  const him = two(() => {}, picky); run(him.w, 1); assert.deepEqual(him.births, [null]); assert.deepEqual(encodeGlances(him.w), [him.o.id, him.c.id, 6]);
  const half = two((g) => { picky(g); g[G.choosy] = 0.5; g[G.fancy] = 0; }, (g) => { g[G.hue] = 0; g[G.choosy] = 1; g[G.fancy] = 0; }); run(half.w, 1); assert.deepEqual(half.births, [half.o]);
  const alone = two((g) => { picky(g); g[G.choosy] = 0.1; }); alone.o.health = 0; run(alone.w, PATIENCE * 0.1); assert.deepEqual(alone.births, []); run(alone.w, 2); assert.deepEqual(alone.births, [null]);
});
test('sem a regra não há rasto dela, e no controlo os genes mudam mas a história é a mesma', () => {
  const off = run(new World(12), 8000), dull = run(numb(12), 8000); assert.ok(dull.creatures.some((c) => c.genome[G.choosy]! > 0 && c.genome[G.fancy]! > 0)); assert.equal(strict(dull), strict(off));
  assert.doesNotMatch(print(off), /"courtship"|"wait"|"court"/); for (const c of off.save().creatures) assert.equal(Buffer.from(c.genome, 'base64').length, (GENOME_LEN - NG + G.breath) * 4); assert.equal(off.inspect(off.creatures[0]!.id)!.courtship, null);
  const g = off.creatures[0]!.genome, h = g.slice(); h[G.choosy] = h[G.fancy] = 0.4; assert.equal(distance(g, h), 0); assert.notEqual(encodeGenome(h), encodeGenome(g));
});
for (const [name, more] of [['sozinha', () => {}], ['com as outras', (w: World) => { w.climate = { force: 0.6, years: 0, told: false, eras: 20 }; w.tropics(); w.rain = RAIN; w.warm(); w.scented(); w.blend(); w.swash(); w.tuck(); w.weight = w.slips = w.breath = w.breathMutates = w.wings = w.wingsMutate = w.armour = w.armourMutates = w.attacks = w.attacksMutate = w.minds = w.mindsMutate = true; w.deceive(); w.hive(); w.irrigate(); w.acquaint(); }]] as const) test(`guardar ou observar a meio não muda o futuro: ${name}`, () => {
  const other = name !== 'sozinha', a = new World(other ? 13 : 11, true, other ? 2 : false, other); more(a); a.choose(); run(a, 3000);
  a.creatures.forEach((c, i) => { c.genome[G.choosy] = i % 3 / 2; }); run(a, 2 * SEASON); for (let i = 0; i < SEASON && !a.creatures.some((c) => c.wait > 0); i++) run(a, 1); assert.ok(a.creatures.some((c) => c.wait > 0)); const b = World.load(JSON.parse(print(a))); assert.equal(print(b), print(a)); assert.ok(b.courtMutates);
  for (let i = 0; i < SEASON + DAY; i++) { a.step(); b.step(); assert.deepEqual(b.events, a.events); a.events.length = b.events.length = 0; if (i % 50 === 0) { for (const c of b.creatures.slice(0, 5)) b.inspect(c.id); encodeFrame(b); encodeGlances(b); } }
  assert.equal(print(b), print(a));
});
test('é notícia quando duas espécies tinham crias em comum e passam um ano lado a lado sem nenhuma', () => {
  const p: Couple = { met: SPLIT.least, kids: 0, had: false }; assert.equal(parted(p), false); p.met = SPLIT.least; p.kids = SPLIT.kids; assert.equal(parted(p), false); assert.ok(p.had);
  p.met = SPLIT.least - 1; assert.equal(parted(p), false); p.met = SPLIT.least; assert.equal(parted(p), true); p.met = SPLIT.least; assert.equal(parted(p), false);
  assert.match(narrate({ tick: 0, type: 'separam-se', data: { id: 1, a: 'Musa rubra', b: 'Musa lenta', vezes: 50 } })!.text, /Musa rubra.*Musa lenta.*50/);
  const told = (par: number) => narrate({ tick: 0, type: 'princípio', data: { par } })!.text; assert.match(told(1), /exigentes/); assert.doesNotMatch(told(0), /exigentes/);
});
