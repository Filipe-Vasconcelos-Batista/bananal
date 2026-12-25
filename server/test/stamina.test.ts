import assert from 'node:assert/strict';
import { test } from 'node:test';
import { narrate } from '../src/chronicle.ts';
import { encodeFrame } from '../src/frame.ts';
import { decodeGenome, distance, encodeGenome, G, GENOME_LEN, inherit, NG, randomGenome, think } from '../src/engine/genome.ts';
import { Rng } from '../src/engine/rng.ts';
import { breathe, gaitOf, MIDDLE, paceOf, REST, WALK } from '../src/engine/stamina.ts';
import { World, type Creature } from '../src/engine/world.ts';

const run = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } return w; };
const print = (w: World) => JSON.stringify(w.save());
const tiring = (w: World): World => { w.breath = w.breathMutates = true; return w; };
/** Quanto corre em `t` instantes quem começa com o fôlego cheio e vai sempre a toda a força, em vezes a velocidade do corpo. */
const reach = (gene: number, t: number): number => { const g = gaitOf(gene); let w = 1, d = 0; for (let i = 0; i < t; i++) { d += paceOf(g, w); w = breathe(w, 1, g.lasts); } return d; };
/** Um bicho sozinho em terra firme, a andar sempre com a mesma força. */
function runner(gene: number, force: number, breath = true): { w: World; c: Creature; go: (n: number) => number } {
  const w = new World(3, false), g = new Float32Array(GENOME_LEN).fill(0); w.spontaneous = false; w.breath = breath; g[G.breath] = gene; g[G.speed] = 0.5; g[G.size] = 0.5;
  // Sem ligações nenhumas, só o viés da saída «andar» conta.
  g[NG + 22 * 10 + 10] = Math.atanh(Math.min(0.999999, Math.max(-0.999999, force)));
  const at = w.terrain.land[500]!, x = (at % 120 + 0.5) * 20, y = (Math.floor(at / 120) + 0.5) * 20, c = w.spawn(g, x, y, null, 1000);
  return { w, c, go: (n) => { let d = 0; for (let i = 0; i < n; i++) { c.x = x; c.y = y; c.energy = c.emax; w.step(); d += c.v; } return d; } };
}
const near = (a: number, b: number, e = 1e-9) => assert.ok(Math.abs(a - b) <= e, `${a} e ${b}`);

