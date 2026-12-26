import assert from 'node:assert/strict';
import { test } from 'node:test';
import { narrate } from '../src/chronicle.ts';
import { DAY, YEAR } from '../src/engine/config.ts';
import { encodeGenome, randomGenome } from '../src/engine/genome.ts';
import { Rng } from '../src/engine/rng.ts';
import { World } from '../src/engine/world.ts';
import { gazette, lasting, leaderIn, raftIn, totalIn, type Edition } from '../src/gazette.ts';
import { UNMEASURED } from '../src/sides.ts';
import { STAT_EVERY, Store } from '../src/store.ts';

/** Uma ilha sem ninguém, parada no fim do ano pedido. */
const after = (year: number) => { const w = new World(4); w.species.clear(); w.tick = year * YEAR + 1; return w; };
const named = (s: Store, id: number, pai: number, born: number, died: number | null, pico = 200, nome = `E ${id}`) => {
  s.track({ tick: born + 1, type: 'espécie', data: { id, pai, nome, nasceu: born, genoma: encodeGenome(randomGenome(new Rng(id))) } });
  if (died !== null) s.track({ tick: died, type: 'extinção', data: { id, nome, pico } });
};
const told = (s: Store, tick: number, type: string, data = {}) => s.add(narrate({ tick, type, data })!);
const balance = (s: Store, year: number, dominante: string, dominantes = 50, total = 200) => told(s, year * YEAR, 'ano', { ano: year, total, nasceram: 9, fome: 5, velhice: 3, predacao: 1, dominante, dominantes, especies: 3, arvores: 60 });
const measured = (s: Store, from: number, to: number, pop: number) => { for (let t = from * YEAR + STAT_EVERY; t <= to * YEAR; t += STAT_EVERY) s.stat({ tick: t, pop, species: 2, carn: 0, swim: 0, food: 0, trees: 0, gen: 0, skill: null, muta: null, polpa: null, casca: null, raiz: null, neuronios: null, ...UNMEASURED }); };
const all = (e: Edition) => [e.head, ...e.news].flatMap((n) => [n.title, n.lead, ...n.more]).join(' ');

