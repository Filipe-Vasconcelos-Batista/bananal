import assert from 'node:assert/strict';
import { test } from 'node:test';
import { narrate } from '../src/chronicle.ts';
import { BANANA, TILE, TW } from '../src/engine/config.ts';
import { FLOW_EACH } from '../src/engine/downstream.ts';
import { tileAt } from '../src/engine/terrain.ts';
import { World } from '../src/engine/world.ts';
import { welcome } from '../src/newcomers.ts';

const run = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } return w; }, print = (w: World) => JSON.stringify(w.save());
const wet = () => { const w = new World(5, true, 2); w.irrigate(); w.silt(); return run(w, 60); };
/** Só um fruto no mundo, caído na casa `at`. */
const one = (w: World, at: number) => { w.fk.fill(0); w.nf = 1; w.fk[0] = BANANA; w.fx[0] = (at % TW + 0.25) * TILE; w.fy[0] = (Math.floor(at / TW) + 0.75) * TILE; w.fb[0] = w.tick - 1; };
const path = (w: World): number[] => { const { down } = w.waters!, f = w.now!.fresh; let best: number[] = []; for (let i = 0; i < f.length; i++) if (f[i] === 1) { const p = [i]; while (f[p.at(-1)!] === 1 && down[p.at(-1)!]! >= 0) p.push(down[p.at(-1)!]!); if (w.covered(p.at(-1)!) && p.length > best.length) best = p; } return best; };
test('a fruta desce o rio casa a casa, sem sair do sítio dentro dela, e no mar baixo bóia', async () => {
  const { carryDown } = await import('../src/engine/downstream.ts'), w = wet(); w.wash(); const p = path(w), d = w.downstream!; assert.ok(p.length > 3, String(p.length)); one(w, p[0]!); w.events.length = 0;
  for (const next of p.slice(1)) { carryDown(w, d, w.waters!.down, w.now!.fresh); if (!w.fk[0]) break; assert.equal(tileAt(w.fx[0]!, w.fy[0]!), next); assert.ok(Math.abs(w.fx[0]! % TILE - 0.25 * TILE) < 1e-3); }
  assert.equal(d.year[0] + d.year[1], 1); assert.equal(!!w.fk[0], d.year[0] === 1); if (d.year[0]) { const e = w.events.find((x) => x.type === 'fruta ao mar')!; assert.doesNotMatch(narrate(e)!.text, /undefined|NaN/); carryDown(w, d, w.waters!.down, w.now!.fresh); assert.equal(d.year[0], 1); }
});
test('num lago, em terra e na árvore fica onde está', async () => {
  const { carryDown } = await import('../src/engine/downstream.ts'), w = wet(); w.wash(); const f = w.now!.fresh, still = [f.indexOf(2), w.terrain.elevation.findIndex((e, i) => e > w.sea && !f[i])].filter((i) => i >= 0);
  for (const at of still) { one(w, at); const x = w.fx[0]; carryDown(w, w.downstream!, w.waters!.down, f); assert.equal(w.fx[0], x); } one(w, path(w)[0]!); w.fb[0] = w.tick + 50; const y = w.fy[0], x = w.fx[0]; carryDown(w, w.downstream!, w.waters!.down, f); assert.deepEqual([w.fx[0], w.fy[0]], [x, y]);
});
test('chega a um mundo vivo, guarda-se, e pede rios e mangal', () => {
  assert.throws(() => new World(5).wash()); const w = wet(); assert.deepEqual(welcome(w, ['correnteza']), ['correnteza']); w.events.length = 0; run(w, FLOW_EACH * 40); const b = World.load(JSON.parse(print(w))); assert.equal(print(b), print(w)); assert.equal(print(run(b, 200)), print(run(w, 200))); assert.ok(!('downstream' in wet().save()));
});
