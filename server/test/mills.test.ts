import assert from 'node:assert/strict';
import { test } from 'node:test';
import { narrate } from '../src/chronicle.ts';
import { TILE, TW, YEAR } from '../src/engine/config.ts';
import { decodeGenome, encodeGenome, G, GENOME_LEN, NG, NH, NI } from '../src/engine/genome.ts';
import { BLUNT, dulled, gritty, MILL_KEEP } from '../src/engine/mills.ts';
import { feeds, torn } from '../src/engine/tussock.ts';
import { World, type Creature } from '../src/engine/world.ts';
import { bodyOf } from '../src/glossary.ts';
import { TRAITS } from '../src/inventions.ts';
import { welcome } from '../src/newcomers.ts';

const print = (w: World): string => JSON.stringify(w.save()), run = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } return w; }, near = (a: number, b: number, e = 1e-9) => assert.ok(Math.abs(a - b) <= e, `${a} e ${b}`);
/** Uma ilha com erva rija e mais nada, e um bicho parado no meio de um prado. */
function lone(mills: number, o: { tough?: number; numb?: boolean; on?: boolean } = {}): { w: World; c: Creature; at: number } {
  const w = new World(3, false, 2); w.spontaneous = false; w.pasture(); w.trees = []; w.treesRev++; w.nf = 0; w.bristle(); w.tussock!.tough.fill(o.tough ?? 0); if (o.on !== false) w.grind(o.numb);
  const cap = w.lawnCaps(), at = w.terrain.land.find((i) => cap[i]! > 0.5)!, g = new Float32Array(GENOME_LEN); g[G.size] = 0.9; g[G.mill] = mills; return { w, at, c: w.spawn(g, (at % TW + 0.5) * TILE, (Math.floor(at / TW) + 0.5) * TILE, null, 20) };
}
/** O que arranca num instante, e a energia que tira disso. */
const eats = (...a: Parameters<typeof lone>): [number, number] => { const { w, c, at } = lone(...a), had = w.grass!.lawn[at]!, e = c.energy; w['graze'](c, w.grass!, 0, 0, 0); return [had - w.grass!.lawn[at]!, c.energy - e]; };

test('a quem mói a erva rija parece mais tenra, e em erva tenra as mós não servem de nada', () => {
  assert.equal(gritty(0), 1); near(gritty(1), 0.1); near(gritty(0.1) / gritty(0), gritty(1) / gritty(0.9)); const soft = eats(0), hard = eats(0, { tough: 0.8 }), mill = eats(0.5, { tough: 0.8 });
  assert.deepEqual(eats(1), soft); assert.ok(hard[0] < mill[0] && mill[0] < soft[0] && hard[1] < mill[1] && mill[1] < soft[1]); const left = 0.8 * gritty(0.5); near(mill[0] / soft[0], torn(left), 1e-3); near(mill[1] / soft[1], torn(left) * feeds(left), 1e-3);
  assert.deepEqual(eats(0.5, { tough: 0.8, numb: true }), hard); assert.deepEqual(eats(0, { tough: 0.8, on: false }), hard);
});
test('pagam-se todos os dias e na dentada, sirvam ou não', () => {
  const plain = lone(0).c, { w, c } = lone(1), cut = lone(1, { numb: true }).c; near(c.upkeep, plain.upkeep * (1 + MILL_KEEP)); assert.equal(cut.upkeep, c.upkeep); assert.equal(cut.gritty, 1); assert.equal(dulled(0), 1); near(dulled(1), 1 - BLUNT);
  assert.deepEqual(Object.keys(w.inspect(c.id)!.mills!), ['gene', 'feels', 'upkeep', 'bite']);
  const hurt = (mills: number) => { const { w, c } = lone(mills); c.genome[G.diet] = 1; c.genome[NG + NI * NH + 2 * (NH + 1) + NH] = 3; w['derive'](c); c.a = 0; const o = w.spawn(new Float32Array(GENOME_LEN), c.x + 8, c.y, null, 60); w.tick++; w['index'](); w['live'](c); return 1 - o.health; }; assert.ok(hurt(0) > 0); near(hurt(1) / hurt(0), 1 - BLUNT, 1e-6);
});
test('desligadas não deixam rasto, ligá-las não gasta a sorte da ilha, e pedem erva rija', () => {
  const w = new World(12, true, 2); w.pasture(); w.bristle(); run(w, 2000); assert.doesNotMatch(print(w), /"mills"|"gritty"/); assert.ok(w.creatures.every((c) => c.genome[G.mill] === 0)); assert.equal(w.inspect(w.creatures[0]!.id)!.mills, null); const trait = TRAITS.find((t) => t.key === 'mós')!; assert.ok(!trait.on(w));
  const was = print(w), dice = [...w.rng.s], n = bodyOf(w, w.creatures[0]!.genome).length; w.grind(); assert.deepEqual([...w.rng.s], dice); assert.equal(print(w).replace('"mills":{"told":false},', ''), was); assert.equal(bodyOf(w, w.creatures[0]!.genome).length, n + 1); assert.ok(trait.on(w));
  assert.throws(() => new World(9, true, 2).grind(), /erva/); const old = new World(9, true, 2); old.pasture(); assert.deepEqual(welcome(old, ['mos']), ['mos']); assert.ok(old.tussock && old.mills); assert.deepEqual(welcome(old, ['mos']), []);
  const g = w.creatures[0]!.genome.slice(); g[G.mill] = 0.4; near(decodeGenome(encodeGenome(g))[G.mill]!, 0.4, 1e-6);
});
test('o gene muda com as crias, também com a ligação cortada, e gravar e retomar dá o mesmo', () => {
  for (const numb of [false, true]) { const w = new World(11, true, 2); w.pasture(); w.bristle(); w.grind(numb); run(w, YEAR / 2); assert.ok(w.creatures.some((c) => c.genome[G.mill]! > 0)); assert.equal(w.creatures.some((c) => c.gritty < 1), !numb); }
  const a = new World(11, true, 2); a.pasture(); a.bristle(); a.tussock!.tough.fill(0.5); a.grind(); run(a, YEAR / 4 + 137); const b = World.load(JSON.parse(print(a))); assert.equal(print(b), print(a)); assert.deepEqual(b.creatures.map((c) => [c.gritty, c.upkeep]), a.creatures.map((c) => [c.gritty, c.upkeep])); assert.equal(print(run(b, 900)), print(run(a, 900)));
});
test('a primeira espécie com mós é notícia uma vez', () => {
  const w = new World(12, true, 2); w.pasture(); w.bristle(); w.grind(); run(w, 200); const s = w.species.get(w.creatures[0]!.species)!; s.recognised = true; for (const c of w.creatures) c.species = s.id;
  const news: string[] = [], look = () => { w['lookForMolars'](w.mills!); for (const e of w.events) if (e.type === 'mós') news.push(narrate(e)!.text); w.events.length = 0; };
  look(); assert.equal(news.length, 0); for (const c of w.creatures) c.genome[G.mill] = 0.5; look(); look(); assert.equal(news.length, 1); assert.match(news[0]!, /em média 0,50.*parece-lhes ter 32%/); assert.ok(w.mills!.told);
});