test('nenhum extremo é melhor em tudo: cada fôlego ganha a uma distância', () => {
  const best = (t: number) => [0, 0.5, 1].map((g) => reach(g, t)).reduce((k, v, i, all) => v > all[k]! ? i : k, 0);
  assert.equal(best(40), 0); assert.equal(best(200), 1); assert.equal(best(900), 2);
  for (let g = 0.05; g <= 1; g += 0.05) { const a = gaitOf(g - 0.05), b = gaitOf(g); assert.ok(a.fast > b.fast && a.slow < b.slow && a.lasts < b.lasts); assert.ok(b.fast > b.slow); }
});
test('o meio fica perto da ilha de sempre', () => {
  const g = gaitOf(MIDDLE); near((g.fast + g.slow) / 2, 1, 0.01); assert.ok(g.fast < 1.1 && g.slow > 0.9);
  near(runner(MIDDLE, 1).go(400) / runner(MIDDLE, 1, false).go(400), 0.99, 0.03);
});
test('correr gasta o fôlego, andar devagar ou parar devolve-o, e nunca sai de 0 a 1', () => {
  const { c, go } = runner(0, 1); go(50); assert.ok(c.wind > 0.3 && c.wind < 0.6); go(60); assert.equal(c.wind, 0); near(c.v, c.vmax * 0.6, 0.01);
  assert.equal(breathe(0.5, WALK, 90), 0.5); assert.ok(breathe(0.5, 0.25, 90) > 0.5); assert.ok(breathe(0.5, 0, 90) > breathe(0.5, 0.25, 90)); assert.equal(breathe(1, 0, 90), 1); assert.equal(breathe(0, 1, 90), 0);
  let w = 0; for (let i = 0; i < REST; i++) w = breathe(w, 0, 90); near(w, 1, 1e-9);
  const slow = runner(1, 1); slow.go(110); assert.ok(slow.c.wind > 0.9);
});
test('o bicho sente o próprio cansaço, no lugar do brilho dos outros', () => {
  const { w, c, go } = runner(0, 1), inp = new Float64Array(22); go(200); w['index'](); w.sense(c, inp); assert.equal(inp[16], 1);
  c.wind = 0.25; w.sense(c, inp); assert.equal(inp[16], 0.75); w.breath = false; w.sense(c, inp); assert.equal(inp[16], 0);
});
test('sem a regra, o gene muda mas a história é a mesma, e guarda-se como dantes', () => {
  const off = run(new World(12), 12000), drift = new World(12); drift.breathMutates = true; run(drift, 12000);
  const strict = (w: World) => print(w).replace(/"genome":"[^"]+"|"founder":"[^"]+"/g, '');
  assert.ok(drift.creatures.some((c) => c.genome[G.breath] !== MIDDLE)); assert.equal(strict(off), strict(drift));
  assert.doesNotMatch(print(off), /"wind"|"breath"|"gait"/);
  for (const c of off.save().creatures) assert.equal(Buffer.from(c.genome, 'base64').length, (GENOME_LEN - NG + G.breath) * 4);
  const g = randomGenome(new Rng(1)), h = g.slice(); h[G.breath] = 1; assert.equal(distance(g, h), 0);
});
test('genomas de antes do fôlego, e de antes do cuidado, entram com o cérebro no sítio', () => {
  const g = randomGenome(new Rng(4)), all = Array.from(g), pack = (v: number[]) => Buffer.from(Float32Array.from(v).buffer).toString('base64');
  g[G.care] = 0; assert.equal(g[G.breath], MIDDLE);
  const before = [...all.slice(0, G.breath), ...all.slice(NG)], older = [...all.slice(0, G.care), ...all.slice(NG)];
  for (const s of [pack(before), pack(older), pack(all), encodeGenome(g)]) assert.deepEqual(decodeGenome(s), g);
  const k = g.slice(); k[G.breath] = 0.7; assert.deepEqual(decodeGenome(encodeGenome(k)), k); assert.throws(() => decodeGenome(pack(all.slice(-100))));
  const inp = new Float64Array(22).fill(0.3), a = new Float32Array(7), b = new Float32Array(7); think(g, inp, a); think(decodeGenome(pack(older)), inp, b); assert.deepEqual(a, b);
});
test('a regra e o fôlego de cada um guardam-se, e guardar ou observar a meio não muda o futuro', () => {
  const a = run(tiring(new World(11)), 8000), b = World.load(JSON.parse(print(a)));
  assert.ok(b.breath && b.breathMutates); assert.ok(a.creatures.some((c) => c.wind < 1)); assert.deepEqual(b.creatures.map((c) => [c.wind, c.gait]), a.creatures.map((c) => [c.wind, c.gait]));
  for (let i = 0; i < 4000; i++) { a.step(); b.step(); a.events.length = b.events.length = 0; if (i % 50 === 0) { for (const c of b.creatures.slice(0, 5)) b.inspect(c.id); encodeFrame(b); b.notables(); } }
  assert.equal(print(b), print(a)); assert.ok(a.creatures.some((c) => c.genome[G.breath] !== MIDDLE));
  // Uma ilha antiga não ganha a regra ao abrir.
  const old = World.load(JSON.parse(print(run(new World(11), 100)))); assert.equal(old.breath, false); assert.equal(old.breathMutates, false);
});
test('o gene herda-se de um dos pais e fica entre 0 e 1', () => {
  const rng = new Rng(5), a = randomGenome(rng), b = a.slice(); a[G.breath] = 0; b[G.breath] = 1; let low = 0;
  for (let i = 0; i < 2000; i++) { const k = a.slice(); inherit(G.breath, k, a, b, rng); const v = k[G.breath]!; assert.ok(v >= 0 && v <= 1); if (v < 0.5) low++; }
  assert.ok(Math.abs(low - 1000) < 100);
});
test('a ficha mostra o fôlego só onde ele existe, e a crónica conta-o no princípio', () => {
  const { w, c, go } = runner(0, 1); go(10); const f = w.inspect(c.id)!.breath!; assert.equal(f.left, c.wind); assert.equal(f.fast, 0.97 + 0.43);
  w.breath = false; assert.equal(w.inspect(c.id)!.breath, null);
  const start = (folego: number) => narrate({ tick: 0, type: 'princípio', data: { clima: 0, flora: 0, mar: 0, folego } })!.text;
  assert.match(start(1), /correr cansa/); assert.doesNotMatch(start(0), /cansa/);
});
