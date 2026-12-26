import assert from 'node:assert/strict';
import { test } from 'node:test';
import { think as thinkWeb } from '../../web/src/brain.ts';
import { narrate } from '../src/chronicle.ts';
import { duel } from '../src/duel.ts';
import { BODY, encodeFrame } from '../src/frame.ts';
import { YEAR } from '../src/engine/config.ts';
import { crossover, decodeGenome, distance, encodeGenome, foreignGenome, G, GENOME_LEN, HEAD, lastPiece, layered, mutate, narrow, neuronsOf, NG, NH, NI, NO, OUT, randomGenome, renumber, rewire, think, UNIT, widen, type Genome } from '../src/engine/genome.ts';
import { BORN, DUPLICATE, LOSE, NEURON_COST, SLOTS } from '../src/engine/mind.ts';
import { RAIN } from '../src/engine/rain.ts';
import { Rng } from '../src/engine/rng.ts';
import { World } from '../src/engine/world.ts';

const run = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } return w; };
const print = (w: World) => JSON.stringify(w.save());
const growing = (w: World): World => { w.minds = w.mindsMutate = true; return w; };
const near = (a: number, b: number, e = 1e-6) => assert.ok(Math.abs(a - b) <= e, `${a} e ${b}`);
const pieces = (g: Genome) => Array.from({ length: neuronsOf(g) }, (_, h) => g[HEAD + h * UNIT]!);
/** Um dado viciado: obriga a que nasça um neurónio a mais (0) ou a menos (1), e escolhe qual. */
const loaded = (luck: number, which: number) => ({ next: () => luck, int: () => which }) as unknown as Rng;
const twice = (g: Genome, which: number, piece: number) => rewire(g, loaded(0, which), () => piece), without = (g: Genome, which: number) => rewire(g, loaded(0.9999, which), () => 0);
const senses = (rng: Rng) => Float64Array.from({ length: NI }, () => rng.range(-1, 1)), acts = (g: Genome, inp: Float64Array) => { const out = new Float32Array(NO); think(g, inp, out); return out; };
const same = (a: Genome, b: Genome, seed = 3) => { const rng = new Rng(seed); for (let n = 0; n < 40; n++) { const inp = senses(rng), x = acts(a, inp), y = acts(b, inp); for (let k = 0; k < NO; k++) near(x[k]!, y[k]!); } };

