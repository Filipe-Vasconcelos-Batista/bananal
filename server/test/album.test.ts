import assert from 'node:assert/strict';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { pull, yearOf } from '../src/album.ts';
import { YEAR } from '../src/engine/config.ts';
import { World } from '../src/engine/world.ts';
import { ALBUM, ALBUM_EVERY, spare, Store } from '../src/store.ts';

test('guarda uma cópia de dez em dez anos, e não mais', () => {
  const s = new Store(':memory:'), snap = new World(4).save();
  for (let y = 0; y <= 35; y++) s.save({ ...snap, tick: y * YEAR });
  assert.deepEqual(s.album().map((t) => t / YEAR), [0, 10, 20, 30]);
});
test('o que se guardou depois do instante a que se volta esquece-se', () => {
  const dir = mkdtempSync(join(tmpdir(), 'album-')), path = join(dir, 'a.db'), s = new Store(path), snap = new World(4).save();
  s.save(snap); assert.deepEqual(s.album(), [0]); s.restore(); assert.deepEqual(s.album(), [0]); s.close();
});
test('quando são de mais, larga as antigas aos poucos e nunca a primeira nem a última', () => {
  let ticks: number[] = [];
  for (let i = 0; i < 500; i++) { ticks.push(i * ALBUM_EVERY); const out = spare(ticks); if (out !== null) ticks = ticks.filter((t) => t !== out); assert.ok(ticks.length <= ALBUM); assert.equal(ticks[0], 0); assert.equal(ticks.at(-1), i * ALBUM_EVERY); }
  const gaps = ticks.slice(1).map((t, i) => (t - ticks[i]!) / ALBUM_EVERY); assert.equal(ticks.length, ALBUM);
  assert.ok(Math.max(...gaps) <= 4 * 500 / ALBUM, `um buraco de ${Math.max(...gaps)} décadas`);
});
test('um mundo tirado do álbum segue exatamente como o que lá ficou', () => {
  const dir = mkdtempSync(join(tmpdir(), 'album-')), path = join(dir, 'a.db'), s = new Store(path), w = new World(4);
  for (let i = 0; i < 200; i++) w.step();
  s.save(w.save()); for (let i = 0; i < 300; i++) w.step(); s.save(w.save()); s.close();
  const at = pull(path, 1, join(dir, 'b.db')), b = new Store(join(dir, 'b.db')), old = World.load(b.restore()!); assert.equal(at, 200); assert.equal(yearOf(at), 1);
  for (let i = 0; i < 300; i++) old.step();
  assert.deepEqual(JSON.parse(JSON.stringify(old.save())), JSON.parse(JSON.stringify(w.save()))); b.close();
  assert.throws(() => pull(path, 1, join(dir, 'b.db')), /já existe/); assert.throws(() => pull(path, 0, join(dir, 'c.db')), /nenhuma cópia/);
});
