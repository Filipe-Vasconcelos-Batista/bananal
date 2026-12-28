import assert from 'node:assert/strict';
import { test } from 'node:test';
import { narrate } from '../src/chronicle.ts';
import { SWIMMER } from '../src/engine/brine.ts';
import { TILE, TW } from '../src/engine/config.ts';
import { G, randomGenome } from '../src/engine/genome.ts';
import { Rng } from '../src/engine/rng.ts';
import { World } from '../src/engine/world.ts';
import { welcome } from '../src/newcomers.ts';

const sea = (): World => { const w = new World(3, false); w.spring(); w.spontaneous = false; w.school(); w.sift(); w.moor(); w.roughen(); return w; };
const run = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } return w; }, print = (w: World) => JSON.stringify(w.save());
function put(w: World, anchor: number, deep = false, sieve = 1) {
  const on = w.terrain.elevation.findIndex((v, i) => v <= w.sea && i % TW > 6 && i % TW < TW - 6 && i > TW * 6 && w['isDeep']((i % TW + 0.5) * TILE, (Math.floor(i / TW) + 0.5) * TILE) === deep && w['isDeep']((i % TW + 1.5) * TILE, (Math.floor(i / TW) + 0.5) * TILE) === deep), g = randomGenome(new Rng(2)); g.fill(0); g.set(SWIMMER); g[G.size] = 0.5; g[G.sieve] = sieve; g[G.anchor] = anchor;
  const c = w.spawn(g, (on % TW + 0.5) * TILE, (Math.floor(on / TW) + 0.5) * TILE, null, 40); c.out.fill(0); return c;
}
/** Um agarrado e outro em cima dele, que acabou de rapar. */
const pair = (diet = 0.3) => { const w = sea(), o = put(w, 0.9), c = put(w, 0); c.genome[G.diet] = diet; c.energy = c.emax * 0.3; w['index'](); c.scraped = w.tick; return { w, o, c }; };
test('quem rapa em cima de quem está preso leva-lhe corpo, e nada se cria', () => {
  const { w, o, c } = pair(), had = [o.energy, c.energy, o.health]; w['scour'](w.rasp!); const lost = had[0]! - o.energy; assert.ok(lost > 0); assert.ok(o.health < had[2]!); assert.ok(c.energy - had[1]! <= lost);
  const idle = pair(), e = idle.o.energy; idle.c.scraped = -1; idle.w['scour'](idle.w.rasp!); assert.equal(idle.o.energy, e); const loose = pair(), l = loose.o.energy; loose.o.out[0] = 1; loose.w['scour'](loose.w.rasp!); assert.equal(loose.o.energy, l, 'quem se soltou não é raspado');
  const hard = pair(), h = hard.o.energy; hard.o.shell = 1; hard.w['scour'](hard.w.rasp!); assert.ok(h - hard.o.energy < lost * 0.5);
});
test('raspado até ao fim morre, e é notícia uma vez', () => {
  const { w, o, c } = pair(); w.events.length = 0; for (let i = 0; i < 9000 && o.health > 0; i++) w['scour'](w.rasp!); assert.ok(o.health <= 0); assert.equal(c.kills, 1); const e = w.events.filter((x) => x.type === 'raspar'); assert.equal(e.length, 1); assert.doesNotMatch(narrate(e[0]!)!.text, /undefined|NaN/);
});
test('liga-se num mundo vivo sem mudar nada, e guarda-se', () => {
  const w = new World(3, false); w.spring(); run(w, 900); const plain = World.load(JSON.parse(print(w))); welcome(plain, ['prender']); assert.deepEqual(welcome(w, ['prender', 'raspar']), ['prender', 'raspar']); w.events.length = 0; const at = (v: World) => v.creatures.map((c) => [c.x, c.energy]); assert.deepEqual(at(run(w, 1)), at(run(plain, 1)));
  for (const c of w.creatures) c.genome[G.anchor] = 0.7; const copy = World.load(JSON.parse(print(w))); assert.equal(print(copy), print(w)); assert.equal(print(run(copy, 150)), print(run(w, 150)));
});
