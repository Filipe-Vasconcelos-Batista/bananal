import assert from 'node:assert/strict';
import { test } from 'node:test';
import { narrate } from '../src/chronicle.ts';
import { BED } from '../src/engine/anchor.ts';
import { SWIMMER } from '../src/engine/brine.ts';
import { TILE, TW } from '../src/engine/config.ts';
import { G, randomGenome } from '../src/engine/genome.ts';
import { Rng } from '../src/engine/rng.ts';
import { stride } from '../src/engine/atonce.ts';
import { World } from '../src/engine/world.ts';
import { welcome } from '../src/newcomers.ts';
import { holds } from '../../web/src/anchor.ts';

const sea = (): World => { const w = new World(3, false); w.spring(); w.spontaneous = false; w.school(); w.sift(); w.moor(); return w; };
const run = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } return w; }, print = (w: World) => JSON.stringify(w.save());
function put(w: World, anchor: number, deep = false, sieve = 1) {
  const on = w.terrain.elevation.findIndex((v, i) => v <= w.sea && i % TW > 6 && i % TW < TW - 6 && i > TW * 6 && w['isDeep']((i % TW + 0.5) * TILE, (Math.floor(i / TW) + 0.5) * TILE) === deep && w['isDeep']((i % TW + 1.5) * TILE, (Math.floor(i / TW) + 0.5) * TILE) === deep), g = randomGenome(new Rng(2)); g.fill(0); g.set(SWIMMER); g[G.size] = 0.5; g[G.sieve] = sieve; g[G.anchor] = anchor;
  const c = w.spawn(g, (on % TW + 0.5) * TILE, (Math.floor(on / TW) + 0.5) * TILE, null, 40); c.out.fill(0); return c;
}
test('no mar baixo fica preso quem não faz mais força do que a que o prende', () => {
  const w = sea(), c = put(w, 0.5); c.out[0] = 0.3; assert.ok(w.moored(c)); c.out[0] = 0.6; assert.ok(!w.moored(c)); c.out[0] = 0; assert.ok(!w.moored(put(w, 0))); assert.ok(!w.moored(put(w, 1, true)), 'no mar largo não há a que se agarrar');
  c.out[0] = 0.3; c.v = 1; const x = c.x, y = c.y; w['index'](); w.move(c, stride()); assert.deepEqual([c.x, c.y, c.v], [x, y, 0]);
});
test('preso gasta menos e come do que a corrente traz, e solto nada pior', () => {
  const spend = (gene: number) => { const w = sea(), c = put(w, gene), e = c.energy; w['index'](); for (let i = 0; i < 50; i++) w.move(c, stride()); return e - c.energy; }; assert.ok(spend(1) < spend(0) * 0.8);
  const far = (gene: number) => { const w = sea(), c = put(w, gene, true), x = c.x, y = c.y; c.out[0] = 1; w['index'](); for (let i = 0; i < 20; i++) w.move(c, stride()); return Math.hypot(c.x - x, c.y - y); }; assert.ok(far(1) < far(0));
  const eat = (gene: number) => { const w = sea(), c = put(w, gene); c.v = 0; w.soup!.fill(0.8); let got = 0; for (let i = 0; i < 40; i++) { w.tick++; got += w['filter'](c, w.soup!, 1, 0); } return got; }; assert.ok(eat(1) > eat(0) * 2);
});
test('é notícia uma vez, e a ficha di-lo', () => {
  const w = sea(), first = put(w, 0.6); for (let i = 1; i < BED; i++) put(w, 0.6).species = first.species; w.species.get(first.species)!.recognised = true; w.events.length = 0; w['lookForBed'](w.anchors!);
  const said = narrate(w.events.find((e) => e.type === 'presos')!)!; assert.match(said.text, /a corrente que lhes traz/); assert.doesNotMatch(said.text, /undefined|NaN/); assert.match(holds({ gene: 0.4, held: true }), /preso/); assert.equal(holds({ gene: 0, held: false }), '');
});
test('liga-se num mundo vivo sem mudar nada, herda-se e guarda-se', () => {
  const w = new World(3, false); w.spring(); run(w, 900); const plain = World.load(JSON.parse(print(w))); assert.deepEqual(welcome(w, ['prender']), ['prender']); w.events.length = 0; const at = (v: World) => v.creatures.map((c) => [c.x, c.energy]); assert.deepEqual(at(run(w, 1)), at(run(plain, 1)));
  for (const c of w.creatures) c.genome[G.anchor] = 0.7; const copy = World.load(JSON.parse(print(w))); assert.equal(print(copy), print(w)); assert.equal(print(run(copy, 150)), print(run(w, 150)));
});
