import assert from 'node:assert/strict';
import { test } from 'node:test';
import { narrate } from '../src/chronicle.ts';
import { BANANA, RIPE_AT, SEASON, YEAR } from '../src/engine/config.ts';
import { BANK, EVEN, flavourName, gap, LEAST, match, middle, NAMES, parted, scaleOf, type Eaten } from '../src/engine/flavours.ts';
import { F, mutateFlora } from '../src/engine/flora.ts';
import { decodeGenome, encodeGenome, G, inherit, randomGenome } from '../src/engine/genome.ts';
import { Rng } from '../src/engine/rng.ts';
import { World, type Creature } from '../src/engine/world.ts';
import { groupsOf } from '../src/savours.ts';

const go = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } return w; }, print = (w: World) => JSON.stringify(w.save());
const island = (seed = 7, astray = false) => { const w = new World(seed, true, 2); w.swallow(); w.savour(astray); return w; };
/** Um bicho com este paladar em cima de uma banana madura com este sabor, sem mais nada na ilha. */
function table(o: { palate?: number; flavour?: number; rule?: boolean; astray?: boolean; others?: number } = {}) {
  const w = new World(3, true, 2); if (o.rule ?? true) w.savour(o.astray); w.spontaneous = false; w.creatures = []; w.nf = 0; const genes = [0.5, 0, 0.5, 0.5, 0.5, 0.5, ...(o.rule ?? true ? [0, o.flavour ?? 0] : [])];
  for (const t of w.trees) if (o.rule ?? true) t.genes = [...t.genes!.slice(0, F.flavour), o.others ?? 0]; const g = randomGenome(new Rng(4)); g[G.size] = 1; g[G.diet] = 0; g[G.palate] = o.palate ?? 0;
  const t = w.terrain.land[500]!, c = w.spawn(g, (t % 120) * 20 + 10, 700, null, 60); w.addFood(BANANA, c.x + 1, c.y, 0, w.tick - RIPE_AT, genes); return { w, c };
}
const eats = (o: Parameters<typeof table>[0] = {}) => { const { w, c } = table(o); return { w, got: w['eat'](c, 0, false) }; };
const feels = (o: Parameters<typeof table>[0] = {}) => { const { w, c } = table(o), inp = new Float64Array(w['inp'].length); w['index'](); w.sense(c, inp); return inp[7]!; };

