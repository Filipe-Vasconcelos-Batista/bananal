import assert from 'node:assert/strict';
import { test } from 'node:test';
import { narrate } from '../src/chronicle.ts';
import { DAY, SEASON, TILE, TW, YEAR } from '../src/engine/config.ts';
import { burden, floating, gliding, nimble, plain, SCHOOLED, WHALE_DAYS } from '../src/engine/weight.ts';
import { G, GENOME_LEN, NG, NH, NI, OUTPUTS, randomGenome } from '../src/engine/genome.ts';
import { EXTRA } from '../src/engine/extra.ts';
import { RAIN } from '../src/engine/rain.ts';
import { Rng } from '../src/engine/rng.ts';
import { World, type Creature, type WorldEvent } from '../src/engine/world.ts';

const run = (w: World, n: number) => { const all: WorldEvent[] = []; for (let i = 0; i < n; i++) { w.step(); all.push(...w.events); w.events.length = 0; } return all; };

test('até ao meio não muda nada; daí para cima paga-se e fica-se lento', () => {
  for (const s of [0, 0.2, 0.5]) { assert.ok(Math.abs(burden(s) - (0.021 + 0.022 * s)) < 1e-12); assert.ok(Math.abs(nimble(s) - (0.9 + 0.2 * s)) < 1e-12); }
  assert.ok(burden(1) > 2 * (0.021 + 0.022)); assert.ok(nimble(1) < nimble(0));
  for (let s = 0; s < 1; s += 0.05) assert.ok(burden(s + 0.05) > burden(s));
});
test('guarda-se com a ilha, guardar a meio não muda o futuro, e sem a regra não há rasto', () => {
  assert.ok(!('weight' in new World(3).save()));
  const a = new World(6), plain = new World(6); a.weight = true; run(a, 4000); run(plain, 4000);
  assert.notDeepEqual(a.save().creatures, plain.save().creatures);
  const b = World.load(JSON.parse(JSON.stringify(a.save()))); assert.equal(b.weight, true);
  assert.deepEqual(run(b, 3000), run(a, 3000)); assert.deepEqual(b.save(), a.save());
  assert.match(narrate({ tick: YEAR, type: 'princípio', data: { peso: 1 } })!.text, /paga o seu peso/);
});

