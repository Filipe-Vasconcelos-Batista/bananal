import assert from 'node:assert/strict';
import { test } from 'node:test';
import { narrate } from '../src/chronicle.ts';
import { DAY, TILE, TW, YEAR } from '../src/engine/config.ts';
import { drop, lush, mend, MINERAL, MOST, noDung, swallow } from '../src/engine/dung.ts';
import { World } from '../src/engine/world.ts';

const go = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } return w; }, print = (w: World) => JSON.stringify(w.save());
const land = (seed: number, on = true) => { const w = new World(seed, true, 2); w.irrigate(); w.pasture(); w.leaf(); w.infest(); if (on) w.manure(); return w; };
const sum = (v: ArrayLike<number>) => Array.from(v).reduce((a, b) => a + b, 0);
test('a conta é fechada: o que cai num sítio saiu de outro, e na água perde-se', () => {
  const d = noDung(9); swallow(d, 1, 4, 100, false); assert.ok(Math.abs(d.chem[4]! - (1 - 100 * MINERAL)) < 1e-6); for (let i = 0; i < 300; i++) drop(d, 1, 7, false);
  assert.ok(Math.abs(sum(d.chem) - 9) < 1e-5); assert.equal(d.guts.size, 0); assert.ok(d.chem[7]! > 1 && d.fresh[7]! > 0);
  swallow(d, 2, 0, 100, true); assert.ok(Math.abs(sum(d.chem) - 9) < 1e-5, 'comer no mar não gasta a terra'); drop(d, 2, 3, false, 1); assert.ok(sum(d.chem) > 9.1); swallow(d, 3, 5, 100, false); drop(d, 3, 0, true, 1); assert.ok(d.year[2] > 0.1);
});
test('não se tira mais do que há, nem cabe mais do que o máximo, e o que não cabe fica na barriga', () => {
  const d = noDung(2); swallow(d, 1, 0, 1e6, false); assert.equal(d.chem[0], 0); assert.equal(d.guts.get(1), 1); d.chem[1] = MOST - 0.25; drop(d, 1, 1, false, 1); assert.equal(d.chem[1], MOST); assert.ok(Math.abs(d.guts.get(1)! - 0.75) < 1e-6);
});
test('com 1 tudo cresce como sempre, com menos cresce menos, e a terra acerta-se devagar', () => { assert.equal(lush(1), 1); assert.equal(lush(0), 0); assert.ok(lush(MOST) < 2); const d = noDung(2); d.chem[0] = 0; d.chem[1] = 3; for (let i = 0; i < 400; i++) mend(d); assert.ok(d.chem[0]! > 0.9 && d.chem[1]! < 1.2); });
test('a erva volta mais depressa onde o chão é rico', () => {
  const w = land(5); w.creatures.length = 0; w.spontaneous = false; const cap = w.lawnCaps(), g = w.grass!.lawn; for (let i = 0; i < g.length; i++) { if (cap[i]) g[i] = 0.05; w.dung!.chem[i] = i % 2 ? 2.5 : 0.4; }
  for (let i = 0; i < 1500; i++) { w.step(); w.creatures.length = 0; } let odd = 0, even = 0, a = 0, b = 0; for (let i = 0; i < g.length; i++) if (cap[i]! > 0.5) { if (i % 2) { odd += g[i]!; a++; } else { even += g[i]!; b++; } } assert.ok(odd / a > 1.5 * even / b, `${odd / a} ${even / b}`);
});
test('numa ilha viva o alimento muda de sítio, e gravar ou observar a meio não muda o futuro', () => {
  const w = go(land(11), 4000), d = w.dung!; assert.ok(d.year[0] > 0 && d.year[1] > 0); assert.ok(Math.max(...d.chem) > 1.02 && Math.min(...d.chem) < 0.98); assert.ok([...d.guts.keys()].every((id) => w.creatures.some((c) => c.id === id)));
  const b = World.load(JSON.parse(print(w))); assert.equal(print(b), print(w)); for (let i = 0; i < 1500; i++) { w.step(); b.step(); w.events.length = b.events.length = 0; if (i % 90 === 0) { for (const c of b.creatures.slice(0, 4)) b.inspect(c.id); b.lawnCaps(); } } assert.equal(print(b), print(w));
});
test('sem a regra não fica rasto, e a notícia sai uma só vez', () => {
  assert.ok(!('dung' in land(6, false).save())); const w = go(land(7), 10); w.events.length = 0; w.dung!.chem.fill(1.8); w['lookForGarden'](w.dung!); w['lookForGarden'](w.dung!); const e = w.events.filter((x) => x.type === 'estrume'); assert.equal(e.length, 1);
  const told = narrate(e[0]!)!.text; assert.match(told, /1,8 vezes/); assert.doesNotMatch(told, /undefined|NaN/); assert.ok(TW * TILE > 0 && DAY < YEAR);
});
