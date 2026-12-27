import assert from 'node:assert/strict';
import { test } from 'node:test';
import { narrate } from '../src/chronicle.ts';
import { DAY, MEAT, TH, TILE, TW, YEAR } from '../src/engine/config.ts';
import { REACH, TURN } from '../src/engine/ebb.ts';
import { blankInputs, extrasOf, G, GENOME_LEN, NG, NH, NI, NO, think, type Genome } from '../src/engine/genome.ts';
import { CW, EVERY, GONE, HALFWAY, holdsAt, HURTS, KEEP, needs, plotAt, PLOT, SeaAir } from '../src/engine/seaair.ts';
import { World, type Creature } from '../src/engine/world.ts';
import { encodeSeaAir } from '../src/frame.ts';
import { bodyOf } from '../src/glossary.ts';
import { welcome } from '../src/newcomers.ts';

const print = (w: World) => JSON.stringify(w.save()), copy = (w: World) => World.load(JSON.parse(print(w))), run = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } return w; };
const near = (a: number, b: number, e = 1e-6) => assert.ok(Math.abs(a - b) < e, `${a} ≠ ${b}`), at = (i: number) => [(i % TW + 0.5) * TILE, (Math.floor(i / TW) + 0.5) * TILE] as const;
/** Um mundo em que a vida começa no mar, com vulcões e ar na água. Sem ninguém, se não se pedir gente. */
function born(live = false, seed = 12): World { const w = new World(seed, live, 2); w.spontaneous = live; w.climate = { force: 0.6, years: 0, told: false }; w.crack(); w.spring(); w.aerate(); w.craters!.next = 1e12; return w; }
const mean = (w: World, v: Float32Array) => { let n = 0, s = 0; w.seaAir!.sea.forEach((x, k) => { if (x) { n++; s += v[k]!; } }); return s / n; };
/** Uma mancha que é toda de mar, e o meio dela. */
const open = (w: World) => { const k = w.seaAir!.sea.findIndex((v) => v === 1); return { k, x: (k % CW + 0.5) * PLOT * TILE, y: (Math.floor(k / CW) + 0.5) * PLOT * TILE }; };
/** Um bicho com este corpo que anda com esta força, e o que lhe acontece num instante. */
function one(w: World, x: number, y: number, o: { aqua?: number; size?: number; blood?: number; force?: number } = {}): Creature {
  const g = new Float32Array(GENOME_LEN); g[G.aqua] = o.aqua ?? 1; g[G.size] = o.size ?? 0.5; g[G.blood] = o.blood ?? 0; g[NG + NI * NH + NH] = Math.atanh(o.force ?? 0); g[NG + NI * NH + 3 * (NH + 1) + NH] = -3; return w.spawn(g, x, y, null, 60);
}