test('o círculo dá a volta, e quanto mais longe menos se aproveita', () => {
  assert.ok(Math.abs(gap(0.95, 0.05) - 0.1) < 1e-12); assert.equal(gap(0, 0.5), 0.5); assert.equal(gap(0.3, 0.3), 0); assert.equal(match(0), 1); let last = 1.1; for (let d = 0; d <= 0.5; d += 0.05) { assert.ok(match(d) < last && match(d) >= LEAST); last = match(d); }
  assert.ok(gap(middle([0.95, 0.05]), 0) < 1e-9); assert.equal(flavourName(0.99), NAMES[0]); assert.equal(flavourName(0.01), NAMES[0]); assert.equal(new Set(Array.from({ length: 8 }, (_, i) => flavourName(i / 8))).size, 8);
});
test('tira mais quem tem o paladar da fruta, sente-o antes de comer, e sem a regra é tudo igual', () => {
  const good = eats(), bad = eats({ flavour: 0.5 }), plain = eats({ rule: false }); assert.ok(good.got > plain.got && plain.got > bad.got); assert.ok(Math.abs(bad.got / plain.got - LEAST / EVEN) < 0.01, `${bad.got / plain.got}`);
  assert.ok(feels() > feels({ rule: false }) && feels({ rule: false }) > feels({ flavour: 0.5 }) && feels({ flavour: 0.5 }) > 0);
  assert.equal(eats({ palate: 0.7, rule: false }).got, plain.got);
});
test('a conta anda à volta do zero: o que se dá a mais agora tira-se a seguir', () => {
  assert.equal(scaleOf(0), EVEN); assert.ok(scaleOf(BANK) > EVEN && scaleOf(-BANK) < EVEN); const good = eats().w.flavours!, bad = eats({ flavour: 0.5 }).w.flavours!; assert.ok(good.owed > 0 && bad.owed < 0);
  const w = island(); let got = 0, plain = 0; w.relished = (_c, _f, _w, g, p) => { got += g; plain += p; }; go(w, SEASON * 3); assert.ok(plain > 10 * BANK); assert.ok(Math.abs(got - w.flavours!.owed - plain) < 1); assert.ok(Math.abs(got / plain - 1) < 0.05, `${got / plain}`);
});
test('leva a semente quem aproveita bem a fruta, e quem a digere mal estraga-a', () => {
  const carried = (flavour: number) => { let n = 0; const { w, c } = table({ flavour }); w.swallow(); for (let i = 0; i < 4000; i++) { w.nf = 0; w.flavours!.owed = 0; w.addFood(BANANA, c.x, c.y, 0, w.tick - RIPE_AT, [0.5, 0, 0.5, 0.5, 0.5, 0.5, 0, flavour]); w['eat'](c, 0, false); n += w.seeds!.length; if (w.seeds!.length) assert.equal(w.seeds![0]!.genes![F.flavour], flavour); w.seeds!.length = 0; } return n; };
  const good = carried(0), bad = carried(0.5); assert.ok(good > 3 * bad && bad > 0, `${good} e ${bad}`);
});
test('com os sabores trocados, conta o de outra árvore, sempre o mesmo para a mesma fruta, e sem gastar a sorte da ilha', () => {
  assert.equal(eats({ flavour: 0, others: 0.5, astray: true }).got, eats({ flavour: 0.5 }).got); assert.equal(feels({ flavour: 0, others: 0.5, astray: true }), feels({ flavour: 0.5 }));
  const w = island(7, true), rng = [...w.rng.s], flora = [...w['floraRng'].s], i = Array.from({ length: w.nf }, (_, k) => k).filter((k) => w.fk[k] === BANANA), all = i.map((k) => w['flavourAt'](k)); assert.deepEqual(i.map((k) => w['flavourAt'](k)), all); assert.deepEqual([[...w.rng.s], [...w['floraRng'].s]], [rng, flora]);
  assert.ok(all.filter((v, k) => v !== w.fg[i[k]! * w.ng + F.flavour]).length > all.length * 0.9); assert.ok(new Set(all).size > 20);
});
test('os genes herdam-se com erros, dão a volta, e o lugar do perfume fica vazio onde não o há', () => {
  const g = randomGenome(new Rng(2)); assert.equal(g[G.palate], 0); g[G.palate] = 0.999; assert.deepEqual(decodeGenome(encodeGenome(g)), g); const kids = Array.from({ length: 200 }, (_, i) => { const k = g.slice(); inherit(G.palate, k, g, null, new Rng(i)); return k[G.palate]!; }); assert.ok(kids.every((v) => v >= 0 && v <= 1)); assert.ok(kids.some((v) => v < 0.2));
  const w = go(island(), YEAR * 2); assert.ok(w.trees.every((t) => t.genes!.length === 8 && t.genes![F.perfume] === 0)); assert.ok(new Set(w.creatures.map((c) => c.genome[G.palate])).size > 5); assert.ok(w.trees.some((t) => t.genes![F.flavour] !== t.genes![F.hue]));
  assert.equal(mutateFlora([0, 0, 0, 0, 0, 0, 0.3, 0], new Rng(1), F.perfume)[F.perfume], 0.3); assert.throws(() => new World(3, true, 1).savour()); assert.throws(() => new World(3).savour());
});
test('junta-se com o perfume, por qualquer ordem, e quem já cá está começa com o sabor da sua cor', () => {
  for (const first of [true, false]) { const w = new World(7, true, 2); if (first) w.scented(); w.savour(); if (!first) w.scented(); assert.equal(w.ng, 8); assert.ok(w.perfume && w.trees.every((t) => t.genes!.length === 8)); go(w, 400); const b = World.load(JSON.parse(print(w))); assert.equal(print(b), print(w)); go(b, 300); go(w, 300); assert.equal(print(b), print(w)); }
  const w = go(new World(7, true, 2), SEASON); w.savour(); assert.ok(w.creatures.length && w.creatures.every((c) => c.genome[G.palate] === c.genome[G.hue])); assert.ok(w.trees.every((t) => t.genes![F.flavour] === t.genes![F.hue])); for (let i = 0; i < w.nf; i++) if (w.fk[i] === BANANA) assert.equal(w.fg[i * 8 + F.flavour], w.fg[i * 8 + F.hue]);
});
test('só é notícia quando duas espécies comeram mesmo fruta diferente, cada uma a do seu paladar', () => {
  const ate = (id: number, at: number, n = 300, near = 0.9): Eaten => [id, n, near * n * Math.cos(at * 2 * Math.PI), near * n * Math.sin(at * 2 * Math.PI)];
  assert.ok(parted(ate(1, 0.1), 0.1, ate(2, 0.6), 0.6)); assert.ok(!parted(ate(1, 0.6), 0.1, ate(2, 0.6), 0.6)); assert.ok(!parted(ate(1, 0.1), 0.1, ate(2, 0.2), 0.2)); assert.ok(!parted(ate(1, 0.1, 20), 0.1, ate(2, 0.6), 0.6)); assert.ok(!parted(ate(1, 0.1, 300, 0.2), 0.1, ate(2, 0.6), 0.6));
  const w = go(island(), SEASON), many = (at: number, x: number) => { const g = randomGenome(new Rng(at * 100)); g[G.palate] = at; let first: Creature | null = null; for (let i = 0; i < 20; i++) first = w.spawn(g.slice(), x + i, 700, first, 60); const s = w.species.get(first!.species)!; s.recognised = true; return s; };
  w.events.length = 0; const a = many(0.1, 800), b = many(0.6, 1400), f = w.flavours!; assert.notEqual(a.id, b.id); f.ate = [ate(a.id, 0.6), ate(b.id, 0.6)]; w['lookForTables'](f); assert.equal(w.events.filter((e) => e.type === 'sabores').length, 0); assert.equal(f.ate.length, 0);
  f.ate = [ate(a.id, 0.1), ate(b.id, 0.6)]; w['lookForTables'](f); const e = w.events.find((x) => x.type === 'sabores')!; assert.ok(f.told); assert.equal(e.data.frutos, 300); assert.match(narrate(e)!.text, /ácido/); f.ate = [ate(a.id, 0.1), ate(b.id, 0.6)]; w['lookForTables'](f); assert.equal(w.events.filter((x) => x.type === 'sabores').length, 1);
});
test('a regra guarda-se, e guardar ou observar a meio não muda o futuro', () => {
  const w = go(island(), SEASON + 137); assert.ok(w.flavours!.ate.length); const b = World.load(JSON.parse(print(w))); assert.deepEqual(b.flavours, w.flavours); assert.ok(b.palateMutates); assert.equal(b.ng, 8); assert.equal(print(b), print(w));
  go(w, SEASON); for (let i = 0; i < SEASON; i++) { b.step(); b.events.length = 0; if (i % 97 === 0) for (const c of b.creatures.slice(0, 5)) b.inspect(c.id); } assert.equal(print(b), print(w));
  const c = w.creatures[0]!, d = w.inspect(c.id)!.flavour!; assert.equal(d.palate, c.genome[G.palate]); assert.equal(d.trees, w.trees.length); assert.ok(d.good <= d.trees);
});
test('sem a regra não fica rasto, e ligá-la não gasta a sorte da ilha', () => {
  const w = go(new World(12, true, 2), 3000), s = w.save(); assert.ok(!('flavours' in s)); assert.ok(s.trees.every((t) => t.genes!.length === 6)); assert.ok(w.creatures.every((c) => c.genome[G.palate] === 0)); assert.equal(w.inspect(w.creatures[0]!.id)!.flavour, null);
  const a = new World(12, true, 2), b = new World(12, true, 2); b.savour(); assert.deepEqual([[...a.rng.s], [...a['floraRng'].s]], [[...b.rng.s], [...b['floraRng'].s]]);
  const told = (sabores: number) => narrate({ tick: 0, type: 'princípio', data: { sabores } })!.text; assert.match(told(1), /paladar/); assert.doesNotMatch(told(0), /paladar/);
});
test('contam-se os grupos do círculo, também os que passam pelo zero', () => {
  const near = (at: number, n: number) => Array.from({ length: n }, (_, i) => (at + (i % 5 - 2) * 0.01 + 1) % 1); assert.equal(groupsOf([]), 0); assert.equal(groupsOf(near(0, 50)), 1); assert.equal(groupsOf([...near(0, 50), ...near(0.5, 50)]), 2); assert.equal(groupsOf([...near(0, 50), ...near(0.35, 30), ...near(0.7, 40)]), 3); assert.equal(groupsOf([...near(0, 95), ...near(0.5, 5)]), 1); assert.equal(groupsOf(Array.from({ length: 200 }, (_, i) => i / 200)), 1);
});
