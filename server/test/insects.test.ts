import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BODY, encodeFrame, encodeSwarms, SWARM, swarmStats } from '../src/frame.ts';
import { BANANA, DAY, TILE, TW } from '../src/engine/config.ts';
import { G, GENOME_LEN, NG, NI } from '../src/engine/genome.ts';
import { BUG, CRUMB, edible, FADE, fade, FAMILIES, familyOf, felt, FULL_GAIN, GULP, heed, LEAST, LESSON, NEST, ROUND, STING, type BugGenes, type Swarm } from '../src/engine/insects.ts';
import { RAIN } from '../src/engine/rain.ts';
import { World, type Creature } from '../src/engine/world.ts';

const run = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } return w; };
const print = (w: World) => JSON.stringify(w.save());
const buzzing = (w: World): World => { w.hive(); return w; };
const near = (a: number, b: number, e = 1e-6) => assert.ok(Math.abs(a - b) <= e, `${a} e ${b}`);
const swarm = (o: Partial<Swarm> & { genes: BugGenes }): Swarm => ({ id: 1, x: 0, y: 0, size: 40, honey: 0, born: 0, ...o });
/** Uma ilha sem árvores nem bichos, com insetos mas sem enxames, e um sítio em terra. O vento não traz nenhum. */
function empty(seed = 3): { w: World; x: number; y: number } {
  const w = buzzing(new World(seed, false)); w.spontaneous = false; w.sprout = () => false; w.insects!.swarms = []; w['anyLand'] = () => ({ x: 5, y: 5 }); w['settle'] = () => {}; w['indexBugs']();
  const at = w.terrain.land[500]!; return { w, x: (at % TW + 0.5) * TILE, y: (Math.floor(at / TW) + 0.5) * TILE };
}
/** Um bicho parado, sempre a morder, em cima de um enxame. */
function robber(size: number, s: Partial<Swarm> & { genes: BugGenes }): { w: World; c: Creature; s: Swarm; bite: () => number } {
  const { w, x, y } = empty(), g = new Float32Array(GENOME_LEN); g[G.size] = size; g[G.vision] = 0.5; g[G.fov] = 0.5; g[NG + NI * 10 + 2 * 11 + 10] = 3;
  const c = w.spawn(g, x, y, null, 1000), hive = swarm({ x, y, ...s }); w.insects!.swarms = [hive]; w['index'](); w['indexBugs'](); w.tick = DAY / 2 + 1;
  // O que gasta a viver e a morder mede-se com o enxame fora do alcance.
  const once = () => { c.energy = c.emax * 0.5; c.out[2] = 1; c.out[0] = 0; const e = c.energy; w['live'](c); return c.energy - e; };
  return { w, c, s: hive, bite: () => { const all = w.insects!.swarms; w['bHead'].fill(-1); const idle = once(); w['indexBugs'](); w.insects!.swarms = all; return once() - idle; } };
}