test('desligada não deixa rasto, ligá-la não gasta a sorte do mundo, e recusa-se onde falta o que precisa', () => {
  const w = run(new World(12, true, 2), 2000); assert.doesNotMatch(print(w), /seaAir|"ar"/); assert.ok(w.creatures.every((c) => c.genome[G.blood] === 0)); assert.equal(w.inspect(w.creatures[0]!.id)!.air, null); assert.deepEqual(encodeSeaAir(w), []);
  assert.throws(() => new World(12, true, 2).aerate(), /vulcões/); const dry = new World(12, true, 2); dry.crack(); assert.throws(() => dry.aerate(), /comece no mar/);
  const a = born(true), b = new World(12, true, 2); b.climate = { force: 0.6, years: 0, told: false }; b.crack(); b.spring(); assert.deepEqual(a.rng.s, b.rng.s); assert.equal(bodyOf(a, new Float32Array(400)).length, bodyOf(b, new Float32Array(400)).length + 1);
});
test('chega a um mundo já vivo com os sentidos sem ligação nenhuma, e o gene a zero', () => {
  const w = new World(12, true, 2); w.crack(); w.spring(); run(w, 3000); assert.ok(w.creatures.length > 5); const thought = (g: Genome) => { const out = new Float32Array(NO); think(g, blankInputs(g).fill(0.3, 0, NI).fill(0.9, NI), out); return out; }, before = new Map(w.creatures.map((x) => [x.id, thought(x.genome)])); assert.deepEqual(welcome(w, ['ar']), ['ar']); assert.deepEqual(welcome(w, ['ar']), []); assert.match(narrate(w.events.at(-1)!)!.text, /Fui eu que o juntei/);
  const c = copy(w); assert.equal(print(c), print(w)); for (const x of c.creatures) { assert.equal(x.genome[G.blood], 0); assert.deepEqual(thought(x.genome), before.get(x.id)); } run(w, 400); run(c, 400); assert.equal(print(c), print(w)); assert.ok(w.extras > 0 && w.creatures.every((x) => extrasOf(x.genome) === w.extras));
});
test('água quente guarda menos ar, e um mar sossegado nunca fica sem ele', () => {
  near(holdsAt(-1), 2 * holdsAt(1)); const w = born(), a = w.seaAir!; for (let d = 0; d < 12; d++) { run(w, DAY); assert.equal(a.airless().none, 0); } assert.ok(mean(w, a.air) > 0.6);
  assert.ok(a.airless().all > 50); assert.deepEqual(encodeSeaAir(w), []);
});
test('a cinza aduba o mar, as algas crescem e morrem, e a água fica sem ar uns tempos', () => {
  const w = born(false, 9181), a = w.seaAir!, calm = mean(w, a.bloom); w.terrain.elevation.forEach((e, i) => { if (e <= w.sea) a.ash(i, 0.2); }); const seen: string[] = []; let bloom = 0, worst = 0, gone = -1, full = -1;
  for (let t = 1; t <= 4 * YEAR && full < 0; t++) { w.step(); for (const e of w.events.splice(0)) if (/ ar$|^ar /.test(e.type)) { seen.push(e.type); const n = narrate(e)!; assert.doesNotMatch(n.title + n.text, /undefined|NaN/); if (e.type === 'mar sem ar') gone = t; else full = t; } if (t % DAY === 0) { bloom = Math.max(bloom, mean(w, a.bloom)); worst = Math.max(worst, a.airless().none / a.airless().all); if (worst > 0.1 && t === 24 * DAY) assert.ok(encodeSeaAir(w).length > 0); } }
  assert.deepEqual(seen, ['mar sem ar', 'ar voltou']); assert.ok(bloom > calm + 0.05); assert.ok(worst > 1 / 8 && worst < 0.7, `${worst}`); assert.ok(gone > 3 * DAY, 'primeiro crescem'); assert.ok(full - gone > 3 * DAY);
});
test('a cinza grossa que cai em cima do mar fica nele, e a que cai em terra não', () => {
  const w = born(), c = w.craters!; let v = null; for (let k = 0; !v && k < 50; k++) v = c.open(w); c.wake(w, v!, 14); v!.next = v!.ends = Infinity; const was = mean(w, w.seaAir!.food); run(w, DAY); assert.ok(mean(w, w.seaAir!.food) > was + 0.05); assert.ok(w.seaAir!.food.every((f, k) => f >= 0 && (w.seaAir!.sea[k]! > 0 || f === 0)));
});
test('o que morre na água apodrece nela e gasta-lhe o ar', () => {
  const w = born(), o = open(w), v = born(); for (let i = 0; i < 60; i++) w.addFood(MEAT, o.x, o.y, 28); run(w, DAY); run(v, DAY); assert.ok(w.seaAir!.rot[o.k]! > v.seaAir!.rot[o.k]! + 0.01); assert.ok(w.seaAir!.air[o.k]! < v.seaAir!.air[o.k]! - 0.02);
});
test('precisa de mais ar quem é grande e quem se apressa, e o sangue dispensa parte dele', () => {
  assert.ok(needs(1, 0, 1, 0) > needs(0, 0, 1, 0)); assert.ok(needs(0.5, 1, 1, 0) > needs(0.5, 0, 1, 0)); assert.ok(needs(0.5, 0, 1, 1) < 0.5 * needs(0.5, 0, 1, 0)); assert.ok(needs(1, 1, 1, 0) < holdsAt(1), 'com a água cheia chega a todos');
  const w = born(), o = open(w), up = (blood: number) => one(w, o.x, o.y, { blood }).upkeep; near(up(1) / up(0), 1 + KEEP, 1e-6);
});
test('sem ar perde saúde quem respira na água, na medida do gene, e em terra ou com ar ninguém perde', () => {
  const w = born(), a = w.seaAir!, o = open(w), hurt = (x: number, y: number, p: Parameters<typeof one>[3] = {}) => { const c = one(w, x, y, p); c.energy = 1; c.health = 0.9; w['index'](); w['live'](c); w.creatures.length = 0; return 0.9 - c.health; };
  near(hurt(o.x, o.y), 0); a.air.fill(0); near(hurt(o.x, o.y), HURTS); near(hurt(o.x, o.y, { aqua: 0.5 }), HURTS / 2); near(hurt(o.x, o.y, { aqua: 0 }), 0); near(hurt(...at(w.terrain.land[0]!)), 0);
  a.air.fill(0.1); assert.ok(hurt(o.x, o.y, { size: 0.9 }) > hurt(o.x, o.y, { size: 0.3 })); assert.ok(hurt(o.x, o.y, { force: 0.9 }) > hurt(o.x, o.y)); near(hurt(o.x, o.y, { blood: 1 }), 0); a.harmless = true; a.air.fill(0); near(hurt(o.x, o.y), 0);
});
test('quem morre disso conta como morto por falta de ar, e deixa carne', () => {
  const w = born(), o = open(w), c = one(w, o.x, o.y); c.name = 'Rita'; w.seaAir!.air.fill(0); w.seaAir!.now = { at: 0, dead: 0 }; c.health = 0.001; w.step(); assert.equal(w.creatures.length, 0); assert.equal(w.year.ar, 1); assert.equal(w.seaAir!.now!.dead, 1); assert.ok(w.nf > 0);
  assert.match(narrate(w.events.find((e) => e.type === 'morte')!)!.text, /Faltou-lhe o ar/); const y = { ano: 3, total: 1, nasceram: 40, fome: 3, velhice: 6, predacao: 4, espontaneos: 0, dominante: null, dominantes: 0, especies: 1, arvores: 12, ar: 27 }; assert.match([0, 1, 2].map((k) => narrate({ type: 'ano', tick: k * YEAR + DAY, data: y })!.text).join(' '), /a falta de ar, com 27/);
});
test('na água sente-se quanto falta e de que lado há mais, e fora dela nada', () => {
  const w = born(), a = w.seaAir!, o = open(w), c = one(w, o.x, o.y); c.a = 0; assert.equal(a.short(w, c), 0); a.air.fill(0); near(a.short(w, c), 1); a.air[plotAt(o.x, o.y + PLOT * TILE)] = 0.5; near(a.side(w, c), 0.5); c.a = Math.PI; near(a.side(w, c), -0.5);
  [c.x, c.y] = at(w.terrain.land.find((i) => { const y = Math.floor(i / TW); return y > PLOT && y < TH - PLOT; })!); assert.equal(a.short(w, c), 0); assert.equal(a.side(w, c), 0); near(w.inspect(c.id)!.air!.gene, 0);
});
test('o ar é o do mar: num rio ou lago ao pé da costa ninguém sufoca, e com marés conta a água como está agora', () => {
  const w = born(), a = w.seaAir!; w.irrigate(); const { fresh } = w.now!, e = w.terrain.elevation, hurt = (i: number) => { const c = one(w, ...at(i)); c.energy = 1; c.health = 0.9; const feels = a.short(w, c), told = w.inspect(c.id)!.air!.lack ?? 0; w['index'](); w['live'](c); w.creatures.length = 0; return [0.9 - c.health, feels, told] as const; }, plot = (i: number) => plotAt(...at(i));
  // Um rio e o mar na mesma mancha de água, sem ar nenhum.
  const river = fresh.findIndex((v, i) => !!v && e.some((h, j) => h <= w.sea && !fresh[j] && plot(j) === plot(i))), sea = e.findIndex((h, j) => h <= w.sea && !fresh[j] && plot(j) === plot(river)); assert.ok(river >= 0 && sea >= 0); a.air.fill(0);
  for (const v of hurt(river)) near(v, 0); const [harm, feels, told] = hurt(sea); near(harm, HURTS); near(feels, 1); near(told, 1);
  // Na maré cheia a praia coberta é mar. Na vazia a que ficou à mostra não é.
  w.swash(); const beach = (from: number, to: number) => e.findIndex((h, i) => h > from && h <= to && !fresh[i]);
  w.tick = TURN / 4; const wet = hurt(beach(w.sea, w.sea + REACH / 2)); near(wet[0], HURTS); near(wet[1], 1); near(wet[2], 1);
  w.tick = 3 * TURN / 4; for (const v of hurt(beach(w.sea - REACH / 2, w.sea))) near(v, 0);
});
test('guarda-se e volta igual a meio de um mar sem ar, e olhar não muda nada', () => {
  for (const together of [false, true]) {
    const w = born(true); if (together) w.unison(); run(w, 2 * DAY + 37); w.terrain.elevation.forEach((e, i) => { if (e <= w.sea) w.seaAir!.ash(i, 0.3); }); run(w, 6 * DAY + HALFWAY - 1); const c = copy(w); assert.equal(print(c), print(w));
    for (let k = 0; k < 6; k++) { run(w, EVERY + 1); for (let i = 0; i < EVERY + 1; i++) { c.step(); c.events.length = 0; if (i % 40 === 0) { encodeSeaAir(c); c.seaAir!.airless(); for (const x of c.creatures.slice(0, 5)) c.inspect(x.id); } } assert.equal(print(c), print(w)); }
    assert.ok(w.creatures.length > 0); const s = w.seaAir!.save(); assert.deepEqual(SeaAir.load(s).save(), s); assert.ok(GONE > 0);
  }
});
