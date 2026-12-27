import assert from 'node:assert/strict';
import { test } from 'node:test';
import { anchors, code as pageCode, decode, NEUTRAL, outline as drawn, readShapes } from '../../web/src/outline.ts';
import { narrate } from '../src/chronicle.ts';
import { DAY, SEASON } from '../src/engine/config.ts';
import { decodeGenome, encodeGenome, foreignGenome, G, GENOME_LEN, inherit, NG, NI, randomGenome } from '../src/engine/genome.ts';
import { Rng } from '../src/engine/rng.ts';
import { apart, buildOf, code, describe, LONG, measure, MANY, ODD_DAYS, outline, POINTS, SHAPE, shapeOf, USUAL, WIDE, type Shape } from '../src/engine/shape.ts';
import { World, type Creature } from '../src/engine/world.ts';
import { encodeShapes } from '../src/frame.ts';
import { asked, welcome } from '../src/newcomers.ts';

const print = (w: World) => JSON.stringify(w.save()), go = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } return w; };
const areaOf = (o: ArrayLike<number>) => { let a = 0; for (let i = 2; i < o.length; i += 2) a += (o[i - 2]! - o[i]!) * (o[i + 1]! + o[i - 1]!); return a; };
const luck = new Rng(4), some = (): Shape => [luck.range(-1, 1), luck.range(-1, 1), luck.next(), luck.next(), luck.range(-1, 1)], MANYSHAPES = Array.from({ length: 300 }, some);