test('sem insetos a ilha é a de sempre, letra a letra, e nada deles se guarda', () => {
  const w = run(new World(12), 6000); assert.equal(w.insects, null); assert.doesNotMatch(print(w), /"insects"|"hunch"|"bees"/); assert.deepEqual(encodeSwarms(w), []); assert.deepEqual(swarmStats(w), { flores: null, restos: null, ferrao: null, mel: null, estrume: null, teias: null });
  // Ligar a regra não gasta a sorte da ilha: até à primeira diferença no mundo, o dado é o mesmo.
  const a = new World(12), b = buzzing(new World(12)); assert.deepEqual(a.rng.s, b.rng.s); assert.deepEqual(a.save().food, b.save().food);
});
test('o que um bicho come é o que o enxame perde, primeiro o mel e depois as operárias, e o ninho fica', () => {
  const calm: BugGenes = [0, 0, 0.5, 1], a = robber(0.5, { genes: calm, honey: GULP * 1.5 });
  near(a.bite(), GULP); near(a.s.honey, GULP / 2); near(a.bite(), GULP / 2); near(a.s.honey, 0); near(a.s.size, 40); near(a.bite(), CRUMB); near(a.s.size, 40 - CRUMB);
  a.s.size = NEST + CRUMB / 2; near(a.bite(), CRUMB / 2); near(a.s.size, NEST); near(a.bite(), 0); near(a.s.size, NEST); assert.ok(!edible(a.s));
});
test('a picada tira o mesmo a qualquer corpo, na medida do ferrão', () => {
  for (const sting of [0.3, 1]) { const lost = [0, 0.5, 1].map((size) => robber(size, { genes: [0, sting, 0.5, 0] }).bite()); for (const v of lost) near(v, CRUMB - STING * sting); }
  const { w, c, s } = robber(0.5, { genes: [0, 1, 0.5, 0] }); let told = 0; w.robbed = (_c, _s, eat, sting) => { told++; near(eat, CRUMB); near(sting, STING); }; c.out[2] = 1; c.energy = c.emax * 0.5; w['live'](c); assert.equal(told, 1); assert.deepEqual(s.hit, { id: c.id, tick: w.tick });
  // Saciado, não morde; e sem morder não há picada.
  c.energy = c.emax; w['live'](c); assert.equal(told, 1); c.energy = c.emax / 2; c.genome[NG + NI * 10 + 2 * 11 + 10] = -3; c.out[2] = -1; w['live'](c); assert.equal(told, 1);
});
test('a opinião é por família de cores, conforme o que se ganhou, e esquece-se devagar', () => {
  assert.deepEqual([0, 0.08, 0.09, 0.5, 0.91, 0.92, 0.999].map(familyOf), [0, 0, 1, 3, 5, 0, 0]); assert.equal(felt(-9), -1); assert.equal(felt(FULL_GAIN), 1);
  const h = new Array<number>(FAMILIES).fill(0); heed(h, 2, -5); near(h[2]!, -LESSON); heed(h, 2, -5); near(h[2]!, -(1 - (1 - LESSON) ** 2)); assert.ok(h.every((v, i) => i === 2 || v === 0)); heed(h, 4, 0.5 * FULL_GAIN); near(h[4]!, LESSON / 2);
  const was = h[2]!; for (let t = 0; t < DAY; t += ROUND) fade(h); near(h[2]!, was * (1 - FADE), 1e-9);
  // Dois enxames diferentes da mesma cor contam para a mesma opinião.
  const { w, c, s, bite } = robber(0.5, { genes: [0, 1, 0.5, 0] }); bite(); const once = c.hunch[familyOf(0.5)]!; assert.ok(once < 0); w.insects!.swarms = [{ ...s, id: 2, genes: [1, 1, 0.52, 0] }]; w['indexBugs'](); bite(); assert.ok(c.hunch[3]! < once); assert.equal(c.hunch.filter((v) => v !== 0).length, 1);
});
test('o enxame sente-se no lugar da planta mais próxima, a metade da distância, com a opinião no lugar do acaso', () => {
  const { w, c, s } = robber(0.5, { genes: [0, 0, 0.5, 0] }), inp = new Float64Array(NI), look = () => { w['index'](); w['indexBugs'](); w.sense(c, inp); return Array.from(inp); };
  c.a = 0; c.hunch[3] = -0.7; s.x = c.x + 30; let v = look(); assert.equal(v[7], -0.5); assert.equal(v[21], -0.7); near(v[4]!, 1 - 30 / (c.range * (0.45 + 0.55 * w.light)), 1e-6); near(v[6]!, 1, 1e-6);
  // A cor em si não se sente: sem opinião, duas cores são iguais.
  c.hunch.fill(0); v = look(); s.genes[BUG.colour] = 0.1; assert.deepEqual(look(), v);
  // Um fruto a menos do dobro da distância ganha-lhe; mais longe, perde.
  w.addFood(BANANA, c.x + 55, c.y); v = look(); assert.ok(v[7]! >= 0); assert.equal(v[21], 0); w.nf = 0; w.addFood(BANANA, c.x + 65, c.y); assert.equal(look()[7], -0.5);
  s.size = NEST; assert.ok(look()[7]! >= 0); s.size = 40;
  // Com a fruta que engana, o sentido serve às duas: a opinião é sempre sobre o que está mais perto.
  w.deceive(); c.likes = [0.4, 0.4]; c.hunch.fill(-0.9); assert.equal(look()[21], -0.9); w.nf = 0; w.addFood(BANANA, c.x + 40, c.y); assert.equal(look()[21], 0.4);
});
for (const [name, flora, more] of [['sozinha', false, () => {}], ['com todas as outras', 2, (w: World) => { w.care = w.careMutates = w.parasites = true; }]] as const) test(`a regra guarda-se, e guardar ou observar a meio não muda o futuro: ${name}`, () => {
  const first = new World(11, true, flora, !!flora); if (flora) { first.climate = { force: 0.6, years: 0, told: false, eras: 20 }; first.tropics(); first.rain = RAIN; first.warm(); first.scented(); first.weight = first.breath = first.breathMutates = first.wings = first.wingsMutate = first.armour = first.armourMutates = true; first.deceive(); } more(first);
  // Pára a meio de uma ronda, com enxames mordidos desde a última.
  const a = run(buzzing(first), 9007), b = World.load(JSON.parse(print(a))); more(b);
  assert.equal(print(b), print(a)); assert.ok(a.creatures.some((c) => c.hunch.some((v) => v !== 0)));
  const told: string[][] = [[], []];
  for (let i = 0; i < 9000; i++) { a.step(); b.step(); [a, b].forEach((w, k) => { for (const e of w.events) told[k]!.push(JSON.stringify(e)); w.events.length = 0; }); if (i % 50 === 0) { for (const c of b.creatures.slice(0, 5)) b.inspect(c.id); encodeFrame(b); encodeSwarms(b); swarmStats(b); b.notables(); } }
  assert.equal(print(b), print(a)); assert.deepEqual(told[1], told[0]);
  assert.equal(World.load(JSON.parse(print(run(new World(11), 100)))).insects, null);
});
test('os enxames vão numa mensagem à parte, e os fotogramas não mudam', () => {
  const w = run(buzzing(new World(5)), 3000), v = encodeSwarms(w), n = w.insects!.swarms.filter((s) => s.size >= LEAST).length; assert.equal(v.length, n * SWARM); assert.ok(v.every(Number.isInteger));
  assert.equal(encodeFrame(w).length, 12 + w.creatures.length * BODY + w.nf * 6); const m = swarmStats(w); assert.equal(m.flores! + m.restos!, w.insects!.swarms.length); assert.ok(m.ferrao! >= 0 && m.ferrao! <= 100);
  const s = w.insects!.swarms[0]!; s.genes[BUG.sting] = 0.5; s.size = 30; s.hit = { id: 77, tick: w.tick - 5 }; assert.equal(encodeSwarms(w)[8], 77); s.hit.tick = w.tick - 60; assert.equal(encodeSwarms(w)[8], 0); assert.doesNotMatch(print(w), /"hit"/);
  assert.equal(w.inspect(w.creatures[0]!.id)!.insects!.hunch.length, FAMILIES); assert.equal(new World(5).insects, null);
});
