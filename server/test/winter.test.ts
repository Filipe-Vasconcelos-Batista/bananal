import assert from 'node:assert/strict';
import { test } from 'node:test';
import { narrate } from '../src/chronicle.ts';
import { DAY, H, SEASON, TILE, TW, YEAR } from '../src/engine/config.ts';
import { F } from '../src/engine/flora.ts';
import { BAREST, chill, leafed, owed, seasonal, turned, works } from '../src/engine/winter.ts';
import { World, type Tree } from '../src/engine/world.ts';
import { welcome } from '../src/newcomers.ts';

const print = (w: World): string => JSON.stringify(w.save()), run = (w: World, n: number) => { for (let i = 0; i < n; i++) w.step(); return w; };
/** Uma ilha com equador, sem bichos, com uma árvore feita, sozinha, na ponta fria ou no meio. */
function stand(fall: number, cold = true, on = true): { w: World; t: Tree } {
  const w = new World(3, false, 2); w.spontaneous = false; w.tropics(); w.crowd(); if (on) w.overwinter(); w.trees = []; w.nf = 0;
  const heat = (i: number) => w.heat(((i % TW) + 0.5) * TILE, (Math.floor(i / TW) + 0.5) * TILE), land = [...w.terrain.land].filter((i) => w.terrain.fertility[i]! > 0.3).sort((a, b) => heat(a) - heat(b)), at = land[cold ? 0 : land.length - 1]!;
  const t: Tree = { x: (at % TW + 0.5) * TILE, y: (Math.floor(at / TW) + 0.5) * TILE, dies: 1e9, genes: Array.from({ length: w.ng }, (_, k) => k === F.fall ? fall : 0.5), tall: 0.5, crown: 0.5 }; w.trees.push(t); w.treesRev++; return { w, t };
}
/** O tamanho da copa no fim de cada dia de um ano. */
const year = (w: World, t: Tree) => Array.from({ length: YEAR / DAY }, () => { run(w, DAY); w.trees = [t]; return t.crown!; });

test('só gela no inverno e nos sítios frios, e no ameno nunca', () => {
  const at = (heat: number, season: number) => chill(heat, seasonal((season + 0.5) * SEASON)); assert.ok(at(-1, 3) > at(-0.7, 3) && at(-0.7, 3) > 0); assert.equal(at(-1, 1), 0);
  for (let t = 0; t < YEAR; t += 100) assert.equal(chill(-0.3, seasonal(t)), 0); assert.equal(works(0), 1); assert.ok(works(0.6) < 1 && works(9) === 0);
});
test('com meio gene cai meia copa, e a folha nova custa o mesmo a quem a largou e a quem a queimou', () => {
  assert.equal(leafed(0.5, 1), 0.5); assert.equal(leafed(0, 1), 1); assert.equal(turned(0.9, 1, 0.5), 1); assert.equal(turned(0.2, 0, 0.5), 0);
  assert.equal(owed(0.5, 0, 1, 0, 1), owed(0.5, 1, 1, 1, 1)); assert.equal(owed(0.5, 1, 0, 0, 1), 0); assert.equal(owed(0.5, 1, 1, 0, 1), 0);
});
test('na ponta fria a copa cai e rebenta, no quente não, e sem o gene fica', () => {
  const a = stand(1), y = year(a.w, a.t); assert.ok(Math.min(...y) < 0.01 && Math.max(...y) === 0.5, y.join()); assert.ok(Math.abs(Math.min(...year(...Object.values(stand(0.5)) as [World, Tree])) - 0.25) < 1e-9);
  const b = stand(1, false); assert.ok(year(b.w, b.t).every((v) => v === 0.5)); assert.equal(b.t.bill, undefined); const c = stand(0); assert.ok(year(c.w, c.t).every((v) => v === 0.5));
});
test('sem folhas não há sombra nem fruta, e a primavera paga-se', () => {
  const { w, t } = stand(1); run(w, 3.5 * SEASON); assert.equal(t.crown, 0); assert.equal(t.whole, 0.5); assert.equal(w.ledger(0)!.left, 0); let billed = 0; for (let i = 0; i < SEASON * 2; i++) { w.step(); w.trees = [t]; if (t.bill) billed++; } assert.ok(billed > 100); assert.equal(t.bill, undefined); assert.equal(t.spare, undefined); assert.equal(t.crown, 0.5);
});
test('o frio também custa a quem fica com as folhas, e só com a regra', () => {
  const { w, t } = stand(0); run(w, 3.5 * SEASON); assert.ok(t.bill! > 0 && t.cold! > 0); const off = stand(0, true, false); run(off.w, 3.5 * SEASON); assert.equal(off.t.bill, undefined); assert.ok(w.ledger(0)!.left < off.w.ledger(0)!.left);
});
test('uma filha herda a copa inteira, mesmo que a mãe esteja despida', () => {
  const { w, t } = stand(1); run(w, 3.5 * SEASON); w.trees = [t]; w.nf = 0; w['bear'](t, 1); if (w.nf) assert.ok(Math.abs(w['fc'][0]! - 0.5) < 1e-6);
});
test('desligada não deixa rasto, e gravar e retomar a meio do inverno dá o mesmo', () => {
  assert.ok(!('winter' in run(new World(6, true, 2), 100).save()));
  const w = new World(11, true, 2); w.tropics(); w.leaf(); w.raise(); w.overwinter(); for (const [i, t] of w.trees.entries()) t.genes = t.genes!.map((v, k) => k === F.fall ? i % 5 / 4 : v);
  run(w, 3 * SEASON + 777); assert.ok(w.trees.some((t) => t.whole)); const v = World.load(JSON.parse(print(w))); assert.equal(print(v), print(w)); run(v, DAY + 313); run(w, DAY + 313); assert.equal(print(v), print(w));
});
test('com o gene trocado cada uma vive com a queda de outra', () => {
  const w = new World(11, true, 2); w.crowd(); w.overwinter(true); assert.ok(w.trees.every((t) => t.lentFall === 0)); for (const [i, t] of w.trees.entries()) t.genes = t.genes!.map((v, k) => k === F.fall ? i / 200 : v); w['lendFalls'](); assert.ok(w.trees.filter((t) => t.lentFall !== t.genes![F.fall]).length > w.trees.length / 2);
});
test('entra numa ilha já viva sem mudar as árvores, e pede que se dispute a luz', () => {
  const w = new World(9, true, 2); w.crowd(); run(w, 60); const n = w.trees.length; assert.deepEqual(welcome(w, ['inverno']), ['inverno']); assert.equal(w.trees.length, n); assert.ok(w.trees.every((t) => t.genes![F.fall] === 0)); assert.throws(() => run(new World(9, true, 2), 60).overwinter(), /luz/);
});
test('a primeira vez que há bastantes despidas é notícia, uma vez', () => {
  const { w, t } = stand(1); for (let k = 1; k < BAREST; k++) w.trees.push({ ...t, x: t.x + k }); w.treesRev++; const news: string[] = [];
  for (let i = 0; i < 2 * YEAR; i++) { w.step(); for (const e of w.events) if (e.type === 'inverno') news.push(narrate(e)!.text); w.events.length = 0; } assert.equal(news.length, 1); assert.match(news[0]!, /^Com o frio, 12 das \d+ árvores/); assert.ok(t.y < H);
});
