import assert from 'node:assert/strict';
import { test } from 'node:test';
import { lawn as page, readLawn } from '../../web/src/lawn.ts';
import { narrate } from '../src/chronicle.ts';
import { AREA, BANANA, DAY, MIN_TREES, SEASON, TILE, TW, YEAR } from '../src/engine/config.ts';
import { G, randomGenome } from '../src/engine/genome.ts';
import { SWIMMER } from '../src/engine/brine.ts';
import { RAIN } from '../src/engine/rain.ts';
import { Rng } from '../src/engine/rng.ts';
import { tileAt } from '../src/engine/terrain.ts';
import { byTheSea, dampness, HERB, herb, ROCKY, ROOTED, yielding } from '../src/engine/verdure.ts';
import { adrift } from '../src/engine/light.ts';
import { World, type WorldEvent } from '../src/engine/world.ts';
import { encodeLines, encodeSprings, Ground, Lawn, lineStats } from '../src/frame.ts';

const run = (w: World, n: number) => { const all: WorldEvent[] = []; for (let i = 0; i < n; i++) { w.step(); all.push(...w.events); w.events.length = 0; } return all; };
const at = (t: number): [number, number] => [(t % TW + 0.5) * TILE, (Math.floor(t / TW) + 0.5) * TILE];
const world = (seed: number) => { const w = new World(seed, true, 2); w.irrigate(); w.salty = true; w.pasture(); w.leaf(); w.burrow(); w.hive(); w.spring(true); w.well(); w.strip(); return w; };
const quiet = (seed: number) => { const w = world(seed); w.spontaneous = false; w.events.length = 0; return w; };
const sum = (v: ArrayLike<number>) => Array.from(v).reduce((a, b) => a + b, 0);

