import assert from 'node:assert/strict';
import { test } from 'node:test';
import { narrate } from '../src/chronicle.ts';
import { BANANA, DAY, RIPE_AT, SEASON, YEAR } from '../src/engine/config.ts';
import { F, pulpOf } from '../src/engine/flora.ts';
import { G, randomGenome } from '../src/engine/genome.ts';
import { CLOSER, CRY, elsewhere, exhale, FRESH, gnawed, ledTo, LOUD, pays, PRICE, quiet } from '../src/engine/outcry.ts';
import { spot } from '../src/engine/perfume.ts';
import { Rng } from '../src/engine/rng.ts';
import { World, type Tree } from '../src/engine/world.ts';
import { encodeLeaves } from '../src/frame.ts';

const go = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } return w; }, print = (w: World) => JSON.stringify(w.save()), sum = (f: Float32Array) => f.reduce((a, b) => a + b, 0);
const island = (seed = 7, astray = false) => { const w = new World(seed, true, 2); w.cryOut(astray); return w; };
const loud = (w: World, gene = 1) => { for (const t of w.trees) t.genes = [...t.genes!.slice(0, F.outcry), gene]; return w; };
const still = { angle: 0, force: 0 }, tree = (x: number, y: number): Tree => ({ x, y, dies: 1e9 });
/** Um bicho deste tamanho debaixo de uma árvore só dele, sem mais nada na ilha. */
function under(gene: number, astray = false) {
  const w = loud(island(3, astray), gene); w.spontaneous = false; w.creatures = []; w.nf = 0; const t = w.trees[0]!, g = randomGenome(new Rng(4)); g[G.size] = 1; g[G.diet] = 0; const c = w.spawn(g, t.x, t.y, null, 60);
  return { w, t, c, eat: () => w['browse'](c, w.leaves!, 0, 0, 0) };
}

