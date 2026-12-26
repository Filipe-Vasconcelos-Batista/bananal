import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BANDS, bandOf, CUTS as WEB, FEW, placeOf as webPlace } from '../../web/src/lives.ts';
import { census, CUTS, lived, MEDIA, memory, MOST, placeOf, PLACES, type Census } from '../src/census.ts';
import { DAY, YEAR } from '../src/engine/config.ts';
import { encodeGenome, G, randomGenome } from '../src/engine/genome.ts';
import { Rng } from '../src/engine/rng.ts';
import { liftOf } from '../src/engine/wings.ts';
import { World } from '../src/engine/world.ts';
import { Store } from '../src/store.ts';
import { WAY_OF } from '../src/ways.ts';

test('o servidor e a página cortam o mapa das vidas pelos mesmos sítios', () => {
  assert.deepEqual([WEB.lift, WEB.dive, WEB.swim, WEB.diet, WEB.size], [CUTS.lift, CUTS.dive, CUTS.swim, CUTS.diet, CUTS.size]); assert.equal(FEW, WAY_OF);
  assert.deepEqual(BANDS.map((b) => b.at), [...MEDIA]);
  const rng = new Rng(7), seen = new Set<number>();
  for (let i = 0; i < 20000; i++) {
    const g = randomGenome(rng); for (const k of [G.size, G.diet, G.aqua, G.wings, G.dive]) g[k] = rng.next(); const r = 4 + g[G.size]! * 10;
    const here = placeOf({ genome: g, lift: liftOf(g[G.wings]!, r) }), b = { r, diet: g[G.diet]!, aqua: g[G.aqua]!, wings: g[G.wings]!, dive: g[G.dive]! };
    assert.equal(here, bandOf(b) * 9 + webPlace(b)); seen.add(here);
  }
  // No ar não cabem os maiores: nenhuma asa os levanta.
  assert.ok(seen.size > PLACES - 4, String(seen.size));
});
test('contar os lugares soma todos os vivos e não muda o futuro', () => {
  const w = new World(2), twin = new World(2);
  for (let i = 0; i < 5000; i++) { w.step(); twin.step(); if (i % 300 === 0) census(w); }
  const c = census(w); assert.deepEqual(w.save(), twin.save());
  assert.equal(c.places.length, PLACES); assert.equal(c.places.reduce((s, k) => s + k, 0), w.creatures.length); assert.ok(c.kin.length);
  for (const [id, n, diet, size, medium] of c.kin) { assert.equal(n, w.species.get(id)!.count); assert.ok(diet >= 0 && diet <= 100 && size >= 0 && size <= 100 && medium >= 0 && medium < 4); }
});
test('a memória guarda um ano de cada vez, perde pormenor com a idade e volta atrás com a ilha', () => {
  const s = new Store(':memory:'), w = new World(4), full = (y: number): Census => ({ places: Array(PLACES).fill(y % 20), kin: Array.from({ length: MOST }, (_, i) => [100000 + i, 1000, 100, 100, 1]) });
  for (let i = 0; i < 100; i++) w.step();
  assert.equal(s.livedLast(), null); assert.deepEqual(memory(s, w), { ticks: [], places: [], kin: [], species: [] });
  s.track({ tick: 1, type: 'espécie', data: { id: 100000, pai: 0, nome: 'Musa prima', nasceu: 1, genoma: encodeGenome(randomGenome(new Rng(1))) } });
  for (let y = 5; y <= 2000; y++) s.remember(y * YEAR, full(y));
  assert.ok(JSON.stringify(full(19)).length < 2100); assert.equal(s.livedLast(), 0);
  const all = s.memories(1e9).map((r) => r.tick / YEAR); assert.equal(all[0], 5); assert.ok(all.slice(1).filter((y) => y < 1000).every((y) => y % 3 === 0)); assert.equal(all.filter((y) => y >= 1000).length, 1001);
  const m = memory(s, w); assert.ok(m.ticks.length > 350 && m.ticks.length <= 501, String(m.ticks.length)); assert.equal(m.ticks.at(-1), 2000 * YEAR); assert.ok(m.ticks.every((t, i) => !i || t > m.ticks[i - 1]!));
  assert.deepEqual(m.species.map((x) => x.name), ['Musa prima']); assert.equal(lived(m.places[0]!), m.places[0]![0]! >= 12 ? PLACES : 0);
  w.tick = 1500 * YEAR + DAY; s.save(w.save()); s.restore(); assert.equal(s.memories(1e9).at(-1)!.tick, 1500 * YEAR);
});