test('em terra não há nada vivo ao princípio, e nada nasce do nada', () => {
  const w = quiet(1343); assert.equal(w.trees.length, 0); assert.equal(sum(w.grass!.lawn) + sum(w.burrows!.roots) + sum(w.verdure!.film) + sum(w.terrain.fertility), 0); assert.equal(w.insects!.swarms.length, 0); assert.ok(!w.fk.subarray(0, w.nf).includes(BANANA));
  run(w, YEAR); assert.equal(w.trees.length, 0); assert.equal(sum(w.grass!.lawn) + sum(w.burrows!.roots), 0); assert.equal(w.insects!.swarms.length, 0); for (let i = 0; i < 200; i++) assert.ok(!w.sprout(...at(w.terrain.land[i * 9]!)), 'em rocha não pega árvore nenhuma'); assert.ok(!w.apply({ type: 'tree', x: at(w.terrain.land[900]!)[0], y: at(w.terrain.land[900]!)[1] }));
});
test('o verde só pega ao pé de água com algas, anda mais depressa onde é húmido, e faz solo', () => {
  const w = quiet(1343), v = w.verdure!, e = w.terrain.elevation, damp = dampness(e, w.sea, w.now!.fresh); assert.ok(w.terrain.shallow.every((i) => e[i]! > w.sea || !damp[i])); assert.ok(w.terrain.land.every((i) => w.now!.fresh[i] || damp[i]! > 0));
  let news: WorldEvent[] = [], n = 0; while (!news.some((x) => x.type === 'primeiro verde') && n++ < 40) news = run(w, YEAR / 4); assert.ok(n < 40);
  const first = [...v.film.keys()].filter((i) => v.film[i]); assert.ok(first.length); assert.ok(first.some((i) => damp[i]! > 0.9));
  // As mesmas nódoas, no mesmo sítio, com a terra toda húmida e depois com ela seca: à beira de água há menos terra ao lado, e isso enganava a conta.
  const inner = (i: number) => [i, i - 1, i + 1, i - TW, i + TW], land = w.terrain.land.filter((i) => inner(i).every((j) => damp[j]! > 0)), had = v.rng;
  const grown = (wet: number) => { const even = damp.map((x) => x && wet); w['dampNow'] = () => even; v.film.fill(0); v.rng = [...had]; for (const k of [1, 2, 3, 4, 5, 6]) for (const j of inner(land[k * 300]!)) v.film[j] = 0.5; for (let i = 0; i < YEAR; i++) { w.tick++; w['spreadGreen'](v); } return v.film.filter((x) => x > 0).length; };
  const wet = grown(0.85), dry = grown(0.3); assert.ok(wet > dry * 1.5, `${wet} ${dry}`); assert.ok(sum(v.soil) > 0); assert.equal(yielding(ROCKY / 2), 0);
});
test('a primeira árvore vem do mar, perto da costa, e só pega em solo feito', () => {
  const w = quiet(77), v = w.verdure!; for (const i of w.terrain.land) { v.film[i] = 1; v.soil[i] = ROOTED - 0.05; } w['ripen'](v); v.film.fill(0); for (let i = 0; i < 600; i++) w['ripen'](v); assert.equal(w.trees.length, 0);
  for (const i of w.terrain.land) v.soil[i] = 1; w.events.length = 0; for (let i = 0; i < 600 && !w.trees.length; i++) w['ripen'](v); assert.ok(w.trees.length); const t = w.trees[0]!, e = w.events.find((x) => x.type === 'primeira árvore')!; assert.equal(e.data.mar, 1); assert.ok(byTheSea(w.terrain.elevation, tileAt(t.x, t.y)));
  w['ripen'](v); assert.ok(w.terrain.fertility[tileAt(t.x, t.y)]! > 0); assert.ok(sum(w.lawnCaps()) > 0); assert.ok(MIN_TREES >= 50 * AREA);
});
test('come-se o verde do chão, a um pequeno rende pouco mas rende, e gasta-se', () => {
  const w = quiet(3), v = w.verdure!, i = w.terrain.land.find((k) => [0, 1, -1].every((d) => w.terrain.land.includes(k + d)) && !w.now!.fresh[k])!; v.film.fill(1); w.weight = true; const g = randomGenome(new Rng(2)); g.fill(0); g.set(SWIMMER);
  const c = w.spawn(g, ...at(i), null, 30), had = c.energy; assert.ok(w['scrub'](c, v, 0, g[G.diet]!, 0)); const gain = c.energy - had; assert.ok(gain > c.upkeep * 0.9 && gain < c.upkeep * 3, `${gain / c.upkeep}`); assert.ok(v.film[i]! < 1); assert.ok(!w['scrub'](c, v, 1, 0, 0), 'a correr não se rapa');
});
test('as notícias não têm nada por preencher', () => {
  for (const [type, data] of [['primeiro verde', { onde: 'no norte', ha: 5 * YEAR }], ['meio verde', { ha: 40 * YEAR }], ['primeira árvore', { onde: 'no norte', mar: 1 }], ['primeira árvore', { onde: 'no norte', mar: 0 }], ['princípio', { berco: 1, fontes: 4, nua: 1, celula: 1, ilhas: 4 }], ['princípio', { berco: 1, fontes: 4, ilhas: 0 }], ['natal', { id: 1, nome: 'Ana', especie: 'Musa', algas: 1 }]] as const) { const n = narrate({ tick: 9, type, data })!; assert.ok(n, type); assert.doesNotMatch(n.title + n.text, /undefined|NaN|null/); }
  assert.doesNotMatch(narrate({ tick: 9, type: 'princípio', data: { berco: 1, fontes: 4, nua: 1 } })!.text, /bananeiras, e nem|há fruta/);
});
for (const [name, tide] of [['com o mar a mexer', true], ['com a terra a mudar', false]] as const) test(`com todas as outras regras, ${name}: guardar ou observar a meio não muda o futuro`, () => {
  const w = new World(11, true, 2, tide); w.climate = { force: 0.6, years: 0, told: false, eras: 20 }; w.rain = RAIN; w.weight = w.slips = w.breath = w.breathMutates = w.wings = w.wingsMutate = w.armour = w.armourMutates = w.attacks = w.attacksMutate = w.minds = w.mindsMutate = true; w.deceive(); w.hive(); if (tide) w.irrigate(); else w.kindle(SEASON + 300); w.acquaint(); w.choose(); w.pasture(); w.band(); w.darken(); w.deepen(); w.leaf(); w.burrow(); w.mark(); w.infest(); w.float(); w.swallow(); w.gale(); w.spring(true); w.hoard(); w.thrift(); w.nourish(); w.satiate(); w.warm(); w.scented(); w.well(); w.strip();
  // Com verde e solo já feitos em parte, para as árvores, a erva e as raízes também entrarem na conta.
  const v = w.verdure!; for (const i of w.terrain.land) { v.film[i] = 0.6; v.soil[i] = i % 3 / 2; } w['ripen'](v); for (let i = 0; i < 60; i++) w['sproutAnywhere'](); assert.ok(w.trees.length > 20);
  run(w, SEASON + 500); assert.ok(w.creatures.length); assert.ok(sum(w.grass!.lawn) > 0); const b = World.load(JSON.parse(JSON.stringify(w.save()))); assert.deepEqual(b.save(), w.save());
  for (let i = 0; i < SEASON; i++) { w.step(); b.step(); assert.deepEqual(b.events, w.events); w.events.length = b.events.length = 0; if (i % 50 === 0) { for (const c of b.creatures.slice(0, 5)) b.inspect(c.id); b.lawnCaps(); } }
  assert.deepEqual(b.save(), w.save()); assert.ok(b.tick > 2 * DAY);
});
test('sem a regra não fica rasto', () => { const w = new World(6); w.spring(); w.well(); run(w, 200); assert.ok(!('verdure' in w.save())); assert.ok(w.trees.length > 50); });
test('a página recebe o verde, a cobertura e as linhas, e olhar para eles não muda nada', () => {
  const w = quiet(1343), g = new Ground(w), l = new Lawn(w), i = w.terrain.land[500]!; w.verdure!.film[i] = 1; w.spontaneous = true; run(w, 400); w.verdure!.film[i] = 1; const had = JSON.stringify(w.save()); g.look(w); l.look(w);
  const f = Buffer.from(g.pack().fertility, 'base64'); readLawn(l.pack()); assert.equal(f[i]! & 7, 4); const bare = w.terrain.land.find((k) => !w.verdure!.film[k] && !w.verdure!.soil[k])!; assert.equal(f[bare]! & 7, 0); assert.deepEqual([page.sea[i], page.tall[i]], [2, 7]); assert.deepEqual([page.sea[bare], page.tall[bare]], [0, 0]);
  const s = lineStats(w), lines = encodeLines(w); assert.equal(lines.length, w.creatures.length * 2); assert.ok(w.creatures.length); assert.ok(lines.every((k, n) => n % 2 === 0 || k >= 1 && k <= w.springs!.wells.length)); assert.ok(Math.abs([1, 2, 3, 4].reduce((a, k) => a + s[`linha${k}`]!, 0) - 100) <= 3); assert.ok(s.algas! > 0); assert.equal(typeof s.verde, 'number');
  assert.equal(encodeSprings(w).length, w.springs!.wells.length); assert.equal(JSON.stringify(w.save()), had); assert.deepEqual([lineStats(new World(6)), encodeLines(new World(6)), encodeSprings(new World(6))], [{}, [], []]);
});

