import assert from 'node:assert/strict';
import { test } from 'node:test';
import { dateOf, narrate } from '../src/chronicle.ts';
import { DAY, SEASON, YEAR } from '../src/engine/config.ts';
import { encodeGenome, randomGenome } from '../src/engine/genome.ts';
import { Rng } from '../src/engine/rng.ts';
import { World } from '../src/engine/world.ts';
import { BODY, encodeFilm, encodeFrame } from '../src/frame.ts';
import { UNMEASURED } from '../src/sides.ts';
import { STAT_EVERY, Store } from '../src/store.ts';

test('datas em português', () => {
  assert.equal(dateOf(0), 'Ano 1, 1.º dia da primavera');
  assert.equal(dateOf(YEAR + SEASON), 'Ano 2, 1.º dia do verão');
});
test('todos os acontecimentos reais têm texto completo', () => {
  const w = new World(2), seen = new Set<string>(); w.parasites = true;
  for (let i = 0; i < 45000; i++) {
    w.step();
    for (const e of w.events) {
      const n = narrate(e); if (!n && e.type === 'população' && e.tick < YEAR) continue;
      assert.ok(n, `sem texto para ${e.type}`);
      assert.doesNotMatch(n.title + n.text, /undefined|null|NaN/);
      seen.add(e.type);
    }
    w.events.length = 0;
  }
  for (const t of ['espécie', 'extinção', 'ano', 'natal']) assert.ok(seen.has(t), `nunca aconteceu: ${t}`);
});
test('a base recupera o último instante e esquece o que veio depois', () => {
  const s = new Store(':memory:'), w = new World(4);
  for (let i = 0; i < 100; i++) w.step();
  const e = { type: 'x', title: 'a', text: 'b', weight: 1 as const, ref: null };
  s.add({ ...e, tick: 50 }); s.save(w.save()); s.add({ ...e, tick: 150 });
  assert.deepEqual(s.restore(), JSON.parse(JSON.stringify(w.save())));
  assert.deepEqual(s.entries(1e9, 10, 1).map((x) => x.tick), [50]);
});
test('um gesto feito em pausa não deixa espécies fantasma', () => {
  const s = new Store(':memory:'), w = new World(4), g = encodeGenome(randomGenome(new Rng(1)));
  for (let i = 0; i < 100; i++) w.step();
  w.events.length = 0; s.save(w.save());
  w.apply({ type: 'revive', id: 77, name: 'Musa perdida', genome: g });
  for (const e of w.events) s.track(e);
  assert.equal(s.speciesTotal(), 1); s.restore(); assert.equal(s.speciesTotal(), 0);
});
test('o histórico não cresce sem fim e acaba sempre no presente', () => {
  const s = new Store(':memory:');
  for (let i = 1; i <= 60000; i++) s.stat({ tick: i * STAT_EVERY, pop: i, species: 1, carn: 0, swim: 0, food: 0, trees: 0, gen: 0, skill: 50, muta: null, polpa: null, casca: null, raiz: null, neuronios: null, ...UNMEASURED, lados: i % 90 });
  const r = s.stats();
  assert.ok(r.length > 300 && r.length <= 402, String(r.length));
  assert.equal(r.at(-1)!.pop, 60000); assert.ok(r.every((x) => x.lados === x.pop % 90 && x.pedacos === null));
  assert.ok(r.every((x, i) => x.tick === x.pop * STAT_EVERY && (!i || x.tick > r[i - 1]!.tick)));
});
test('o filme tem limites e lê-se do princípio ao fim', () => {
  const s = new Store(':memory:'), w = new World(4);
  for (let i = 0; i < 1000; i++) w.step();
  for (let d = 1; d <= 3000; d++) { w.tick = d * DAY; s.film(w.tick, encodeFilm(w)); }
  const r = s.reel(); let o = 0, n = 0, last = 0;
  while (o < r.length) { last = r.readUInt32LE(o); o += 8 + r.readUInt32LE(o + 4) * 4; n++; }
  assert.equal(o, r.length); assert.ok(n > 300 && n <= 602, String(n)); assert.equal(last, 3000 * DAY);
});
test('listar espécies devolve antepassados mas não tudo', () => {
  const s = new Store(':memory:');
  for (let id = 1; id <= 500; id++) s.track({ tick: id, type: 'espécie', data: { id, pai: id > 490 ? id - 1 : 0, nome: `E ${id}`, nasceu: id, genoma: '' } });
  const ids = s.species([500], 3, 5).map((r) => r.id);
  for (const id of [3, 490, 495, 500]) assert.ok(ids.includes(id));
  assert.ok(ids.length < 20); assert.equal(s.speciesTotal(), 500);
  // 491 a 500 descendem todas da 490; a 7 está sozinha.
  assert.deepEqual(s.roots([500, 495, 7]).map((r) => [r.name, r.n]), [['E 490', 2], ['E 7', 1]]); assert.deepEqual(s.roots([]), []);
});
test('a pesquisa trata % e _ como letras', () => {
  const s = new Store(':memory:'), e = { tick: 1, type: 'x', weight: 1 as const, ref: null };
  s.add({ ...e, title: 'Fim de Musa', text: 'nada' }); s.add({ ...e, title: 'Outra', text: 'perdeu 50% da Musa' });
  assert.equal(s.search('musa').length, 2); assert.equal(s.search('%').length, 1); assert.equal(s.search('_').length, 0); assert.equal(s.search("' OR 1=1").length, 0);
});
test('princípio e fim de uma epidemia têm texto, no singular e no plural', () => {
  const story = (type: string, data: Record<string, string | number>) => { const n = narrate({ tick: YEAR, type, data })!; assert.doesNotMatch(n.title + n.text, /undefined|null|NaN/); return n.text; };
  assert.match(story('epidemia', { id: 1, modo: 'nadadores', cor: 'azul', doentes: 20, especie: 'Musa velox', ha: DAY }), /^20 bichos .*cor azul.*Musa velox/);
  const end = { id: 1, modo: 'nadadores', cor: 'azul', infetados: 90, pico: 31, durou: DAY * 5 };
  assert.match(story('fim-epidemia', { ...end, mortos: 1 }), /5 dias.*90.*1 morreu de fome/);
  assert.match(story('fim-epidemia', { ...end, mortos: 9 }), /9 morreram/);
  assert.match(story('fim-epidemia', { ...end, mortos: 0 }), /nenhum morreu/);
});
test('o fotograma tem o tamanho anunciado e diz quem está doente', () => {
  const w = new World(4);
  for (let i = 0; i < 1000; i++) w.step();
  w.creatures[2]!.plague = 1;
  const f = encodeFrame(w);
  w.creatures.forEach((_, i) => assert.equal(f[12 + i * BODY + 15]! & 8, i === 2 ? 8 : 0));
  assert.equal(f.length, 12 + f.readUInt16LE(8) * BODY + f.readUInt16LE(10) * 6);
});
