import assert from 'node:assert/strict';
import { test } from 'node:test';
import { narrate } from '../src/chronicle.ts';
import { DAY, RECOGNISED_AT, SEASON } from '../src/engine/config.ts';
import { EXTRA } from '../src/engine/extra.ts';
import { distance, encodeGenome, G, NG, randomGenome, type Genome } from '../src/engine/genome.ts';
import { FIRST, firstGenome } from '../src/engine/origin.ts';
import { RAIN } from '../src/engine/rain.ts';
import { Rng } from '../src/engine/rng.ts';
import { World, type WorldEvent } from '../src/engine/world.ts';

const run = (w: World, n: number) => { const all: WorldEvent[] = []; for (let i = 0; i < n; i++) { w.step(); all.push(...w.events); w.events.length = 0; } return all; };
const body = (g: Genome) => [...g.subarray(0, NG)], FIRST32 = [...Float32Array.from(FIRST)], news = (l: WorldEvent[]) => l.filter((e) => e.type === 'já diferentes');

test('o corpo é sempre o mesmo, o cérebro é o que saía sem a regra, e gastam-se os mesmos dados', () => {
  for (const growing of [false, true]) {
    const a = new Rng(5), b = new Rng(5), g = firstGenome(a, growing), h = randomGenome(b, growing);
    assert.deepEqual(body(g), FIRST32); assert.notDeepEqual(body(h), FIRST32); assert.deepEqual(g.subarray(NG), h.subarray(NG)); assert.deepEqual(a.s, b.s);
    assert.ok(distance(g, firstGenome(a, growing)) > 1, 'cérebros diferentes continuam a ser espécies diferentes');
  }
  assert.ok(FIRST.every((v) => v >= 0 && v <= 1)); assert.equal(FIRST.length, NG);
});
test('numa ilha a sério, quem nasce sem mãe nasce igual aos outros, e no mesmo sítio e com o cérebro que teria sem a regra', () => {
  const w = new World(6), plain = new World(6); w.level(); let n = 0;
  while (!w.creatures.length) { w.step(); plain.step(); } const c = w.creatures[0]!, o = plain.creatures[0]!; assert.deepEqual([c.born, c.x, c.y], [o.born, o.x, o.y]); assert.deepEqual(c.genome.subarray(NG), o.genome.subarray(NG));
  const seen = new Set<number>(); let other = 0; for (let i = 0; i < 6000; i++) { w.step(); for (const c of w.creatures) if (!seen.has(c.id)) { seen.add(c.id); if (!c.parent) { n++; assert.deepEqual(body(c.genome), FIRST32); } else if (body(c.genome).some((v, i) => v !== FIRST32[i])) other++; } }
  assert.ok(n > 20); assert.ok(other > 0, 'as crias já saem diferentes'); assert.ok(!('origin' in plain.save()));
});
/** Sem a vida a começar no mar, que põe outros primeiros: as duas juntas estão em brine.test.ts. */
for (const [name, tide] of [['com o mar a mexer', true], ['com a terra a mudar', false]] as const) test(`com todas as outras regras, ${name}: guardar ou observar a meio não muda o futuro`, () => {
  const w = new World(11, true, 2, tide); w.climate = { force: 0.6, years: 0, told: false, eras: 20 }; w.tropics(); w.rain = RAIN; w.weight = w.slips = w.breath = w.breathMutates = w.wings = w.wingsMutate = w.armour = w.armourMutates = w.attacks = w.attacksMutate = w.minds = w.mindsMutate = true; w.deceive(); w.hive(); if (tide) w.irrigate(); else w.kindle(SEASON + 300); w.acquaint(); w.choose(); w.pasture(); w.band(); w.darken(); w.deepen(); w.leaf(); w.burrow(); w.mark(); w.float(); w.level(); w.thrift(); w.nourish(); w.satiate(); w.crowd(); w.warm(); w.scented(); w.hark(); w.speak(); w.ignite(); w.taint(); w.dawdle(); w.blend(); w.swash(); w.tuck(); w.skim(); w.rear(); w.infest(); w.swallow(); w.gale(); w.teach(); w.hoard();
  // O ar da água só há onde a vida começa no mar.
  assert.equal(w.extras, EXTRA.reduce((m, e, k) => /^ar na água|quem me gerou|morde-me a cria|conhecido/.test(e.name) ? m : m + 2 ** k, 0)); run(w, SEASON); for (const c of w.creatures) if (!c.parent) assert.deepEqual(body(c.genome), FIRST32);
  const b = World.load(JSON.parse(JSON.stringify(w.save()))); assert.deepEqual(b.origin, { told: false }); assert.deepEqual(b.save(), w.save());
  for (let i = 0; i < SEASON; i++) { w.step(); b.step(); assert.deepEqual(b.events, w.events); w.events.length = b.events.length = 0; if (i % 50 === 0) for (const c of b.creatures.slice(0, 5)) b.inspect(c.id); }
  assert.deepEqual(b.save(), w.save());
});
/** Uma ilha só com uma espécie com nome, de corpo igual ao dos primeiros a não ser no que se diz. */
function alone(change: Partial<Record<keyof typeof G, number>>, n = RECOGNISED_AT): World {
  const w = new World(3, false); w.spontaneous = false; w.level(); const g = firstGenome(new Rng(2)); for (const [k, v] of Object.entries(change)) g[G[k as keyof typeof G]] = v!;
  const c = w.spawn(g, 1000, 700, null, 60); for (let i = 1; i < n; i++) w.spawn(g, 1000, 700, c, 60); w.events.length = 0; return w;
}
test('a primeira espécie que já não é como eles é notícia uma só vez, e diz em quê', () => {
  const look = (w: World) => { w['lookForApart'](w.origin!); return news(w.events); };
  assert.equal(look(alone({})).length, 0); assert.equal(look(alone({ speed: 1, vision: 1, aqua: 0.55 })).length, 0); assert.equal(look(alone({ aqua: 0.8 }, RECOGNISED_AT - 1)).length, 0);
  for (const [change, words] of [[{ aqua: 0.8 }, /já nadam bem, e são/], [{ size: 0.7 }, /já são grandes, e são/], [{ diet: 0.7, aqua: 0.7, size: 0.8 }, /já nadam bem, são grandes e comem sobretudo carne, e são/]] as const) {
    const e = look(alone(change)); assert.equal(e.length, 1); assert.match(narrate(e[0]!)!.text, words);
  }
  const w = alone({ aqua: 0.8 }); w.tick = DAY - 1; assert.equal(news(run(w, 1)).length, 1); assert.ok(w.origin!.told); w.creatures.length = 0; w.tick = 2 * DAY - 1; assert.equal(news(run(w, 1)).length, 0);
  assert.match(narrate({ tick: 0, type: 'princípio', data: { origem: 1 } })!.text, /mesmo corpo/); assert.doesNotMatch(narrate({ tick: 0, type: 'princípio', data: {} })!.text, /mesmo corpo/);
});
test('quem vem de outra ilha traz o seu corpo, e nem os seus nem os que descendem deles contam para a notícia', () => {
  const w = new World(9), g = randomGenome(new Rng(2)); g[G.aqua] = 0.9; w.level(); assert.ok(w.apply({ type: 'arrive', species: 'Musa peregrina', from: 'madeira', genome: encodeGenome(g) }));
  const c = w.creatures.at(-1)!; assert.deepEqual(c.genome, g); const far = randomGenome(new Rng(8)); far[G.aqua] = 0.9; w.spontaneous = false;
  const kid = w.spawn(far, c.x, c.y, c, 60); assert.notEqual(kid.species, c.species); for (let i = 0; i < RECOGNISED_AT; i++) w.spawn(far, c.x, c.y, kid, 60); assert.ok(w.species.get(kid.species)!.recognised); w['lookForApart'](w.origin!); assert.equal(news(w.events).length, 0);
  assert.ok(World.load(JSON.parse(JSON.stringify(w.save()))).species.get(kid.species)!.foreign);
});
