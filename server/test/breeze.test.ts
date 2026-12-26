import assert from 'node:assert/strict';
import { test } from 'node:test';
import { AH, AIRY, airAt, airborne, AW, blow, sniffed, stillAir, windAt } from '../src/engine/breeze.ts';
import { BANANA, SEA, SEASON, TILE, TW, YEAR } from '../src/engine/config.ts';
import { randomGenome } from '../src/engine/genome.ts';
import { Rng } from '../src/engine/rng.ts';
import { World } from '../src/engine/world.ts';

const sum = (f: Float32Array) => f.reduce((a, b) => a + b, 0);
test('o vento sai da semente e da data, muda devagar e nunca pára', () => {
  assert.deepEqual(windAt(5, 777), windAt(5, 777)); assert.notDeepEqual(windAt(5, 777), windAt(6, 777));
  for (let t = 0; t < YEAR; t += 20) { const a = windAt(5, t), b = windAt(5, t + 20); assert.ok(a.force >= 0.249 && a.force <= 1.001); assert.ok(Math.abs(a.angle - b.angle) < 0.2, `salto em ${t}`); }
});
test('o cheiro anda para onde o vento sopra, espalha-se, enfraquece e sai do mapa', () => {
  let f = stillAir().fruit; const x = AW >> 1, y = AH >> 1; f[y * AW + x] = 100;
  for (let i = 0; i < 6; i++) f = blow(f, { angle: 0, force: 1 });
  let cx = 0, cy = 0; const all = sum(f); f.forEach((v, i) => { cx += v * (i % AW); cy += v * Math.floor(i / AW); });
  assert.ok(cx / all > x + 2, `centro em ${cx / all - x}`); assert.ok(Math.abs(cy / all - y) < 0.01); assert.ok(all < 100 && all > 20); assert.ok(f.filter((v) => v > 0).length > 3);
  for (let i = 0; i < 400; i++) f = blow(f, { angle: 0, force: 1 }); assert.equal(sum(f), 0);
});
test('sente-se de que lado vem, e com o nariz trocado o lado deixa de dizer a verdade', () => {
  const w = new World(9, false, 1); w.gale(); const c = w.spawn(randomGenome(new Rng(1)), 900, 700, null, 100), from = w.wind.angle + Math.PI; w.air!.fruit[airAt(c.x, c.y)] = 5;
  c.a = from; w['scentOnWind'](c, w.air!); assert.ok(Math.abs(w.waftage[1]) < 1e-6); assert.equal(w.waftage[0], sniffed(5)); assert.equal(w.waftage[2], 0);
  c.a = from - Math.PI / 2; w['scentOnWind'](c, w.air!); assert.ok(w.waftage[1] > 0.8); c.a = from + Math.PI / 2; w['scentOnWind'](c, w.air!); assert.ok(w.waftage[1] < -0.8);
  w.noseless = true; let wrong = 0; for (let d = 0; d < 40; d++) { w.tick = d * 1200; c.a = w.wind.angle + Math.PI - Math.PI / 2; w['scentOnWind'](c, w.air!); if (w.waftage[1] < 0) wrong++; } assert.ok(wrong > 8 && wrong < 32, `${wrong} de 40`);
});
test('a semente esquecida cai para o lado do vento, e no mar perde-se', () => {
  const w = new World(3, false, 2); w.spontaneous = false; w.trees = []; w.nf = 0; w.creatures.length = 0; w.gale(); const f = w.terrain.fertility;
  let n = 0; for (let k = 0; k < 4000 && n < 25; k++) { const i = Math.floor(k * 7919 % f.length); if (f[i]! < 0.5) continue; const x = (i % TW + 0.5) * TILE, y = (Math.floor(i / TW) + 0.5) * TILE; w.fx[0] = x; w.fy[0] = y; w.fk[0] = BANANA; const had = w.trees.length; w['adrift'](0); if (w.trees.length === had) continue; n++;
    const t = w.trees[w.trees.length - 1]!, dx = t.x - x, dy = t.y - y; assert.ok(dx * Math.cos(w.wind.angle) + dy * Math.sin(w.wind.angle) > -TILE); assert.ok(Math.hypot(dx, dy) < 420 + TILE * 2); assert.ok(w.terrain.elevation[Math.floor(t.y / TILE) * TW + Math.floor(t.x / TILE)]! >= SEA - 0.02); }
  assert.ok(n > 5, `só ${n}`);
});
test('sem a regra não fica rasto; com ela o ar cheira, e guardar a meio não muda nada', () => {
  assert.ok(!('air' in new World(3).save())); const w = new World(7, true, 2); w.gale(); for (let i = 0; i < SEASON; i++) { w.step(); w.events.length = 0; }
  assert.ok(sum(w.air!.fruit) > 0); assert.ok(w.air!.fruit.length === Math.ceil(w.terrain.elevation.length / (AIRY / TILE) ** 2) || AW * AH === w.air!.fruit.length);
  const b = World.load(JSON.parse(JSON.stringify(w.save()))); b.sown = { ...w.sown }; assert.deepEqual(b.save(), w.save());
  for (let i = 0; i < SEASON; i++) { w.step(); b.step(); assert.deepEqual(b.events, w.events); w.events.length = b.events.length = 0; } assert.deepEqual(b.save(), w.save());
});
test('só as árvores de fruto pequeno deitam sementes ao vento, e essas nascem com os genes da mãe e sem ninguém as comer', () => {
  assert.equal(airborne(0.5), 0); assert.equal(airborne(1), 0); assert.ok(airborne(0) > airborne(0.2) && airborne(0.2) > 0);
  const grow = (pulp: number, heavy: boolean) => { const w = new World(3, true, 2); w.gale(); w.spontaneous = false; w.heavy = heavy; w.creatures.length = 0; w.trees = w.trees.slice(0, 20); for (const t of w.trees) { t.genes = [pulp, 0.5, 0.5, 0.5, 0.5, 0.5]; t.dies = 1e9; } for (let i = 0; i < SEASON; i++) { w.step(); w.events.length = 0; } return w; };
  const light = grow(0, false); assert.ok(light.sown.blown > 0, `${light.sown.blown}`); assert.ok(light.trees.at(-1)!.genes![0]! < 0.5); assert.equal(grow(0.6, false).sown.blown, 0); assert.equal(grow(0, true).sown.blown, 0);
});