test('só cheira a árvore que é roída e que tem o gene, e tanto mais quanto mais lhe tiram', () => {
  const none = under(0), some = under(0.5), all = under(1); for (const u of [none, some, all]) assert.ok(u.eat());
  assert.equal(none.t.cry, undefined); assert.equal(none.t.owes, undefined); assert.ok(some.t.cry! > 0); assert.ok(Math.abs(all.t.cry! / some.t.cry! - 2) < 0.01); assert.ok(all.w.trees.slice(1).every((t) => !t.cry && !t.owes));
  const torn = (1 - all.t.leaves!) * 15; assert.ok(Math.abs(all.t.cry! - torn) < 1e-9); assert.ok(Math.abs(all.t.owes! - PRICE * torn) < 1e-9);
  const was = all.t.cry!; exhale(all.w.outcry!, all.w.trees, still, 20, 1, false); assert.ok(Math.abs(all.w.outcry!.air[spot(CRY, all.t.x, all.t.y)]! - LOUD * was) < 1e-5); assert.equal(all.t.cry, 0); assert.equal(all.t.cried, 20);
});
test('o cheiro anda com o vento e enfraquece', () => {
  const o = quiet(), t = tree(1010, 710); gnawed(t, 1, 1); exhale(o, [t], still, 20, 1, false); const first = sum(o.air); exhale(o, [t], still, 40, 1, false); assert.ok(Math.abs(sum(o.air) / first - Math.exp(-CRY.gust / CRY.linger)) < 1e-4);
  for (let i = 0; i < 10; i++) exhale(o, [t], { angle: 0, force: 1 }, 60, 1, false); assert.ok(o.air[spot(CRY, 1010 + 440, 710)]! > o.air[spot(CRY, 1010, 710)]!);
});
test('o preço é fruta que não nasce, e só depois de se dever uma inteira', () => {
  const t = tree(0, 0); gnawed(t, 1, 1); assert.equal(pays(t, 1), false); gnawed(t, 1, 1); assert.equal(pays(t, 1), true); assert.ok(Math.abs(t.owes!) < 1e-9); assert.equal(pays(t, 1), false); assert.equal(pays(tree(0, 0), 0.5), false);
  const fruit = (owes: number) => { const w = loud(island(3)); w.nf = 0; w.creatures = []; w.spontaneous = false; w.trees = w.trees.slice(0, 1); w['sproutAnywhere'] = () => {}; if (owes) w.trees[0]!.owes = owes; for (let i = 0; i < 2000; i++) w['stepPlants'](); let n = 0; for (let i = 0; i < w.nf; i++) if (w.fk[i] === BANANA) n++; return [n, owes - (w.trees[0]!.owes ?? 0)] as const; };
  assert.ok(fruit(0)[0] > 3); const [n, paid] = fruit(1000), size = pulpOf(island(3).trees[0]!.genes![F.pulp]!); assert.equal(n, 0); assert.ok(paid > 3 * size && Math.abs(paid / size - Math.round(paid / size)) < 1e-6);
});
test('no lugar do cheiro da fruta sente-se o da folha roída, e o lado de onde sopra', () => {
  const w = island(5), c = w.spawn(randomGenome(new Rng(1)), 1000, 700, null, 50); w.air!.fruit.fill(5); w['scentOnWind'](c, w.air!); assert.equal(w.waftage[0], 0); assert.equal(Math.abs(w.waftage[1]), 0);
  w.outcry!.air.fill(1); c.a = w.wind.angle + Math.PI / 2; w['scentOnWind'](c, w.air!); assert.ok(w.waftage[0] > 0.9); assert.ok(w.waftage[1] > 0.85); c.a = w.wind.angle - Math.PI / 2; w['scentOnWind'](c, w.air!); assert.ok(w.waftage[1] < -0.85);
  assert.ok(w.inspect(c.id)!.torn! > 0.9); const plain = new World(5, true, 2); plain.gale(); const p = plain.spawn(randomGenome(new Rng(1)), 1000, 700, null, 50); assert.equal(plain.inspect(p.id)!.torn, null);
});
test('na experiência o cheiro é o mesmo e custa o mesmo, mas sai de outra árvore, sem gastar a sorte da ilha', () => {
  const here = under(1), there = under(1, true), rng = [...there.w.rng.s], flora = [...there.w['floraRng'].s]; here.eat(); there.eat(); assert.equal(there.t.cry, here.t.cry); assert.equal(there.t.owes, here.t.owes);
  for (const u of [here, there]) exhale(u.w.outcry!, u.w.trees, still, 20, u.w.seed, u.w.outcryAstray); assert.ok(Math.abs(sum(here.w.outcry!.air) - sum(there.w.outcry!.air)) < 1e-6); assert.equal(there.w.outcry!.air[spot(CRY, there.t.x, there.t.y)], 0); assert.deepEqual([[...there.w.rng.s], [...there.w['floraRng'].s]], [rng, flora]);
  const all = there.w.trees, to = all.map((_, i) => elsewhere(all, i, 3, 50)); assert.ok(to.every((t, i) => t !== all[i])); assert.ok(new Set(to).size > all.length / 3); assert.deepEqual(all.map((_, i) => elsewhere(all, i, 3, DAY - 1)), to); assert.notDeepEqual(all.map((_, i) => elsewhere(all, i, 3, DAY)), to); const alone = [tree(1, 1)]; assert.equal(elsewhere(alone, 0, 1, 1), alone[0]);
});
test('o gene começa a zero em todas, muda nas filhas, e os lugares dos outros ficam vazios', () => {
  const w = island(); assert.equal(w.ng, 9); assert.ok(w.leaves && w.air); assert.ok(w.trees.every((t) => t.genes!.length === 9 && t.genes![F.outcry] === 0)); go(w, YEAR);
  assert.ok(w.trees.some((t) => t.genes![F.outcry]! > 0)); assert.ok(w.trees.every((t) => t.genes!.length === 9 && t.genes![F.perfume] === 0 && t.genes![F.flavour] === 0)); assert.throws(() => new World(3, true, 1).cryOut()); assert.throws(() => new World(3).cryOut());
});
test('junta-se com o perfume e com os sabores, por qualquer ordem, e pode ligar-se numa ilha já viva', () => {
  const on = { p: (w: World) => w.scented(), s: (w: World) => w.savour(), c: (w: World) => w.cryOut() };
  for (const order of ['psc', 'pcs', 'spc', 'scp', 'cps', 'csp', 'pc', 'cp', 'sc', 'cs'] as const) {
    const w = go(new World(7, true, 2), 300); for (const k of order) on[k as 'p' | 's' | 'c'](w); assert.equal(w.ng, 9, order); assert.ok(w.trees.every((t) => t.genes!.length === 9 && t.genes![F.outcry] === 0), order); if (order.includes('s')) assert.ok(w.trees.every((t) => t.genes![F.flavour] === t.genes![F.hue]), order);
    loud(w); go(w, 400); const b = World.load(JSON.parse(print(w))); assert.equal(print(b), print(w)); go(b, 300); go(w, 300); assert.equal(print(b), print(w), order);
  }
});
test('a regra guarda-se, guardar ou observar a meio não muda o futuro', () => {
  const w = go(loud(island()), SEASON + 137); assert.ok(sum(w.outcry!.air) > 0); assert.ok(w.trees.some((t) => t.cried !== undefined)); const b = World.load(JSON.parse(print(w))); assert.equal(print(b), print(w));
  go(w, SEASON); for (let i = 0; i < SEASON; i++) { b.step(); b.events.length = 0; if (i % 97 === 0) for (const c of b.creatures.slice(0, 5)) b.inspect(c.id); } assert.equal(print(b), print(w));
});
test('sem a regra não fica rasto, e com ela, enquanto o gene for zero, ninguém larga nem paga nada', () => {
  const w = new World(12, true, 2); w.leaf(); w.gale(); go(w, 3000); const s = w.save(); assert.ok(!('outcry' in s)); assert.ok(s.trees.every((t) => t.genes!.length === 6 && !('cry' in t) && !('owes' in t) && !('cried' in t))); assert.ok(!('cheiram' in encodeLeaves(w)));
  const a = new World(12, true, 2), b = new World(12, true, 2); a.leaf(); a.gale(); b.cryOut(); assert.deepEqual([[...a.rng.s], [...a['floraRng'].s], a.leaves!.rng], [[...b.rng.s], [...b['floraRng'].s], b.leaves!.rng]);
  const q = under(0); q.eat(); exhale(q.w.outcry!, q.w.trees, still, 20, 1, false); assert.equal(sum(q.w.outcry!.air), 0);
  const told = (socorro: number) => narrate({ tick: 0, type: 'princípio', data: { socorro } })!.text; assert.match(told(1), /largar cheiro/); assert.doesNotMatch(told(0), /largar cheiro/);
});
test('vê-se quais as árvores que largaram cheiro há pouco', () => {
  const u = under(1); u.eat(); u.w.tick = 20; exhale(u.w.outcry!, u.w.trees, still, 20, 1, false); assert.deepEqual(encodeLeaves(u.w).cheiram, [0]); u.w.tick = 200; assert.deepEqual(encodeLeaves(u.w).cheiram, []);
});
test('só é notícia quem cheirou sem ver, ficou bem mais perto da árvore, e matou quem a tinha roído', () => {
  const o = quiet(), c = { id: 1, x: 100, y: 0 }; assert.equal(ledTo(o, c, 2, 50), false); o.smelt.set(1, [1, 0, 100 + CLOSER + 1, 0]); assert.equal(ledTo(o, c, 2, 50), false); o.bit.set(2, [2, 0, 90, 0]); assert.equal(ledTo(o, c, 2, 50), true); assert.equal(ledTo(o, c, 3, 50), false);
  assert.equal(ledTo(o, c, 2, FRESH + 1), false); assert.equal(ledTo(o, { ...c, x: 100 + CLOSER }, 2, 50), false);
  const w = island(5), prey = w.spawn(randomGenome(new Rng(1)), 1000, 700, null, 50), g = randomGenome(new Rng(2)); g[G.diet] = 1; const hunter = w.spawn(g, 1000, 700, null, 50); w.events.length = 0; w.tick = 10; w.outcry!.smelt.set(hunter.id, [hunter.id, 1, 1300, 700]); w.outcry!.bit.set(prey.id, [prey.id, 1, 1000, 700]);
  w['lookForRescue'](hunter, prey, w.outcry!); assert.equal(w.events.length, 0); prey.health = 0; w['lookForRescue'](hunter, prey, w.outcry!); const e = w.events.find((x) => x.type === 'socorro')!; assert.match(narrate(e)!.text, /cheirou folha roída.*não via ninguém.*só com uma caçada não sei/); assert.ok(w.outcry!.told); assert.equal(w.outcry!.smelt.size, 0);
});
test('a fruta de uma árvore leva os genes todos para as filhas', () => {
  const w = loud(island()); w.nf = 0; w.addFood(BANANA, 1000, 700, 0, w.tick - RIPE_AT, w.trees[0]!.genes); assert.equal(w['fruitGenes'](0)[F.outcry], 1);
});
