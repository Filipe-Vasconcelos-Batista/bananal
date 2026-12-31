import assert from 'node:assert/strict';
import { test } from 'node:test';
import { narrate } from '../src/chronicle.ts';
import { duel } from '../src/duel.ts';
import { encodeFrame, encodeGlances } from '../src/frame.ts';
import { DAY, SEASON, TILE, TW } from '../src/engine/config.ts';
import { BRISK, CALM, FIERCE, HURT, MEET, SHY, SWAYED, verdict, type Pair } from '../src/engine/encounters.ts';
import { EXTRA } from '../src/engine/extra.ts';
import { decodeGenome, encodeGenome, extrasOf, fit, G, GENOME_LEN, NG, NH, NI, OUTPUTS, randomGenome, type Genome } from '../src/engine/genome.ts';
import { FAMILIES, familyOf } from '../src/engine/insects.ts';
import { RAIN } from '../src/engine/rain.ts';
import { Rng } from '../src/engine/rng.ts';
import { World, type Creature } from '../src/engine/world.ts';

const run = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } return w; };
const print = (w: World) => JSON.stringify(w.save()), near = (a: number, b: number, e = 1e-6) => assert.ok(Math.abs(a - b) <= e, `${a} e ${b}`);
const MINE = EXTRA.map((e, k) => [e, k] as const).filter(([e]) => e.other && e.name !== 'bicho: carraças'), MASK = MINE.reduce((m, [, k]) => m | 1 << k, 0), [COMES, BITES, VIEW, NEW] = MINE.map((_, j) => NI + j) as [number, number, number, number];
/** Peso de uma entrada no primeiro neurónio, e desse neurónio numa saída. */
const input = (i: number) => i < NI ? NG + i : GENOME_LEN + i - NI, output = (o: (typeof OUTPUTS)[number], h = 0) => NG + NI * NH + OUTPUTS.indexOf(o) * (NH + 1) + h, BIAS = NH;
/** Dois bichos parados, de frente um para o outro, numa ilha vazia. */
const two = (gap = 60, his: (g: Genome) => void = () => {}, mine: (g: Genome) => void = () => {}) => {
  const w = new World(3, false); w.spontaneous = false; w.acquaint(); w.tick = 600; const dry = (i: number) => w.terrain.elevation[i]! > w.sea, at = w.terrain.land.find((i) => [0, 1, 2, 3, 4].every((k) => dry(i + k)))!, x0 = (at % TW + 0.5) * TILE, y0 = (Math.floor(at / TW) + 0.5) * TILE;
  const make = (hue: number, x: number, a: number, set: (g: Genome) => void): Creature => { const g = fit(new Float32Array(GENOME_LEN), MASK); g[G.size] = 0.5; g[G.vision] = g[G.fov] = 1; g[G.hue] = hue; set(g); const c = w.spawn(g, x, y0, null, 1000); c.a = a; return c; };
  return { w, c: make(0, x0, 0, mine), o: make(0.5, x0 + gap, Math.PI, his) };
}, felt = (w: World, c: Creature) => w.inspect(c.id)!.inputs;

