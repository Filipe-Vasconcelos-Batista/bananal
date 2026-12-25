import assert from 'node:assert/strict';
import { test } from 'node:test';
import { narrate } from '../src/chronicle.ts';
import { duel } from '../src/duel.ts';
import { BODY, encodeFrame } from '../src/frame.ts';
import { BANANA, DAY, MATURITY, YEAR } from '../src/engine/config.ts';
import { decodeGenome, distance, encodeGenome, G, GENOME_LEN, inherit, NG, NI, randomGenome } from '../src/engine/genome.ts';
import { RAIN } from '../src/engine/rain.ts';
import { Rng } from '../src/engine/rng.ts';
import { CROP, HARM, learn, LEARN_COST, SPELL, type Likes } from '../src/engine/taste.ts';
import { World, type Creature } from '../src/engine/world.ts';

const run = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } return w; };
const print = (w: World) => JSON.stringify(w.save());
const tricky = (w: World): World => { w.deceive(); return w; };
const near = (a: number, b: number, e = 1e-9) => assert.ok(Math.abs(a - b) <= e, `${a} e ${b}`);
/** Um bicho sozinho e quieto numa ilha sem árvores, com fruta posta à mão. */
function eater(gene: number, rule = true): { w: World; c: Creature; feed: (tint: 0 | 1) => number } {
  const w = new World(3, false), g = new Float32Array(GENOME_LEN); w.spontaneous = false; if (rule) tricky(w); w.taste && (w.taste.next = 1e9);
  g[G.learn] = gene; g[G.size] = 0.5; g[G.vision] = 0.5; g[G.fov] = 0.5; w.sprout = () => false;
  const at = w.terrain.land[500]!, x = (at % 120 + 0.5) * 20, y = (Math.floor(at / 120) + 0.5) * 20, c = w.spawn(g, x, y, null, 1000);
  return { w, c, feed: (tint) => { w.nf = 0; c.energy = c.emax * 0.4; c.a = 0; w.addFood(BANANA, c.x + 3, c.y, 0, w.tick - 900, undefined, tint); const e = c.energy; run(w, 1); return c.energy - e; } };
}