test('antes dos dez anos não há edição, e nunca se passa da última', () => {
  const s = new Store(':memory:'); named(s, 1, 0, 5, null);
  assert.deepEqual(gazette(s, after(9)), { decade: 0, last: 0, edition: null });
  assert.deepEqual(gazette(s, after(9), 3), { decade: 0, last: 0, edition: null });
  assert.equal(gazette(s, after(10)).decade, 1); assert.equal(gazette(s, after(35)).edition!.to, 30); assert.equal(gazette(s, after(35), 99).decade, 3); assert.equal(gazette(s, after(35), 2).edition!.from, 11);
});
test('uma década sem acontecimentos tem manchete calma, sem inventar', () => {
  const s = new Store(':memory:'), e = gazette(s, after(20)).edition!;
  assert.equal(e.head.kind, 'sossego'); assert.deepEqual([e.portrait, e.news, e.obituaries, e.people, e.living], [null, [], [], null, []]);
  named(s, 1, 0, 5, null); for (let y = 1; y <= 30; y++) balance(s, y, 'E 1');
  const calm = gazette(s, after(30)).edition!; assert.equal(calm.head.kind, 'sem-fins'); assert.match(calm.head.lead, /única espécie/);
  assert.doesNotMatch(all(calm), /subiu|desceu|cada vez mais|menos bichos/);
});
test('quem acaba com descendentes vivos não é o fim da família', () => {
  const s = new Store(':memory:');
  named(s, 1, 0, 5, 15 * YEAR); named(s, 2, 1, 12 * YEAR, null);
  for (let y = 1; y <= 20; y++) balance(s, y, y < 14 ? 'E 1' : 'E 2');
  const e = gazette(s, after(20)).edition!;
  assert.equal(e.head.kind, 'sucessão'); assert.equal(e.head.who, 1); assert.match(e.head.title, /família|descendentes/); assert.match(e.head.lead, /Os E 2, que estão agora à frente, descendem deles/);
  assert.equal(e.obituaries[0]!.heirs, 'Descendem deles os E 2.');
});
test('a edição conta a descendência que havia no fim da década, e não a de hoje', () => {
  const s = new Store(':memory:');
  named(s, 1, 0, 5, 12 * YEAR); named(s, 2, 1, 11 * YEAR, 25 * YEAR); named(s, 3, 1, 19 * YEAR, null); s.track({ tick: 21 * YEAR, type: 'espécie', data: { id: 9, pai: 5, nome: 'E 9', nasceu: 19 * YEAR, genoma: encodeGenome(randomGenome(new Rng(9))) } }); named(s, 5, 0, 5, 13 * YEAR); named(s, 6, 0, 5, 14 * YEAR); named(s, 7, 6, 12 * YEAR, 13 * YEAR); named(s, 8, 0, 5, 16 * YEAR);
  const o = new Map(gazette(s, after(40), 2).edition!.obituaries.map((x) => [x.id, x.heirs]));
  assert.equal(o.get(1), 'Descendem deles os E 2 e E 3.'); assert.match(o.get(5)!, /ainda não têm nome/);
  assert.match(o.get(6)!, /também já acabaram/); assert.match(o.get(8)!, /Não deixaram descendentes/);
});
test('nomes repetidos: na dúvida não se diz quem ia à frente', () => {
  const s = new Store(':memory:');
  named(s, 1, 0, 5, 15 * YEAR, 200, 'Gémeo'); named(s, 2, 0, 6, null, 0, 'Gémeo'); named(s, 3, 0, 7, null);
  for (let y = 1; y <= 20; y++) balance(s, y, y <= 10 ? 'Gémeo' : 'E 3');
  assert.ok(![...['sucessão', 'nova-frente']].includes(gazette(s, after(20)).edition!.head.kind));
  // Uma que nunca chegou a tantos não pode ser a do balanço.
  const t = new Store(':memory:');
  named(t, 1, 0, 5, 15 * YEAR, 200, 'Gémeo'); named(t, 2, 0, 6, 16 * YEAR, 12, 'Gémeo'); named(t, 3, 0, 7, null);
  for (let y = 1; y <= 20; y++) balance(t, y, y <= 10 ? 'Gémeo' : 'E 3');
  const e = gazette(t, after(20)).edition!; assert.equal(e.head.kind, 'sucessão'); assert.equal(e.head.who, 1);
  assert.deepEqual(e.obituaries.map((o) => [o.id, o.nth]).sort(), [[1, 1], [2, 2]]);
});
test('sem medidas não há gráfico, e só se fala de mudança quando é grande', () => {
  const s = new Store(':memory:'); measured(s, 10, 20, 200); measured(s, 20, 30, 190); measured(s, 30, 40, 120); measured(s, 45, 50, 120);
  const w = after(50), at = (n: number) => gazette(s, w, n).edition!;
  assert.equal(at(1).people, null); assert.equal(at(2).people!.before, null); assert.deepEqual(at(3).people, { years: Array(10).fill(190), mean: 190, before: 200 });
  assert.doesNotMatch(all(at(3)), /menos bichos/); assert.equal(at(4).head.kind, 'habitantes'); assert.equal(at(5).people, null);
});
test('as contas do rio valem mais do que o nome no balanço', () => {
  const s = new Store(':memory:'); named(s, 1, 0, 5, null, 0, 'Gémeo'); named(s, 2, 0, 6, null, 0, 'Gémeo');
  for (let y = 1; y <= 20; y++) { balance(s, y, 'Gémeo'); s.flow(y * YEAR, [[0, 3], [1, y <= 10 ? 60 : 20], [2, y <= 10 ? 30 : 70]]); }
  const e = gazette(s, after(20)).edition!; assert.equal(e.head.kind, 'nova-frente'); assert.equal(e.head.who, 2); assert.match(all(e), /contavam-se 70 Gémeo em 93 habitantes/);
});
test('jangadas: só se diz que não ficaram quando foi preciso vir outra', () => {
  const s = new Store(':memory:'); named(s, 1, 0, 5, null);
  for (const y of [22, 23.2, 24.4, 29.5]) told(s, y * YEAR, 'jangada', { id: 9, modo: 'terrestres' });
  told(s, 34 * YEAR, 'jangada', { id: 9, modo: 'nadadores' });
  const w = after(40), many = gazette(s, w, 3).edition!, one = gazette(s, w, 4).edition!;
  assert.equal(many.head.kind, 'jangada'); assert.match(many.head.lead, /Quatro jangadas.+Com as primeiras três não ficaram; da última ainda é cedo/);
  assert.match(all(one), /Os nadadores voltaram de jangada/);
});
test('pragas em dois anos dizem-se no plural', () => {
  const s = new Store(':memory:'); named(s, 1, 0, 5, null);
  for (const y of [3, 7]) s.add({ tick: y * YEAR - 1, type: 'clima', title: 'Praga nas bananeiras', text: 'x', weight: 3, ref: null });
  assert.match(gazette(s, after(10), 1).edition!.weather, /Praga nas bananeiras nos anos 3 e 7\./);
});
test('o que se lê na crónica acompanha o que o cronista escreve', () => {
  for (let y = 1; y <= 6; y++) { const t = narrate({ tick: y * YEAR, type: 'ano', data: { ano: y, total: 181, nasceram: 9, fome: 5, velhice: 3, predacao: 1, dominante: 'Zebunax natalis', dominantes: 57, especies: 3, arvores: 60 } })!.text; assert.deepEqual(leaderIn(t), { name: 'Zebunax natalis', count: 57 }); assert.equal(totalIn(t), 181); }
  assert.equal(raftIn(narrate({ tick: DAY, type: 'jangada', data: { id: 1, modo: 'terrestres' } })!.text), 'terrestres');
  assert.equal(raftIn('Há um ano que quase não se viam nadadores na ilha.'), 'nadadores', 'as notícias antigas continuam a ler-se');
  for (const vezes of [1, 3]) assert.equal(raftIn(narrate({ tick: DAY, type: 'jangada', data: { id: 1, modo: 'caçadores', vezes } })!.text), 'caçadores');
  const s = new Store(':memory:'), t = 13 * YEAR; named(s, 5, 0, t, t + 9 * DAY, 13, 'Paragale novus'); told(s, t, 'chegada', { id: 77, especie: 'Paragale novus', ilha: 'madeira' });
  const e = gazette(s, after(20)).edition!; assert.equal(e.head.title, 'Vieram de outra ilha e duraram nove dias'); assert.equal(e.head.who, 5);
  assert.deepEqual([DAY, 11 * DAY, YEAR * 1.2, YEAR * 1.6, YEAR * 20].map((v) => lasting(v)), ['um dia', 'onze dias', 'pouco mais de um ano', 'dois anos', '20 anos']);
});
test('ler a Gazeta não muda a ilha', () => {
  const s = new Store(':memory:'), w = new World(2), twin = new World(2); balance(s, 1, 'x');
  for (let i = 0; i < 4000; i++) { w.step(); twin.step(); for (const e of w.events) s.track(e); w.events.length = twin.events.length = 0; }
  // O relógio adianta-se só para a leitura: simular dez anos demorava demais.
  const tick = w.tick; w.tick = 10 * YEAR; const before = JSON.stringify([s.lineages(), s.between(0, 1e9)]), first = JSON.stringify(gazette(s, w)); assert.ok(gazette(s, w).edition); assert.equal(JSON.stringify(gazette(s, w)), first);
  assert.equal(JSON.stringify([s.lineages(), s.between(0, 1e9)]), before); w.tick = tick;
  for (let i = 0; i < 500; i++) { w.step(); twin.step(); } assert.deepEqual(w.save(), twin.save());
});
