import assert from 'node:assert/strict';
import { test } from 'node:test';
import { H, MAX_CREATURES, MAX_FOOD, W } from '../src/engine/config.ts';
import { duel } from '../src/duel.ts';
import { decodeGenome, distance, encodeGenome, mutate, randomGenome, think } from '../src/engine/genome.ts';
import { apart, REACH } from '../src/engine/parasites.ts';
import { Rng } from '../src/engine/rng.ts';
import { skill } from '../src/skill.ts';
import { think as thinkWeb } from '../../web/src/brain.ts';
import { wayOf, World } from '../src/engine/world.ts';

const run = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } return w; };
const print = (w: World) => JSON.stringify(w.save());

test('a mesma semente dá sempre a mesma história', () => {
  assert.equal(print(run(new World(7), 4000)), print(run(new World(7), 4000)));
  assert.notEqual(print(run(new World(7), 200)), print(run(new World(8), 200)));
});
test('guardar e recuperar não altera o futuro', () => {
  const a = run(new World(11), 5000), b = World.load(JSON.parse(print(a)));
  assert.equal(print(run(b, 3000)), print(run(a, 3000)));
});
test('observar um bicho não altera o futuro', () => {
  const a = run(new World(3), 3000), b = World.load(JSON.parse(print(a)));
  for (let i = 0; i < 300; i++) { assert.ok(a.inspect(a.creatures[i % a.creatures.length]!.id)); a.step(); b.step(); }
  a.events.length = b.events.length = 0;
  assert.equal(print(a), print(b));
});
/** Uma ilha com uma epidemia acabada de rebentar: adoece um bicho e os quinze do mesmo modo de vida mais parecidos com ele na cor. */
function outbreak(seed: number): World {
  const w = run(new World(seed), 5000), hue = w.creatures[0]!.genome[8]!, way = wayOf(w.creatures[0]!.genome);
  w.parasites = true;
  const p = { id: w.nextPlague++, born: w.tick, way, key: hue, infected: 0, dead: 0, active: 0, peak: 0, known: false };
  w.plagues.set(p.id, p);
  const near = [...w.creatures].filter((c) => !c.plague && wayOf(c.genome) === way).sort((a, b) => apart(a.genome[8]!, hue) - apart(b.genome[8]!, hue));
  for (const c of near.slice(0, 16)) w['infect'](c, p, hue);
  return w;
}
test('guardar, recuperar e observar a meio de uma epidemia não altera o futuro', () => {
  const a = run(outbreak(11), 300), b = World.load(JSON.parse(print(a)));
  b.parasites = true;
  assert.equal(print(b), print(a));
  const sick = a.creatures.find((c) => c.plague)!;
  assert.ok(a.inspect(sick.id)!.ill!.left > 0); let healed = false;
  for (let i = 0; i < 4000; i++) { a.inspect(a.creatures[i % a.creatures.length]!.id); a.step(); b.step(); a.events.length = b.events.length = 0; healed ||= a.creatures.some((c) => c.immuneUntil > a.tick); }
  assert.ok(healed, 'alguém devia ter sarado');
  assert.equal(print(a), print(b));
});
test('ilhas guardadas antes dos parasitas continuam a abrir', () => {
  const s = JSON.parse(print(run(new World(11), 2000)));
  delete s.plagues; delete s.nextPlague;
  for (const c of s.creatures) for (const k of ['plague', 'key', 'heals', 'immuneKey', 'immuneUntil']) delete c[k];
  const w = World.load(s);
  w.parasites = true;
  assert.ok(w.creatures.every((c) => c.plague === 0 && c.immuneUntil === 0));
  run(w, 20000);
});
test('os parasitas só pegam a quem tem cor parecida, e os doentes contados são sempre os que há', () => {
  const w = outbreak(11), expose = w['expose'].bind(w), was = w['infect'].bind(w); let from = 0, caught = 0;
  w['expose'] = (a, b) => { from = a.key; expose(a, b); };
  w['infect'] = (c, p, key) => { if (p.infected && p.id === 1) { caught++; assert.ok(apart(from, c.genome[8]!) < REACH && wayOf(c.genome) === p.way); } was(c, p, key); };
  for (let i = 0; i < 15000; i++) {
    w.step(); w.events.length = 0;
    const active = new Map<number, number>();
    for (const c of w.creatures) if (c.plague) { assert.ok(c.heals > w.tick); active.set(c.plague, (active.get(c.plague) ?? 0) + 1); }
    assert.deepEqual(new Map([...w.plagues].map(([id, p]) => [id, p.active])), active);
  }
  assert.ok(caught > 0, 'ninguém pegou a ninguém');
});
test('quem sarou resiste a chaves parecidas, e quem vive de outro modo está a salvo', () => {
  const w = outbreak(11), a = w.creatures.find((c) => c.plague)!, b = w.creatures.find((c) => !c.plague && wayOf(c.genome) === wayOf(a.genome))!, tries = () => { for (let i = 0; i < 3000 && !b.plague; i++) w['expose'](a, b); return b.plague > 0; };
  b.genome[8] = a.key; b.immuneKey = a.key; b.immuneUntil = w.tick + 10;
  assert.equal(tries(), false);
  b.immuneKey = (a.key + 0.4) % 1;
  const { 4: diet, 5: aqua } = b.genome; b.genome[4] = 0; b.genome[5] = wayOf(a.genome) === 1 ? 0 : 1;
  assert.equal(tries(), false);
  b.genome[4] = diet!; b.genome[5] = aqua!;
  assert.equal(tries(), true);
});
test('os parasitas só aparecem onde os ligaram', () => {
  const w = new World(11), on = new World(11); on.parasites = true;
  assert.equal(run(w, 30000).nextPlague, 1);
  assert.ok(run(on, 30000).nextPlague > 1);
});
test('o mundo mantém-se são durante dois anos', () => {
  const w = new World(5);
  for (let i = 0; i < 30000; i++) {
    w.step(); w.events.length = 0;
    if (i % 500) continue;
    assert.ok(w.creatures.length <= MAX_CREATURES && w.nf <= MAX_FOOD);
    assert.equal(w.byId.size, w.creatures.length);
    const counts = new Map<number, number>();
    for (const c of w.creatures) {
      assert.ok(c.x >= 0 && c.x < W && c.y >= 0 && c.y < H && Number.isFinite(c.a) && c.energy > 0 && c.energy <= c.emax + 1e-3);
      counts.set(c.species, (counts.get(c.species) ?? 0) + 1);
    }
    assert.equal(counts.size, w.species.size);
    assert.equal(new Set([...w.species.values()].map((s) => s.name)).size, w.species.size, 'nomes repetidos');
    for (const [id, n] of counts) assert.equal(w.species.get(id)!.count, n);
  }
  assert.ok(w.maxGen > 5, `só ${w.maxGen} gerações`);
});
test('genomas: codificação, mutação e distância', () => {
  const rng = new Rng(1), g = randomGenome(rng), m = mutate(g, rng);
  assert.deepEqual(decodeGenome(encodeGenome(g)), g);
  assert.equal(distance(g, g), 0);
  assert.ok(distance(g, m) > 0 && distance(g, m) < 0.6);
  assert.ok(distance(g, randomGenome(rng)) > 1);
  assert.throws(() => decodeGenome('AAAA'));
});
test('uma espécie extinta pode voltar, com ligação à original', () => {
  const w = run(new World(9), 500), g = randomGenome(new Rng(5)), n = w.creatures.length;
  assert.ok(w.apply({ type: 'revive', id: 77, name: 'Musa perdida', genome: encodeGenome(g) }));
  assert.equal(w.creatures.length, n + 12);
  const s = [...w.species.values()].find((x) => x.name === 'Musa redivivus')!;
  assert.ok(s.recognised && s.count === 12 && s.root === 77);
  assert.deepEqual(w.events.map((e) => e.type), ['espécie', 'regresso']);
  assert.equal(w.events[0]!.data.pai, 77);
  assert.ok(Math.abs(w.portrait(s.id).size - g[0]!) < 1e-5);
  assert.ok(w.apply({ type: 'revive', id: 77, name: 'Musa perdida', genome: encodeGenome(g) }));
  assert.ok([...w.species.values()].some((x) => x.name === 'Musa redivivus II'));
});
test('o laboratório do browser pensa exatamente como o motor', () => {
  const rng = new Rng(8);
  for (let n = 0; n < 50; n++) {
    const g = randomGenome(rng), inp = Float64Array.from({ length: 22 }, () => rng.range(-1, 1)), a = new Float32Array(7), b = new Float32Array(7), ha = new Float32Array(10), hb = new Float64Array(10);
    think(g, inp, a, ha); thinkWeb(Array.from(g.subarray(10)), inp, hb, b);
    assert.deepEqual(a, b); assert.deepEqual(ha, Float32Array.from(hb));
  }
});
test('ao fim de alguns anos sabem ir buscar comida, e medir isso não muda o futuro', () => {
  const novice = new World(6, false), rng = new Rng(6), w = new World(6);
  for (let i = 0; i < 300; i++) novice.spawn(randomGenome(rng), 1000, 700, null, 50);
  run(w, 45000); const before = print(w), evolved = skill(w.creatures, 200);
  assert.equal(print(w), before);
  assert.ok(evolved > skill(novice.creatures, 300) + 30, `evoluídos ${evolved}%`);
});
test('passaportes: chega quem é válido, e só esse', () => {
  const w = run(new World(9), 300), g = randomGenome(new Rng(5)), n = w.creatures.length, bad = g.slice(); bad[20] = NaN; const giant = g.slice(); giant[0] = 50;
  for (const x of ['', 'lixo', encodeGenome(bad), encodeGenome(giant)]) assert.equal(w.apply({ type: 'arrive', species: 'Musa peregrina', from: 'madeira', genome: x }), false);
  assert.equal(w.creatures.length, n);
  assert.ok(w.apply({ type: 'arrive', species: 'Musa peregrina', from: 'madeira', genome: encodeGenome(g) }));
  assert.equal(w.creatures.length, n + 6); assert.equal([...w.species.values()].find((s) => s.name === 'Musa peregrina')!.count, 6);
  run(w, 100);
});
test('notáveis: só vivos, com os batizados à parte', () => {
  const w = run(new World(9), 3000), id = w.creatures[3]!.id; w.apply({ type: 'name', id, name: 'Filó' });
  const n = w.notables(); assert.deepEqual(n.mine.map((c) => c.name), ['Filó']); assert.ok(n.best.length >= 4 && n.best.every((c) => w.byId.has(c.id)));
  assert.deepEqual(new World(1, false).notables(), { mine: [], best: [] });
});
test('duelo: conta os descendentes de cada equipa e é reprodutível', () => {
  const rng = new Rng(3), a = [randomGenome(rng)], b = [randomGenome(rng)], seen: number[] = [];
  const r = duel(a, b, 42, 7, 0.1, (_, done) => seen.push(done));
  assert.deepEqual(r, duel(a, b, 42, 7, 0.1)); assert.equal(seen.length, 2);
  assert.ok(r.every((n) => Number.isInteger(n)));
});
test('os comandos do visitante', () => {
  const w = run(new World(9), 500), food = w.nf, id = w.creatures[0]!.id;
  w.apply({ type: 'bananas', x: 1200, y: 700 });
  assert.equal(w.nf, food + 25);
  assert.ok(w.apply({ type: 'name', id, name: 'Filó' }));
  assert.equal(w.inspect(id)!.name, 'Filó');
  assert.equal(w.apply({ type: 'name', id: 999999, name: 'x' }), false);
  assert.equal(w.apply({ type: 'tree', x: 1, y: 1 }), false, 'no mar não crescem bananeiras');
});
