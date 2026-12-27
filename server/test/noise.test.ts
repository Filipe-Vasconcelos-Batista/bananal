import assert from 'node:assert/strict';
import { test } from 'node:test';
import { earful as told } from '../../web/src/noise.ts';
import { narrate } from '../src/chronicle.ts';
import { DAY, SEASON } from '../src/engine/config.ts';
import { EXTRA } from '../src/engine/extra.ts';
import { blankInputs, crossover, decodeGenome, encodeGenome, extrasOf, fit, foreignGenome, G, GENOME_LEN, grows, MOST, moreOf, mutate, mutateExtras, narrow, neuronsOf, NG, NI, NO, randomGenome, rewire, think, unwired, widen, type Genome } from '../src/engine/genome.ts';
import { audible, carries, EARSHOT, fills, HUSH, loudness, NOTICED, RUN, SPELL } from '../src/engine/noise.ts';
import { Rng } from '../src/engine/rng.ts';
import { World, type Creature } from '../src/engine/world.ts';

const go = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } return w; }, print = (w: World) => JSON.stringify(w.save());
const acts = (g: Genome, fill: (i: number) => number) => { const inp = blankInputs(g).map((_, i) => fill(i)), out = new Float32Array(NO); think(g, inp, out); return [...out]; };
/** Uma ilha vazia, com bichos postos à mão: onde, para que lado olham e a que velocidade vão. */
function quiet(astray = false): { w: World; put: (x: number, y: number, v: number, more?: { a?: number; size?: number }) => Creature; hear: (c: Creature) => number[] } {
  const w = new World(3, false); w.hark(astray); w.spontaneous = false; w.creatures = []; const put = (x: number, y: number, v: number, { a = 0, size = 0.5 } = {}) => { const g = new Float32Array(GENOME_LEN); g[G.size] = size; const c = w.spawn(g, x, y, null, 100); c.a = a; c.v = v; return c; };
  return { w, put, hear: (c) => { w['index'](); w.noise!.listen(w, c); return [...w.noise!.heard]; } };
}

