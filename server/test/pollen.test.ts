import assert from 'node:assert/strict';
import { test } from 'node:test';
import { narrate } from '../src/chronicle.ts';
import { TILE, TW, YEAR } from '../src/engine/config.ts';
import { F, type Flora } from '../src/engine/flora.ts';
import type { BugGenes } from '../src/engine/insects.ts';
import { ALIKE, asunder, draw, kinOf, type Kin } from '../src/engine/pollen.ts';
import { World } from '../src/engine/world.ts';
import { welcome } from '../src/newcomers.ts';

const print = (w: World): string => JSON.stringify(w.save()), run = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } return w; };
const HERS: Flora = [0.5, 0.5, 0.5, 0.5, 0.5, 0.5], HIS: Flora = [0.6, 0.4, 0.6, 0.6, 0.4, 0.52];
/** Uma ilha sem bichos, com árvores nos sítios pedidos e um enxame de néctar em cima da primeira. */
function grove(genes: Flora[], numb = false, gap = 60, bugs = true) {
  const w = new World(3, false, 2); w.spontaneous = false; w.pollinate(numb); w.nf = 0; const at = w.terrain.land.find((i) => [0, 3, 6].every((k) => w.terrain.fertility[i + k]! > 0.5))!, x = (at % TW + 0.5) * TILE, y = (Math.floor(at / TW) + 0.5) * TILE;
  w.trees = genes.map((g, i) => ({ x: x + i * gap, y, dies: 1e9, genes: g })); w.treesRev++; w.insects!.swarms = bugs ? [{ id: 9, x, y, size: 50, honey: 0, born: 0, genes: [0, 0, 0.5, 0] as BugGenes }] : []; for (const t of w.trees) t.bees = bugs ? 0.55 : 0;
  w.tick = YEAR / 2; const sires = (n = 3000) => { let k = 0; for (let i = 0; i < n; i++) if (w['sire'](w.trees[0]!)!.pa) k++; return k / n; }; return { w, sires, x, y };
}

