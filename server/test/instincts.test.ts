import assert from 'node:assert/strict';
import { test } from 'node:test';
import { YEAR } from '../src/engine/config.ts';
import { G, GENOME_LEN, NG, NH, NI, randomGenome } from '../src/engine/genome.ts';
import { Rng } from '../src/engine/rng.ts';
import { World } from '../src/engine/world.ts';
import { ask, due, EVERY, newsOf, type Reading } from '../src/instincts.ts';
import { Store } from '../src/store.ts';

const print = (w: World) => JSON.stringify(w.save());
const rows = (...reads: Reading[]) => reads.map((read, i) => ({ tick: i * EVERY * YEAR, read }));
/** Um cérebro que só sabe virar-se para o lado da fruta, ou para o outro. */
const turner = (force: number) => { const g = new Float32Array(GENOME_LEN); g[G.shut] = 0.5; g[NG + 5] = force; g[NG + NI * NH + NH + 1] = 1; return g; };

test('ao acaso dá metade para cada lado, e perguntar não muda nada no mundo', () => {
  const w = new World(4, false); w.creatures = []; const rng = new Rng(9); for (let i = 0; i < 400; i++) w.spawn(randomGenome(rng), 1000, 700, null, 50);
  const was = print(w), r = ask(w)!; assert.equal(print(w), was); assert.deepEqual(Object.keys(r), ['fruta', 'carne', 'outros']); for (const v of Object.values(r)) assert.ok(Math.abs(v - 0.5) < 0.1, `${v}`); assert.deepEqual(ask(w), r);
  w.creatures.length = 10; assert.equal(ask(w), null);
});
test('quem nasce virado para a fruta nota-se, e quem lhe vira costas também', () => {
  const of = (force: number) => { const w = new World(4, false); w.creatures = []; for (let i = 0; i < 80; i++) w.spawn(turner(force), 1000, 700, null, 50); return ask(w)!; };
  const a = of(1).fruta!, b = of(-1).fruta!; assert.deepEqual([a, b], [1, 0]); assert.equal(of(0).fruta, 0.5);
});
test('com os sentidos a mais também se pergunta pelo cheiro a caçadores e pelo barulho', () => {
  const w = new World(12, true, 2); while (w.creatures.length < 80) w.step(); const few = Object.keys(ask(w)!); w.gale(); w.hark(); const all = Object.keys(ask(w)!); assert.ok(!few.includes('barulho')); assert.ok(all.includes('barulho') && all.includes('caçadores')); assert.equal(all.includes('água'), !!w.rivers);
});
test('só é notícia à segunda vez, uma de cada vez, e não se repete', () => {
  assert.equal(newsOf(rows({ fruta: 0.95 })), null); const n = newsOf(rows({ fruta: 0.95 }, { fruta: 0.93 }))!; assert.match(n.title, /gostar de fruta/); assert.match(n.text, /93 em cada 100/); assert.equal(n.tick, EVERY * YEAR);
  assert.equal(newsOf(rows({ fruta: 0.95 }, { fruta: 0.6 })), null); assert.equal(newsOf(rows({ fruta: 0.95 }, { fruta: 0.93 }, { fruta: 0.95 })), null);
  const two = rows({ fruta: 0.9, outros: 0.04 }, { fruta: 0.9, outros: 0.04 }, { fruta: 0.9, outros: 0.04 }); assert.match(newsOf(two.slice(0, 2))!.text, /96 em cada 100 .* viram costas a qualquer bicho/); assert.match(newsOf(two)!.title, /fruta/);
});
test('um instinto só se perde depois de o haver, e pode virar-se do avesso', () => {
  assert.equal(newsOf(rows({ carne: 0.5 }, { carne: 0.5 })), null); const had = [{ carne: 0.9 }, { carne: 0.9 }];
  assert.match(newsOf(rows(...had, { carne: 0.55 }, { carne: 0.45 }))!.title, /Perdeu-se/); assert.match(newsOf(rows(...had, { carne: 0.1 }, { carne: 0.1 }))!.text, /Dantes era ao contrário/);
});
test('a loja guarda as provas por ordem, e pergunta-se de dez em dez anos', () => {
  const s = new Store(':memory:'); s.asked(20 * YEAR, { fruta: 0.7 }); assert.deepEqual(s.asked(10 * YEAR, { fruta: 0.6 }).map((r) => r.read.fruta), [0.6, 0.7]); s.close();
  assert.ok(due(10 * YEAR)); assert.ok(!due(11 * YEAR)); assert.ok(!due(10 * YEAR + 1));
});