test('cabem 53 sentidos num genoma, e os 31 primeiros escrevem-se como sempre', () => {
  const rng = new Rng(5), sets = [2 ** 31 - 1, 2 ** 31, 2 ** 31 + 1, 2 ** 34 - 1, 2 ** 52, 2 ** MOST - 1, ...Array.from({ length: MOST }, (_, k) => 2 ** k), ...Array.from({ length: 2000 }, () => Math.floor(rng.next() * 2 ** MOST)), ...Array.from({ length: 300 }, () => Math.floor(rng.next() * 2 ** 31))].filter(Boolean);
  for (const plain of [randomGenome(new Rng(3)), randomGenome(new Rng(3), true)]) for (const m of sets) {
    const g = fit(plain, m); assert.equal(extrasOf(g), m); assert.equal(moreOf(g), m.toString(2).replaceAll('0', '').length); assert.equal(grows(g), grows(plain)); assert.equal(neuronsOf(g), neuronsOf(plain)); assert.deepEqual(fit(g, 0), plain); assert.equal(g.length, plain.length + moreOf(g) * neuronsOf(g) + (m < 2 ** 31 ? 1 : 2));
  }
  assert.equal(fit(randomGenome(rng), 5).at(-1), 2 ** 23 + 5);
});
test('com sentidos dos novos, um genoma herda-se, muda, cruza-se, cresce e escreve-se inteiro', () => {
  const all = 2 ** EXTRA.length - 1, rng = new Rng(8); for (const big of [false, true]) {
    const a = fit(randomGenome(new Rng(1), big), all, new Rng(2)), b = fit(randomGenome(new Rng(3), big), all, new Rng(4)), fill = (i: number) => Math.sin(i * 7 + 1), same = (x: number[], y: number[]) => x.forEach((v, i) => assert.ok(Math.abs(v - y[i]!) < 1e-5));
    assert.deepEqual(decodeGenome(encodeGenome(a)), a); assert.deepEqual(foreignGenome(encodeGenome(a)), a); for (const g of [mutate(a, rng), mutateExtras(a.slice(), rng), crossover(a, b, rng), unwired(a)]) assert.equal(extrasOf(g), all);
    const other = big ? narrow(rewire(a, new Rng(1), () => 99))! : widen(a); if (!big) { assert.equal(extrasOf(other), all); same(acts(a, fill), acts(other, fill)); same(acts(narrow(other)!, fill), acts(a, fill)); }
    // Quem ganha o ouvido pensa o mesmo que ontem, e cada peso fica no seu sentido.
    const deaf = fit(a, 2 ** 31 - 1), given = fit(deaf, all); same(acts(deaf, fill), acts(given, fill)); same(acts(a, (i) => i >= NI + 31 ? 0 : fill(i)), acts(given, fill));
  }
  const alien = fit(randomGenome(rng), 2 ** EXTRA.length); assert.throws(() => decodeGenome(encodeGenome(alien)), /desconhecidos/);
});
test('sem a regra não fica rasto, e ligá-la não gasta a sorte da ilha', () => {
  const w = go(new World(12), 1500); assert.doesNotMatch(print(w), /"noise"/); assert.equal(w.inspect(w.creatures[0]!.id)!.noise, null); assert.equal(w.extras, 0);
  const a = new World(12, true, 2), b = new World(12, true, 2); b.hark(); assert.deepEqual(a.rng.s, b.rng.s); assert.deepEqual(a.save().food, b.save().food); assert.equal(moreOf(b.creatures[0]?.genome ?? fit(randomGenome(new Rng(1)), b.extras)), 3);
  const first = (barulho: number) => narrate({ tick: 0, type: 'princípio', data: { barulho } })!.text; assert.match(first(1), /faz barulho/); assert.doesNotMatch(first(0), /barulho/);
});
test('ouve-se mais quem é mais pesado, mais depressa e mais perto; parado é silêncio', () => {
  assert.equal(loudness(9, 0), 0); assert.equal(loudness(9, RUN), 1); assert.ok(loudness(14, 1) > loudness(6, 1)); assert.ok(loudness(9, 0.4) < loudness(9, 2) / 20); assert.equal(carries(EARSHOT), 0); assert.ok(carries(50) > carries(100)); assert.equal(fills(HUSH, 0), 0.5);
  assert.equal(audible(0), 0); const far = audible(loudness(9, 2)); assert.ok(far > 150 && far < EARSHOT); assert.ok(Math.abs(fills(carries(far) * loudness(9, 2), 0) - NOTICED) < 1e-9); assert.ok(audible(loudness(9, 0.4)) < 100);
});
test('sente-se o lado certo, também na casa de som vizinha, e o próprio não se ouve mas tapa', () => {
  const { w, put, hear } = quiet(), c = put(595, 500, 0), o = put(700, 500, 2);
  let [much, side, ahead] = hear(c) as [number, number, number]; const l = loudness(o.r, 2) * carries(105); assert.ok(Math.abs(much - fills(l, 0)) < 1e-6); assert.ok(Math.abs(side) < 1e-6 && Math.abs(ahead - much) < 1e-6);
  c.a = Math.PI; assert.ok(hear(c)[2]! < 0); c.a = 0; o.x = 595; o.y = 610; [much, side, ahead] = hear(c) as [number, number, number]; assert.ok(side > 0.99 * much, 'à direita é para onde se vira com a saída positiva'); assert.ok(Math.abs(ahead) < 1e-6);
  c.v = 2; const running = hear(c); assert.ok(running[0]! < much && running[0]! > 0); assert.ok(running[1]! > 0); o.v = 0; assert.deepEqual(hear(c), [0, 0, 0], 'a si próprio não se ouve'); o.v = 2; o.y = 500 + EARSHOT + 1; c.v = 0; assert.equal(hear(c)[0], 0);
  o.y = 560; o.hid = 1; assert.equal(hear(c)[0], 0, 'de dentro de uma toca não se ouve'); o.hid = 0; w.wings = true; o.lift = 1; o.out[0] = 1; o.energy = o.emax; assert.ok(w.aloft(o)); const up = hear(c)[0]!; w.wings = false; assert.ok(up > 0 && up < hear(c)[0]!);
});
test('a grelha dá o mesmo que perguntar a um por um, se em cada casa só um fizer barulho', () => {
  const { put, hear } = quiet(), c = put(610, 590, 0.5, { a: 0.7 }), others = [[450, 450], [615, 450], [820, 610], [590, 780]].map(([x, y], i) => put(x!, y!, 1 + i / 2, { size: i / 4 })); let all = 0, side = 0;
  for (const o of others) { const dx = o.x - c.x, dy = o.y - c.y, d = Math.hypot(dx, dy), e = loudness(o.r, o.v) * carries(d); all += e; side += e * (dy * Math.cos(0.7) - dx * Math.sin(0.7)) / d; }
  const [much, turn] = hear(c); assert.ok(all > 0 && Math.abs(much! - fills(all, loudness(c.r, 0.5))) < 1e-6); assert.ok(Math.abs(turn! - much! * side / all) < 1e-6);
});
test('passa pelo mato e pela noite', () => {
  const { w, put } = quiet(); w.overgrow(); w.darken(); const at = w.brushCaps().findIndex((v) => v > 0.5), c = put(at % 120 * 20 + 10, Math.floor(at / 120) * 20 + 10, 0), o = put(c.x + 90, c.y, 2); const feel = (t: number, wood: number) => { w.tick = t; w.brush!.wood.fill(wood); o.v = 2; w['index'](); const inp = new Float64Array(w['inp'].length); w.sense(c, inp); return [...inp].slice(-3); };
  const free = feel(600, 0); assert.ok(free[0]! > 0.2); assert.deepEqual(feel(600, 1), free); assert.deepEqual(feel(0, 1), free);
});
test('no controlo ouve-se o que se ouve ao pé de outro, sempre o mesmo durante algum tempo', () => {
  const { w, put } = quiet(true), all = Array.from({ length: 30 }, (_, i) => put(100 + i * 70, 400, i % 3)), who = () => { w['index'](); return all.map((c) => w.noise!['stranger'](w, c).id); };
  w.tick = 1; const a = who(); a.forEach((id, i) => assert.notEqual(id, all[i]!.id)); assert.ok(new Set(a).size > 10); w.tick += SPELL - 1; assert.deepEqual(who(), a); w.tick += 1; assert.notDeepEqual(who(), a);
});
test('chega a uma ilha viva sem mudar o que lá se pensa, e todos ficam a ouvir', () => {
  const w = go(new World(11, true, 2), 2 * DAY), had = w.creatures.map((c) => c.genome); assert.ok(had.length > 10); w.hark(); w.creatures.forEach((c, i) => { assert.equal(moreOf(c.genome), 3); assert.deepEqual(fit(c.genome, 0), had[i]); assert.deepEqual(acts(c.genome, (k) => Math.sin(k)), acts(had[i]!, (k) => Math.sin(k))); }); for (const s of w.species.values()) assert.equal(extrasOf(s.founder), w.extras);
  go(w, SEASON); assert.ok(w.creatures.some((c) => { w['index'](); w.noise!.listen(w, c); return w.noise!.heard[0] > NOTICED; })); assert.ok(w.creatures.some((c) => c.genome.subarray(GENOME_LEN, -2).some((v) => v !== 0)), 'as ligações nascem por erro de cópia');
});
for (const minds of [false, true]) test(`guardar ou observar a meio não muda o futuro${minds ? ', também com cérebros que crescem' : ''}`, () => {
  const w = new World(11, true, 2); w.minds = w.mindsMutate = minds; w.irrigate(); go(w, 700); w.hark(); go(w, 1337); const b = World.load(JSON.parse(print(w))); assert.equal(print(b), print(w)); assert.ok(b.noise);
  for (let i = 0; i < SEASON; i++) { w.step(); b.step(); assert.deepEqual(b.events, w.events); w.events.length = b.events.length = 0; if (i % 50 === 0) for (const c of b.creatures.slice(0, 5)) assert.doesNotMatch(told(b.inspect(c.id)!.noise!), /NaN|undefined/); } assert.equal(print(b), print(w));
});
test('a ficha diz quanto ouve, de que lado e até onde o ouvem', () => {
  assert.equal(told({ hears: 0, side: 0, ahead: 0, far: 0 }), 'Não ouve ninguém. A ele não se ouve.'); assert.match(told({ hears: 0.5, side: 0.5, ahead: 0, far: 120.4 }), /bastante barulho da sua direita, sem saber de quem é.*a 120 passos/); assert.match(told({ hears: 0.8, side: -0.1, ahead: -0.7, far: 20 }), /muito barulho de trás/); assert.match(told({ hears: 0.2, side: 0.01, ahead: 0, far: 20 }), /algum barulho de vários lados/);
  assert.ok(NG && NI);
});
