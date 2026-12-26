import assert from 'node:assert/strict';
import { test } from 'node:test';
import { narrate } from '../src/chronicle.ts';
import { BANANA, DAY, SEASON, TILE, TW, YEAR } from '../src/engine/config.ts';
import { F } from '../src/engine/flora.ts';
import { adrift, blocks, catches, foliage, FREEZING, frosted, fruitless, lightOn, REACH, shades, spend, type Shaded } from '../src/engine/light.ts';
import { World, type Tree } from '../src/engine/world.ts';
import { encodeLight, LIGHT, lightStats } from '../src/frame.ts';

const go = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } return w; }, print = (w: World) => JSON.stringify(w.save());
const near = (a: number, b: number, e = 1e-9) => assert.ok(Math.abs(a - b) <= e, `${a} e ${b}`), at = (x: number, tall = 0.5, crown = 0.5, y = 500): Shaded => ({ x, y, tall, crown });

test('sem a regra não fica rasto; ligá-la não gasta a sorte da ilha e traz o que lhe faz falta', () => {
  const w = go(new World(12, true, 2), 3000); assert.doesNotMatch(print(w), /"thicket"|"crown"|"tall"/); assert.equal(encodeLight(w), null); assert.equal(w.ledger(0), null); assert.deepEqual(lightStats(w), { tronco: null, densa: null, emFruta: null });
  const a = new World(12), b = new World(12); b.crowd(); assert.deepEqual(a.rng.s, b.rng.s); assert.ok(b.climate && b.air && b.flora); assert.equal(b.floraVersion, 2); assert.ok(b.trees.every((t) => t.genes!.length === 6 && t.tall === 0.5 && t.crown === 0.5));
});
test('uma vizinha mais alta, mais densa ou mais perto tapa mais, e nunca há um degrau', () => {
  assert.ok(shades(50, 0.5, 0.3) > shades(50, 0.5, 0) && shades(50, 0.5, 0) > shades(50, 0.5, -0.3)); assert.ok(shades(50, 0.9, 0) > shades(50, 0.2, 0)); assert.ok(shades(45, 0.5, 0) > shades(80, 0.5, 0)); assert.equal(shades(REACH, 1, 1), 0); assert.equal(shades(50, 0, 1), 0);
  for (let k = -100; k < 100; k++) assert.ok(Math.abs(shades(50, 1, k / 100) - shades(50, 1, (k + 1) / 100)) < 0.01);
});
test('a luz de cada uma é a que as vizinhas deixam, e longe ninguém tapa ninguém', () => {
  const [low, high] = lightOn([at(500, 0.2), at(550, 0.8)]); assert.ok(low! < high! && high! < 1); near(low!, 1 - shades(50, 0.5, 0.6)); near(high!, 1 - shades(50, 0.5, -0.6));
  assert.deepEqual([...lightOn([at(500), at(500 + REACH)])], [1, 1]); assert.deepEqual([...lightOn([])], []);
  // Três seguidas, em qualquer ordem da lista: a conta é a mesma.
  const row = [at(500, 0.3), at(560, 0.6), at(600, 0.9)], ahead = [...lightOn(row)], back = [...lightOn([...row].reverse())].reverse(); ahead.forEach((v, i) => near(v, back[i]!));
});
test('no controlo há a mesma sombra, mas ser alta não livra ninguém dela', () => {
  const w = new World(9, true, 2); w.crowd(); go(w, 20); w.trees.forEach((t, i) => { t.tall = (i * 37 % 100) / 100; });
  const real = lightOn(w.trees), swapped = lightOn(w.trees, true); assert.deepEqual([...real].sort(), [...swapped].sort()); assert.notDeepEqual([...real], [...swapped]);
  const link = (lit: Float64Array) => { const n = lit.length, mt = w.trees.reduce((s, t) => s + t.tall!, 0) / n, ml = lit.reduce((a, b) => a + b, 0) / n; let c = 0, a = 0, b = 0; w.trees.forEach((t, i) => { c += (t.tall! - mt) * (lit[i]! - ml); a += (t.tall! - mt) ** 2; b += (lit[i]! - ml) ** 2; }); return c / Math.sqrt(a * b); };
  assert.ok(link(real) > 0.5, `${link(real)}`); assert.ok(Math.abs(link(swapped)) < 0.25, `${link(swapped)}`);
  // A sombra que calha a cada uma só muda quando muda a de quem lha dá: as outras árvores nascerem ou morrerem não baralha tudo.
  const fewer = lightOn(w.trees.slice(1), true); let same = 0; fewer.forEach((v, i) => { if (Math.abs(v - swapped[i + 1]!) < 1e-9) same++; }); assert.ok(same > fewer.length * 0.8, `${same}`);
});
test('o tronco e a copa pagam-se, a copa mais na seca, e o que falta não se deve', () => {
  const s = spend(0.5, 0.5, 1, false); near(s.caught, 1); near(s.caught - s.trunk - s.crown, s.left); assert.ok(spend(0.8, 0.5, 1, false).left < s.left); assert.ok(spend(0.5, 0.5, 1, true).left < s.left); near(spend(0.5, 0, 1, true).crown, 0);
  assert.equal(spend(1, 1, 0.1, true).left, 0); assert.ok(blocks(1) < 1); near(catches(0.5), 1); near(foliage(0.5), 1); assert.equal(catches(0), 0);
});
test('sem polpa não há fruta, só sementes leves; com ela a meio, só fruta', () => { assert.equal(adrift(0), 1); assert.equal(adrift(0.5), 0); assert.equal(adrift(1), 0); assert.ok(fruitless([0, 0.5, 0.5, 0.5])); assert.ok(!fruitless([0.2, 0.5, 0.5, 0.5])); });
test('só gela abaixo do limite, e a casca grossa protege', () => { assert.equal(frosted(FREEZING, 0), 0); assert.equal(frosted(0, 0), 0); assert.ok(frosted(-1.5, 0) > frosted(-1.5, 0.5) && frosted(-1.5, 0.5) > frosted(-1.5, 1) && frosted(-1.5, 1) > 0); assert.ok(frosted(-2, 0.5) > frosted(-1.2, 0.5)); });

