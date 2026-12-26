import assert from 'node:assert/strict';
import { test } from 'node:test';
import { dateOf, narrate } from '../src/chronicle.ts';
import { BODY, encodeFrame } from '../src/frame.ts';
import { duel } from '../src/duel.ts';
import { BANANA, DAY, MEAT, SEASON, YEAR } from '../src/engine/config.ts';
import { ERAS } from '../src/engine/eras.ts';
import { decodeGenome, distance, encodeGenome, G, GENOME_LEN, inherit, NG, NH, NI, randomGenome } from '../src/engine/genome.ts';
import { RAIN } from '../src/engine/rain.ts';
import { Rng } from '../src/engine/rng.ts';
import { CROWN, FLOCK_DAYS, GROUNDED, HANG, heightAt, liftOf, reachOf } from '../src/engine/wings.ts';
import { CLIMATE, World, type Creature } from '../src/engine/world.ts';

const run = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } return w; };
const print = (w: World) => JSON.stringify(w.save());
const winged = (w: World): World => { w.wings = w.wingsMutate = true; return w; };
const near = (a: number, b: number, e = 1e-9) => assert.ok(Math.abs(a - b) <= e, `${a} e ${b}`);
const spot = (w: World, sea = false) => { const e = w.terrain.elevation, t = (sea ? w.terrain.shallow : w.terrain.land).find((t) => [t - 1, t + 1, t - 120, t + 120].every((k) => (e[k]! <= w.sea) === sea && (e[t]! <= w.sea) === sea))!; return { x: (t % 120 + 0.5) * 20, y: (Math.floor(t / 120) + 0.5) * 20 }; };
/** Um mundo vazio, sem árvores nem comida, com quem se lá puser. */
function empty(): World { const w = new World(3, false); w.spontaneous = false; w.wings = true; w.trees = []; return w; }
/** Um bicho que faz sempre o mesmo: anda com esta força e morde ou não. */
function put(w: World, at: { x: number; y: number }, o: { wings?: number; size?: number; force?: number; bite?: boolean; diet?: number; aqua?: number }): Creature {
  const g = new Float32Array(GENOME_LEN); g[G.breath] = 0.5; g[G.size] = o.size ?? 0.5; g[G.speed] = 0.5; g[G.wings] = o.wings ?? 0; g[G.diet] = o.diet ?? 0; g[G.aqua] = o.aqua ?? 0;
  const bias = (k: number, v: number) => { g[NG + NI * NH + k * (NH + 1) + NH] = v; };
  bias(0, Math.atanh(o.force ?? 0.999)); bias(2, o.bite ? 3 : -3); bias(3, -3);
  const c = w.spawn(g, at.x, at.y, null, 1000); c.a = 0; c.out[0] = o.force ?? 0.999; return c;
}