const bias = (o: string) => NG + NI * NH + OUTPUTS.indexOf(o as never) * (NH + 1) + NH, near = (a: number, b: number, e = 1e-9) => assert.ok(Math.abs(a - b) <= e, `${a} e ${b}`);
/** Uma ilha vazia com um bicho que anda a direito ou está parado, no mar ou em terra, e o que gasta e corre num instante. */
function lone(o: { size: number; aqua?: number; sea?: boolean; walk?: boolean; buoy?: boolean; weight?: boolean }): { w: World; c: Creature; cost: number; v: number } {
  const w = new World(3, false); w.spontaneous = false; w.trees = []; w.weight = o.weight ?? true; if (o.buoy ?? true) w.float();
  const e = w.terrain.elevation, at = e.findIndex((_, i) => i % TW > 6 && i % TW < TW - 6 && [-2, -1, 0, 1, 2].every((k) => (e[i + k]! <= w.sea) === !!o.sea)), g = new Float32Array(GENOME_LEN);
  g[G.size] = o.size; g[G.aqua] = o.aqua ?? 1; g[G.speed] = 0.5; g[G.vision] = 0.5; g[bias('andar')] = o.walk ? 3 : -3; g[bias('morder')] = g[bias('reproduzir')] = -3; const c = w.spawn(g, (at % TW + 0.5) * TILE, (Math.floor(at / TW) + 0.5) * TILE, null, 1000); c.a = 0;
  w.tick = c.id; w['index'](); w['live'](c); const before = c.energy; w['live'](c); return { w, c, cost: before - c.energy, v: c.v };
}
test('a água só tira o que se paga a mais por ser grande, na medida do gene de nadar', () => {
  for (const s of [0, 0.3, 0.5]) { near(floating(s, 1), burden(s)); near(gliding(s, 1), nimble(s)); } near(floating(1, 0), burden(1)); near(gliding(1, 0), nimble(1)); near(floating(1, 1), plain(1)); near(gliding(1, 1), 1);
  for (let swim = 0; swim <= 1; swim += 0.25) for (let s = 0.5; s < 1; s += 0.05) { assert.ok(floating(s + 0.05, swim) > floating(s, swim)); assert.ok(gliding(s, swim) <= 1); }
});
test('conta no mar e só para os grandes que nadam: em terra, sem nadar, sem a regra ou sem o peso fica tudo como estava', () => {
  const same = (o: Parameters<typeof lone>[0]) => { const a = lone(o), b = lone({ ...o, buoy: false }); assert.equal(a.cost, b.cost); assert.equal(a.v, b.v); };
  for (const walk of [false, true]) { same({ size: 1, walk }); same({ size: 1, aqua: 0, sea: true, walk }); same({ size: 0.5, sea: true, walk }); same({ size: 1, sea: true, walk, weight: false }); }
  const sea = lone({ size: 1, sea: true }), heavy = lone({ size: 1, sea: true, buoy: false }), middle = lone({ size: 0.5, sea: true }); near(heavy.cost - sea.cost, burden(1) - plain(1)); assert.ok(sea.cost > middle.cost);
  near(lone({ size: 1, sea: true, walk: true }).v / lone({ size: 1, sea: true, walk: true, buoy: false }).v, 1 / nimble(1), 1e-6);
  const river = lone({ size: 1 }); assert.equal(river.w['bathing'](river.c), false); river.w.now = { fresh: new Uint8Array(river.w.terrain.elevation.length).fill(1) } as never; assert.equal(river.w['bathing'](river.c), true);
});
test('a ficha diz o que gasta na água e em terra, só para os grandes', () => {
  const { w, c } = lone({ size: 1, sea: true }), b = w.inspect(c.id)!.buoy!; assert.ok(b.wet && b.water < b.land && b.pace > 1); near(b.land, c.upkeep * DAY / c.emax); near((b.land - b.water) * c.emax / DAY, burden(1) - plain(1));
  const small = lone({ size: 0.4 }); assert.equal(small.w.inspect(small.c.id)!.buoy, null); const off = lone({ size: 1, buoy: false }); assert.equal(off.w.inspect(off.c.id)!.buoy, null);
});
for (const [name, tide] of [['com todas as outras e o mar a mexer', true], ['com todas as outras e a terra a mudar', false]] as const) test(`a água que segura o peso: guardar ou observar a meio não muda o futuro, ${name}`, () => {
  const w = new World(11, true, 2, tide); w.climate = { force: 0.6, years: 0, told: false, eras: 20 }; w.tropics(); w.rain = RAIN; w.weight = w.slips = w.breath = w.breathMutates = w.wings = w.wingsMutate = w.armour = w.armourMutates = w.attacks = w.attacksMutate = w.minds = w.mindsMutate = true; w.deceive(); w.hive(); if (tide) w.irrigate(); else w.kindle(SEASON + 300); w.acquaint(); w.choose(); w.pasture(); w.band(); w.darken(); w.deepen(); w.leaf(); w.burrow(); w.mark(); w.infest(); w.float(); w.swallow(); w.gale(); w.teach(); w.spring(); w.hoard(); w.level(); w.thrift(); w.nourish(); w.satiate(); w.crowd(); w.warm(); w.scented(); w.hark(); w.speak(); w.ignite(); w.taint(); w.dawdle(); w.blend(); w.swash(); w.tuck(); w.skim(); w.rear();
  assert.equal(w.extras, EXTRA.reduce((m, e, k) => /^ar na água|quem me gerou|morde-me a cria|conhecido/.test(e.name) ? m : m + 2 ** k, 0)); const s = w.depths!.shoals[0]!; for (let i = 0; i < 12; i++) { const g = randomGenome(new Rng(i), true); g[G.size] = 0.95; g[G.aqua] = 1; g[G.dive] = 0.8; w.spawn(g, s.x + i, s.y, null, 200); }
  run(w, SEASON); const b = World.load(JSON.parse(JSON.stringify(w.save()))); assert.deepEqual(b.save(), w.save()); assert.ok(b.buoy); assert.ok(w.creatures.some((c) => c.genome[G.size]! > 0.6 && c.genome[G.aqua]! > 0.6));
  for (let i = 0; i < SEASON; i++) { w.step(); b.step(); assert.deepEqual(b.events, w.events); w.events.length = b.events.length = 0; if (i % 50 === 0) for (const c of b.creatures.slice(0, 5)) b.inspect(c.id); }
  assert.deepEqual(b.save(), w.save());
});
test('sem a regra não há rasto, e a primeira espécie de gigantes na água é notícia uma só vez, ao fim de um ano', () => {
  assert.ok(!('buoy' in new World(3).save())); const { w, c } = lone({ size: 1, sea: true }); w.creatures.length = 0; for (let i = 0; i < SCHOOLED; i++) w.spawn(c.genome, c.x, c.y, c, 200);
  const s = w.species.get(w.creatures[0]!.species)!; s.recognised = true; s.count = SCHOOLED; w.events.length = 0; const news = () => w.events.filter((e) => e.type === 'baleia');
  for (let d = 1; d < WHALE_DAYS; d++) w['lookForWhale'](w.buoy!); assert.equal(news().length, 0); w['lookForWhale'](w.buoy!); assert.equal(news().length, 1); assert.ok(w.buoy!.told); assert.match(narrate(news()[0]!)!.text, /enormes.*baleias/);
  assert.match(narrate({ tick: 0, type: 'princípio', data: { peso: 1, boia: 1 } })!.text, /paga o seu peso\. Mas a água segura/);
});
