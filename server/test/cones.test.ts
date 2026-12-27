import assert from 'node:assert/strict';
import { test } from 'node:test';
import { narrate } from '../src/chronicle.ts';
import { alive, COOLS, FLUSH, held, KEEPS, shut, type Cone } from '../src/engine/cones.ts';
import { H, SEASON, TILE, TW, W, YEAR } from '../src/engine/config.ts';
import { F } from '../src/engine/flora.ts';
import { World, type Tree } from '../src/engine/world.ts';
import { encodeCones } from '../src/frame.ts';
import { welcome } from '../src/newcomers.ts';

const print = (w: World): string => JSON.stringify(w.save()), run = (w: World, n: number) => { for (let i = 0; i < n; i++) w.step(); return w; };
const give = (w: World, v: number) => { for (const t of w.trees) t.genes = t.genes!.map((g, k) => k === F.bide ? v : g); };
/** Uma ilha sem bichos nem raios, com uma árvore só, no melhor chão que houver longe da costa. */
function stand(bide: number, gale = false): { w: World; t: Tree } {
  const w = new World(3, false, 2); w.spontaneous = false; if (gale) w.gale(); w.seal(); w.fire!.step = () => {}; w.nf = 0;
  const mid = (i: number) => [(i % TW + 0.5) * TILE, (Math.floor(i / TW) + 0.5) * TILE] as const, inner = [...w.terrain.land].filter((i) => { const [x, y] = mid(i); return x > 200 && y > 200 && x < W - 200 && y < H - 200; }), [x, y] = mid(inner.sort((a, b) => w.terrain.fertility[b]! - w.terrain.fertility[a]!)[0]!);
  const t: Tree = { x, y, dies: 1e9, genes: Array.from({ length: w.ng }, (_, k) => k === F.bide ? bide : 0.5) }; w.trees = [t]; w.treesRev++; return { w, t };
}