test('tirar à sorte pelo peso, e a distância entre genes dá a volta nos que a dão', () => {
  assert.equal(draw([], 0.5), -1); assert.equal(draw([0, 0], 0.5), -1); assert.equal(draw([1, 3], 0.2), 0); assert.equal(draw([1, 3], 0.3), 1); assert.equal(draw([1, 0], 0.9999999), 0);
  const a = [0.5, 0.5, 0.5, 0.05, 0.5, 0.5], b = [0.5, 0.5, 0.5, 0.95, 0.5, 0.5]; assert.ok(Math.abs(asunder(a, b) - 0.1 / Math.sqrt(6)) < 1e-9); assert.equal(asunder(a, a), 0); assert.ok(asunder(HERS, HIS) < ALIKE);
});
test('sem enxames, sem vizinha, fora de época ou com genes longe de mais, a semente é só da mãe', () => {
  assert.equal(grove([HERS, HIS], false, 60, false).sires(), 0); assert.equal(grove([HERS]).sires(), 0); assert.equal(grove([HERS, HIS], false, 140).sires(), 0, 'fora do alcance do enxame');
  assert.equal(grove([HERS, [1, 0, 1, 0, 0.5, 0.5]]).sires(), 0);
  const same = grove([HERS, HIS]).sires(), apartInTime = grove([HERS, HIS.map((v, i) => i === F.epoch ? 0 : v)]).sires(); assert.ok(same > 0.15 && same < 0.55, `${same}`); assert.ok(apartInTime < same / 5, `${apartInTime}`);
});
test('a fruta é da mãe, e a semente tem cada gene de um dos dois, sempre a mesma', () => {
  const { w } = grove([HERS, HIS]); while (!w['bred'][w.nf - 1]?.pa) w['bear'](w.trees[0]!, 1);
  const i = w.nf - 1; assert.deepEqual(w['fruitGenes'](i), [...HERS]); const seed = w['motherOf'](i), again = w['motherOf'](i); assert.deepEqual(seed, again); seed[0]!.forEach((v, k) => assert.ok(v === HERS[k] || v === HIS[k])); assert.equal(seed[3]!.length, 4); assert.deepEqual(seed[3], kinOf(w['bred'][i]!));
  const from = [0, 0, 0, 0, 0, 0]; for (let n = 0; n < 2000; n++) w['cross'](HERS, undefined, undefined, w['bred'][i], n, 5, 7)[0]!.forEach((v, k) => { if (v === HIS[k]) from[k]!++; }); assert.ok(from.every((v) => v > 900 && v < 1100), `${from}`);
});
test('no braço de comparação gasta-se a mesma sorte, e o pai é a própria mãe', () => {
  const a = grove([HERS, HIS]), b = grove([HERS, HIS], true); assert.equal(a.sires(), b.sires()); assert.deepEqual(a.w.pollen!.rng, b.w.pollen!.rng); assert.deepEqual(a.w.pollen!.year, b.w.pollen!.year);
  while (!b.w['bred'][b.w.nf - 1]?.pa) b.w['bear'](b.w.trees[0]!, 1); assert.deepEqual(b.w['motherOf'](b.w.nf - 1)[0], [...HERS]);
});
test('a árvore que nasce sabe de quem é, e a primeira com pai é notícia uma vez', () => {
  const { w, x, y } = grove([HERS, HIS]); w.events.length = 0; const plant = (kin: Kin) => { w.trees = []; assert.ok(w.sprout(x, y, HERS, undefined, undefined, kin)); assert.deepEqual(w.trees[0]!.kin, kin); };
  plant([1, 2]); assert.equal(w.events.length, 0); plant([0, 0, 30, 40]); plant([0, 0, 30, 40]);
  const news = w.events.filter((e) => e.type === 'pólen'); assert.equal(news.length, 1); assert.match(narrate(news[0]!)!.text, /a 50 passos/); assert.deepEqual(w.pollen!.year.slice(3), [3, 2]);
});
test('desligada não fica rasto; ligar não gasta a sorte da ilha; gravar e retomar dá o mesmo, também com sementes na barriga e fruta enterrada', () => {
  const plain = new World(6, true, 2); plain.hive(); run(plain, 300); assert.doesNotMatch(print(plain), /"pollen"|"kin"|"bred"/);
  const a = new World(11, true, 2); a.gale(); a.hive(); a.leaf(); a.crowd(); a.swallow(); a.hoard(); const dice = a.rng.s.join() + a['floraRng'].s.join(); a.pollinate(); assert.equal(a.rng.s.join() + a['floraRng'].s.join(), dice);
  run(a, YEAR / 4 + 137); assert.ok(a.pollen!.year[2] > 0 && a.pollen!.year[4] > 0, `${a.pollen!.year}`); const b = World.load(JSON.parse(print(a))); assert.equal(print(b), print(a)); assert.equal(print(run(b, 900)), print(run(a, 900)));
});
test('entra num mundo já vivo, e uma regra que traga genes depois dela alarga também os pais', () => {
  const w = run(new World(9, true, 2), 60); assert.deepEqual(welcome(w, ['polen']), ['polen']); assert.ok(w.insects && w.pollen); assert.throws(() => new World(6, true, 1).pollinate());
  run(w, 1500); assert.ok(w['bred'].some((b) => b?.pa)); w.savour(); w.seep(); for (const b of w['bred']) for (const p of [b?.ma, b?.pa]) if (p) { assert.equal(p.genes.length, w.ng); assert.equal(p.genes[F.flavour], p.genes[F.hue]); }
  assert.equal(print(World.load(JSON.parse(print(w)))), print(w)); run(w, 200);
});
test('uma árvore sem folhas dá à semente a copa que teria com elas todas', () => {
  const w = new World(4, true, 2); w.crowd(); w.overwinter(); w.pollinate(); const t = w.trees[0]!; t.whole = 0.8; t.crown = 0.2; assert.equal(w['parentOf'](t).crown, 0.8);
  const near = w.trees[1]!, seed = w['cross'](t.genes, t.tall, w['canopyOf'](t), { ma: w['parentOf'](t), pa: w['parentOf'](near) }, 5, 10, 10); assert.ok(seed[2] === 0.8 || seed[2] === near.crown);
});
