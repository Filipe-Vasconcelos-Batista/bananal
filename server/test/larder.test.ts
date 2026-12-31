import assert from 'node:assert/strict';
import { test } from 'node:test';
import { narrate } from '../src/chronicle.ts';
import { BANANA, SEASON, YEAR } from '../src/engine/config.ts';
import { EXTRA } from '../src/engine/extra.ts';
import { decodeGenome, encodeGenome, G, GENOME_LEN, NG, NH, NI, OUTPUTS, randomGenome } from '../src/engine/genome.ts';
import { contentAt, KEEPERS, KEEPS, KNOWS, larderStats, recalled, RECALLS, SMELT, SPELL } from '../src/engine/larder.ts';
import { RAIN } from '../src/engine/rain.ts';
import { Rng } from '../src/engine/rng.ts';
import { tileAt } from '../src/engine/terrain.ts';
import { World, type Creature } from '../src/engine/world.ts';
import { BODY, encodeFrame, encodeMounds, HOARD_AT, MOUND } from '../src/frame.ts';

const run = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } return w; };
const print = (w: World) => JSON.stringify(w.save()), near = (a: number, b: number, e = 1e-6) => assert.ok(Math.abs(a - b) <= e, `${a} e ${b}`);
const bias = (o: string) => NG + NI * NH + OUTPUTS.indexOf(o as never) * (NH + 1) + NH;
type Body = { hoard?: number; bite?: boolean; full?: number; dx?: number; walk?: boolean };
/** Uma ilha vazia com terra boa, e quem lá se puser, parado se não se disser o contrário. */
function field(forgetful = false) {
  const w = new World(3, false); w.hoard(forgetful); w.spontaneous = false; w.trees = [];
  const { fertility } = w.terrain, worst = (i: number) => Math.min(...[-3, 0, 3].flatMap((dy) => [-6, -3, 0, 3, 6].map((dx) => fertility[i + dy * 120 + dx] ?? 0))), t = w.terrain.land.reduce((a, i) => worst(i) > worst(a) ? i : a), x = (t % 120 + 0.5) * 20, y = (Math.floor(t / 120) + 0.5) * 20;
  const put = (o: Body = {}): Creature => { const g = new Float32Array(GENOME_LEN); g[G.size] = 0.4; g[G.hoard] = o.hoard ?? 0; g[bias('andar')] = o.walk ? 3 : -3; g[bias('morder')] = o.bite ? 3 : -3; g[bias('reproduzir')] = -3; const c = w.spawn(g, x + (o.dx ?? 0), y, null, 1000); c.a = 0; c.energy = c.emax * (o.full ?? 1); c.out[0] = o.walk ? 1 : -1; c.out[2] = o.bite ? 1 : -1; return c; };
  const live = (c: Creature) => { w['index'](); w.tick += (w.tick + c.id) % 2 ? 1 : 2; w['live'](c); }, fruit = (age = 900, dx = 0) => w.addFood(BANANA, x + dx, y, 0, w.tick - age), left = () => [...Array(w.nf).keys()].filter((i) => w.fk[i]).length;
  return { w, x, y, put, live, fruit, left, l: w.larder! };
}

