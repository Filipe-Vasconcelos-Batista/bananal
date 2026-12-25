import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CARE_AGE, CARE_KEPT, CARE_RATE, CARE_REACH } from '../src/engine/care.ts';
import { narrate } from '../src/chronicle.ts';
import { decodeGenome, distance, encodeGenome, foreignGenome, G, inheritCare, NG, randomGenome, think } from '../src/engine/genome.ts';
import { Rng } from '../src/engine/rng.ts';
import { World, type Creature } from '../src/engine/world.ts';

const run = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } return w; };
const print = (w: World) => JSON.stringify(w.save());
const caring = (w: World): World => { w.care = w.careMutates = true; return w; };
/** Tira a um genoma o gene do cuidado: fica como se guardava antes de ele existir, e antes de existir o do fôlego. */
const old = (s: string): string => { const v = Array.from(decodeGenome(s)); v.splice(G.care, NG - G.care); return Buffer.from(Float32Array.from(v).buffer).toString('base64'); };
const strict = (w: World) => print(w).replace(/"genome":"[^"]+"|"founder":"[^"]+"/g, '');

/** Um adulto e a sua cria, lado a lado e parados, numa ilha só deles. */
function pair(care: number): { w: World; mother: Creature; kid: Creature } {
  const w = new World(3, false), g = randomGenome(new Rng(2)); w.spontaneous = false; g[G.care] = care; g.fill(0, NG);
  const at = w.terrain.land[500]!, x = (at % 120 + 0.5) * 20, y = (Math.floor(at / 120) + 0.5) * 20;
  const mother = w.spawn(g, x, y, null, 1000); mother.born = -CARE_AGE;
  const kid = w.spawn(g.slice(), x + 10, y, mother, 20);
  return { w, mother, kid };
}
/** O que um passo muda na energia de cada um, comparado com o mesmo passo sem cuidado. */
function moved(setup: (p: ReturnType<typeof pair>) => void, care = 0.5): [number, number] {
  const a = pair(care), b = pair(care); for (const p of [a, b]) { p.w.care = p === a; setup(p); p.w.step(); }
  return [a.mother.energy - b.mother.energy, a.kid.energy - b.kid.energy];
}
const near = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-9, `${a} e ${b}`);

test('genomas antigos entram com o cuidado a 0 e o cérebro no sítio', () => {
  const g = randomGenome(new Rng(4)), inp = new Float64Array(22).fill(0.3), a = new Float32Array(7), b = new Float32Array(7), back = decodeGenome(old(encodeGenome(g)));
  assert.equal(g[G.care], 0); assert.deepEqual(back, g);
  think(g, inp, a); think(back, inp, b); assert.deepEqual(a, b);
  assert.deepEqual(foreignGenome(old(encodeGenome(g))), g);
  const w = new World(9); assert.ok(w.apply({ type: 'arrive', species: 'Musa peregrina', from: 'madeira', genome: old(encodeGenome(g)) }));
  assert.ok(w.apply({ type: 'revive', id: 77, name: 'Musa perdida', genome: old(encodeGenome(g)) }));
});
test('uma ilha guardada antes do cuidado abre, e guardar a meio não muda o futuro', () => {
  const s = JSON.parse(print(run(caring(new World(11)), 5000)));
  for (const c of s.creatures) { const g = decodeGenome(c.genome); g[G.care] = 0; c.genome = old(encodeGenome(g)); }
  for (const x of s.species) { x.founder = old(x.founder); delete x.caring; }
  s.ways = s.ways.map((x: { genome: string } | null) => x && { ...x, genome: old(x.genome) });
  const a = caring(World.load(s)); assert.ok(a.creatures.every((c) => c.genome[G.care] === 0));
  run(a, 6000); assert.ok(a.creatures.some((c) => c.genome[G.care]! > 0), 'o gene devia ter aparecido por mutação');
  const b = caring(World.load(JSON.parse(print(a))));
  assert.equal(print(run(b, 4000)), print(run(a, 4000)));
});
test('enquanto o cuidado não tem efeito, o gene muda mas a história é a mesma', () => {
  const off = new World(12), drift = new World(12); drift.careMutates = true;
  run(off, 12000); run(drift, 12000);
  assert.ok(drift.creatures.some((c) => c.genome[G.care]! > 0)); assert.ok(off.creatures.every((c) => c.genome[G.care] === 0));
  assert.equal(strict(off), strict(drift));
  const g = randomGenome(new Rng(1)), h = g.slice(); h[G.care] = 1; assert.equal(distance(g, h), 0);
});
test('a energia passa para a cria com perda, e só quando deve', () => {
  const [gave, got] = moved(() => {}); near(gave, -CARE_RATE * 0.5); near(got, CARE_RATE * 0.5 * CARE_KEPT);
  const none = (setup: (p: ReturnType<typeof pair>) => void, care?: number) => { const d = moved(setup, care); near(d[0], 0); near(d[1], 0); };
  none(() => {}, 0);
  none(({ kid }) => { kid.x += CARE_REACH + 5; });
  none(({ kid }) => { kid.born = -CARE_AGE; });
  none(({ mother, kid }) => { mother.energy = mother.emax * 0.2; kid.energy = kid.emax * 0.5; });
  none(({ kid }) => { kid.parent = 999; });
});
test('quem tem fome nunca morre por dar de comer', () => {
  const { w, mother, kid } = pair(1); mother.energy = 5; kid.energy = 0.5;
  while (w.byId.has(kid.id) && w.byId.has(mother.id)) { const before = mother.energy / mother.emax; w['nurse'](kid); assert.ok(mother.energy > 0 && mother.energy / mother.emax >= Math.min(before, kid.energy / kid.emax) - 1e-2); w.step(); }
});
test('o cuidado herda-se de um dos pais e fica entre 0 e 1', () => {
  const rng = new Rng(5), a = randomGenome(rng), b = a.slice(); a[G.care] = 0; b[G.care] = 1; let low = 0, high = 0;
  for (let i = 0; i < 2000; i++) { const k = a.slice(); inheritCare(k, a, b, rng); const v = k[G.care]!; assert.ok(v >= 0 && v <= 1); if (v < 0.5) low++; else high++; }
  assert.ok(Math.abs(low - high) < 200);
});
test('a crónica conta uma vez por espécie, e as descendentes já não são notícia', () => {
  const w = run(new World(9), 200), g = randomGenome(new Rng(5)); g[G.care] = 0.6;
  assert.ok(w.apply({ type: 'revive', id: 77, name: 'Musa perdida', genome: encodeGenome(g) })); w.events.length = 0;
  const told = []; w['lookForCarers'](); w['lookForCarers'](); told.push(...w.events.filter((e) => e.type === 'cuidado'));
  assert.equal(told.length, 1); assert.match(narrate(told[0]!)!.text, /Mais de metade dos Musa redivivus/);
  const first = w.creatures.find((c) => c.genome[G.care]! > 0.5)!, far = randomGenome(new Rng(77)); far[G.care] = 0.6;
  assert.equal(w.species.get(w.spawn(far, first.x, first.y, first, 50).species)!.caring, true);
  assert.equal(World.load(JSON.parse(print(w))).species.get(first.species)!.caring, true);
});
test('o painel diz quem dá e quem recebe', () => {
  const { w, mother, kid } = pair(0.8); w.care = true; w.step();
  assert.equal(w.inspect(mother.id)!.feeding, true); assert.equal(w.inspect(kid.id)!.fed, true); assert.equal(w.inspect(kid.id)!.feeding, false);
});
