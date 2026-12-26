import assert from 'node:assert/strict';
import { test } from 'node:test';
import { narrate } from '../src/chronicle.ts';
import { BANANA, SEASON, W, YEAR } from '../src/engine/config.ts';
import { F, genesOf, inSeason, mutateFlora, NF, share, SORT, sortName, splitOf, suits, watchSort, wildFlora, yieldOf, type Sort } from '../src/engine/flora.ts';
import { Rng } from '../src/engine/rng.ts';
import { tileAt } from '../src/engine/terrain.ts';
import { CLIMATE, World } from '../src/engine/world.ts';
import { encodeFrame } from '../src/frame.ts';

const run = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } return w; };
const print = (w: World) => JSON.stringify(w.save());
const near = (a: number, b: number, e = 1e-9) => assert.ok(Math.abs(a - b) < e, `${a} e ${b}`);
const isle = (seed: number, climate = true) => { const w = new World(seed, true, 2); if (climate) w.climate = { force: CLIMATE, years: 0, told: false }; return w; };
/** O crescimento das plantas num ano sem secas nem farturas. */
const growth = (p: number) => 0.95 + 0.4 * Math.sin((p - 0.125) * 2 * Math.PI);

test('as duas versões da flora têm quatro e seis genes, e a primeira guarda-se como dantes', () => {
  assert.equal(genesOf(1), NF); assert.equal(genesOf(2), 6);
  const old = run(new World(31, true, true), 500), s = old.save();
  assert.deepEqual(Object.keys(s.flora!), ['rng', 'told', 'since']); assert.ok(s.trees.every((t) => t.genes!.length === 4));
  assert.equal(s.food.genes!.length, s.food.kind.filter((k) => k === BANANA).length * 4);
  const back = World.load(s); back.flora = true; assert.equal(back.floraVersion, 1); assert.equal(back.ng, 4); assert.equal(print(back), print(old));
  const fresh = run(isle(31), 500).save();
  assert.equal(fresh.flora!.version, 2); assert.ok(fresh.trees.every((t) => t.genes!.length === 6));
  assert.equal(fresh.food.genes!.length, fresh.food.kind.filter((k) => k === BANANA).length * 6);
  assert.throws(() => World.load({ ...fresh, flora: { ...fresh.flora!, version: 3 as never } }), /versão de flora/);
});
test('os primeiros quatro genes sorteiam-se como dantes', () => {
  const a = new Rng(4), b = new Rng(4); assert.deepEqual(wildFlora(a), wildFlora(b, 6).slice(0, 4));
  const c = new Rng(4); assert.equal(mutateFlora([0.5, 0.5, 0.5, 0.5], c).length, 4);
  for (let i = 0; i < 500; i++) { const g = mutateFlora([0, 1, 0.5, 0.999, 1, 0.999], c); assert.equal(g.length, 6); assert.ok(g.every((v) => v >= 0 && v <= 1) && g[F.epoch]! < 1); }
});
test('guardar a meio não muda o futuro, nem com clima e época, e observar também não', () => {
  for (const at of [900, YEAR + 50]) {
    const a = run(isle(32), at), b = World.load(JSON.parse(print(a))); b.flora = true;
    assert.equal(print(b), print(a)); run(a, 2500);
    for (let i = 0; i < 2500; i++) { b.step(); b.events.length = 0; if (i % 100 === 0) { b.save(); encodeFrame(b); b.notables(); if (b.creatures[0]) b.inspect(b.creatures[0].id); } }
    assert.equal(print(b), print(a));
  }
});
test('cada árvore dá-se melhor na sua temperatura, e a do meio não ganha às outras nos lados', () => {
  for (const warmth of [0, 0.25, 0.5, 0.75, 1]) {
    const best = Array.from({ length: 101 }, (_, i) => i / 100).reduce((a, b) => suits(b, warmth) > suits(a, warmth) ? b : a); near(best, warmth);
    assert.ok(suits(warmth, warmth) > suits(warmth > 0.5 ? warmth - 0.3 : warmth + 0.3, warmth));
  }
  assert.ok(suits(0.5, 0) < suits(0.1, 0) && suits(0.5, 1) < suits(0.9, 1)); near(suits(0.3, 0.7), suits(0.7, 0.3));
});
test('o gene do clima muda quem dá a fruta, não quanta há', () => {
  const w = isle(33), base = (dry: boolean) => w.trees.map((t) => (0.35 + w.terrain.fertility[tileAt(t.x, t.y)]!) * yieldOf(t.genes!, dry)), sum = (v: number[]) => v.reduce((a, b) => a + b, 0);
  for (const dry of [false, true]) {
    const b = base(dry), k = share(w.trees, (i) => b[i]!, (t) => t.x / W); near(sum(b), sum(b.map((v, i) => v * k * suits(w.trees[i]!.genes![F.clime]!, w.trees[i]!.x / W))), 1e-6);
    // O motor usa a mesma conta: tira-se a época e tem de dar o mesmo total.
    w.tick = 5000; const place = w['place'](dry); near(sum(b), sum(b.map((v, i) => v * place(w.trees[i]!) / inSeason(w.trees[i]!.genes![F.epoch]!, 5000 / YEAR))), 1e-6);
  }
  assert.equal(share([], () => 1, () => 0), 1);
});
test('sem lado frio e lado quente, ou com árvores que o não sentem, o gene do clima não faz nada', () => {
  for (const w of [isle(34, false), isle(34)]) { if (w.climate) w.numbTrees = true; w.tick = 100; const place = w['place'](false); for (const t of w.trees) near(place(t), inSeason(t.genes![F.epoch]!, 100 / YEAR)); }
});
test('a fruta de um ano é a mesma para todas as épocas, já a contar com o verão e o inverno, e junta-se à volta da época', () => {
  const N = 2000, sum = (f: (p: number) => number, a = 0, b = 1) => { let s = 0; for (let i = 0; i < N; i++) s += f(a + (i + 0.5) / N * (b - a)); return s / N * (b - a); };
  for (const e of [0, 0.125, 0.375, 0.6, 0.875, 0.99]) {
    const f = (p: number) => inSeason(e, p) * growth(p); near(sum(f), 0.95, 1e-6);
    assert.ok(sum(f, e - 0.25, e + 0.25) > 0.85 * 0.95); assert.ok(sum(f, e - 0.125, e + 0.125) > 0.58 * 0.95);
  }
  // Dá a volta: o fim do inverno está ao pé do princípio da primavera.
  near(inSeason(0.99, 0.01), inSeason(0.99, 1.01), 1e-9);
});
test('num ano inteiro cai a mesma fruta com épocas diferentes', () => {
  const fallen = (epoch: number) => {
    const w = new World(24, false, 2); w.spontaneous = false; for (let i = 0; i < 60; i++) w['sproutAnywhere'](); for (const t of w.trees) { t.genes = [0.5, 0.5, 0.5, 0, 0.5, epoch]; t.dies = Infinity; }
    let s = 0; const at = [0, 0, 0, 0]; w.addFood = (k) => { if (k === BANANA) { s++; at[w.season]!++; } }; for (let i = 0; i < YEAR; i++) { w.tick++; w['stepPlants'](); } return { s, at }; };
  const winter = fallen(0.875), summer = fallen(0.375); assert.ok(Math.abs(winter.s / summer.s - 1) < 0.05, `${winter.s} e ${summer.s}`);
  assert.ok(winter.at[3]! > winter.s * 0.55 && summer.at[1]! > summer.s * 0.6 && SEASON * 4 === YEAR);
});

