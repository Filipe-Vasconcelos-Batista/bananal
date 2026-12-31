import assert from 'node:assert/strict';
import { test } from 'node:test';
import { narrate } from '../src/chronicle.ts';
import { APART, CAVES_IN, CLIMB, digs, FITS, middle, MOST, MOUTH, OLD, PEEK, ROOM, SLOWER, WORK, type Hole } from '../src/engine/burrows.ts';
import { BANANA, DAY, SEA, SEASON, TW, YEAR } from '../src/engine/config.ts';
import { EXTRA } from '../src/engine/extra.ts';
import { decodeGenome, encodeGenome, G, GENOME_LEN, NG, NH, NI, OUTPUTS, randomGenome } from '../src/engine/genome.ts';
import { SWEEP } from '../src/engine/grass.ts';
import { RAIN } from '../src/engine/rain.ts';
import { Rng } from '../src/engine/rng.ts';
import { World, type Creature } from '../src/engine/world.ts';
import { BODY, DIG_AT, encodeFrame, encodeHoles, HOLE } from '../src/frame.ts';

const run = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } return w; };
const print = (w: World) => JSON.stringify(w.save()), near = (a: number, b: number, e = 1e-6) => assert.ok(Math.abs(a - b) <= e, `${a} e ${b}`);
const bias = (o: string) => NG + NI * NH + OUTPUTS.indexOf(o as never) * (NH + 1) + NH;
type Body = { dig?: number; size?: number; diet?: number; walk?: boolean; bite?: boolean; kids?: boolean };
/** Uma ilha vazia, um sítio com terra boa à volta, e quem lá se puser, sempre parado se não se disser o contrário. */
function field(numb = false): { w: World; at: number; put: (o?: Body, dx?: number) => Creature; open: () => Hole; live: (c: Creature) => void } {
  const w = new World(3, false); w.burrow(numb); w.spontaneous = false; w.trees = [];
  const { roots } = w.burrows!, at = roots.findIndex((_, i) => [-2, -1, 0, 1, 2].every((dy) => [-2, -1, 0, 1, 2].every((dx) => roots[i + dy * TW + dx]! > 0.4))), { x, y } = middle(at);
  return {
    w, at,
    put: (o = {}, dx = 0) => { const g = new Float32Array(GENOME_LEN); g[G.size] = o.size ?? 0.2; g[G.dig] = o.dig ?? 0; g[G.diet] = o.diet ?? 0; g[G.vision] = g[G.fov] = 1; g[bias('andar')] = o.walk ? 3 : -3; g[bias('morder')] = o.bite ? 3 : -3; g[bias('reproduzir')] = o.kids ? 3 : -3; const c = w.spawn(g, x + dx, y, null, 1000); c.a = 0; c.out[0] = o.walk ? 1 : -1; c.out[2] = o.bite ? 1 : -1; return c; },
    open: () => { const h: Hole = { id: w.burrows!.next++, at, x, y, born: w.tick, used: w.tick, n: 0 }; w.burrows!.holes.push(h); w['holeAt'].set(at, h); return h; },
    live: (c) => { w['index'](); w.tick += (w.tick + c.id) % 2 ? 1 : 2; w['live'](c); },
  };
}