test('a mesma asa levanta menos um corpo grande, e o maior de todos nunca voa', () => {
  assert.ok(liftOf(0.5, 4) > 1); assert.ok(liftOf(0.69, 9) < 1); near(liftOf(0.7, 9), 1); assert.ok(liftOf(1, 14) < 1); assert.equal(liftOf(0, 9), 0);
});
test('há dois caminhos para a copa: o do corpo grande fica a meio, o das asas chega ao cimo', () => {
  assert.equal(reachOf(0, 0), 0); assert.equal(reachOf(1, 0), 0.5); assert.ok(reachOf(0.2, liftOf(0.5, 6)) >= 1);
  const w = empty(), at = spot(w), eats = (o: Parameters<typeof put>[2], high: number) => { const c = put(w, at, { ...o, force: 0 }); c.energy = 20; w.nf = 0; w.addFood(BANANA, at.x, at.y, high, w.tick + 100); run(w, 1); w.creatures.length = 0; w.byId.clear(); return c.eaten === 1; };
  assert.ok(eats({ size: 1 }, 0.45)); assert.ok(!eats({ size: 1 }, 0.6)); assert.ok(!eats({ size: 0.2 }, 0.45)); assert.ok(eats({ size: 0.2, wings: 0.3 }, 0.45)); assert.ok(eats({ size: 0.2, wings: 0.7 }, 1));
});
test('a fruta da copa fica verde um dia, cai, e só depois amadurece; nasce tanta como sem a regra', () => {
  assert.equal(heightAt(10), 1); assert.equal(heightAt(CROWN), 0); assert.equal(heightAt(50), 0);
  const w = empty(), at = spot(w); w.addFood(BANANA, at.x, at.y, 0.5, w.tick + HANG); assert.ok(w.hangs(0)); assert.equal(w.ripeness(0), 0);
  // Sem árvore por cima, cai na próxima vez que se repara.
  w['shed'](); assert.ok(!w.hangs(0));
  const grow = (wings: boolean) => { const o = new World(5); o.spontaneous = false; o.wings = wings; let n = 0, up = 0; const add = o.addFood.bind(o); o.addFood = (k, x, y, v, b, g) => { if (k === BANANA) { n++; if (v) { up++; assert.equal(b, o.tick + HANG); } } add(k, x, y, v, b, g); }; run(o, 3000); return { n, up }; };
  const off = grow(false), on = grow(true); assert.equal(off.up, 0); assert.ok(Math.abs(on.n / off.n - 1) < 0.05); near(on.up / on.n, (CROWN - 10) / 45, 0.04);
});
test('só se vê a fruta a que se chega', () => {
  const w = empty(), at = spot(w), c = put(w, at, { size: 0.2, force: 0 }), inp = new Float64Array(NI); c.genome[G.vision] = c.genome[G.fov] = 1; w['derive'](c);
  w.addFood(BANANA, at.x + 30, at.y, 0.8, w.tick + 100); w['index'](); w.sense(c, inp); assert.equal(inp[4], 0);
  c.genome[G.wings] = 0.8; w['derive'](c); w.sense(c, inp); assert.ok(inp[4]! > 0);
});
test('voa quem tem asa que chegue, anda com força e tem energia; por cima da água vai tão depressa como em terra', () => {
  const w = empty(), at = spot(w), sea = spot(w, true), c = put(w, at, { wings: 0.8 }); run(w, 5); assert.ok(w.aloft(c));
  c.energy = 0.1 * c.emax; assert.ok(!w.aloft(c)); c.energy = c.emax; c.out[0] = 0.4; assert.ok(!w.aloft(c));
  const pace = (at: { x: number; y: number }, wings: number) => { const o = empty(), k = put(o, at, { wings }); for (let i = 0; i < 40; i++) { k.x = at.x; k.y = at.y; k.energy = k.emax; o.step(); } return k.v; };
  near(pace(sea, 0.8), pace(at, 0.8)); near(pace(at, 0.8), pace(at, 0)); assert.ok(pace(sea, 0.6) < 0.5 * pace(sea, 0.8)); near(pace(sea, 0), pace(sea, 0.6));
});
test('as asas pagam-se: parado, no ar e a nadar', () => {
  const spend = (o: Parameters<typeof put>[2], water = false) => { const w = empty(), at = spot(w, water), c = put(w, at, o); let s = 0; for (let i = 0; i < 40; i++) { c.x = at.x; c.y = at.y; const e = c.energy = c.emax; w.step(); s += e - c.energy; } return s / 40; };
  assert.ok(spend({ wings: 0.6, force: 0 }) > spend({ force: 0 })); assert.ok(spend({ wings: 1, size: 1, force: 0 }) - spend({ size: 1, force: 0 }) > 1.5 * (spend({ wings: 1, size: 0.1, force: 0 }) - spend({ size: 0.1, force: 0 })));
  assert.ok(spend({ wings: 0.72 }) > spend({ wings: 0.68 }) + 0.025);
  const w = empty(), at = spot(w, true), swim = (wings: number) => { const c = put(w, at, { wings, aqua: 1, size: 0.6 }); for (let i = 0; i < 40; i++) { c.x = at.x; c.y = at.y; c.energy = c.emax; w.step(); } return c.v; };
  assert.ok(swim(0.7) < 0.8 * swim(0));
});
test('quem está no chão não morde quem está no ar, quem salta escapa a parte, e para apanhar do chão tem de se pousar', () => {
  const hurt = (prey: Parameters<typeof put>[2], hunter: Parameters<typeof put>[2] = {}) => { const w = empty(), at = spot(w), h = put(w, at, { diet: 1, bite: true, force: 0, ...hunter }), p = put(w, { x: at.x + 8, y: at.y }, prey); p.out[0] = prey.force ?? 0.999; w.tick++; w['index'](); w['live'](h); return 1 - p.health; };
  assert.equal(hurt({ wings: 0.8 }), 0); assert.ok(hurt({}) > 0.05); assert.ok(hurt({ wings: 0.8, force: 0.1 }) > 0.05); assert.ok(hurt({ wings: 0.6 }) < 0.7 * hurt({})); near(hurt({ wings: 0.6, force: 0.1 }), hurt({ force: 0.1 }), 1e-6);
  near(hurt({ wings: 0.8 }, { wings: 0.8, force: 0.999 }), 0.5 * hurt({}), 1e-6);
  const w = empty(), at = spot(w), c = put(w, at, { wings: 0.8 }); c.energy = c.emax / 2; w.addFood(MEAT, c.x, c.y, 10); w.step(); assert.equal(c.eaten, 1); assert.ok(!w.aloft(c)); run(w, GROUNDED); assert.ok(w.aloft(c));
  c.energy = c.emax / 2; w.addFood(BANANA, c.x + 2, c.y, 0.9, w.tick + 100); w.step(); assert.equal(c.eaten, 2); assert.ok(w.aloft(c));
});
test('sem a regra, o gene muda mas a história é a mesma, e guarda-se como dantes', () => {
  const off = run(new World(12), 12000), drift = new World(12); drift.wingsMutate = true; run(drift, 12000);
  const strict = (w: World) => print(w).replace(/"genome":"[^"]+"|"founder":"[^"]+"/g, '');
  assert.ok(drift.creatures.some((c) => c.genome[G.wings]! > 0)); assert.equal(strict(off), strict(drift));
  assert.doesNotMatch(print(off), /"wings"|"down"|"wing"|"lift"|"reach"/);
  for (const c of off.save().creatures) assert.equal(Buffer.from(c.genome, 'base64').length, (GENOME_LEN - NG + G.breath) * 4);
  const g = randomGenome(new Rng(1)), h = g.slice(); assert.equal(g[G.wings], 0); h[G.wings] = 1; assert.equal(distance(g, h), 0);
});
test('no controlo a copa é a mesma e o gene muda, mas não faz nada nem custa nada', () => {
  const w = winged(new World(12)); w.wingsNumb = true; run(w, 9000);
  assert.ok(w.creatures.some((c) => c.genome[G.wings]! > 0)); assert.ok(w.creatures.every((c) => !c.lift && !c.wing && c.reach === reachOf(c.genome[G.size]!, 0)));
  const k = winged(new World(12)); k.wingsMutate = false; run(k, 9000); const strict = (o: World) => print(o).replace(/"genome":"[^"]+"|"founder":"[^"]+"/g, ''); assert.equal(strict(w), strict(k));
});
test('genomas de antes das asas entram com elas a 0 e o cérebro no sítio', () => {
  const g = randomGenome(new Rng(4)), all = Array.from(g), pack = (v: number[]) => Buffer.from(Float32Array.from(v).buffer).toString('base64');
  for (const n of [G.care, G.breath, G.wings]) assert.deepEqual(decodeGenome(pack([...all.slice(0, n), ...all.slice(NG)])), g);
  const a = g.slice(); a[G.breath] = 0.7; assert.deepEqual(decodeGenome(encodeGenome(a)), a); const b = g.slice(); b[G.wings] = 0.3; assert.deepEqual(decodeGenome(encodeGenome(b)), b);
  const rng = new Rng(5); for (let i = 0; i < 500; i++) { const k = g.slice(); inherit(G.wings, k, g, b, rng); assert.ok(k[G.wings]! >= 0 && k[G.wings]! <= 1); }
});
test('a regra guarda-se com a ilha, e guardar ou observar a meio não muda o futuro, sozinha ou com as outras', () => {
  const all = (w: World) => { winged(w); w.climate = { force: CLIMATE, years: 0, told: false, eras: ERAS }; w.tropics(); w.rain = RAIN; w.warm(); w.scented(); w.blend(); w.swash(); w.tuck(); w.breath = w.breathMutates = true; return w; };
  for (const [make, warm] of [[() => winged(new World(11)), 0], [() => all(new World(13, true, 2, true)), 1]] as const) {
    const a = make(); run(a, 3000);
    // Dá asas a metade, para haver quem voe.
    a.creatures.forEach((c, i) => { if (i % 2) { c.genome[G.wings] = 0.9; a['derive'](c); } }); run(a, SEASON - 50 + warm);
    const b = World.load(JSON.parse(print(a))); assert.ok(b.wings && b.wingsMutate); assert.ok(a.creatures.some((c) => a.aloft(c))); assert.ok(a.creatures.some((c) => c.down > a.tick)); assert.deepEqual(b.creatures.map((c) => [c.down, c.lift, c.reach]), a.creatures.map((c) => [c.down, c.lift, c.reach]));
    for (let i = 0; i < 3000; i++) { a.step(); b.step(); a.events.length = b.events.length = 0; if (i % 50 === 0) { for (const c of b.creatures.slice(0, 5)) b.inspect(c.id); encodeFrame(b); b.notables(); } }
    assert.equal(print(b), print(a));
  }
  assert.equal(World.load(JSON.parse(print(run(new World(11), 100)))).wings, false);
});
test('a fruta que perde a árvore cai, com o mar, a praga ou a idade', () => {
  const w = winged(new World(9)); run(w, 3000); const up = () => { let n = 0; for (let i = 0; i < w.nf; i++) if (w.hangs(i)) n++; return n; };
  assert.ok(up() > 50); w.trees = []; w['shed'](); assert.equal(up(), 0);
  const o = winged(new World(9)); run(o, YEAR); for (let i = 0; i < o.nf; i++) if (o.hangs(i)) assert.ok(o.trees.some((t) => Math.hypot(t.x - o.fx[i]!, t.y - o.fy[i]!) < CROWN + 1));
});
test('o bando só é notícia uma vez, e só depois de durar um ano', () => {
  const w = empty(), at = spot(w), g = put(w, at, { wings: 0.9, size: 0.3 }).genome, news: number[] = [];
  for (let i = 0; i < 13; i++) w.spawn(g.slice(), at.x, at.y, w.creatures[0]!, 1000);
  for (let d = 1; d <= FLOCK_DAYS * 2; d++) { w.tick = d * DAY; for (const c of w.creatures) { c.out[0] = 0.9; c.down = 0; } if (!w.flock.told) w['lookForFlock'](); if (w.events.some((e) => e.type === 'voo')) news.push(d); const e = w.events.find((e) => e.type === 'voo'); if (e) assert.match(narrate(e)!.text, /14 em 14/); w.events.length = 0; }
  assert.deepEqual(news, [FLOCK_DAYS]);
  // Asas sem ninguém no ar, ou poucos com elas, não contam.
  const o = empty(), k = put(o, at, { wings: 0.9, size: 0.3, force: 0 }); for (let i = 0; i < 13; i++) o.spawn(k.genome.slice(), at.x, at.y, k, 1000); for (let d = 0; d < 30; d++) o['lookForFlock'](); assert.equal(o.flock.days, 0); assert.equal(o.events.filter((e) => e.type === 'voo').length, 0);
});
test('o fotograma diz quem voa e que fruta está na copa, e a crónica fala delas no princípio', () => {
  const w = empty(), at = spot(w), c = put(w, at, { wings: 0.8 }); w.addFood(BANANA, at.x, at.y, 0.5, w.tick + 100); w.addFood(BANANA, at.x, at.y);
  const b = encodeFrame(w); assert.equal(b.length, 12 + BODY + 12); assert.equal(b[12 + 24], Math.round(0.8 * 127) | 128); assert.equal(b[12 + BODY + 5], 228); assert.equal(b[12 + BODY + 11], 0);
  w.wings = false; assert.equal(encodeFrame(w)[12 + 24], 0); assert.equal(w.inspect(c.id)!.flight, null); w.wings = true; assert.ok(w.inspect(c.id)!.flight!.aloft);
  const start = (asas: number) => narrate({ tick: 0, type: 'princípio', data: { clima: 0, flora: 0, mar: 0, folego: 0, asas } })!.text; assert.match(start(1), /asas/); assert.doesNotMatch(start(0), /asas/); assert.ok(dateOf(0));
});
test('o duelo aceita a regra', () => { const g = [randomGenome(new Rng(1))], n = duel(g, g, 5, 6, 0.05, undefined, (w) => { winged(w); }); assert.ok(n[0] + n[1] > 0); });