const bunch = (at: number, n: number, wide = 0.1) => Array.from({ length: n }, (_, i) => (at + (i / n - 0.5) * wide + 1) % 1);
test('dois grupos só se veem com um vazio entre eles, e com gente que chegue de cada lado', () => {
  const two = splitOf([...bunch(0.2, 40), ...bunch(0.8, 60)], false)!; assert.deepEqual([two.a.n, two.b.n], [40, 60]); near(two.a.at, 0.2, 0.01); near(two.b.at, 0.8, 0.01);
  assert.equal(splitOf(bunch(0.5, 100, 1), false), null); assert.equal(splitOf([...bunch(0.2, 95), ...bunch(0.8, 5)], false), null);
  assert.equal(splitOf([...bunch(0.4, 50), ...bunch(0.6, 50)], false), null, 'um vazio estreito não chega'); assert.equal(splitOf(bunch(0.2, 19), false), null);
  // Uma ou outra árvore perdida no meio não apaga os grupos; muitas, sim.
  assert.ok(splitOf([...bunch(0.2, 50), 0.5, 0.52, ...bunch(0.8, 48)], false)); assert.equal(splitOf([...bunch(0.2, 50), ...bunch(0.5, 12, 0.5), ...bunch(0.8, 48)], false), null);
});
test('num gene que dá a volta são precisos dois vazios', () => {
  assert.equal(splitOf([...bunch(0.05, 50), ...bunch(0.95, 50)], true), null); assert.ok(splitOf([...bunch(0.06, 50), ...bunch(0.94, 50)], false));
  const s = splitOf([...bunch(0, 40), ...bunch(0.5, 60)], true)!; assert.deepEqual([s.a.n, s.b.n].sort(), [40, 60]);
  const zero = s.a.n === 40 ? s.a : s.b; assert.ok(Math.min(zero.at, 1 - zero.at) < 0.01); assert.equal(splitOf(bunch(0.4, 100, 0.5), true), null); assert.equal(splitOf(bunch(0.3, 100), true), null);
});
test('a notícia espera os anos todos, dá-se uma vez, e só volta se os grupos acabarem', () => {
  const s: Sort = { years: 0, told: false }, yes = splitOf([...bunch(0.2, 40), ...bunch(0.8, 60)], false), n = SORT.years, go = (v: typeof yes, k: number) => Array.from({ length: k }, () => watchSort(s, v));
  assert.ok(go(yes, n - 1).every((x) => !x)); assert.ok(go(null, 1).every((x) => !x)); assert.ok(go(yes, n - 1).every((x) => !x)); assert.deepEqual(go(yes, 3), [true, false, false]);
  go(null, 2); assert.ok(go(yes, n + 2).every((x) => !x)); go(null, n); assert.deepEqual(go(yes, n).slice(-1), [true]);
});
test('a crónica dá a notícia dos dois tipos, com nome e sem jurar que foi a ilha', () => {
  const w = isle(35), look = () => { w['lookForSorts'](); return w.events.splice(0).filter((e) => e.type === 'tipos'); };
  const set = (gene: number, a: number, b: number) => w.trees.forEach((t, i) => { const g = [...t.genes!]; g[gene] = i % 2 ? a : b; t.genes = g; });
  set(F.epoch, 0.5, 0.5); set(F.clime, 0.1, 0.9); const years = Array.from({ length: SORT.years + 3 }, look); assert.equal(years.flat().length, 1); const [cold] = years[SORT.years - 1]!;
  const text = narrate(cold!)!; assert.equal(text.title, 'Dois tipos de bananeira'); assert.match(text.text, /as Glaciais, que são \d+ e preferem terras mais frias, e as Tórridas, que são \d+ e preferem terras mais quentes/); assert.match(text.text, /acaso/);
  set(F.epoch, 0.375, 0.875); const [late] = Array.from({ length: SORT.years }, look).flat(); assert.match(narrate(late!)!.text, /as Caniculares, .* carregam a meio do verão, e as Invernais, .* a meio do inverno/);
  // Sem clima, o gene do clima só anda ao acaso: não se noticia.
  const mild = isle(35, false); mild.trees.forEach((t, i) => { const g = [...t.genes!]; g[F.clime] = i % 2 ? 0.1 : 0.9; g[F.epoch] = 0.5; t.genes = g; }); for (let i = 0; i < SORT.years + 2; i++) mild['lookForSorts'](); assert.ok(!mild.events.some((e) => e.type === 'tipos'));
});
test('dois grupos separados por um vazio nunca ficam com o mesmo nome', () => {
  for (const gene of [F.clime, F.epoch]) for (let a = 0; a < 1; a += 0.01) for (let b = a + SORT.gap; b <= 1; b += 0.01) assert.notEqual(sortName(gene, a), sortName(gene, b));
});
test('o princípio diz se as árvores têm clima e época', () => {
  const at = (tipos: number) => narrate({ tick: 0, type: 'princípio', data: { clima: 1, flora: 1, tipos } })!.text; assert.match(at(1), /época de dar fruta/); assert.doesNotMatch(at(0), /época/);
});