// A primeira planta (ver HERB).
const meadow = (seed: number, first = true) => { const w = new World(seed, true, 2); w.weight = true; w.irrigate(); w.gale(); w.leaf(); w.crowd(); w.spring(true); w.well(); w.strip(); if (first) w.pioneer(); w.spontaneous = false; w.step(); w.events.length = 0; return w; };
/** Um ano sem bichos, com o solo todo feito. */
const grow = (w: World, years: number) => { const all: WorldEvent[] = []; for (let i = 0; i < years * YEAR; i++) { if (i % DAY === 0) for (const k of w.terrain.land) w.verdure!.soil[k] = 1; w.creatures.length = 0; w.step(); all.push(...w.events); w.events.length = 0; } return all; };
test('a primeira planta é rasteira, sem fruta, e só larga sementes ao vento', () => {
  const w = meadow(1343); for (const i of w.terrain.land) w.verdure!.soil[i] = 1; for (let i = 0; i < 600 && !w.trees.length; i++) w['ripen'](w.verdure!); const t = w.trees[0]!, e = w.events.find((x) => x.type === 'primeira árvore')!;
  assert.deepEqual([t.genes![0], t.genes![1], t.genes![2]], [HERB.pulp, HERB.husk, HERB.root]); assert.ok(t.tall! < 0.3 && t.crown! < 0.45); assert.equal(adrift(t.genes![0]!), 1); assert.equal(e.data.rasteira, 1);
  assert.equal(w.ledger(0)!.fruit, 0); assert.match(narrate(e)!.text, /rasteira/); assert.doesNotMatch(narrate(e)!.text, /undefined|NaN/);
});
test('todas descendem dela: quem vem depois traz os genes de uma mãe, com erros pequenos', () => {
  const w = meadow(77); for (const i of w.terrain.land) w.verdure!.soil[i] = 1; for (let i = 0; i < 600 && !w.trees.length; i++) w['ripen'](w.verdure!); const hue = w.trees[0]!.genes![3]!;
  for (let i = 0; i < 60; i++) w['sproutAnywhere'](); assert.ok(w.trees.length > 20); for (const t of w.trees) { const d = Math.abs(t.genes![3]! - hue); assert.ok(Math.min(d, 1 - d) < 0.4); } assert.ok(w.trees.reduce((s, t) => s + t.genes![0]!, 0) / w.trees.length < 0.25);
});
test('se morrerem todas, o mar traz outra vez uma planta rasteira', () => {
  const w = meadow(5); for (const i of w.terrain.land) w.verdure!.soil[i] = 1; for (const _ of [1, 2]) { w.trees = []; w.treesRev++; for (let i = 0; i < 600 && !w.trees.length; i++) w['ripen'](w.verdure!); assert.equal(w.trees[0]!.genes![0], 0); }
  assert.equal(w.events.filter((x) => x.type === 'primeira árvore').length, 1);
});
test('o tronco e a fruta são notícia uma só vez, e guardar a meio não muda nada', () => {
  const w = meadow(9); grow(w, 1); for (let i = 0; i < 40; i++) w['sproutAnywhere'](); w.trees.slice(0, 6).forEach((t) => { t.tall = 0.8; t.genes = t.genes!.map((v, i) => i === 0 ? 0.5 : v); }); w.events.length = 0;
  w['ripen'](w.verdure!); w['ripen'](w.verdure!); const news = w.events.map((e) => e.type); assert.deepEqual(news.filter((x) => x.startsWith('primeir')).sort(), ['primeira fruta', 'primeiros troncos']); for (const e of w.events) assert.doesNotMatch(`${narrate(e)?.text}`, /undefined|NaN/);
  w.events.length = 0; const b = World.load(JSON.parse(JSON.stringify(w.save()))); assert.deepEqual(b.verdure!.first, { trunk: true, fruit: true }); b.spontaneous = false; for (let i = 0; i < 300; i++) { w.step(); b.step(); } assert.deepEqual(b.save(), w.save());
});
test('a regra pede terra nua, luz e vento, e sem ela não fica rasto', () => {
  assert.throws(() => new World(6).pioneer()); assert.ok(!('first' in meadow(6, false).save().verdure!)); assert.deepEqual(herb([0.9, 0.9, 0.9, 0.4, 0.3, 0.2, 0.7]), [0, 0, 0.2, 0.4, 0.3, 0.2, 0]);
});