test('sem a regra não fica rasto, e ligá-la não gasta a sorte da ilha', () => {
  const w = run(new World(12), 3000); assert.doesNotMatch(print(w), /"larder"|"busy"|"winter"/); assert.equal(w.inspect(w.creatures[0]!.id)!.larder, null); assert.deepEqual(encodeMounds(w), []); assert.deepEqual(larderStats(null), { guardados: null, roubados: null });
  const a = new World(12), b = new World(12); b.hoard(); assert.deepEqual(a.rng.s, b.rng.s); const g = randomGenome(new Rng(2)); assert.equal(g[G.hoard], 0); g[G.hoard] = 0.3; assert.deepEqual(decodeGenome(encodeGenome(g)), g);
});
test('enterra a fruta madura quem está saciado, tanto mais cedo quanto maior o gene; sem ele, nunca', () => {
  const does = (hoard: number, full: number, age = 900) => { const { w, put, live, fruit, left, l } = field(), c = put({ hoard, full }); fruit(age); live(c); return { stored: l.all.length, ate: c.eaten, left: left(), c, w }; };
  assert.deepEqual([contentAt(0), contentAt(1)], [1, 0.5]); for (const h of [0.1, 0.4, 0.8]) { assert.equal(does(h, contentAt(h) + 0.03).stored, 1, `${h}`); const o = does(h, contentAt(h) - 0.05); assert.equal(o.stored, 0); assert.equal(o.ate, 1); }
  const none = does(0, 1); assert.equal(none.stored + none.ate, 0); assert.equal(none.left, 1); const green = does(0.4, 0.99, 300); assert.equal(green.stored + green.ate, 0); assert.equal(does(0.4, 0.9, 300).ate, 1);
  const did = does(0.5, 1); assert.equal(did.ate + did.left, 0); assert.ok(did.c.energy < does(0, 1).c.energy); assert.ok(did.w.inspect(did.c.id)!.larder!.busy);
});
test('enterrar demora, e cada um só se lembra de alguns', () => {
  const { put, live, fruit, l } = field(), c = put({ hoard: 0.5 }); for (let i = 0; i < 3; i++) fruit(); live(c); live(c); assert.equal(l.all.length, 1); const until = Math.ceil(SPELL / 2) + 1; for (let i = 0; i < until; i++) live(c); assert.equal(l.all.length, 2);
  for (let i = 0; i < 40; i++) { fruit(); for (let k = 0; k < until; k++) { c.energy = c.emax; live(c); } } assert.equal(l.all.length, RECALLS);
});
test('com fome e de boca aberta, o dono encontra o seu de mais longe do que os outros; no controlo, não', () => {
  const finds = (own: boolean, dx: number, o: Body = {}, forgetful = false) => { const { w, x, y, put, live, l } = field(forgetful), c = put({ full: 0.4, bite: true, dx, ...o }); const b = { x, y, by: own ? c.id : 999, at: w.tick, age: 900 }; l.all.push(b); w['shelves'].add(b); const had = c.energy; live(c); return { got: 1 - l.all.length, year: l.year, gain: c.energy - had, w, c }; };
  const r = 8, far = r + KNOWS - 1; assert.equal(finds(true, far).got, 1); assert.equal(finds(false, far).got, 0); assert.equal(finds(false, SMELT - 1).got, 1); assert.equal(finds(false, SMELT + 1).got, 0); assert.equal(finds(true, far, {}, true).got, 0); assert.equal(finds(true, SMELT - 1, {}, true).got, 1);
  assert.deepEqual(finds(true, 0).year, [0, 1, 0, 0]); assert.deepEqual(finds(false, 0).year, [0, 0, 1, 0]); assert.ok(finds(true, 0).gain > 35); assert.equal(finds(true, 0, { bite: false }).got, 0); assert.equal(finds(true, 0, { full: 1 }).got, 0);
  // Enquanto está saciado para guardar, não desenterra: senão andava a enterrar o mesmo fruto.
  assert.equal(finds(true, 0, { hoard: 0.8, full: 0.7 }).got, 0); assert.equal(finds(true, 0, { hoard: 0.8, full: 0.55 }).got, 1); const all = finds(true, 0); assert.equal(all.w.nf && all.w.fk[0], 0); assert.equal(all.w['shelves'].mine(all.c.id).length, 0);
});
test('cada um sente o mais próximo dos seus e de que lado está, e mais nada', () => {
  const { w, x, y, put } = field(), c = put(), other = put(), felt = (o: Creature) => w.inspect(o.id)!.inputs.slice(NI, NI + 2); assert.deepEqual(felt(c), [0, 0]);
  for (const d of [400, 100]) { const b = { x, y: y + d, by: c.id, at: 0, age: 900 }; w.larder!.all.push(b); w['shelves'].add(b); } near(felt(c)[0]!, recalled(100), 1e-3); near(felt(c)[1]!, 1); assert.deepEqual(felt(other), [0, 0]); c.a = Math.PI / 2; near(felt(c)[1]!, 0); w.forgetful = true; assert.deepEqual(felt(c), [0, 0]);
  assert.equal(w.inspect(c.id)!.larder!.n, 2); assert.equal(w.inspect(c.id)!.larder!.far, 100);
});
test('ninguém vê o que está enterrado, dura mais do que no chão, e o esquecido às vezes dá uma árvore com os genes da mãe', () => {
  let grew = 0; for (let k = 0; k < 30; k++) { const w = new World(3, false, true); w.hoard(); w.spontaneous = false; w.trees = []; const t = w.terrain.land.reduce((a, i) => w.terrain.fertility[i]! > w.terrain.fertility[a]! ? i : a), x = (t % 120 + 0.5) * 20, y = (Math.floor(t / 120) + 0.5) * 20; const b = { x, y, by: 7, at: w.tick, age: 900, genes: [0.9, 0.9, 0.9, 0.5] }; w.larder!.all.push(b); w['shelves'].add(b); for (let i = 0; i < k; i++) w.rng.next(); w.tick = KEEPS; w['spoil'](w.larder!); assert.equal(w.larder!.all.length, 1); w.tick++; w['spoil'](w.larder!); assert.equal(w.larder!.all.length, 0); assert.equal(w['shelves'].mine(7).length, 0); if (w.trees.length) { grew++; assert.ok(w.trees[0]!.genes![0]! > 0.6); assert.equal(w.larder!.year[3], 1); assert.equal(w.trees[0]!.x, x); } } assert.ok(grew > 0 && grew < 20, `${grew}`);
  const { w, put, live, fruit } = field(), c = put({ hoard: 0.5 }), o = put({ dx: -60 }); o.a = 0; fruit(); live(c); w['index'](); assert.equal(w.inspect(o.id)!.inputs[4], 0); assert.equal(w.larder!.all.length, 1);
});
test('o que estava debaixo da terra perde-se quando o mar lhe chega', () => {
  const { w, x, y, l } = field(); for (const dx of [0, 100]) { const b = { x: x + dx, y, by: 1, at: 0, age: 900 }; l.all.push(b); w['shelves'].add(b); } const i = tileAt(x, y); w['washOut']((a, b) => tileAt(a, b) === i); assert.equal(l.all.length, 1); assert.equal(w['shelves'].mine(1).length, 1);
});
for (const [name, tide] of [['com todas as outras e o mar a mexer', true], ['com todas as outras e a terra a mudar', false]] as const) test(`guardar ou observar a meio não muda o futuro: ${name}`, () => {
  const w = new World(13, true, 2, tide); w.climate = { force: 0.6, years: 0, told: false, eras: 20 }; w.tropics(); w.rain = RAIN; w.warm(); w.scented(); w.hark(); w.speak(); w.ignite(); w.taint(); w.dawdle(); w.blend(); w.swash(); w.tuck(); w.weight = w.slips = w.breath = w.breathMutates = w.wings = w.wingsMutate = w.armour = w.armourMutates = w.attacks = w.attacksMutate = w.minds = w.mindsMutate = true; w.deceive(); w.hive(); if (tide) w.irrigate(); else w.kindle(SEASON); w.acquaint(); w.choose(); w.pasture(); w.band(); w.darken(); w.deepen(); w.leaf(); w.burrow(); w.mark(); w.infest(); w.swallow(); w.gale(); w.teach(); w.level(); w.hoard(); w.satiate(); w.crowd();
  assert.equal(w.extras, EXTRA.reduce((m, e, k) => /^ar na água|quem me gerou|morde-me a cria|conhecido/.test(e.name) ? m : m + 2 ** k, 0)); const a = run(w, SEASON - 700); a.creatures.forEach((c) => { c.genome[G.hoard] = 0.7; }); run(a, 200); assert.ok(a.larder!.all.length > 0); const b = World.load(JSON.parse(print(a))); assert.equal(print(b), print(a));
  for (let i = 0; i < SEASON; i++) { a.step(); b.step(); assert.deepEqual(b.events, a.events); a.events.length = b.events.length = 0; if (i % 50 === 0) { encodeFrame(b); encodeMounds(b); for (const c of b.creatures.slice(0, 5)) b.inspect(c.id); } }
  assert.equal(print(b), print(a)); assert.ok(a.larder!.year[0] > 10); assert.ok(a.larder!.year[1] + a.larder!.year[2] > 0);
});
test('a página recebe o gene e os montinhos; o balanço conta-os; e a primeira espécie que vive do que guardou é notícia uma só vez', () => {
  const { w, x, y, put, live, fruit, l } = field(), c = put({ hoard: 0.5 }); fruit(); live(c); assert.equal(encodeFrame(w)[12 + HOARD_AT], 128); assert.ok(HOARD_AT < BODY); assert.deepEqual(encodeMounds(w), [Math.round(x), Math.round(y), c.id]); assert.equal(MOUND, 3);
  for (let i = 0; i < KEEPERS; i++) w.spawn(c.genome.slice(), x, y, c, 1000); assert.ok(w.species.get(c.species)!.recognised); l.year = [40, 5, 15, 2]; const news: string[] = []; let sum = '';
  for (const n of [1, 2]) { w.tick = n * YEAR - 1; for (const o of w.creatures) { o.born = w.tick - 10; o.energy = o.emax; o.winter = [30, 100]; } w.step(); for (const e of w.events) { if (e.type === 'despensa') news.push(narrate(e)!.text); if (e.type === 'ano' && n === 1) sum = narrate(e)!.text; } w.events.length = 0; }
  assert.equal(news.length, 1); assert.match(news[0]!, /30% foi fruta que eles próprios/); assert.match(sum, /habitante/); assert.doesNotMatch(sum, /Enterr/); assert.deepEqual(w.creatures[0]!.winter, [0, 0]); assert.equal(larderStats({ ...l, last: [40, 5, 15, 2] }).roubados, 75);
});