test('os primeiros nascem com quatro neurónios, e os genes do corpo são os mesmos de sempre', () => {
  const g = randomGenome(new Rng(1), true), old = randomGenome(new Rng(1)); assert.equal(neuronsOf(g), BORN); assert.deepEqual(pieces(g), [1, 2, 3, 4]); assert.deepEqual(g.slice(0, NG), old.slice(0, NG)); assert.equal(old.length, GENOME_LEN); assert.equal(neuronsOf(old), NH);
});
test('uma cópia não muda o que se pensa, e depois pode mudar sozinha', () => {
  let g = randomGenome(new Rng(2), true); const first = g; for (let n = 0; n < 6; n++) g = twice(g, n % neuronsOf(g), 5 + n);
  assert.equal(neuronsOf(g), 10); same(first, g); assert.equal(g[HEAD + 4 * UNIT + 1], 1); assert.equal(lastPiece(g), 10);
  // Se não se dividir a força, já não se pensa o mesmo: é o que o controlo mudo evita, calando a cópia.
  const whole = rewire(first, loaded(0, 0), () => 5, false); assert.deepEqual(whole.slice(0, first.length), first);
  for (let n = 0; n < 40; n++) g = twice(g, 0, 100 + n); assert.equal(neuronsOf(g), SLOTS); assert.equal(twice(g, 0, 999), g);
});
test('perder um neurónio tira só esse, e nunca o último', () => {
  const g = randomGenome(new Rng(2), true), k = without(g, 1); assert.deepEqual(pieces(k), [1, 3, 4]); assert.deepEqual(k.slice(HEAD + UNIT), g.slice(HEAD + 2 * UNIT));
  let one = g; for (let n = 0; n < 9; n++) one = without(one, 0); assert.deepEqual(pieces(one), [4]);
});
test('nascem e perdem-se neurónios com a frequência marcada, e mudar os pesos não toca nos números', () => {
  const rng = new Rng(4), g = twice(randomGenome(rng, true), 2, 77); let more = 0, less = 0; const N = 40000; for (let i = 0; i < N; i++) { const n = neuronsOf(rewire(g, rng, () => 99)); if (n > 5) more++; if (n < 5) less++; }
  near(more / N, DUPLICATE, 0.005); near(less / N, LOSE, 0.005);
  for (let i = 0; i < 200; i++) { const k = mutate(g, rng); assert.deepEqual(pieces(k), pieces(g)); assert.equal(k[HEAD + 4 * UNIT + 1], 3); assert.equal(k.length, g.length); assert.ok(k.every((v, j) => j < HEAD || (j - HEAD) % UNIT < 2 || Math.abs(v) <= 4)); }
});
test('os pais acertam as peças pelo número, estejam onde estiverem', () => {
  const rng = new Rng(5), a = randomGenome(rng, true), b = randomGenome(rng, true), turned = b.slice(); for (let h = 0; h < 4; h++) turned.set(b.subarray(HEAD + h * UNIT, HEAD + (h + 1) * UNIT), HEAD + (3 - h) * UNIT);
  let mine = 0; for (let n = 0; n < 300; n++) { const k = crossover(a, turned, rng); assert.deepEqual(pieces(k).sort(), [1, 2, 3, 4]); for (let o = HEAD; o < k.length; o += UNIT) { const h = k[o]! - 1, part = k.slice(o, o + UNIT), from = (g: Genome) => g.slice(HEAD + h * UNIT, HEAD + (h + 1) * UNIT); if (part[5] === from(a)[5]) { mine++; assert.deepEqual(part, from(a)); } else assert.deepEqual(part, from(b)); } }
  near(mine / 1200, 0.5, 0.06);
});
test('uma cópia vai com o original: cruzar quem a tem com quem a não tem não muda o que se pensa', () => {
  const rng = new Rng(6), g = randomGenome(rng, true), more = twice(twice(g, 0, 50), 4, 51), other = twice(g, 0, 60); assert.equal(more[HEAD + 5 * UNIT + 1], 50); let sizes = new Set<number>();
  for (let n = 0; n < 60; n++) for (const [x, y] of [[g, more], [more, g], [more, other], [other, more]] as const) { const k = crossover(x, y, rng); sizes.add(neuronsOf(k)); same(g, k, n); } assert.ok(sizes.has(4) && sizes.has(6));
  // Também se um dos pais já perdeu o original: a cópia responde por ele.
  const heir = without(twice(g, 0, 50), 0); for (let n = 0; n < 100; n++) { const p = pieces(crossover(g, heir, rng)); assert.ok(p.includes(1) !== p.includes(50)); }
  // Uma peça sem parente nenhum no outro vem metade das vezes.
  const lone = without(g, 0); let came = 0; for (let n = 0; n < 2000; n++) if (pieces(crossover(lone, g, rng)).includes(1)) came++; near(came / 2000, 0.5, 0.05);
  // Nunca passa do que cabe, nem repete números, nem fica sem nenhum.
  let p = g, q = g; for (let n = 0; n < 20; n++) { p = twice(p, n % 4, 100 + n); q = twice(q, (n + 1) % 4, 200 + n); } for (const [x, y] of [[p, q], [without(without(without(g, 0), 0), 0), without(g, 3)]] as const) for (let n = 0; n < 100; n++) { const k = pieces(crossover(x, y, rng)); assert.ok(k.length >= 1 && k.length <= SLOTS && new Set(k).size === k.length); }
});
test('a distância acerta as peças, quase não conta uma cópia nova e não depende da ordem', () => {
  const rng = new Rng(7), g = randomGenome(rng, true), k = mutate(g, rng), more = twice(g, 1, 50); assert.equal(distance(g, g), 0); assert.ok(distance(g, more) > 0 && distance(g, more) < 0.35); near(distance(g, more), distance(more, g)); near(distance(k, more), distance(more, k));
  assert.ok(distance(g, randomGenome(rng, true)) > 1); assert.ok(distance(g, without(g, 0)) > distance(g, more)); assert.equal(distance(more, without(twice(more, 0, 51), 5)) < 0.35, true);
  // Com os dez de sempre, é a mesma conta.
  const a = randomGenome(rng), b = randomGenome(rng); near(distance(widen(a), widen(b)), distance(a, b));
});
test('um cérebro de sempre passa a poder crescer e volta atrás, sem mudar o que pensa', () => {
  const rng = new Rng(8), g = randomGenome(rng), big = widen(g); assert.equal(neuronsOf(big), NH); same(g, big); assert.deepEqual(narrow(big), g); assert.equal(narrow(twice(big, 0, 11)), null); assert.deepEqual(layered(g), g.subarray(NG)); assert.deepEqual(layered(big), g.slice(NG));
  const small = randomGenome(rng, true); same(small, narrow(small)!);
  const v = renumber(twice(twice(small, 0, 900), 4, 901), (() => { let n = 20; return () => n++; })()); assert.deepEqual(pieces(v), [1, 2, 3, 4, 20, 21]); assert.equal(v[HEAD + 5 * UNIT + 1], 20);
});
test('escreve-se com a versão, e os genomas de sempre leem-se e escrevem-se como dantes', () => {
  const g = twice(randomGenome(new Rng(9), true), 1, 500), s = encodeGenome(g), WRITTEN = G.flask; assert.ok(s.startsWith(`n1.${WRITTEN}:`)); assert.deepEqual(decodeGenome(s), g); assert.deepEqual(foreignGenome(s), g);
  // Os genes que vieram depois dos dentes só se escrevem quando já mudaram.
  const later = g.slice(); later[NG - 1] = 0.3; assert.ok(encodeGenome(later).startsWith(`n1.${NG}:`)); assert.deepEqual(decodeGenome(encodeGenome(later)), later);
  const old = randomGenome(new Rng(9)); assert.doesNotMatch(encodeGenome(old), /:/); assert.deepEqual(decodeGenome(encodeGenome(old)), old);
  // De um Bananal com menos genes no corpo.
  const less = Float32Array.from([...g.subarray(0, G.wings), ...g.subarray(NG)]); assert.deepEqual(decodeGenome(`n1.${G.wings}:${Buffer.from(less.buffer).toString('base64')}`), g);
  const spoil = (f: (v: Genome) => void) => { const v = g.slice(); f(v); return encodeGenome(v); };
  for (const bad of [s.slice(0, -8), s.replace(`n1.${WRITTEN}`, `n1.${WRITTEN + 1}`), s.replace(`n1.${WRITTEN}`, `n1.${NG + 1}`), `n1.${NG}:`, spoil((v) => { v[HEAD] = 2; }), spoil((v) => { v[HEAD] = 1.5; }), spoil((v) => { v[HEAD + 1] = 7; }), spoil((v) => { v[HEAD] = NaN; }), spoil((v) => { v[HEAD + 9] = 5; }), spoil((v) => { v[0] = 2; })]) assert.equal(foreignGenome(bad), null);
});
test('cada neurónio custa o mesmo por instante, e só onde o cérebro cresce', () => {
  const spent = (g: Genome, rule: boolean) => { const w = new World(3, false); w.spontaneous = false; w.minds = rule; const v = g.slice(); v.fill(0, NG, HEAD); for (let i = HEAD; i < v.length; i++) if ((i - HEAD) % UNIT >= OUT) v[i] = 0; const c = w.spawn(v, 1000, 700, null, 1000), e = c.energy; run(w, 1); return e - c.energy; };
  const g = randomGenome(new Rng(10), true), more = twice(g, 0, 50); near(spent(more, true) - spent(g, true), NEURON_COST, 1e-9); near(spent(g, true) - spent(g, false), BORN * NEURON_COST, 1e-9);
});
test('sem a regra, a ilha não tem nada dela', () => {
  const w = run(new World(12), 9000); assert.doesNotMatch(print(w), /"minds"|"neurons"|"mind"|n1\./); assert.ok(w.creatures.every((c) => c.genome.length === GENOME_LEN && c.mind === c.genome)); assert.equal(w.inspect(w.creatures[0]!.id)!.code, null);
  const start = (cerebro: number) => narrate({ tick: 0, type: 'princípio', data: { clima: 0, flora: 0, mar: 0, cerebro } })!.text; assert.match(start(1), /quatro neurónios/); assert.doesNotMatch(start(0), /neurónios/);
});
for (const [name, flora, more] of [['sozinha', false, () => {}], ['com todas as outras', 2, (w: World) => { w.care = w.careMutates = w.parasites = true; }]] as const) test(`a regra guarda-se, e guardar ou observar a meio não muda o futuro: ${name}`, () => {
  const first = new World(11, true, flora); if (flora) { first.climate = { force: 0.6, years: 0, told: false }; first.rain = RAIN; first.warm(); first.scented(); first.weight = true; first.breath = first.breathMutates = first.wings = first.wingsMutate = first.armour = first.armourMutates = true; first.deceive(); } more(first);
  const a = run(growing(first), 15000), b = World.load(JSON.parse(print(a))); more(b); assert.ok(b.minds && b.mindsMutate); assert.equal(b.nextPiece, a.nextPiece); assert.ok(a.nextPiece > BORN + 1);
  assert.ok(new Set(a.creatures.map((c) => c.neurons)).size > 1); assert.deepEqual(b.creatures.map((c) => c.neurons), a.creatures.map((c) => c.neurons));
  const told: string[][] = [[], []];
  for (let i = 0; i < 9000; i++) { a.step(); b.step(); [a, b].forEach((w, k) => { for (const e of w.events) told[k]!.push(JSON.stringify(e)); w.events.length = 0; }); if (i % 50 === 0) { for (const c of b.creatures.slice(0, 5)) b.inspect(c.id); encodeFrame(b); b.notables(); } }
  assert.equal(print(b), print(a)); assert.deepEqual(told[1], told[0]); assert.ok(a.creatures.every((c) => new Set(pieces(c.genome)).size === c.neurons && lastPiece(c.genome) < a.nextPiece));
});
test('os neurónios têm dado próprio: sem nascerem nem se perderem, os outros genes à parte sorteiam-se igual', () => {
  const w = run(growing(new World(13)), 2000), g = w.creatures[0]!.genome, first = w.nextId; w.careMutates = w.breathMutates = w.wingsMutate = w.learnMutates = true;
  const kids = (on: boolean) => { w.mindsMutate = on; w.nextId = first; return Array.from({ length: 300 }, () => { w.rng = new Rng(w.nextId); const k = w['child'](g, null), left = w.rng.next(); w.nextId++; return { k, left }; }); }, a = kids(false), b = kids(true);
  assert.ok(b.some((x) => x.k.length !== g.length)); assert.ok(a.every((x) => x.k.length === g.length)); assert.ok(b.some((x) => x.k[G.wings]! > 0));
  a.forEach((x, i) => { assert.deepEqual(b[i]!.k.slice(0, NG), x.k.slice(0, NG)); assert.equal(b[i]!.left, x.left); });
});
test('passaportes: cada ilha recebe os cérebros que lhe cabem', () => {
  const small = twice(randomGenome(new Rng(5), true), 0, 5000), old = randomGenome(new Rng(5)), send = (w: World, g: Genome) => w.apply({ type: 'arrive', species: 'Musa peregrina', from: 'madeira', genome: encodeGenome(g) });
  const plain = run(new World(9), 300); assert.ok(send(plain, small)); assert.equal(plain.creatures.at(-1)!.genome.length, GENOME_LEN); same(small, plain.creatures.at(-1)!.genome);
  let huge = small; for (let n = 0; n < 8; n++) huge = twice(huge, 0, 6000 + n); assert.equal(send(plain, huge), false); run(plain, 100);
  const w = run(growing(new World(9)), 300), next = w.nextPiece; for (const g of [small, old, huge]) { assert.ok(send(w, g)); const k = w.creatures.at(-1)!; assert.equal(k.neurons, neuronsOf(g)); assert.ok(lastPiece(k.genome) < w.nextPiece); same(g, k.genome); } assert.ok(w.nextPiece > next); run(w, 100); World.load(JSON.parse(print(w)));
  assert.ok(w.apply({ type: 'revive', id: 77, name: 'Musa perdida', genome: encodeGenome(small) })); assert.ok(w.nextPiece > 5000);
});
test('num duelo os cérebros também crescem, e repete-se igual', () => {
  const g = [randomGenome(new Rng(3), true)], go = () => duel(g, [twice(g[0]!, 0, 50)], 77, 5, 0.1, undefined, (w) => { growing(w); }); assert.deepEqual(go(), go());
});
test('a ficha mostra os neurónios que tem, o fotograma lê-se igual, e a página pensa como o motor', () => {
  const w = run(growing(new World(6)), 2 * YEAR), c = w.creatures.find((x) => x.neurons !== BORN)!, b = w.inspect(c.id)!; assert.equal(b.hidden.length, c.neurons); assert.equal(b.weights.length, c.neurons * NI + (c.neurons + 1) * NO); assert.deepEqual(decodeGenome(b.code!), c.genome); assert.equal(encodeFrame(w).length, 12 + w.creatures.length * BODY + w.nf * 6);
  const rng = new Rng(8); for (let n = 0; n < 50; n++) { const inp = senses(rng), hid = new Float64Array(c.neurons), out = new Float32Array(NO), mine = new Float32Array(c.neurons), did = new Float32Array(NO); think(c.genome, inp, did, mine); thinkWeb(b.weights, inp, hid, out); assert.deepEqual(out, did); assert.deepEqual(Float32Array.from(hid), mine); }
});
test('numa experiência pensa-se com outro genoma, e herda-se o verdadeiro', () => {
  const w = growing(new World(14)); w.express = (c) => { const g = c.genome.slice(); g.fill(0, NG); return g; }; run(w, 500); assert.ok(w.creatures.length > 5); assert.ok(w.creatures.every((c) => c.out.every((v) => v === 0) && c.genome[HEAD] === 1)); assert.doesNotMatch(print(w), /"mind"/);
});