test('uma cor alimenta e a outra faz mal, na proporção marcada', () => {
  const { w, c, feed } = eater(0), idle = (() => { w.nf = 0; const e = c.energy; run(w, 1); return c.energy - e; })(), good = w.taste!.good;
  const gain = feed(good) - idle, loss = feed(1 - good as 0 | 1) - idle; assert.ok(gain > 30); near(loss, -HARM * gain, 0.2); assert.equal(c.eaten, 2);
});
test('a opinião aproxima-se do que se provou, cor a cor, e sem o gene não há opinião', () => {
  const l: Likes = [0, 0]; learn(l, 0, 1, 0.5); assert.deepEqual(l, [0.5, 0]); learn(l, 0, 1, 0.5); assert.deepEqual(l, [0.75, 0]); learn(l, 1, -1, 1); assert.deepEqual(l, [0.75, -1]); learn(l, 0, -1, 1); assert.deepEqual(l, [-1, -1]);
  const a = eater(Math.fround(0.4)), good = a.w.taste!.good; a.feed(good); near(a.c.likes[good], 0.4, 1e-6); assert.equal(a.c.likes[1 - good], 0); a.feed(1 - good as 0 | 1); near(a.c.likes[1 - good]!, -0.4, 1e-6);
  const b = eater(0); b.feed(0); b.feed(1); assert.deepEqual(b.c.likes.map(Math.abs), [0, 0]);
});
test('sente-se só a opinião sobre a fruta mais próxima, no lugar do acaso, e nunca a cor', () => {
  const { w, c } = eater(1), inp = new Float64Array(NI), feel = (tint: 0 | 1, kind = BANANA) => { w.nf = 0; w.addFood(kind, c.x + 40 * Math.cos(c.a), c.y + 40 * Math.sin(c.a), 0, w.tick, undefined, tint); w['index'](); w.sense(c, inp); return Array.from(inp); };
  // Sem opinião, as duas cores sentem-se exatamente da mesma maneira.
  assert.deepEqual(feel(0), feel(1)); assert.ok(inp[4]! > 0); assert.equal(inp[21], 0);
  c.likes = [0.5, -0.8]; assert.equal(feel(0)[21], 0.5); assert.equal(feel(1)[21], -0.8); assert.equal(feel(1, 2)[21], 0); w.nf = 0; w['index'](); w.sense(c, inp); assert.equal(inp[21], 0);
  w.feel = (_, v) => -v; assert.equal(feel(0)[21], -0.5); assert.equal(feel(1, 2)[21], 0); w.feel = null;
  // Correr cansa ao mesmo tempo: cada regra tem o seu sentido.
  w.breath = true; c.wind = 0.25; const both = feel(0); assert.equal(both[16], 0.75); assert.equal(both[21], 0.5);
});
test('a cria herda o gene e nunca a opinião', () => {
  const { w, c } = eater(0.8); c.genome[NG + NI * 10 + 3 * 11 + 10] = 3; c.likes = [0.9, -0.9]; w.learnMutates = false;
  for (let i = 0; i < MATURITY + 5 && w.creatures.length < 2; i++) { c.energy = c.emax * 0.95; run(w, 1); }
  const k = w.creatures[1]!; assert.equal(k.parent, c.id); near(k.genome[G.learn]!, 0.8, 1e-6); assert.deepEqual(k.likes, [0, 0]); assert.deepEqual(c.likes, [0.9, -0.9]);
  // E numa ilha inteira: ninguém nasce com opinião, e quem não tem o gene nunca a ganha.
  const isle = tricky(new World(21)); let seen = isle.nextId;
  for (let t = 0; t < 1.5 * YEAR; t++) { isle.step(); isle.events.length = 0; for (let i = isle.creatures.length - 1; i >= 0 && isle.creatures[i]!.id >= seen; i--) assert.deepEqual(isle.creatures[i]!.likes, [0, 0]); seen = isle.nextId; }
  assert.ok(isle.creatures.some((x) => x.genome[G.learn]! > 0 && x.likes.some((v) => v !== 0))); for (const x of isle.creatures) if (!x.genome[G.learn]) assert.ok(x.likes.every((v) => !v));
});
test('aprender custa energia, na proporção do gene, e só onde a fruta engana', () => {
  const spent = (gene: number, rule: boolean) => { const { w, c } = eater(gene, rule); c.energy = c.emax * 0.5; const e = c.energy; run(w, 1); return e - c.energy; };
  near(spent(1, true) - spent(0, true), LEARN_COST, 1e-6); near(spent(0.5, true) - spent(0, true), LEARN_COST / 2, 1e-6); assert.equal(spent(1, false), spent(0, false));
});
test('as cores trocam de tempos a tempos, e a crónica conta sem fazer alarde', () => {
  const w = tricky(new World(5)), at: number[] = [0]; let good = w.taste!.good;
  for (let t = 0; t < 4 * YEAR; t++) { w.step(); for (const e of w.events) if (e.type === 'troca') { assert.notEqual(w.taste!.good, good); assert.equal(e.data.boa, good = w.taste!.good); assert.equal(e.data.ha, e.tick - at.at(-1)!); at.push(e.tick); } w.events.length = 0; }
  const gaps = at.slice(1).map((v, i) => v - at[i]!); assert.ok(gaps.length >= 5 && gaps.length <= 16); for (const g of gaps) assert.ok(g >= SPELL.least && g <= SPELL.most); assert.ok(new Set(gaps).size > 3);
  const said = narrate({ tick: 9000, type: 'troca', data: { boa: 1, ha: 5 * DAY } })!; assert.equal(said.weight, 1); assert.match(said.title, /vermelhas/); assert.match(said.text, /5 dias/);
  const start = (engana: number) => narrate({ tick: 0, type: 'princípio', data: { clima: 0, flora: 0, mar: 0, engana } })!.text; assert.match(start(1), /faz mal/); assert.doesNotMatch(start(0), /vermelhas/);
});
test('a cor é da árvore, as duas são iguais em número, e a fruta boa é tanta como dantes', () => {
  const w = tricky(new World(8)); run(w, 3000); assert.ok(w.trees.every((t) => t.tint === 0 || t.tint === 1));
  const red = w.trees.filter((t) => t.tint).length / w.trees.length; assert.ok(red > 0.3 && red < 0.7);
  let fresh = 0; for (let n = 0; n < 200; n++) { run(w, 1); for (let i = 0; i < w.nf; i++) if (w.fk[i] === BANANA && w.fb[i] === w.tick) { fresh++; assert.ok(w.trees.some((t) => t.tint === w.ft[i] && Math.hypot(t.x - w.fx[i]!, t.y - w.fy[i]!) < 56)); } } assert.ok(fresh > 50);
  // Sem ninguém a comer: o dobro da fruta, metade de cada cor.
  const crop = (rule: boolean) => { const o = new World(8); o.spontaneous = false; o.creatures = []; o['turnSeason'] = () => {}; if (rule) tricky(o); let all = 0, good = 0; const add = o.addFood.bind(o); o.sprout = () => false; for (const t of o.trees) t.dies = 1e9; o.addFood = (k, x, y, v, b, g, t) => { if (k === BANANA) { all++; if (t === o.taste?.good) good++; } add(k, x, y, v, b, g, t); }; run(o, YEAR); return { all, good }; };
  const a = crop(false), b = crop(true); near(b.all / a.all, CROP, 0.1); near(b.good / a.all, 1, 0.25);
});
test('sem a regra, o gene muda mas a história é a mesma, e guarda-se como dantes', () => {
  const off = run(new World(12), 12000), drift = new World(12); drift.learnMutates = true; run(drift, 12000);
  const strict = (w: World) => print(w).replace(/"genome":"[^"]+"|"founder":"[^"]+"/g, '');
  assert.ok(drift.creatures.some((c) => c.genome[G.learn]! > 0)); assert.equal(strict(off), strict(drift)); assert.doesNotMatch(print(off), /"taste"|"likes"|"tint"/);
  for (const c of off.save().creatures) assert.equal(Buffer.from(c.genome, 'base64').length, (GENOME_LEN - NG + G.breath) * 4);
  const g = randomGenome(new Rng(1)), h = g.slice(); h[G.learn] = 1; assert.equal(distance(g, h), 0);
});
test('genomas de todas as idades leem-se, e quem não aprende escreve-se como antes', () => {
  const g = randomGenome(new Rng(4)), all = Array.from(g), pack = (v: number[]) => Buffer.from(Float32Array.from(v).buffer).toString('base64'), upTo = (n: number) => pack([...all.slice(0, n), ...all.slice(NG)]);
  assert.equal(g[G.learn], 0); for (const n of [G.care, G.breath, G.wings, G.learn, NG]) assert.deepEqual(decodeGenome(upTo(n)), g); assert.equal(encodeGenome(g), upTo(G.breath));
  const fast = g.slice(); fast[G.breath] = 0.7; assert.equal(Buffer.from(encodeGenome(fast), 'base64').length, (GENOME_LEN - NG + G.wings) * 4); assert.deepEqual(decodeGenome(encodeGenome(fast)), fast);
  const wise = g.slice(); wise[G.learn] = 0.3; assert.equal(Buffer.from(encodeGenome(wise), 'base64').length, (GENOME_LEN - NG + G.learn + 1) * 4); assert.deepEqual(decodeGenome(encodeGenome(wise)), wise);
});
for (const [name, flora, more] of [['sozinha', false, () => {}], ['com flora, clima, chuva, fôlego, cuidado e parasitas', 2, (w: World) => { w.care = w.careMutates = w.parasites = true; }]] as const) test(`a regra guarda-se, e guardar ou observar a meio não muda o futuro: ${name}`, () => {
  const first = new World(11, true, flora); if (flora) { first.climate = { force: 0.6, years: 0, told: false }; first.rain = RAIN; first.breath = first.breathMutates = true; } more(first);
  const a = run(tricky(first), 9000), b = World.load(JSON.parse(print(a))); more(b);
  assert.ok(b.learnMutates); assert.deepEqual(b.taste, a.taste); assert.ok(a.creatures.some((c) => c.likes.some((v) => v !== 0))); assert.deepEqual(b.creatures.map((c) => c.likes), a.creatures.map((c) => c.likes));
  const told: string[][] = [[], []];
  for (let i = 0; i < 9000; i++) { a.step(); b.step(); [a, b].forEach((w, k) => { for (const e of w.events) told[k]!.push(JSON.stringify(e)); w.events.length = 0; }); if (i % 50 === 0) { for (const c of b.creatures.slice(0, 5)) b.inspect(c.id); encodeFrame(b); b.notables(); } }
  assert.equal(print(b), print(a)); assert.deepEqual(told[1], told[0]); assert.ok(told[0]!.some((e) => e.includes('troca')));
  const old = World.load(JSON.parse(print(run(new World(11), 100)))); assert.equal(old.taste, null); assert.equal(old.learnMutates, false);
});
test('a fruta dada por visitantes e a do Natal não fazem mal', () => {
  const w = tricky(new World(9)); w.nf = 0; w.apply({ type: 'bananas', x: 1200, y: 750 }); assert.equal(w.nf, 25); for (let i = 0; i < 25; i++) assert.equal(w.ft[i], w.taste!.good);
});
test('o gene herda-se de um dos pais e fica entre 0 e 1', () => {
  const rng = new Rng(5), a = randomGenome(rng), b = a.slice(); a[G.learn] = 0; b[G.learn] = 1; let low = 0;
  for (let i = 0; i < 2000; i++) { const k = a.slice(); inherit(G.learn, k, a, b, rng); const v = k[G.learn]!; assert.ok(v >= 0 && v <= 1); if (v < 0.5) low++; } assert.ok(Math.abs(low - 1000) < 100);
});
test('a ficha e o fotograma mostram as duas cores e a opinião, só onde existem', () => {
  const { w, c } = eater(1); c.likes = [0.5, -0.5]; assert.deepEqual(w.inspect(c.id)!.taste, { likes: [0.5, -0.5], good: w.taste!.good });
  w.nf = 0; for (const t of [0, 1] as const) w.addFood(BANANA, 500, 500, 0, w.tick, undefined, t); w.addFood(2, 500, 500, 0, w.tick, undefined, 1);
  const b = encodeFrame(w); assert.equal(b.length, 12 + BODY + 18); assert.equal(b[12 + 23], 255); assert.deepEqual([0, 1, 2].map((i) => b[12 + BODY + i * 6 + 4]! & 3), [1, 0, 2]);
  const off = eater(1, false); assert.equal(off.w.inspect(off.c.id)!.taste, null); off.w.nf = 0; off.w.addFood(BANANA, 500, 500, 0, 0, undefined, 1); assert.equal(encodeFrame(off.w)[12 + BODY + 4]! & 3, 1);
});
test('num duelo entre ilhas destas a fruta também engana, e repete-se igual', () => {
  const rng = new Rng(3), g = [randomGenome(rng), randomGenome(rng)]; let trick = false;
  const go = () => duel(g, g, 77, 5, 0.05, undefined, (w) => { w.deceive(); trick = !!w.taste && w.trees.every((t) => t.tint !== undefined); }); assert.deepEqual(go(), go()); assert.ok(trick);
});
