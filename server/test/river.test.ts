import assert from 'node:assert/strict';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { test } from 'node:test';
import { DAY, YEAR } from '../src/engine/config.ts';
import { decodeGenome, encodeGenome, G, randomGenome } from '../src/engine/genome.ts';
import { Rng } from '../src/engine/rng.ts';
import { World } from '../src/engine/world.ts';
import { measure, river, type Flow } from '../src/river.ts';
import { Store } from '../src/store.ts';

const named = (s: Store, id: number, pai = 0, tick = 1) => s.track({ tick, type: 'espécie', data: { id, pai, nome: `E ${id}`, nasceu: tick, genoma: encodeGenome(randomGenome(new Rng(id))) } });
const at = (tick: number) => { const w = new World(4); w.tick = tick; return w; };

test('a medida soma todos os vivos, junta os sem nome e não muda o futuro', () => {
  const w = new World(2), twin = new World(2);
  for (let i = 0; i < 9000; i++) { w.step(); twin.step(); if (i % 300 === 0) measure(w); }
  const f = measure(w);
  assert.deepEqual(w.save(), twin.save());
  assert.equal(f.reduce((s, [, n]) => s + n, 0), w.creatures.length);
  assert.ok(f.some(([id]) => id), 'nenhuma espécie com nome');
  for (const [id, n] of f) if (id) { assert.ok(w.species.get(id)!.recognised); assert.equal(n, w.species.get(id)!.count); }
  assert.equal(f.find(([id]) => !id)![1], [...w.species.values()].filter((s) => !s.recognised).reduce((s, x) => s + x.count, 0));
});
test('o rio perde pormenor com a idade, sempre no mesmo dia do ano, e a resposta tem limites', () => {
  const s = new Store(':memory:'), days = 30000;
  for (let id = 1; id <= 300; id++) named(s, id, id - 1, id * 100 * DAY - DAY);
  // Cada espécie dura 400 dias e nasce uma a cada 100: há sempre quatro ao mesmo tempo.
  for (let d = 1; d <= days; d++) { const f: Flow[] = [[0, 7]]; for (let k = Math.max(1, Math.floor(d / 100) - 3); k <= Math.min(300, Math.floor(d / 100)); k++) f.push([k, 20 + k % 50]); s.flow(d * DAY, f); }
  const all = s.river(0, 1e9).rows.map((r) => r.tick / DAY);
  assert.ok(all.length < 1500 + 950 + 600, String(all.length));
  assert.ok(all.slice(1).filter((d) => d < days - 12200).every((d) => d % 36 === 0)); assert.ok(all.slice(1).filter((d) => d < days - 1400).every((d) => d % 12 === 0));
  assert.equal(all.filter((d) => d > days - 1000).length, 1000);
  const r = river(s, at(days * DAY), 0, 400, 150); assert.equal(r.since, DAY);
  assert.ok(r.ticks.length > 250 && r.ticks.length <= 402, String(r.ticks.length)); assert.equal(r.ticks.at(-1), days * DAY);
  assert.ok(r.ticks.every((t, i) => !i || t > r.ticks[i - 1]!)); assert.ok(r.ticks.every((t) => t % YEAR === 0));
  assert.equal(r.currents.length, 150); assert.ok(r.folded > 0); assert.ok(r.currents.some((c) => c.id === 300), 'falta a mais recente');
  assert.ok(JSON.stringify(river(s, at(days * DAY))).length < 200_000);
  // Nada se perde: o que não cabe está nos outros, e os pais apontam para quem aparece.
  const ids = new Set(r.currents.map((c) => c.id)), rows = s.river(0, 400).rows;
  rows.forEach((row, i) => assert.equal(row.flows.reduce((n, f) => n + f[1], 0), r.others[i]! + r.currents.reduce((n, c) => n + (c.counts[i - c.start] ?? 0), 0)));
  for (const c of r.currents) { assert.ok(!c.parent || ids.has(c.parent)); assert.ok(Math.abs(c.hue - decodeGenome(s.speciesById(c.id)!.genome)[G.hue]!) < 0.001); assert.equal(c.from, c.id > 1 ? `E ${c.id - 1}` : ''); }
  const near = river(s, at(days * DAY), 20); assert.ok(near.ticks.length >= 240 && near.ticks.length <= 242); assert.equal(near.since, r.since);
});
test('depois de uma falha, o rio volta ao último instante guardado', () => {
  const s = new Store(':memory:'), w = at(5 * DAY); named(s, 1);
  for (let d = 1; d <= 5; d++) s.flow(d * DAY, [[0, d]]);
  s.save(w.save()); for (let d = 6; d <= 9; d++) s.flow(d * DAY, [[0, d]]);
  assert.equal(river(s, w).ticks.length, 9); s.restore();
  assert.deepEqual(river(s, w).ticks, [1, 2, 3, 4, 5].map((d) => d * DAY));
  s.flow(6 * DAY, [[0, 60]]); assert.equal(river(s, w).others.at(-1), 60);
});
test('uma ilha antiga, sem a tabela, começa a contar agora e não inventa o passado', () => {
  const path = join(mkdtempSync(join(tmpdir(), 'rio-')), 'antiga.db'), w = at(70 * YEAR);
  const before = new Store(path); named(before, 9, 0, 3 * YEAR); before.film(DAY, Buffer.alloc(8)); before.save(w.save()); before.close();
  const raw = new DatabaseSync(path); raw.exec('DROP TABLE river'); raw.close();
  const s = new Store(path); s.restore();
  assert.deepEqual(river(s, w), { now: 70 * YEAR, since: null, ticks: [], currents: [], others: [], folded: 0 });
  s.flow(70 * YEAR + DAY, [[0, 3]]); const r = river(s, w);
  assert.equal(r.since, 70 * YEAR + DAY); assert.deepEqual(r.others, [3]); s.close();
});
