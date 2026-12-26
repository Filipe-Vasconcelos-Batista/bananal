import assert from 'node:assert/strict';
import { test } from 'node:test';
import { narrate } from '../src/chronicle.ts';
import { duel } from '../src/duel.ts';
import { BODY, encodeFrame, encodeSwarms, SWARM, swarmStats } from '../src/frame.ts';
import { BANANA, DAY, MATURITY, MEAT, SEASON, TILE, TW, YEAR } from '../src/engine/config.ts';
import { G, GENOME_LEN, NG, NI, randomGenome } from '../src/engine/genome.ts';
import { bloom, BUG, CRUMB, edible, FADE, fade, FAMILIES, familyOf, felt, FULL_GAIN, GULP, heed, HUSH_SUMMERS, JAR, LEAST, LESSON, MAX_SWARMS, mutateBug, nectarSkill, NEST, pollen, ROUND, scrapSkill, spends, SPLIT, STING, swarmUpkeep, warnings, WARNS, wildBug, type BugGenes, type Swarm } from '../src/engine/insects.ts';
import { RAIN } from '../src/engine/rain.ts';
import { Rng } from '../src/engine/rng.ts';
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
  const w = run(new World(12), 6000); assert.equal(w.insects, null); assert.doesNotMatch(print(w), /"insects"|"hunch"|"bees"/); assert.deepEqual(encodeSwarms(w), []); assert.deepEqual(swarmStats(w), { flores: null, restos: null, ferrao: null, mel: null });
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
  w.feelBug = (_c, f) => f / 10; w.nf = 0; assert.equal(look()[21], familyOf(0.1) / 10);
});
test('a cria nasce sem opinião nenhuma', () => {
  const { w, c } = robber(0.5, { genes: [0, 0, 0.5, 0] }); c.genome[NG + NI * 10 + 3 * 11 + 10] = 3; c.hunch.fill(-0.8);
  for (let i = 0; i < MATURITY + 5 && w.creatures.length < 2; i++) { c.energy = c.emax * 0.95; run(w, 1); } assert.equal(w.creatures[1]!.parent, c.id); assert.ok(w.creatures[1]!.hunch.every((v) => v === 0)); assert.notEqual(w.creatures[1]!.hunch, c.hunch);
});
test('quem vive dos restos come fruta passada e carne, e ganha exatamente o que lá estava', () => {
  const { w, x, y } = empty(), s = swarm({ x, y, genes: [1, 0, 0.5, 0] }); w.insects!.swarms = [s]; w.tick = ROUND * 100;
  w.addFood(MEAT, x + 5, y, 20); w.addFood(MEAT, x - 30, y, 11); w.addFood(BANANA, x, y + 9, 0, w.tick - 2500); w.addFood(BANANA, x, y - 9, 0, w.tick - 900); const worth = [0, 1, 2].map((i) => w['foodEnergy'](i));
  // Ronda a ronda: cresce o que comeu, menos o que gastou.
  let eaten = 0;
  for (let k = 0; k < 2000 && (w.fk[0] || w.fk[1] || w.fk[2]); k++) {
    w['index'](); const had = [0, 1, 2].filter((i) => w.fk[i]); s.size = 30; s.x = x; s.y = y; w['stepBugs'](w.insects!);
    const got = had.reduce((a, i) => a + (w.fk[i] ? 0 : worth[i]!), 0); eaten += got; near(s.size, 30 + got - spends({ ...s, size: 30 }, got, 1), 1e-9);
  }
  near(eaten, worth[0]! + worth[1]! + worth[2]!, 1e-9); assert.equal(w.fk[3], BANANA, 'a fruta no ponto não é resto');
});
test('no inverno encolhem, e o mel gasta-se antes das operárias', () => {
  assert.equal(bloom(0.55), 0); assert.ok(bloom(1.35) >= 1);
  const { w, x, y } = empty(), poor = swarm({ x, y, genes: [0, 0, 0.5, 0] }), rich = swarm({ id: 2, x, y, honey: 10, genes: [0, 0, 0.5, 1] }); w.insects!.swarms = [poor, rich]; w.tick = SEASON * 3 + ROUND; w['index']();
  const cost = spends(rich, 0, 1); assert.ok(cost < swarmUpkeep(rich) * ROUND); for (let k = 0; k < 20; k++) w['stepBugs'](w.insects!); assert.ok(poor.size < 40); assert.equal(rich.size, 40); near(rich.honey, 10 - 20 * cost, 1e-9);
  // Ferrão e mel custam sempre.
  assert.ok(swarmUpkeep(swarm({ genes: [0, 1, 0, 0] })) > swarmUpkeep(swarm({ genes: [0, 0, 0, 0] }))); assert.ok(swarmUpkeep(swarm({ genes: [0, 0, 0, 1] })) > swarmUpkeep(swarm({ genes: [0, 0, 0, 0] })));
  poor.size = LEAST - 0.1; w['stepBugs'](w.insects!); assert.deepEqual(w.insects!.swarms.map((s) => s.id), [2]);
});
test('dividem-se ao meio, com pequenas mudanças, e a ilha cheia não passa do teto', () => {
  const { w, x, y } = empty(), s = swarm({ x, y, size: SPLIT * 1.2, honey: 8, genes: [0.2, 0.3, 0.98, 0.5] }); w.insects!.next = 9; w.insects!.swarms = [s]; w.tick = SEASON * 3; w['index'](); const cost = spends(s, 0, 1); w['stepBugs'](w.insects!);
  const [a, b] = w.insects!.swarms as [Swarm, Swarm]; assert.equal(w.insects!.swarms.length, 2); assert.equal(b.id, 9); assert.equal(a.size, b.size); assert.equal(a.honey, b.honey); near(a.size + b.size, SPLIT * 1.2, 1e-9); near(a.honey + b.honey, 8 - cost, 1e-9); assert.deepEqual(a.genes, [0.2, 0.3, 0.98, 0.5]);
  const rng = new Rng(4); let same = 0; for (let i = 0; i < 4000; i++) { const g = mutateBug([0.02, 0.98, 0.99, 0.5], rng); assert.ok(g.every((v) => v >= 0 && v <= 1)); if (g[3] === 0.5) same++; assert.ok(g[2] > 0.8 || g[2] < 0.2); } assert.ok(Math.abs(same / 4000 - 0.5) < 0.03);
  w.insects!.swarms = Array.from({ length: MAX_SWARMS }, (_, i) => swarm({ id: 100 + i, x, y, size: i === 7 ? 5 : 35, genes: [0, 0, 0, 0] })); w.insects!.swarms[3]!.size = SPLIT + 5; w['stepBugs'](w.insects!);
  assert.equal(w.insects!.swarms.length, MAX_SWARMS); assert.ok(!w.insects!.swarms.some((x) => x.id === 107)); assert.ok(w.insects!.swarms.some((x) => x.id === 10));
});
test('uma árvore sem ninguém por perto dá menos fruta, e com quem a visite dá mais', () => {
  assert.equal(pollen(undefined), 1); assert.ok(pollen(0) < 1 && pollen(1) > 1); assert.equal(nectarSkill([0.5, 0, 0, 0]), 0.25); assert.equal(scrapSkill([0.5, 0, 0, 0]), 0.25);
  const crop = (rule: 'sem' | 'vazia' | 'cheia') => { const w = new World(8); w.spontaneous = false; w.creatures = []; w['turnSeason'] = () => {}; w.sprout = () => false; for (const t of w.trees) t.dies = 1e9; if (rule !== 'sem') buzzing(w); if (rule === 'vazia') { w['settle'] = () => {}; w.insects!.swarms = []; } w.insects && (w['stepBugs'] = w['stepBugs'].bind(w)); let n = 0; const add = w.addFood.bind(w); w.addFood = (...a) => { if (a[0] === BANANA) n++; add(...a); }; if (rule === 'cheia') w.insects!.swarms = w.trees.slice(0, MAX_SWARMS).map((t, i) => swarm({ id: 1000 + i, x: t.x, y: t.y, size: 50, genes: [0, 0, 0, 0] })); run(w, SEASON); return n; };
  const plain = crop('sem'), none = crop('vazia'), full = crop('cheia'); near(none / plain, pollen(0), 0.05); assert.ok(full > plain * 1.02);
});
for (const [name, flora, more] of [['sozinha', false, () => {}], ['com todas as outras', 2, (w: World) => { w.care = w.careMutates = w.parasites = true; }]] as const) test(`a regra guarda-se, e guardar ou observar a meio não muda o futuro: ${name}`, () => {
  const first = new World(11, true, flora, !!flora); if (flora) { first.climate = { force: 0.6, years: 0, told: false, eras: 20 }; first.rain = RAIN; first.weight = first.breath = first.breathMutates = first.wings = first.wingsMutate = first.armour = first.armourMutates = true; first.deceive(); } more(first);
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
  const s = w.insects!.swarms[0]!; s.genes[BUG.sting] = 0.5; s.size = 30; s.hit = { id: 77, tick: w.tick - 5 }; assert.equal(encodeSwarms(w)[SWARM - 1], 77); s.hit.tick = w.tick - 60; assert.equal(encodeSwarms(w)[SWARM - 1], 0); assert.doesNotMatch(print(w), /"hit"/);
  assert.equal(w.inspect(w.creatures[0]!.id)!.insects!.hunch.length, FAMILIES); assert.equal(new World(5).insects, null);
});
test('uma zona calada dois verões e os primeiros mentirosos são notícia, e só uma vez', () => {
  const w = buzzing(new World(9)), b = w.insects!; for (const t of w.trees) t.bees = 0; for (let i = 0; i < HUSH_SUMMERS + 3; i++) { w.tick += YEAR; w['lookForHush'](b); }
  const hush = w.events.filter((e) => e.type === 'silêncio'); assert.equal(hush.length, 1); assert.match(narrate(hush[0]!)!.text, /no (nor|su)/); w.events.length = 0;
  for (const t of w.trees) t.bees = 0.9; w['lookForHush'](b); assert.ok(b.quiet.every((n) => n === 0)); assert.equal(w.events.length, 0);
  const armed = Array.from({ length: WARNS.swarms }, (_, i) => swarm({ id: i, genes: [0, 0.9, 0.17, 0] })); b.swarms = armed; assert.ok(warnings(armed)[1]!.warns); w['lookForLiars'](b); assert.equal(b.liars, false);
  b.swarms = [...armed, ...Array.from({ length: WARNS.liars }, () => swarm({ genes: [0, 0, 0.17, 0] }))]; w['lookForLiars'](b); assert.equal(b.liars, true); const said = narrate(w.events[0]!)!; assert.match(said.text, /amarela/); assert.match(said.text, /são 8\. Mas 3/);
  const start = (insetos: number) => narrate({ tick: 0, type: 'princípio', data: { insetos } })!.text; assert.match(start(1), /enxames/); assert.doesNotMatch(start(0), /enxames/);
});
test('num duelo entre ilhas destas também há enxames, e repete-se igual', () => {
  const rng = new Rng(3), g = [randomGenome(rng), randomGenome(rng)]; let some = 0; const go = () => duel(g, g, 77, 5, 0.05, undefined, (w) => { w.hive(); some = w.insects!.swarms.length; }); assert.deepEqual(go(), go()); assert.ok(some > 0);
  for (let i = 0; i < 200; i++) assert.ok(wildBug(rng).every((v) => v >= 0 && v <= 1)); assert.ok(JAR > 0);
});