test('sem a regra não há nada dela, e ligá-la não gasta a sorte da ilha', () => {
  const w = run(new World(12), 3000); assert.doesNotMatch(print(w), /"burrows"|"den"|"nap"|"tubers"|"hid"|"spade"|"claws"/); assert.equal(w.inspect(w.creatures[0]!.id)!.burrow, null); assert.deepEqual(encodeHoles(w), []);
  const a = new World(12), b = new World(12); b.burrow(); assert.deepEqual(a.rng.s, b.rng.s); assert.deepEqual(a.save().food, b.save().food);
  const g = randomGenome(new Rng(2)), s = encodeGenome(g); assert.equal(Buffer.from(s, 'base64').length, (GENOME_LEN - (NG - G.breath)) * 4); g[G.dig] = 0.3; assert.deepEqual(decodeGenome(encodeGenome(g)), g);
});
test('cada bocado de garras desenterra mais um bocado, em linha reta, a quem está parado de boca fechada, e paga-se a correr', () => {
  const got = (o: Body, tick = 1) => { const { w, put, live } = field(), c = put(o); c.energy = c.emax / 2; for (let i = 0; i < tick; i++) live(c); return { ate: c.tubers[0], net: c.energy - c.emax / 2, c, w }; };
  const step = got({ dig: 0.1 }).ate; assert.ok(step > 0); for (const dig of [0, 0.05, 0.3, 0.6, 1]) near(got({ dig }).ate, step * dig * 10, 1e-5);
  assert.ok(got({ dig: 0.05 }).net > got({}).net); assert.equal(got({ dig: 1, bite: true }).ate, 0); assert.equal(got({ dig: 1, walk: true }).ate, 0); assert.ok(got({ dig: 1, diet: 1 }).ate < 0.1 * got({ dig: 1 }).ate); assert.equal(digs(1, 0.5), 0);
  const pace = (dig: number) => { const { put, live, at } = field(), c = put({ dig, walk: true }); for (let i = 0; i < 60; i++) { Object.assign(c, middle(at), { energy: c.emax }); live(c); } return c.v; }; near(pace(1) / pace(0), 1 - SLOWER, 1e-3);
});
test('onde se cava muito fica uma toca, longe das outras; vazia ou debaixo de água, desaba', () => {
  const { w, at, put } = field(), c = put({ dig: 1 }), b = w.burrows!; for (let i = 0; i < WORK + 2; i++) { c.energy = c.emax; w.step(); } assert.equal(b.holes.length, 1); assert.equal(b.holes[0]!.at, at); w.step(); assert.equal(c.den, b.holes[0]!.id);
  assert.equal(b.work.size, 0); c.x += APART - 20; for (let i = 0; i < 3 * WORK; i++) { c.energy = c.emax; w.step(); } assert.equal(b.holes.length, 1); assert.equal(c.den, 0);
  c.health = 0; run(w, CAVES_IN - 2 * SWEEP); assert.equal(b.holes.length, 1); run(w, 4 * SWEEP + 3 * WORK); assert.equal(b.holes.length, 0); assert.equal(w['holeAt'].size, 0);
  const o = field(), h = o.open(), d = o.put(); run(o.w, 3); assert.equal(d.den, h.id); o.w.terrain.elevation[o.at] = SEA - 0.05; o.w.landRev++; run(o.w, SWEEP); assert.equal(o.w.burrows!.holes.length, 0); assert.equal(d.den, 0); assert.equal(d.hid, 0);
});
test('uma toca esconde dos grandes e guarda das dentadas deles, mas não de quem lá cabe; e na ilha de controlo não faz nada', () => {
  const scene = (numb: boolean, hunter: number) => {
    const { w, put, open, live } = field(numb); open(); const prey = put(), c = put({ size: hunter, diet: 1, bite: true }, -13); w['index'](); live(prey); assert.ok(prey.den);
    const sees = w.inspect(c.id)!.inputs[11]! > 0; live(c); return { sees, bitten: prey.health < 1, w, prey };
  };
  const big = 0.7; assert.ok(4 + 10 * big > FITS); const safe = scene(false, big), bare = scene(true, big), slim = scene(false, 0.35);
  assert.ok(!safe.sees && !safe.bitten); assert.ok(bare.sees && bare.bitten); assert.ok(slim.bitten);
  // Lá de dentro vê-se pouco e não se come fruta; no controlo, tudo como antes.
  assert.equal(safe.w.inspect(safe.prey.id)!.range, PEEK); assert.ok(bare.w.inspect(bare.prey.id)!.range > PEEK);
  const eats = (numb: boolean) => { const { w, put, open, live } = field(numb), h = open(), c = put(); live(c); assert.ok(c.den); c.energy = c.emax / 2; w.addFood(BANANA, h.x, h.y, 0, w.tick - 900); live(c); return c.eaten; }; assert.equal(eats(false), 0); assert.equal(eats(true), 1);
  const cold = (den: boolean) => { const { w, put, open, live } = field(), c = put(); if (den) open(); w.weather = 'rigor'; live(c); const e = c.energy; live(c); return e - c.energy; }; assert.ok(cold(true) < cold(false));
});
test('só entram os que cabem e enquanto houver lugar, quem lá nasce começa lá dentro, e sair demora', () => {
  const { w, put, open, live } = field(), h = open(), all = Array.from({ length: ROOM + 1 }, () => put()), big = put({ size: 0.9 }); for (const c of [big, ...all]) live(c); assert.equal(big.den, 0); assert.deepEqual(all.map((c) => c.den), [...Array<number>(ROOM).fill(h.id), 0]); assert.equal(h.n, ROOM);
  all[0]!.health = 0; w['bury'](); assert.equal(h.n, ROOM - 1); const mum = all[1]!; mum.genome[bias('reproduzir')] = 3; mum.cooldown = 0; mum.energy = mum.emax; live(mum); live(mum); const kid = w.creatures.at(-1)!; assert.equal(kid.parent, mum.id); assert.equal(kid.den, h.id); assert.equal(h.n, ROOM);
  const o = field(); o.open(); const c = o.put({ walk: true }); c.out[0] = 0; o.w.tick += (o.w.tick + c.id) % 2 ? 0 : 1; o.w['index'](); o.w['nestle'](c, 0); assert.ok(c.den); let n = 0; while (c.den) { o.live(c); n++; } assert.ok(n > MOUTH / c.vmax / CLIMB && n < 300, `${n}`);
});
test('os bichos sentem a toca mais próxima, e de que lado está', () => {
  const { w, put, open } = field(), c = put({}, -60), felt = () => w.inspect(c.id)!.inputs.slice(NI, NI + 2); assert.deepEqual(felt(), [0, 0]); open(); assert.ok(felt()[0]! > 0.3); near(felt()[1]!, 0); c.a = -Math.PI / 2; near(felt()[1]!, 1); c.x -= 2 * c.range; assert.deepEqual(felt(), [0, 0]);
});
for (const [name, tide] of [['com todas as outras e o mar a mexer', true], ['com todas as outras e a terra a mudar', false]] as const) test(`guardar ou observar a meio não muda o futuro: ${name}`, () => {
  const w = new World(11, true, 2, tide); w.climate = { force: 0.6, years: 0, told: false, eras: 20 }; w.tropics(); w.rain = RAIN; w.weight = w.slips = w.breath = w.breathMutates = w.wings = w.wingsMutate = w.armour = w.armourMutates = w.attacks = w.attacksMutate = w.minds = w.mindsMutate = true; w.deceive(); w.hive(); if (tide) w.irrigate(); else w.mould(); w.acquaint(); w.choose(); w.pasture(); w.band(); w.darken(); w.deepen(); w.burrow(); w.mark(); w.infest(); w.swallow(); w.gale(); w.teach(); w.spring(); w.hoard(); w.level(); w.thrift(); w.nourish(); w.satiate(); w.crowd(); w.warm(); w.scented(); w.hark(); w.speak(); w.ignite(); w.taint(); w.dawdle(); w.blend(); w.swash(); w.tuck(); w.skim(); w.rear();
  assert.equal(w.extras, EXTRA.reduce((m, e, k) => /^ar na água|quem me gerou|morde-me a cria|conhecido/.test(e.name) ? m : m + 2 ** k, 0)); const spots = [...w.burrows!.roots.keys()].filter((i) => w.burrows!.roots[i]! > 0.6);
  // Há sempre quem escave: larga-se uma dúzia de bichos pequenos, com garras e quase parados.
  const settle = (i: number, at: number) => { const g = randomGenome(new Rng(i), true), { x, y } = middle(at); g[G.dig] = 1; g[G.size] = 0.1; g[NG] = -4; g[NG + 2] = -4; w.spawn(g, x, y, null, 60); }; for (let i = 0; i < 12; i++) settle(i, spots[i * 40]!);
  const a = run(w, SEASON - 500); assert.ok(a.burrows!.holes.length && a.burrows!.work.size && a.burrows!.dug[0] > 0); settle(20, a.burrows!.holes[0]!.at); run(a, 5); assert.ok(a.creatures.some((c) => c.den)); const b = World.load(JSON.parse(print(a))); assert.equal(print(b), print(a));
  for (let i = 0; i < SEASON; i++) { a.step(); b.step(); assert.deepEqual(b.events, a.events); a.events.length = b.events.length = 0; if (i % 50 === 0) { encodeFrame(b); encodeHoles(b); for (const c of b.creatures.slice(0, 3)) b.inspect(c.id); for (const c of b.creatures) if (c.den) b.inspect(c.id); } }
  assert.equal(print(b), print(a)); const n = new Map<number, number>(); for (const c of a.creatures) if (c.den) n.set(c.den, (n.get(c.den) ?? 0) + 1); for (const h of a.burrows!.holes) assert.equal(h.n, n.get(h.id) ?? 0); assert.ok(a.burrows!.holes.length <= MOST);
});
test('a página recebe as garras, quem está dentro e as tocas; a conta dos que dormem; e uma toca antiga é notícia', () => {
  const { w, put, open } = field(), h = open(), c = put({ dig: 0.5 }), big = put({ size: 0.9 }, 300); c.born = big.born = -DAY; run(w, DAY); assert.deepEqual(w.burrows!.slept, [1, 2]); assert.ok(c.nap <= 1);
  const f = encodeFrame(w); assert.equal(f[12 + DIG_AT], 128 | 64); assert.equal(f[12 + BODY + DIG_AT], 0); assert.deepEqual(encodeHoles(w), [h.id, h.x, h.y, 1, 100]); assert.equal(HOLE, 5); assert.ok(w.inspect(c.id)!.burrow!.inside);
  h.born = w.tick - OLD * YEAR; const news: string[] = []; for (let i = 0; i < 2 * DAY; i++) { c.energy = c.emax; w.step(); for (const e of w.events) if (e.type === 'toca antiga') news.push(narrate(e)!.text); w.events.length = 0; } assert.equal(news.length, 1); assert.match(news[0]!, new RegExp(`com ${OLD} anos.*está lá um`)); assert.equal(w.burrows!.news, 2 * OLD);
});
test('com «largas» um corpo grande cava uma toca à sua medida, alarga a dos outros, e já lá chega com a boca', () => {
  const dig = (size: number, wide: boolean, open = false) => { const { w, put, open: hole } = field(); if (wide) w.widenHoles(); if (open) hole(); const c = put({ dig: 1, size }), b = w.burrows!; let n = 0; for (; n < 12 * WORK && !(open ? b.holes[0]?.fit : b.holes.length); n++) { c.energy = c.emax; c.out[2] = -1; w.step(); } return { n, w, c, h: b.holes[0] }; };
  const small = dig(0.2, true), big = dig(0.9, true); assert.equal(small.h!.fit, undefined); near(big.h!.fit!, big.c.r, 1e-6); assert.ok(big.n > 1.5 * small.n); big.w.step(); assert.equal(big.c.den, big.h!.id); assert.equal(dig(0.9, false).c.den, 0);
  const more = dig(0.9, true, true); near(more.h!.fit!, more.c.r, 1e-6); const again = World.load(JSON.parse(print(more.w))); assert.equal(print(again), print(more.w)); assert.equal(more.w['roomOf'](more.h!.id), more.c.r); assert.equal(more.w['roomOf'](0), FITS);
  const e = more.w.events.filter((x) => x.type === 'toca larga'); assert.equal(e.length, 1); assert.doesNotMatch(narrate(e[0]!)!.text, /undefined|NaN/);
});