test('sem a regra não há nada dela, e a crónica só a conta onde existe', () => {
  const w = run(new World(12), 3000); assert.doesNotMatch(print(w), /"encounters"|"memory"|"struck"/); assert.ok(w.creatures.every((c) => c.genome.length === GENOME_LEN && c.memory.known.every((v) => !v))); assert.equal(w.inspect(w.creatures[0]!.id)!.encounters, null);
  const told = (encontros: number) => narrate({ tick: 0, type: 'princípio', data: { encontros } })!.text; assert.match(told(1), /cores de quem o morder/); assert.doesNotMatch(told(0), /morder/);
});
test('sente-se o que o vizinho faz: vem, vai, e se anda a morder', () => {
  const { w, c, o } = two(); near(felt(w, c)[COMES]!, 0); o.v = BRISK / 2; near(felt(w, c)[COMES]!, 0.5); o.a = 0; near(felt(w, c)[COMES]!, -0.5); o.a = Math.PI / 2; near(felt(w, c)[COMES]!, 0);
  assert.equal(felt(w, c)[BITES], 0); o.struck = w.tick; assert.equal(felt(w, c)[BITES], 1); w.tick += FIERCE / 2; near(felt(w, c)[BITES]!, 0.5); w.tick += FIERCE; assert.equal(felt(w, c)[BITES], 0);
});
test('uma dentada ensina a cor de quem mordeu, e só essa; ao pé de quem não morde, a cor deixa de ser nova', () => {
  const { w, c, o } = two(18, (g) => { g[G.diet] = 1; g[output('morder', BIAS)] = 4; }), f = familyOf(o.genome[G.hue]!); assert.equal(felt(w, c)[NEW], 1);
  run(w, 2); const lost = 1 - c.health; assert.ok(lost > 0.02); near(c.memory.views[f]!, -Math.min(1, lost * HURT), 1e-3); near(felt(w, c)[VIEW]!, c.memory.views[f]!); assert.ok(c.memory.views.every((v, i) => i === f || v === 0)); assert.ok(o.memory.views[familyOf(0)]! >= 0);
  // Outro da mesma cor sente-se igual: a opinião é da cor.
  o.genome[G.hue] = 0.52; near(felt(w, c)[VIEW]!, c.memory.views[f]!); o.genome[G.hue] = 0; assert.equal(felt(w, c)[VIEW], 0);
  const calm = two(); run(calm.w, 100); const k = calm.c.memory; near(k.views[f]!, 100 * CALM, 0.01); near(k.known[f]!, 1 - (1 - MEET * 2) ** 50, 0.01); near(felt(calm.w, calm.c)[NEW]!, 1 - k.known[f]!); assert.deepEqual(calm.w.spawn(calm.c.genome, 300, 300, calm.c, 50).memory.known, new Array(FAMILIES).fill(0));
});
test('o olhar: diz quem se desviou de quem, e com que cor na memória', () => {
  // Um neurónio que só liga à opinião: com má opinião vira para o lado contrário ao do vizinho.
  const { w, c, o } = two(60, () => {}, (g) => { g[input(VIEW)] = 4; g[output('virar')] = 4; }); c.a = -0.6; const f = familyOf(o.genome[G.hue]!), s = print(w); assert.deepEqual(encodeGlances(w), []);
  c.memory.views[f] = -0.8; assert.ok(w.sway(c)!.toward < -SWAYED); assert.deepEqual(encodeGlances(w), [c.id, o.id, 1]); c.memory.views[f] = 0.8; assert.equal(encodeGlances(w)[2], 3); c.memory.known[f] = 1; assert.equal(encodeGlances(w)[2], 4);
  c.memory.views[f] = c.memory.known[f] = 0; assert.equal(print(w), s);
});
test('é notícia quando duas espécies passam a evitar-se, e quando deixam', () => {
  const p = (x: number, y: number, shy: boolean, n: number = SHY.least): Pair => ({ n: [n, n], away: [x * n, y * n], shy }); assert.equal(verdict(p(SHY.from, 1, false)), true); assert.equal(verdict(p(1, SHY.from / 2, false)), null); assert.equal(verdict(p(SHY.from, 1, true)), null); assert.equal(verdict(p(1, SHY.to / 2, true)), false); assert.equal(verdict(p(1, 1, false, 10)), null);
  for (const type of ['evitam-se', 'já não se evitam']) assert.match(narrate({ tick: 0, type, data: { id: 1, a: 'Musa rubra', b: 'Musa lenta' } })!.text, /Musa rubra.*Musa lenta/);
});
for (const [name, more] of [['sozinha', () => {}], ['com todas as outras', (w: World) => { w.climate = { force: 0.6, years: 0, told: false, eras: 20 }; w.tropics(); w.rain = RAIN; w.weight = w.breath = w.breathMutates = w.wings = w.wingsMutate = w.armour = w.armourMutates = w.minds = w.mindsMutate = true; w.deceive(); w.hive(); w.irrigate(); w.pasture(); w.band(); w.deepen(); w.burrow(); w.mark(); w.infest(); w.swallow(); w.gale(); w.teach(); w.spring(); w.hoard(); w.level(); w.thrift(); w.nourish(); w.satiate(); w.crowd(); w.warm(); w.scented(); w.hark(); w.speak(); w.ignite(); w.taint(); w.dawdle(); w.blend(); w.swash(); w.tuck(); w.skim(); w.rear(); }]] as const) test(`a regra guarda-se, e guardar ou observar a meio não muda o futuro: ${name}`, () => {
  const other = name !== 'sozinha', first = new World(other ? 12 : 11, true, other ? 2 : false, other); more(first); first.acquaint(); const a = run(first, 3 * SEASON + DAY);
  // Com a vida a começar no mar pode não haver, neste dia, um vivo que já tenha sido mordido: põe-se a lembrança a um, que é o que se quer ver guardado.
  if (other) a.creatures[0]!.memory.views[0] = -0.4;
  const b = World.load(JSON.parse(print(a))); assert.equal(b.extras, other ? EXTRA.reduce((m, e, k) => /^ar na água|quem me gerou|morde-me a cria|conhecido/.test(e.name) ? m : m + 2 ** k, 0) : MASK); assert.equal(print(b), print(a));
  assert.ok(a.creatures.some((c) => c.memory.views.some((v) => v < 0))); assert.ok(other || a.encounters!.size > 0); const told: string[][] = [[], []];
  for (let i = 0; i < SEASON + DAY; i++) { a.step(); b.step(); [a, b].forEach((w, k) => { for (const e of w.events) told[k]!.push(JSON.stringify(e)); w.events.length = 0; }); if (i % 50 === 0) { for (const c of b.creatures.slice(0, 5)) b.inspect(c.id); encodeFrame(b); encodeGlances(b); } }
  assert.equal(print(b), print(a)); assert.deepEqual(told[1], told[0]);
});
test('passaportes e duelos levam os sentidos, e quem vem de fora ganha os que lhe faltam', () => {
  const w = new World(9); w.acquaint(); run(w, 100); const g = randomGenome(new Rng(2)); assert.ok(w.apply({ type: 'arrive', species: 'Musa peregrina', from: 'madeira', genome: encodeGenome(g) })); const c = w.creatures.at(-1)!; assert.equal(extrasOf(c.genome), MASK); assert.deepEqual(fit(c.genome, 0), g); assert.deepEqual(decodeGenome(w.inspect(c.id)!.code!), c.genome);
  const go = () => duel([c.genome], [g], 77, 5, 0.1, undefined, (v) => { v.acquaint(); }); assert.deepEqual(go(), go());
});
test('o veneno também ensina, mesmo sem tirar logo saúde', () => {
  const { w, c, o } = two(18, (g) => { g[G.diet] = g[G.venom] = 1; g[output('morder', BIAS)] = 4; }); w.attacks = true; w['derive'](o); run(w, 2);
  assert.ok(c.dose > 0); assert.ok(c.memory.views[familyOf(o.genome[G.hue]!)]! < -0.05);
});
