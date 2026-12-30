import assert from 'node:assert/strict';
import { test } from 'node:test';
// A volta decide-se ao arrancar, e por isso tem de estar ligada antes de o motor se carregar.
process.env.VOLTA = '1';
const { H, TILE, TW, W } = await import('../src/engine/config.ts'), { across, beside, eastOf, hem, lon, westOf } = await import('../src/engine/round.ts');
const { World } = await import('../src/engine/world.ts'), { tileAt } = await import('../src/engine/terrain.ts'), { G, randomGenome } = await import('../src/engine/genome.ts'), { Rng } = await import('../src/engine/rng.ts');
const { welcome } = await import('../src/newcomers.ts'), { narrate } = await import('../src/chronicle.ts'), { SEA } = await import('../src/engine/config.ts');
type W2 = InstanceType<typeof World>;
const run = (w: W2, n: number) => { for (let i = 0; i < n; i++) w.step(); return w; }, print = (w: W2) => JSON.stringify(w.save());

test('os dois lados do mapa são vizinhos', () => {
  assert.equal(across(W - 10), -10); assert.equal(across(10 - W), 10); assert.equal(lon(W + 5, 0, 0), 5); assert.equal(lon(-5, 0, 0), W - 5); assert.ok(lon(-1e-14, 0, 0) < W);
  assert.equal(westOf(TW), 2 * TW - 1); assert.equal(eastOf(TW - 1), 0); assert.equal(beside(TW, -1, 1), 3 * TW - 1); assert.equal(tileAt(W + 1, 0), 0); assert.equal(tileAt(-1, 0), TW - 1);
});
test('a costura não deixa degrau, e longe dela não se mexe em nada', () => {
  const e = new World(5, false, 2).terrain.elevation.map((v, i) => i % TW < TW / 2 ? v : Math.min(1, v + 0.3)), h = hem(e); let was = 0, now = 0;
  for (let y = 0; y < e.length; y += TW) { was += Math.abs(e[y]! - e[y + TW - 1]!); now += Math.abs(h[y]! - h[y + TW - 1]!); } assert.ok(now < was / 20, `${now} ${was}`); assert.equal(h[40], e[40]);
});
test('quem anda para leste sai por um lado e entra pelo outro, e vê quem lá está', () => {
  const w = new World(3, false, 2); w.spontaneous = false; w.terrain.elevation = w.terrain.elevation.map(() => SEA + 0.2); const g = randomGenome(new Rng(1)); g[G.aqua] = 0;
  const c = w.spawn(g, W - 6, H / 2, null, 60), o = w.spawn(g, 8, H / 2, null, 60); c.a = 0; c.stage = o.stage = 99; assert.equal(Math.round(across(o.x - c.x)), Math.round(o.x - c.x + W)); let crossed = false;
  for (let i = 0; i < 200 && !crossed; i++) { c.a = 0; c.v = 2; c.energy = o.energy = 60; w.step(); if (c.x < W / 2) crossed = true; assert.ok(c.x >= 0 && c.x < W); } assert.ok(crossed);
});
test('liga-se num mundo vivo, guarda-se, e retomar a meio dá o mesmo', () => {
  const w = new World(11, true, 2); w.irrigate(); w.mould(); run(w, 200); assert.ok(!('round' in w.save())); assert.deepEqual(welcome(w, ['volta']), ['volta']); assert.deepEqual(welcome(w, ['volta']), []);
  const e = w.terrain.elevation; let step = 0; for (let y = 0; y < e.length; y += TW) step = Math.max(step, Math.abs(e[y]! - e[y + TW - 1]!)); assert.ok(step < 0.02, String(step));
  run(w, 137); const b = World.load(JSON.parse(print(w))); assert.equal(print(b), print(w)); assert.equal(print(run(b, 1200)), print(run(w, 1200)));
  assert.match(narrate({ type: 'regra nova', tick: 0, data: { qual: 'volta', vivos: 10 } })!.text, /costura/); assert.ok(TILE > 0);
});
