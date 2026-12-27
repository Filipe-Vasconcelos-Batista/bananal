import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { test } from 'node:test';
import { decodeSheet, encodeSheet, sheet, trail } from '../src/atlas.ts';
import { TH, TW, YEAR } from '../src/engine/config.ts';
import { encodeGenome, G, randomGenome } from '../src/engine/genome.ts';
import { Rng } from '../src/engine/rng.ts';
import { World } from '../src/engine/world.ts';
import { encodeFilm } from '../src/frame.ts';
import { week } from '../src/week.ts';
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
test('com a erva guardada, a folha diz quanta há em cada casa, e o mundo segue igual ao que ninguém filmou', () => {
  const seen = week(new World(2, true, 2)), alone = week(new World(2, true, 2)); let frames = 0;
  for (let i = 1; i <= 2400; i++) { seen.step(); alone.step(); if (i % 100 === 0) { decodeSheet(encodeSheet(seen)); encodeFilm(seen); frames++; } }
  assert.equal(frames, 24); assert.equal(JSON.stringify(seen.save()), JSON.stringify(alone.save()));
  const w = new World(5, true, 2); w.pasture(); for (let i = 0; i < 600; i++) w.step(); const s = decodeSheet(encodeSheet(w)); assert.ok(s.grass!.some((v) => v > 0)); s.grass!.forEach((v, i) => assert.equal(v, s.relief[i]! > s.sea ? Math.max(0, Math.min(7, Math.round(w.grass!.lawn[i]! * 7))) : 0));
  const store = new Store(':memory:'); store.chart(YEAR, encodeSheet(w)); assert.ok(!('grass' in sheet(store, YEAR)!), 'o atlas da ilha não carrega o que não mostra');
});
test('antes da primeira folha vem uma imagem de pontos por ano, e uma base de antes do atlas abre na mesma', () => {
  const s = new Store(':memory:'), w = lived(); assert.equal(s.early().length, 0);
  for (let k = 0; k < 12; k++) { w.tick = k * YEAR / 4; s.film(w.tick, encodeFilm(w)); } assert.equal(s.early().length, 0, 'sem folha nenhuma não há filme'); s.chart(2 * YEAR, encodeSheet(w));
  const b = s.early(), each = 8 + w.creatures.length * 4; assert.equal(b.length, 2 * each); assert.deepEqual([b.readUInt32LE(0), b.readUInt32LE(each)], [0, YEAR]);
  const path = join(mkdtempSync(join(tmpdir(), 'filme-')), 'a.db'), old = new Store(path); old.save(w.save()); old.close(); const db = new DatabaseSync(path); db.exec('DROP TABLE atlas; DROP TABLE film'); db.close();
  const again = new Store(path); assert.ok(again.restore()); assert.deepEqual(again.charted(), []); assert.equal(again.sheet(YEAR), null); assert.equal(again.early().length, 0); again.close();
});
test('no maior dos mundos o número da casa não cabe em dois bytes, e a folha guarda-o na mesma', () => {
  const code = `const { World } = await import('./src/engine/world.ts'), { encodeSheet, decodeSheet } = await import('./src/atlas.ts'), { TW, TH, W, H } = await import('./src/engine/config.ts');
    const w = new World(5, true, 2); w.pasture(); while (w.creatures.length < 3) w.step(); const c = w.creatures[0]; c.x = W - 1; c.y = H - 1; w.trees[0].x = W - 1; w.trees[0].y = H - 1; const s = decodeSheet(encodeSheet(w));
    console.log(JSON.stringify([TW * TH - 1, s.who[0][0], s.trees[0], s.who.length === w.creatures.length, s.trees.length === w.trees.length, s.grass.length === TW * TH, s.who[0][1] === Math.round(c.genome[6] * 255) || s.who[0][1] <= 255]))`;
  const [last, who, tree, ...ok] = JSON.parse(execFileSync(process.execPath, ['--input-type=module', '-e', code], { env: { ...process.env, MUNDO: '3' }, encoding: 'utf8' })); assert.ok(last > 65536); assert.deepEqual([who, tree], [last, last]); assert.ok(ok.every(Boolean));
});
test('onde a terra começou nua, a página recebe o que a cobria, e nas folhas que não o têm recebe a erva', () => {
  const store = new Store(':memory:'), w = new World(5, true, 2); w.pasture(); const n = TW * TH; store.chart(YEAR, encodeSheet(w));
  w.verdure = { film: new Float32Array(n).fill(1), soil: new Float32Array(n) } as World['verdure']; store.chart(2 * YEAR, encodeSheet(w)); const s = decodeSheet(store.sheet(2 * YEAR)!), read = (y: number) => [...Buffer.from(sheet(store, y * YEAR, true)!.cover!, 'base64')];
  assert.deepEqual(read(2), [...s.cover!]); assert.ok(read(2).includes(4)); assert.deepEqual([1, 2].map((y) => sheet(store, y * YEAR, true)!.partial), [true, undefined]); assert.deepEqual(read(1), [...decodeSheet(store.sheet(YEAR)!).grass!]); assert.ok(!('cover' in sheet(store, YEAR)!));
});