/** Uma ilha sem bichos, com fruta verde de casca fina e grossa no mais a oeste e a leste que há. */
function pantry(tick: number) {
  const w = new World(3, false, 2); w.spontaneous = false; w.crowd(); w.trees = []; w.treesRev++; w.tick = tick; const land = [...w.terrain.land].sort((a, b) => a % TW - b % TW || a - b), spot = (t: number) => [(t % TW + 0.5) * TILE, (Math.floor(t / TW) + 0.5) * TILE] as const;
  const put = (t: number, husk: number, kind: number) => { const [x, y] = spot(t); for (let i = 0; i < 100; i++) w.addFood(BANANA, x, y, kind, tick, [0.5, husk, 0.5, 0.5, 0.5, 0.5]); }; put(land[20]!, 0.1, 1); put(land[20]!, 0.9, 2); put(land.at(-20)!, 0.1, 3);
  const left = () => { const n = [0, 0, 0, 0]; for (let i = 0; i < w.nf; i++) if (w.fk[i] === BANANA) n[w.fv[i]!]!++; return n.slice(1); }; return { w, left };
}
test('uma noite de inverno estraga fruta a oeste, mais a de casca fina; a leste e no verão ao meio-dia não', () => {
  const winter = pantry(SEASON * 3 + DAY * 0.75); go(winter.w, DAY / 2); const [thin, thick, east] = winter.left(); assert.ok(thin! < thick! && thick! <= 100, `${thin} ${thick}`); assert.ok(thin! < 60); assert.equal(east, 100); assert.equal(winter.w.frozen, 200 - thin! - thick!);
  const noon = pantry(SEASON + DAY * 0.4); go(noon.w, DAY / 5); assert.deepEqual(noon.left(), [100, 100, 100]);
});
test('uma árvore ao sol dá mais fruta do que a mesma à sombra de uma mais alta', () => {
  const w = new World(3, false, 2); w.crowd(); const g = [0.5, 0.5, 0.5, 0.5, 0.5, 0.5], put = (x: number, tall: number): Tree => ({ x, y: 700, dies: 1e9, genes: g, tall, crown: 0.6 });
  w.trees = [put(1000, 0.5)]; w.treesRev++; const alone = w.ledger(0)!; w.trees.push(put(1050, 0.9)); w.treesRev++; const under = w.ledger(0)!; assert.ok(under.fruit < alone.fruit && under.light < 1); near(alone.light, 1); assert.equal(under.seeds, 0);
});
test('a filha sai à mãe na altura e na copa, venha a semente por onde vier', () => {
  const w = new World(3, false, 2); w.crowd(); w.trees = []; const t = [...w.terrain.land].find((i) => w.terrain.fertility[i]! > 0.6)!, g = [0.5, 0.5, 0.5, 0.5, 0.5, 0.5]; let tall = 0, crown = 0;
  for (let i = 0; i < 200; i++) { w.trees = []; assert.ok(w.sprout((t % TW + 0.5) * TILE, (Math.floor(t / TW) + 0.5) * TILE, g, 0.8, 0.2)); tall += w.trees[0]!.tall!; crown += w.trees[0]!.crown!; } near(tall / 200, 0.8, 0.04); near(crown / 200, 0.2, 0.04);
});
test('no primeiro ano a fruta não foge muito da de sempre', () => {
  const made = (rule: boolean) => { let n = 0; for (const seed of [21, 22]) { const w = new World(seed, true, 2); w.climate = { force: 0.6, years: 0, told: false }; w.gale(); if (rule) w.crowd(); const add = w.addFood; w.addFood = function (kind, ...rest) { if (kind === BANANA) n++; return add.call(this, kind, ...rest); }; go(w, YEAR); n -= w.frozen; } return n; };
  const ratio = made(true) / made(false); assert.ok(ratio > 0.8 && ratio < 1.6, `${ratio}`);
});
test('a regra guarda-se, com e sem folhas, e observar a meio não muda o futuro', () => {
  for (const leafy of [false, true]) {
    const w = new World(7, true, 2); if (leafy) w.leaf(); w.crowd(); w.pasture(); w.swallow(); go(w, SEASON + 137); assert.ok(w.trees.some((t) => t.crown !== 0.5 && t.tall !== 0.5)); assert.equal(encodeLight(w)!.length, w.trees.length * LIGHT);
    const b = World.load(JSON.parse(print(w))); assert.equal(print(b), print(w)); go(w, SEASON); for (let i = 0; i < SEASON; i++) { b.step(); b.events.length = 0; if (i % 97 === 0) { b.ledger(0); encodeLight(b); lightStats(b); } } assert.equal(print(b), print(w));
  }
});
test('a crónica abre com a luz, e conta uma só vez quando há muitas árvores sem fruta', () => {
  const told = (luz: number) => narrate({ tick: 0, type: 'princípio', data: { luz } })!.text; assert.match(told(1), /disputam a luz/); assert.doesNotMatch(told(0), /disputam a luz/);
  assert.match(narrate({ tick: 9, type: 'sem fruta', data: { quantas: 40, total: 180, altura: 61, media: 50 } })!.text, /180 árvores.*40 já quase.*mais altas/);
  const w = new World(5, true, 2); w.crowd(); w.trees.forEach((t, i) => { if (i % 3 === 0) t.genes = t.genes!.map((v, k) => k === F.pulp ? 0 : v); }); w.tick = YEAR - 1; const news: string[] = []; for (let i = 0; i < 2; i++) { w.step(); news.push(...w.events.map((e) => e.type)); w.events.length = 0; w.tick = YEAR * 2 - 1; } assert.equal(news.filter((t) => t === 'sem fruta').length, 1);
});
