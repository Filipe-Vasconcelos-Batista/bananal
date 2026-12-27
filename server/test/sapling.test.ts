import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DAY, TILE, TW, YEAR } from '../src/engine/config.ts';
import { F } from '../src/engine/flora.ts';
import { spend } from '../src/engine/light.ts';
import { climbs, EACH, keeps, lives, waits, wood } from '../src/engine/sapling.ts';
import { World, type Tree } from '../src/engine/world.ts';
import { encodeLight, encodeSizes } from '../src/frame.ts';
import { welcome } from '../src/newcomers.ts';

const print = (w: World): string => JSON.stringify(w.save()), run = (w: World, n: number) => { for (let i = 0; i < n; i++) w.step(); return w; };
/** Uma ilha sem bichos e com uma só árvore, a que nasce de uma semente, com esta pressa e com as vizinhas que se quiser. */
function alone(haste: number, beside = 0): { w: World; t: Tree } {
  const w = new World(3, false, 2); w.spontaneous = false; w.crowd(); w.raise(); w.trees = []; w.treesRev++; w.nf = 0;
  const at = w.terrain.land.find((i) => w.terrain.fertility[i]! > 0.6)!, x = (at % TW + 0.5) * TILE, y = (Math.floor(at / TW) + 0.5) * TILE, genes = Array.from({ length: w.ng }, (_, k) => k === F.haste ? haste : 0.5);
  assert.ok(w.sprout(x, y, genes, 0.5, 0.5)); const t = w.trees[0]!; t.genes = genes; t.full = [0.5, 0.5]; t.tall = t.crown = 0.5 * t.size!; t.dies = 1e9;
  for (let k = 0; k < beside; k++) w.trees.push({ x: x + 46 * Math.cos(k), y: y + 46 * Math.sin(k), dies: 1e9, genes, tall: 1, crown: 1 }); w.treesRev++; return { w, t };
}
const grows = (w: World, t: Tree, most = 6 * YEAR): number => { for (let i = 0; i < most; i++) { w.step(); if (!t.full) return i; } return Infinity; };

test('ao sol cresce mais a de madeira leve, à sombra a densa, e a leve dura menos', () => {
  const speed = (h: number, light: number) => { const b = spend(0.15, 0.15, light, false, keeps(h)); return climbs(h, b.left, 0.4); };
  assert.equal(wood(0.5), 1); assert.equal(wood(0), 2); assert.equal(wood(1), 0.5); assert.equal(keeps(0.5), 1); assert.equal(lives(0.5), 1); assert.ok(lives(1) < 1 && lives(0) > 1); assert.ok(waits(1) < waits(0));
  assert.ok(speed(1, 1) > 2 * speed(0, 1)); assert.ok(speed(0, 0.3) > 0); assert.equal(speed(1, 0.3), 0); assert.deepEqual(spend(0.5, 0.5, 0.7, true, 1), spend(0.5, 0.5, 0.7, true));
});
test('nasce rasteira, cresce ao sol, e a de madeira leve chega primeiro', () => {
  const { w, t } = alone(0.5); assert.ok(t.size! < 0.1 && t.tall! < 0.05); const mid = grows(w, t); assert.ok(mid > 2 * DAY && mid < 2 * YEAR, String(mid)); assert.equal(t.tall, 0.5); assert.equal(t.crown, 0.5); assert.ok(!('size' in t) && !('dark' in t));
  const a = alone(1), b = alone(0); const fast = grows(a.w, a.t), slow = grows(b.w, b.t); assert.ok(fast < mid && mid < slow, `${fast} ${mid} ${slow}`);
});
test('debaixo das outras morre, e a de madeira densa aguenta mais tempo', () => {
  const lasts = (h: number) => { const { w, t } = alone(h, 6); assert.ok(w.ledger(0)!.left === 0); let n = 0; while (w.trees.includes(t) && n < YEAR) { w.step(); n++; } return n; };
  const hasty = lasts(1), patient = lasts(0); assert.ok(hasty < patient && patient < YEAR, `${hasty} ${patient}`);
});
test('enquanto cresce não dá fruta, e o que passa às sementes é o que os genes mandam', () => {
  const { w, t } = alone(0); run(w, 2 * DAY); assert.ok(t.full); assert.ok(![...Array(w.nf).keys()].some((i) => w.fk[i] === 1 && Math.hypot(w.fx[i]! - t.x, w.fy[i]! - t.y) < 60)); assert.equal(w.ledger(0)!.fruit, 0);
  assert.equal(encodeSizes(w)![0], Math.round(t.size! * 100)); assert.equal(encodeLight(w)![0], Math.round(t.crown! * 100));
  w.trees = [t]; w.treesRev++; t.size = 0.1; t.tall = t.crown = 0.05; let sum = 0; for (let i = 0; i < 200; i++) sum += w['anyHeight'](w.thicket!); assert.equal(sum / 200, 0.5); sum = 0; for (let i = 0; i < 400; i++) sum += w['grown'](w.thicket!); assert.ok(Math.abs(sum / 400 - 0.5) < 0.03);
});
test('gravar e retomar a meio do crescimento dá o mesmo, e olhar não muda nada', () => {
  const make = () => { const w = new World(11, true, 2); w.gale(); w.raise(); w.pasture(); w.leaf(); w.swallow(); return run(w, YEAR / 2 + 137); };
  const a = make(); assert.ok(a.trees.some((t) => t.full && t.size! > 0.1)); const b = World.load(JSON.parse(print(a))); assert.equal(print(b), print(a));
  for (let i = 0; i < EACH * 7 + 11; i++) { a.step(); b.step(); if (i % 40 === 0) { encodeLight(b); encodeSizes(b); b.inspect(b.creatures[0]?.id ?? 0); } } assert.equal(print(b), print(a));
});
test('numa ilha já viva as árvores que lá estão contam como grandes, e sem a regra não fica rasto', () => {
  const w = run(new World(9, true, 2), 60); assert.ok(!('saplings' in w.save()) && w.trees.every((t) => !t.full)); assert.equal(encodeSizes(w), null); assert.throws(() => w.raise(), /luz/);
  const v = new World(9, true, 2); v.crowd(); run(v, 60); assert.deepEqual(welcome(v, ['crescer']), ['crescer']); assert.ok(v.clearings && v.trees.every((t) => !t.full && t.genes![F.haste] === 0.5)); assert.ok([...Array(v.nf).keys()].every((i) => v.fg[i * v.ng + F.haste] === 0.5));
  run(v, YEAR); assert.ok(v.trees.some((t) => t.full)); assert.ok(World.load(JSON.parse(print(v))).saplings);
});
test('uma semente pega à sombra, que só depois a trava', () => {
  const tries = (on: boolean) => { const w = new World(3, false, 2); w.crowd(); if (on) w.raise(); else w.clear(); const at = w.terrain.land.find((i) => w.terrain.fertility[i]! > 0.6)!, x = (at % TW + 0.5) * TILE, y = (Math.floor(at / TW) + 0.5) * TILE; let n = 0;
    for (let k = 0; k < 40; k++) { w.trees = Array.from({ length: 6 }, (_, i) => ({ x: x + 46 * Math.cos(i), y: y + 46 * Math.sin(i), dies: 1e9, genes: Array.from({ length: w.ng }, () => 0.5), tall: 1, crown: 1 })); w.treesRev++; if (w.sprout(x, y)) n++; } return n; };
  assert.equal(tries(true), 40); assert.ok(tries(false) < 10);
});