test('as sementes fechadas contam-se por estação e morrem de velhas', () => {
  const all: Cone[] = []; shut(all, 0, null); shut(all, 5, null); shut(all, SEASON, null); assert.deepEqual(all, [{ s: 0, n: 2 }, { s: 1, n: 1 }]); assert.equal(held(all), 3); assert.equal(held(undefined), 0);
  assert.equal(held(alive(all, KEEPS * SEASON - 1)), 3); assert.equal(held(alive(all, KEEPS * SEASON)), 1); assert.equal(held(alive(all, (KEEPS + 1) * SEASON)), 0);
});
test('o que se guarda é tirado ao que caía: com o gene todo não cai nada, e sem ele não se fecha nada', () => {
  const drop = (v: number) => { const { w, t } = stand(v); for (let i = 0; i < 400; i++) { w['bear'](t, 1); } return [w.nf, held(t.cones)]; };
  const [all, none] = [drop(1), drop(0)]; assert.deepEqual(all, [0, 400]); assert.equal(none[1], 0); assert.ok(none[0]! > 200); const half = drop(0.5); assert.ok(half[1]! > 150 && half[1]! < 250); assert.ok(half[0]! < none[0]! * 0.65);
});
test('sem fogo a semente fechada morre ao fim de três anos, e as outras ficam', () => {
  const { w, t } = stand(1); t.cones = [{ s: 0, n: 7 }]; run(w, KEEPS * SEASON + 1); assert.equal(w.trees.includes(t), true); assert.ok(t.cones!.every((c) => c.s > 0)); assert.equal(w.trees.some((x) => x.risen !== undefined), false);
});
test('o fogo abre as pinhas, morra a árvore ou não, e as sementes caem depois, à volta', () => {
  for (const dies of [true, false]) {
    const { w, t } = stand(1); t.cones = [{ s: 0, n: 4000 }]; w.unseal(t, 0); if (dies) t.dies = -1; assert.equal(t.cones, undefined); assert.equal(w.cones!.fallen.length, 1); run(w, COOLS - 1); assert.equal(w.cones!.year[2], 0); run(w, 2);
    assert.equal(w.cones!.year[2], 4000); assert.equal(w.cones!.fallen.length, 0); const young = w.trees.filter((x) => x.risen !== undefined); assert.equal(young.length, w.cones!.year[3]); assert.ok(young.length > 0 && young.length < 12, String(young.length));
    for (const x of young) { assert.ok(Math.hypot(x.x - t.x, x.y - t.y) <= 55.01); assert.ok(x.genes![F.bide]! > 0.5); } assert.match(encodeCones(w)!, /r/);
  }
});
test('um fogo a sério chega às pinhas', () => {
  const w = new World(7, true, 2); w.seal(); give(w, 1); run(w, 40); w.weather = 'seca'; w.brush!.wood = w.brushCaps().map((v) => v ? 1 : 0); for (const t of w.trees) t.cones = [{ s: 0, n: 5 }]; const t = w.trees[0]!, i = Math.floor(t.y / TILE) * TW + Math.floor(t.x / TILE);
  w.fire!.strike(w, i); assert.equal(t.cones, undefined); assert.ok(w.cones!.fallen.length >= 1); assert.ok(w.trees.some((x) => x.cones));
});
test('cada semente vale o que valia: guardar não dá mais filhas do que deixar cair ao chão', () => {
  // A mesma árvore, sem vizinhas, muitas vezes: a parte das sementes que pega é a do fruto esquecido, e nada mais.
  const { w, t } = stand(1); let took = 0; const bed = w['bed'].bind(w); w['bed'] = () => 1; w.sprout = () => { took++; return false; }; t.cones = [{ s: 0, n: 50_000 }]; w.unseal(t, 0); run(w, COOLS + 1); w['bed'] = bed; const part = took / 50_000 * w['crop']; assert.ok(Math.abs(part - 0.012) < 0.0025, String(part));
});
test('desligada não deixa rasto, e gravar e retomar com pinhas abertas e fechadas dá o mesmo', () => {
  const off = run(new World(6, true, 2), 100).save(); assert.ok(!('cones' in off) && off.trees.every((t) => !('cones' in t))); assert.ok(run(new World(6, true, 2), 5).trees.every((t) => t.genes!.length === 6));
  for (const both of [false, true]) {
    const w = new World(11, true, 2); w.gale(); w.raise(); if (both) w.pollinate(); w.seal(); give(w, 0.6); run(w, both ? 700 : 1300); const lit = w.trees.filter((t) => t.cones).slice(0, 5); assert.equal(lit.length, 5); if (both) assert.ok(w.trees.some((t) => t.cones?.some((c) => c.pa))); for (const t of lit) w.unseal(t, w.tick);
    const v = World.load(JSON.parse(print(w))); assert.equal(print(v), print(w)); run(v, COOLS + 113); run(w, COOLS + 113); assert.equal(print(v), print(w)); assert.ok(w.cones!.year[2] > 0);
  }
});
test('com a regra e o gene a zero, nada se fecha', () => { const w = new World(6, true, 2); w.seal(); run(w, 200); assert.ok(w.trees.some((t) => t.genes![F.bide] === 0) && w.trees.every((t) => t.genes![F.bide]! > 0 || !t.cones)); assert.equal(w.cones!.year[2], 0); });
test('com o gene trocado cada uma guarda conforme a de outra', () => {
  const w = new World(11, true, 2); w.seal(true); assert.ok(w.trees.every((t) => t.lentBide === 0)); for (const [i, t] of w.trees.entries()) t.genes = t.genes!.map((v, k) => k === F.bide ? i / 200 : v); w['lendBides'](); assert.ok(w.trees.filter((t) => t.lentBide !== t.genes![F.bide]).length > w.trees.length / 2);
  const t = w.trees[0]!; t.lentBide = 1; t.genes = t.genes!.map((v, k) => k === F.bide ? 0 : v); const n = w.nf; w['bear'](t, 1); assert.equal(w.nf, n); assert.ok(held(t.cones) >= 1);
});
test('entra numa ilha já viva sem mudar as árvores, traz o fogo, e uma regra que chega depois não estraga as sementes à espera', () => {
  const w = new World(9, true, 2); run(w, 60); const n = w.trees.length; assert.deepEqual(welcome(w, ['pinhas']), ['pinhas']); assert.ok(w.fire && w.brush); assert.equal(w.trees.length, n); assert.ok(w.trees.every((t) => t.genes![F.bide] === 0)); assert.throws(() => new World(9, true, 1).seal(), /clima e época/);
  const t = w.trees[0]!; t.cones = [{ s: 0, n: 3 }]; w.unseal(t, 0); w.savour(); assert.equal(w.cones!.fallen[0]!.ma.genes.length, w.ng); assert.equal(w.cones!.fallen[0]!.ma.genes[F.flavour], t.genes![F.flavour]);
});
test('a primeira vez que nascem bastantes do mesmo fogo é notícia, uma vez', () => {
  const { w, t } = stand(1), news: string[] = [], far = { ...t }; for (let k = 0; k < 6; k++) w.cones!.fallen.push({ ma: { x: far.x, y: far.y, genes: far.genes! }, due: 0, since: 0, cones: [{ s: 0, n: 3000 }] }); w.sprout = (x, y) => { w.trees.push({ ...far, x, y }); return true; };
  for (let i = 0; i < YEAR / 100; i++) { w.step(); for (const e of w.events) if (e.type === 'pinhas') news.push(narrate(e)!.text); w.events.length = 0; } assert.equal(news.length, 1); assert.match(news[0]!, new RegExp(`nasceram ${FLUSH} árvores`));
});
