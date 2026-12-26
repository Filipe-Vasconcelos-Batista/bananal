import assert from 'node:assert/strict';
import { test } from 'node:test';
import { decodeSheet, encodeSheet, sheet, trail } from '../src/atlas.ts';
import { TH, TW, YEAR } from '../src/engine/config.ts';
import { encodeGenome, G, randomGenome } from '../src/engine/genome.ts';
import { Rng } from '../src/engine/rng.ts';
import { World } from '../src/engine/world.ts';
import { Store } from '../src/store.ts';

const lived = (): World => { const w = new World(5, true, 2); while (w.creatures.length < 8) { w.step(); w.events.length = 0; } return w; };
test('uma folha diz a terra, as árvores e os bichos, é pequena e não mexe na ilha', () => {
  const w = lived(), before = JSON.stringify(w.save()), body = encodeSheet(w), s = decodeSheet(body); assert.equal(JSON.stringify(w.save()), before);
  assert.deepEqual([s.tw, s.th, s.tick, s.trees.length, s.who.length], [TW, TH, w.tick, w.trees.length, w.creatures.length]); assert.ok(body.length < TW * TH + w.trees.length * 2 + w.creatures.length * 8);
  for (let i = 0; i < s.relief.length; i++) assert.equal(s.relief[i]! > s.sea, w.terrain.elevation[i]! > w.sea); assert.equal(s.who[0]![1], Math.round(w.creatures[0]!.genome[G.hue]! * 255));
});
test('guarda-se uma por ano, as antigas rareiam, e a primeira fica', () => {
  const s = new Store(':memory:'), w = new World(5); for (let y = 1; y <= 420; y++) { w.tick = y * YEAR; s.chart(w.tick, y % 20 ? Buffer.alloc(1) : encodeSheet(w)); }
  const years = s.charted().map((t) => t / YEAR); assert.equal(years[0], 1); assert.ok(years.includes(100) && !years.includes(101) && years.includes(401) && years.includes(402)); assert.equal(decodeSheet(s.sheet(100 * YEAR + 7)!).tick, 100 * YEAR); assert.equal(s.sheet(0), null);
});
test('a página lê os nomes e as notícias, e o caminho de uma espécie segue-a', () => {
  const s = new Store(':memory:'), w = lived(), id = w.creatures[0]!.species, own = w.creatures.slice(0, 6); for (const c of own) c.species = id; w.species.get(id)!.recognised = true;
  s.track({ tick: 1, type: 'espécie', data: { id, pai: 0, nome: 'Andarilhos', nasceu: 1, genoma: encodeGenome(randomGenome(new Rng(1))) } });
  for (const y of [1, 2]) { w.tick = y * YEAR; own.forEach((c) => { c.x = 100 * y; c.y = 50; }); s.chart(w.tick, encodeSheet(w)); }
  const p = sheet(s, 2 * YEAR)!; assert.ok(p.kinds.some((k) => k.id === id && k.name === 'Andarilhos')); assert.ok(Array.isArray(p.news)); const t = trail(s, id); assert.equal(t.length, 2); assert.equal(t[1]![1] - t[0]![1], 5); assert.equal(t[0]![3], 6); assert.deepEqual(trail(s, 987654), []);
});
