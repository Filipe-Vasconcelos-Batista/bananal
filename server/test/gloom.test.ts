import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DAY, TILE, TW, YEAR } from '../src/engine/config.ts';
import { F } from '../src/engine/flora.ts';
import { drained, STORES } from '../src/engine/gloom.ts';
import { World, type Tree } from '../src/engine/world.ts';
import { welcome } from '../src/newcomers.ts';

const print = (w: World): string => JSON.stringify(w.save()), run = (w: World, n: number) => { for (let i = 0; i < n; i++) w.step(); return w; };
/** Uma ilha sem bichos, com uma árvore feita no meio de seis mais altas, ou sozinha. */
function stand(beside: number, haste = 0.5, on = true): { w: World; t: Tree } {
  const w = new World(3, false, 2); w.spontaneous = false; w.crowd(); w.raise(); if (on) w.overshade(); w.trees = []; w.nf = 0;
  const at = w.terrain.land.find((i) => w.terrain.fertility[i]! > 0.6)!, x = (at % TW + 0.5) * TILE, y = (Math.floor(at / TW) + 0.5) * TILE, genes = Array.from({ length: w.ng }, (_, k) => k === F.haste ? haste : 0.5);
  const t: Tree = { x, y, dies: 1e9, genes, tall: 0.5, crown: 0.5 }; w.trees.push(t); for (let k = 0; k < beside; k++) w.trees.push({ x: x + 46 * Math.cos(k), y: y + 46 * Math.sin(k), dies: 1e9, genes, tall: 1, crown: 1 }); w.treesRev++; return { w, t };
}
const lasts = (w: World, t: Tree, most = 3 * YEAR): number => { for (let i = 0; i < most; i++) { if (!w.trees.includes(t)) return i; w.step(); } return Infinity; };

test('as reservas gastam-se e voltam ao mesmo passo', () => { assert.equal(drained(0, 1, true), 1); assert.equal(drained(3, 1, false), 2); assert.equal(drained(0, 1, false), 0); });
test('à sombra uma árvore feita morre ao fim de mais ou menos um ano, ao sol não, e sem a regra também não', () => {
  const a = stand(6); assert.equal(a.w.ledger(0)!.left, 0); const n = lasts(a.w, a.t); assert.ok(n >= STORES * DAY && n < (STORES + 3) * DAY, String(n)); assert.ok(a.w.gloom!.year + (a.w.gloom!.last ?? 0) >= 1);
  const b = stand(0); assert.equal(lasts(b.w, b.t, 2 * YEAR), Infinity); assert.equal(b.t.dark, undefined);
  const c = stand(6, 0.5, false); assert.equal(lasts(c.w, c.t, 2 * YEAR), Infinity);
});
test('a de madeira densa aguenta mais', () => { const a = stand(6, 0), b = stand(6, 1); assert.ok(lasts(a.w, a.t) > lasts(b.w, b.t)); });
test('se a luz voltar, recupera', () => {
  const { w, t } = stand(6); run(w, 6 * DAY); assert.ok(t.dark! >= 5); w.trees = [t]; w.treesRev++; run(w, 8 * DAY); assert.equal(t.dark, undefined); assert.ok(w.trees.includes(t));
});
test('gravar e retomar a meio dá o mesmo, e entra numa ilha já viva', () => {
  const w = new World(9, true, 2); w.crowd(); assert.ok(!('gloom' in w.save())); run(w, 60); assert.deepEqual(welcome(w, ['sombra']), ['sombra']); run(w, YEAR / 2 + 77);
  assert.ok(w.trees.some((t) => t.dark)); const v = World.load(JSON.parse(print(w))); assert.equal(print(v), print(w)); run(v, 2 * DAY + 13); run(w, 2 * DAY + 13); assert.equal(print(v), print(w));
  assert.throws(() => run(new World(9, true, 2), 60).overshade(), /luz/);
});
