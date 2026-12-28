import assert from 'node:assert/strict';
import { test } from 'node:test';
import { changes } from '../../web/src/moult.ts';
import { narrate } from '../src/chronicle.ts';
import { DAY } from '../src/engine/config.ts';
import { G } from '../src/engine/genome.ts';
import { ENDS, REBUILD, STARTS, swimsNow, turned } from '../src/engine/moult.ts';
import { World } from '../src/engine/world.ts';
import { welcome } from '../src/newcomers.ts';

const run = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } return w; }, print = (w: World) => JSON.stringify(w.save());
test('muda entre as quatro e as doze horas, para o lado que o gene disser, e em zero fica como nasceu', () => {
  assert.equal(turned(STARTS, 1), 0); assert.equal(turned(ENDS, 1), 1); assert.equal(turned(ENDS, 0.5), (ENDS / 2 - STARTS) / (ENDS - STARTS)); assert.equal(swimsNow(1, 0.5, 1), 0.5); assert.equal(swimsNow(0.3, -0.5, 1), 0.8); assert.equal(swimsNow(0.3, -1, 1), 1); assert.equal(swimsNow(0.7, 0, 1), 0.7);
});
test('quem muda paga por isso, a primeira vez para cada lado é notícia, e as crias herdam o gene com que se nasceu', () => {
  const w = run(new World(5), 300); w.metamorphose(); w.creatures.length = 3; w.byId.clear(); const [a, b, c] = w.creatures as [typeof w.creatures[0], typeof w.creatures[0], typeof w.creatures[0]]; w.events.length = 0;
  for (const [x, aqua, morph] of [[a, 1, 0.8], [b, 0.1, -0.8], [c, 1, 0]] as const) { w.byId.set(x.id, x); x.born = w.tick; x.tempo = 1; x.genome[G.aqua] = aqua; x.genome[G.morph] = morph; x.energy = x.emax; }
  assert.equal(w.aquaOf(a), 1); for (let i = 0; i < DAY; i += 10) { w.tick += 10; w['change'](w.moult!); }
  assert.ok(Math.abs(w.aquaOf(a) - 0.2) < 1e-6 && Math.abs(w.aquaOf(b) - 0.9) < 1e-6); assert.equal(w.aquaOf(c), 1); assert.equal(a.genome[G.aqua], 1); assert.ok(Math.abs(1 - a.energy / a.emax - REBUILD * 0.8) < 1e-6); assert.equal(c.energy, c.emax);
  assert.deepEqual([w.moult!.ashore, w.moult!.seaward], [1, 1]); const told = w.events.filter((e) => e.type === 'metamorfose').map((e) => narrate(e)!); assert.deepEqual(told.map((e) => e.title), ['Nasceu peixe e saiu da água', 'Nasceu em terra e foi para o mar']); for (const e of told) assert.doesNotMatch(e.text, /undefined|NaN/);
});
test('liga-se num mundo vivo sem mudar nada, herda-se e guarda-se', () => {
  const w = run(new World(5), 600), plain = World.load(JSON.parse(print(w))), at = (v: World) => v.creatures.map((c) => [c.x, c.energy]); assert.deepEqual(welcome(w, ['metamorfose']), ['metamorfose']); w.events.length = 0; assert.deepEqual(at(run(w, 1)), at(run(plain, 1)));
  for (const c of w.creatures) c.genome[G.morph] = 0.6; run(w, 1503); assert.ok(w.creatures.some((c) => c.gen > 0 && c.genome[G.morph]! > 0.3)); const copy = World.load(JSON.parse(print(w))); assert.ok(print(copy) === print(w)); assert.ok(print(run(copy, 157)) === print(run(w, 157)));
});
test('a ficha diz o que está a mudar, e cala-se quando mal se nota', () => {
  assert.equal(changes({ gene: 0.02, done: 1, aqua: 1 }), ''); assert.match(changes({ gene: 0.6, done: 0, aqua: 1 }), /vai mudar: menos peixe/); assert.match(changes({ gene: -0.2, done: 0.5, aqua: 0.4 }), /um pouco, de bicho de terra para peixe: 50%/); assert.match(changes({ gene: 0.6, done: 1, aqua: 0.4 }), /mudou: menos peixe/);
});
