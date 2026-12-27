import assert from 'node:assert/strict';
import { test } from 'node:test';
import { TH, TW } from '../src/engine/config.ts';
import { THIN } from '../src/engine/brine.ts';
import { salted, KEPT, MENDS, MOST, SALT, Salts } from '../src/engine/salts.ts';
import { World } from '../src/engine/world.ts';

const near = (a: number, b: number, e = 1e-6) => assert.ok(Math.abs(a - b) <= e, `${a} e ${b}`);
const run = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } return w; };
const born = () => { const w = new World(5, false); w.spring(); w.brew(); return w; };
const sum = (a: Float32Array) => a.reduce((x, v) => x + v, 0);

test('sem sais uma alga não cresce, com os de sempre cresce o de sempre, e com muitos nunca o dobro', () => { assert.equal(salted(0), 0); assert.equal(salted(1), 1); assert.ok(salted(MOST) > 1 && salted(1e6) < 2); });
test('crescer gasta sais, e secar devolve-os', () => {
  const w = born(), i = w.terrain.shallow.find((k) => w.terrain.elevation[k]! <= w.sea)!, algae = w.brine!.algae; algae[i] = 0.3; w['sprouting'](algae, i, 0.03); near(1 - w.salts!.water[i]!, (algae[i]! - 0.3) * THIN * SALT);
  w.salts!.water[i] = 0; const was = algae[i]!; w['sprouting'](algae, i, 0.03); assert.equal(algae[i], was); w['bared'](algae, i); assert.equal(algae[i], 0); near(w.salts!.water[i]!, was * THIN * SALT);
});
test('quem come leva metade no corpo até morrer, e o resto vai ficando pelo caminho', () => {
  const s = new Salts(4); s.water.fill(0); s.eaten(7, 100); for (let k = 0; k < 400; k++) s.drop(7, 0, true); near(s.water[0]!, 100 * SALT * (1 - KEPT), 1e-4); s.rest(7, 1, true); near(s.water[1]!, 100 * SALT * KEPT, 1e-4); assert.equal(s.held.size, 0);
  s.eaten(8, 100); s.rest(8, 2, false); assert.equal(s.water[2], 0); near(s.ashore, 100 * SALT);
});
test('a corrente espalha sem criar nem perder, e não passa por terra', () => {
  const s = new Salts(TW * TH), wall = 40; s.water.fill(1); s.water[TW * 10 + 30] = 3; const was = sum(s.water), wet = (i: number) => i % TW !== wall; for (let k = 0; k < 50; k++) s.stir(wet);
  assert.ok(s.water[TW * 10 + 30]! < 2 && s.water[TW * 10 + 32]! > 1); assert.ok(sum(s.water) <= was + 0.05 && sum(s.water) > was - 2 * 50 * MENDS - 0.05); near(s.water[TW * 10 + wall]!, 1, 1e-6); near(s.water[TW * 10 + wall + 3]!, 1, 1e-6);
});
test('gravar e voltar a abrir não muda nada, e sem a regra não há rasto dela', () => {
  const a = run(born(), 900), b = World.load(JSON.parse(JSON.stringify(a.save()))); run(a, 300); run(b, 300); assert.equal(JSON.stringify(b.save()), JSON.stringify(a.save())); assert.ok(a.salts!.water.some((v) => v < 0.99));
  assert.doesNotMatch(JSON.stringify(run(new World(5, false), 50).save()), /"salts"/); assert.throws(() => new World(5, false).brew(), /algas/);
});