test('a zero é o corpo de sempre, e o sítio das barbatanas sozinho não muda nada', () => {
  const o = outline([0, 0, 0, 0, 0]); for (let i = 1; i < POINTS - 1; i++) assert.ok(Math.abs((o[2 * i]! / LONG) ** 2 + (o[2 * i + 1]! / WIDE) ** 2 - 1) < 1e-12);
  assert.deepEqual(outline([0, 0, 0, 0, 0.7]), o); assert.equal(buildOf([0, 0, 0, 0, 0.7]), USUAL); assert.deepEqual(USUAL, { glide: 1, turn: 1, steer: 1, keep: 1 });
});
test('a área é sempre a mesma, e o contorno é um só, fechado e sem buracos', () => {
  const usual = areaOf(outline([0, 0, 0, 0, 0])); for (const s of MANYSHAPES) { const o = outline(s); assert.ok(Math.abs(areaOf(o) / usual - 1) < 1e-9); assert.ok(o.every(Number.isFinite)); assert.equal(o[1], 0); assert.ok(Math.abs(o.at(-1)!) < 1e-9); for (let i = 3; i < o.length - 2; i += 2) assert.ok(o[i]! > 0, s.join()); }
});
test('a página desenha o mesmo contorno que o motor mede', () => {
  for (const s of MANYSHAPES) { const a = outline(s), b = drawn(s, LONG, WIDE); a.forEach((v, i) => assert.ok(Math.abs(v - b[i]!) < 1e-9)); assert.equal(code(s), pageCode(s)); decode(code(s)).forEach((v, i) => assert.ok(Math.abs(v - s[i]!) <= 0.5 / 7 + 1e-9)); }
  assert.equal(code([0, 0, 0, 0, 0]), NEUTRAL); const p = anchors([0, 0, 0, 0, 0], LONG, WIDE); assert.ok(Math.abs(p.at(0.5) - 0.5) < 1e-9 && Math.abs(p.at(-0.6) + 0.6) < 0.02); for (const x of [-0.6, 0, 0.6]) assert.ok(Math.abs(p.k(x) - 1) < 0.02);
});
test('cada forma tem ganho e preço, e um passo pequeno muda pouco', () => {
  const long = buildOf([0.8, 0, 0, 0, 0]), tail = buildOf([0, 0, 0.8, 0, 0]), wide = buildOf([-0.8, 0, 0, 0, 0]), fins = buildOf([0, 0, 0, 0.6, 0.9]);
  for (const b of [long, tail]) { assert.ok(b.glide > 1.1); assert.ok(b.turn < 0.9); assert.ok(b.keep < 0.95); assert.equal(b.steer, b.turn); }
  assert.ok(wide.glide < 0.9); assert.ok(fins.glide < 1); assert.ok(fins.steer > 1.1); assert.ok(fins.turn <= 1.01); assert.ok(fins.keep < 0.95); assert.ok(buildOf([0, 0, 0, 0.6, 0]).steer < fins.steer, 'ao meio não servem de leme');
  for (const s of MANYSHAPES) { const b = buildOf(s); assert.ok(b.glide > 0.2 && b.glide < 1.8 && b.turn > 0.2 && b.turn < 1.05 && b.keep > 0.3 && b.keep < 1.02, JSON.stringify([s, b])); assert.ok(!(b.glide > 1.03 && b.turn >= 1), 'nadar melhor paga-se a virar'); }
  for (let i = 0; i < 5; i++) { const s = [0, 0, 0, 0, 0]; s[i] = 0.02; const b = buildOf(s as unknown as Shape); for (const v of Object.values(b)) assert.ok(Math.abs(v - 1) < 0.03); }
  assert.ok(measure(outline([0.8, 0, 0, 0, 0])).wide < WIDE);
});
test('os genes herdam-se dos dois lados do zero, escrevem-se, leem-se e viajam', () => {
  const g = randomGenome(new Rng(2)); assert.deepEqual([...shapeOf(g)], [0, 0, 0, 0, 0]); const bare = encodeGenome(g).length; g.set([-0.4, 0.3, 0.2, 0.1, -0.9], G.long); assert.ok(encodeGenome(g).length > bare); assert.deepEqual(decodeGenome(encodeGenome(g)), g); assert.ok(foreignGenome(encodeGenome(g)));
  g[G.tail] = -0.1; assert.equal(foreignGenome(encodeGenome(g)), null); g[G.tail] = 0; g[G.long] = -1.1; assert.equal(foreignGenome(encodeGenome(g)), null); assert.equal(NG, G.place + 1); assert.equal(randomGenome(new Rng(2), true).slice(0, NG).at(-1), 0);
  const mum = new Float32Array(GENOME_LEN), rng = new Rng(1), kid = mum.slice(); mum[G.mutation] = 1; const got = SHAPE.map(() => [0, 0]); for (let i = 0; i < 4000; i++) SHAPE.forEach((k, j) => { inherit(k, kid, mum, null, rng); if (kid[k]! < 0) got[j]![0]!++; if (kid[k]! > 0) got[j]![1]!++; });
  got.forEach(([low, high], j) => { assert.ok(high! > 300); if ([2, 3].includes(j)) assert.equal(low, 0); else assert.ok(low! > 300); }); mum[G.long] = -0.98; let least = 0; for (let i = 0; i < 500; i++) { inherit(G.long, kid, mum, null, rng); least = Math.min(least, kid[G.long]!); } assert.equal(least, -1);
});
/** Um bicho sozinho, sem escolher nada, em terra ou na água. */
function lone(wet: boolean, shape: Partial<Record<'long' | 'tail' | 'fins' | 'place', number>>, rule = true): { w: World; c: Creature } {
  const w = new World(3, false); w.spontaneous = false; w.creatures = []; w.trees = []; w.nf = 0; if (rule) w.sculpt(); const e = w.terrain.elevation, tw = 120, at = e.findIndex((_, i) => i % tw > 8 && i % tw < tw - 8 && i > tw * 5 && [-4, -3, -2, -1, 0, 1, 2, 3, 4].every((k) => e[i + k] !== undefined && e[i + k]! <= w.sea === wet));
  const g = new Float32Array(GENOME_LEN); g[G.size] = g[G.speed] = 0.5; g[G.aqua] = wet ? 1 : 0; for (const [k, v] of Object.entries(shape)) g[G[k as 'long']] = v; const c = w.spawn(g, (at % tw + 0.5) * 20, (Math.floor(at / tw) + 0.5) * 20, null, 100); w['index'](); return { w, c };
}
const step = (w: World, c: Creature, walk: number, turn: number, n: number) => { w['index'](); const x = c.x, y = c.y, a = c.a, sense = w.sense; w.sense = () => {}; for (let i = 0; i < n; i++) { c.genome.fill(0, NG); c.genome[NG + NI * 10 + 10] = walk; c.genome[NG + NI * 10 + 11 + 10] = turn; c.genome[NG + NI * 10 + 3 * 11 + 10] = -3; w['live'](c); w.tick++; } w.sense = sense; return { far: Math.hypot(c.x - x, c.y - y), round: c.a - a }; };
test('na água um corpo comprido e com cauda anda mais e vira menos; em terra só vira menos', () => {
  const s = { long: 0.6, tail: 0.6 }; for (const wet of [true, false]) {
    const a = lone(wet, {}), b = lone(wet, s); assert.equal(a.w['bathing'](a.c), wet); a.c.a = b.c.a = 0; const x = step(a.w, a.c, 3, 0, 12).far, y = step(b.w, b.c, 3, 0, 12).far; if (wet) assert.ok(Math.abs(y / x - b.c.build.glide) < 0.02, `${y / x}`); else assert.ok(Math.abs(y - x) < 1e-9);
    const p = step(lone(wet, {}).w, a.c, 0, 3, 5).round, q = step(b.w, b.c, 0, 3, 5).round; assert.ok(Math.abs(q / p - b.c.build.turn) < 0.01);
  }
  const f = lone(true, { fins: 0.6, place: 0.9 }), l = lone(false, { fins: 0.6, place: 0.9 }); assert.ok(step(f.w, f.c, 0, 3, 5).round > step(l.w, l.c, 0, 3, 5).round * 1.1);
});
test('um corpo recortado perde calor mais depressa', () => {
  const temp = (tail: number) => { const { w, c } = lone(false, { tail }); w.warm(); w.sculpt(); c.temp = 0; w.outside = () => -2; for (let i = 0; i < 50; i++) w['weathered'](c, -2, 0); return c.temp; }; assert.ok(temp(1) < temp(0) - 0.01);
});
test('na experiência cada um vive com a física de outro, sempre a mesma, e as crias herdam a sua', () => {
  const w = new World(5, true, 2); w.sculpt(true); go(w, 200); for (const c of w.creatures) { c.genome.set([luck.range(-1, 1), 0, luck.next(), 0, 0], G.long); } const g = randomGenome(new Rng(9)); const c = w.spawn(g, 1000, 700, null, 50); assert.ok(c.lent && c.lent.some((v) => v !== 0)); const was = c.build; assert.deepEqual(was, buildOf(c.lent)); w['derive'](c); assert.deepEqual(c.build, was); assert.deepEqual([...shapeOf(c.genome)], [0, 0, 0, 0, 0]); assert.doesNotMatch(print(w), /"lent"|"build"/);
});
test('sem a regra não fica rasto, e ligá-la não gasta a sorte da ilha', () => {
  const w = go(new World(12), 3000); assert.doesNotMatch(print(w), /"shape"|"build"|"lent"/); assert.ok(w.creatures.every((c) => c.build === USUAL && !c.genome.subarray(G.long, NG).some(Boolean))); assert.equal(w.inspect(w.creatures[0]!.id)!.shape, null); assert.deepEqual(encodeShapes(w), []);
  const a = new World(12), b = new World(12); b.sculpt(); assert.deepEqual(a.rng.s, b.rng.s); const told = (forma: number) => narrate({ tick: 0, type: 'princípio', data: { forma } })!.text; assert.match(told(1), /mesma área/); assert.doesNotMatch(told(0), /mesma área/);
});
test('liga-se numa ilha já viva, guarda-se, e guardar ou observar a meio não muda o futuro', () => {
  const w = go(new World(8, true, 2), SEASON); w.warm(); assert.deepEqual(welcome(w, asked('x:forma', 'x')), ['forma']); assert.deepEqual(welcome(w, ['forma']), []); assert.match(narrate(w.events.at(-1)!)!.title, /forma/); w.events.length = 0; assert.ok(w.creatures.every((c) => c.build === USUAL));
  go(w, SEASON); assert.ok(new Set(w.creatures.map((c) => code(shapeOf(c.genome)))).size > 1, 'as formas mudam'); const b = World.load(JSON.parse(print(w))); assert.equal(print(b), print(w)); assert.deepEqual(b.creatures.map((c) => c.build), w.creatures.map((c) => c.build));
  for (let i = 0; i < 2000; i++) { w.step(); b.step(); assert.deepEqual(b.events, w.events); w.events.length = b.events.length = 0; if (i % 100 === 0) { for (const c of b.creatures.slice(0, 4)) b.inspect(c.id); encodeShapes(b); b.portrait(b.creatures[0]!.species); } } assert.equal(print(b), print(w));
});
test('a ficha e o mapa sabem a forma, e a crónica só conta a primeira que dure um ano', () => {
  const w = new World(5, true, 2); w.sculpt(); w.spontaneous = false; w.creatures = []; const g = randomGenome(new Rng(1)); g.set([0.7, 0.2, 0.5, 0, 0], G.long); const first = w.spawn(g, 1000, 700, null, 50); for (let i = 1; i < MANY; i++) w.spawn(g.slice(), 1000, 700, first, 50); const s = w.species.get(first.species)!; w.events.length = 0;
  const m = readShapes(encodeShapes(w)); assert.equal(m.size, MANY); assert.equal(m.get(first.id), code(shapeOf(g))); const card = w.inspect(first.id)!.shape!; assert.match(card.says, /comprido.*à frente.*com cauda/); assert.ok(card.glide > 1); assert.ok(w.portrait(s.id).shape!.every((v, i) => Math.abs(v - shapeOf(g)[i]!) < 1e-6));
  const look = () => { w.tick += DAY; w['lookForFigure'](w.shape!); }; s.recognised = false; for (let i = 0; i < 20; i++) look(); assert.equal(w.events.length, 0, 'sem nome não conta'); s.recognised = true; s.name = 'Lontra'; for (let i = 1; i < ODD_DAYS; i++) look(); assert.equal(w.events.length, 0); look(); assert.equal(w.events.length, 1); assert.ok(w.shape!.told);
  const e = narrate(w.events[0]!)!; assert.match(e.text, /Lontra/); assert.match(e.text, /o corpo comprido/); assert.match(e.text, /não sei/); assert.equal(e.ref, s.id);
});
test('as palavras dizem a forma', () => {
  assert.equal(describe([0, 0, 0, 0, 1]), 'corpo como o de sempre'); assert.equal(describe([0.5, 0.4, 0.5, 0, 0]), 'corpo comprido, mais largo à frente, com cauda'); assert.equal(describe([0, 0, 0, 0.5, -0.8]), 'corpo com barbatanas atrás'); assert.match(describe([-0.9, -0.2, 0, 0.1, 0]), /muito mais largo.*um pouco mais largo atrás.*duas lombas a meio/); assert.equal(apart([0.1, -0.6, 0.2, 0, 1]), 0.6);
});
