import assert from 'node:assert/strict';
import { test } from 'node:test';
import { narrate } from '../src/chronicle.ts';
import { BODY, encodeFrame, NIGHT_AT } from '../src/frame.ts';
import { DAY, SEASON } from '../src/engine/config.ts';
import { distance, G, GENOME_LEN, INPUTS, NG } from '../src/engine/genome.ts';
import { DIM, DROWSE, eye, isNight, lamp, nocturnal, OWL_DAYS, OWLS, rest, SHINE, shine, USUAL } from '../src/engine/night.ts';
import { RAIN } from '../src/engine/rain.ts';
import { World, type Creature } from '../src/engine/world.ts';

const run = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } return w; };
const print = (w: World) => JSON.stringify(w.save()), near = (a: number, b: number, e = 1e-9) => assert.ok(Math.abs(a - b) <= e, `${a} e ${b}`);
/** Tudo menos os genomas e o que só existe com a regra. */
const strict = (w: World) => print(w).replace(/"genome":"[^"]+"|"founder":"[^"]+"|"genoma":"[^"]+"/g, '').replace(/"nights":\{[^}]*\},|"hours":\[[^\]]*\],/g, '');
const LIGHT = Array.from({ length: DAY }, (_, t) => { const w = Object.create(World.prototype) as World; w.tick = t; w['dim'] = 1; return w.light; });
/** Bichos parados numa ilha vazia. O primeiro está ao centro, virado para os outros. */
function still(tick: number, ...set: { x: number; night?: number }[]): { w: World; c: Creature[] } {
  const w = new World(3, false); w.spontaneous = false; w.darken(); w.tick = tick; let first: Creature | null = null;
  return { w, c: set.map(({ x, night = 0 }) => { const g = new Float32Array(GENOME_LEN); g.fill(0.5, 0, G.care); g[G.breath] = 0.5; g[G.night] = night; const c = w.spawn(g, 1200 + x, 750, first, 1000); first ??= c; c.a = 0; return c; }) };
}

test('ver de noite é uma troca: ao fim de um dia todos os olhos viram o mesmo, em linha reta e sem vale', () => {
  const day = (f: (l: number) => number) => LIGHT.reduce((s, l) => s + f(l), 0) / DAY; near(day((l) => l), USUAL, 0.001);
  for (const g of [0, 0.25, 0.5, 1]) { near(day((l) => eye(g, l)), day((l) => eye(0, l)), 0.001); near(eye(g, 0), eye(0, 0) + g * (eye(1, 0) - eye(0, 0))); near(day((l) => rest(0, eye(g, l))), DROWSE * (1 - day((l) => eye(0, l))), 0.03); }
  for (const l of [0, 0.3, 1]) assert.equal(eye(0, l), DIM + (1 - DIM) * l); assert.ok(eye(1, 0) > 1 && eye(1, 1) < 0.6);
  assert.equal(rest(1, DIM), 0); assert.equal(rest(0, 1), 0); near(rest(0.5, DIM), rest(0, DIM) / 2); assert.ok(rest(0, DIM) < 0.7);
  assert.ok(isNight(0) && isNight(DAY - 1) && !isNight(DAY / 2)); assert.equal(LIGHT.filter((_, t) => isNight(t)).length, DAY / 2);
});
test('quem brilha vê-se de mais longe no escuro, e só no escuro, e alumia à sua volta', () => {
  const near1 = INPUTS.indexOf('bicho: perto'), look = (tick: number, glow: number) => { const { w, c } = still(tick, { x: 0 }, { x: 0 }); const [a, b] = c as [Creature, Creature]; b.x = a.x + a.range * DIM * 1.5; b.out[4] = glow; w['index'](); const inp = new Float64Array(INPUTS.length); w.sense(a, inp); return inp; };
  assert.equal(look(0, 0)[near1], 0); const lit = look(0, 1); near(lit[near1]!, 1 - 1.5 / (1 + SHINE), 1e-6); near(lit[near1 + 2]!, 1, 1e-6);
  assert.equal(look(DAY / 2, 1)[near1], look(DAY / 2, 0)[near1]); assert.equal(shine(1, 1), 1); assert.equal(lamp(1, 1), 1); assert.equal(lamp(-1, 0), 0);
  const { w, c } = still(0, { x: 0 }, { x: 50, night: 1 }); assert.equal(w.sight(c[0]!), DIM); assert.ok(w.sight(c[1]!) > 1); assert.equal(encodeFrame(w)[12 + BODY + NIGHT_AT], 255); assert.equal(encodeFrame(w)[12 + NIGHT_AT], 0); c[0]!.out[4] = 1; assert.ok(w.sight(c[0]!) > DIM);
});
test('sem a regra não há rasto dela, e no controlo o gene muda mas a história é a mesma', () => {
  const off = run(new World(12), 6000), dull = new World(12); dull.darken(); dull.nightNumb = true; run(dull, 6000); assert.ok(dull.creatures.some((c) => c.genome[G.night]! > 0)); assert.ok(dull.nights!.year[1] > 0); assert.equal(strict(dull), strict(off));
  assert.doesNotMatch(print(off), /"nights"|"hours"/); for (const c of off.save().creatures) assert.equal(Buffer.from(c.genome, 'base64').length, (GENOME_LEN - NG + G.breath) * 4); assert.equal(off.inspect(off.creatures[0]!.id)!.night, null);
  const g = off.creatures[0]!.genome, h = g.slice(); h[G.night] = 0.7; assert.equal(distance(g, h), 0);
});
for (const [name, more] of [['sozinha', () => {}], ['com as outras', (w: World) => { w.climate = { force: 0.6, years: 0, told: false, eras: 20 }; w.tropics(); w.rain = RAIN; w.warm(); w.scented(); w.blend(); w.swash(); w.tuck(); w.weight = w.slips = w.breath = w.breathMutates = w.wings = w.wingsMutate = w.armour = w.armourMutates = w.attacks = w.attacksMutate = w.minds = w.mindsMutate = true; w.deceive(); w.hive(); w.irrigate(); w.acquaint(); w.choose(); w.pasture(); }]] as const) test(`guardar ou observar a meio não muda o futuro: ${name}`, () => {
  const other = name !== 'sozinha', a = new World(11, true, other ? 2 : false, other); more(a); a.darken(); run(a, 3000); a.creatures.forEach((c, i) => { c.genome[G.night] = i % 3 / 2; }); run(a, SEASON + DAY * 0.9 | 0);
  assert.ok(a.creatures.some((c) => c.out[4]! > 0)); const b = World.load(JSON.parse(print(a))); assert.equal(print(b), print(a));
  for (let i = 0; i < DAY * 2; i++) { a.step(); b.step(); assert.deepEqual(b.events, a.events); a.events.length = b.events.length = 0; if (i % 50 === 0) { for (const c of b.creatures.slice(0, 5)) b.inspect(c.id); encodeFrame(b); } }
  assert.equal(print(b), print(a));
});
test('a primeira espécie da noite é notícia uma só vez, e só se durar um ano', () => {
  assert.ok(nocturnal([60, 100, 60, 100])); for (const h of [[60, 100, 50, 100], [50, 100, 60, 100], [6, 10, 6, 10]] as const) assert.ok(!nocturnal([...h]));
  const { w, c } = still(0, ...Array.from({ length: OWLS }, () => ({ x: 0, night: 1 }))); for (const x of c) x.hours = [60, 100, 60, 100]; assert.equal(new Set(c.map((x) => x.species)).size, 1); w.events.length = 0;
  for (let i = 1; i < OWL_DAYS; i++) w['lookForOwls'](w.nights!); assert.equal(w.events.length, 0); w['lookForOwls'](w.nights!); assert.equal(w.events.length, 1); assert.ok(w.nights!.told); assert.match(narrate(w.events[0]!)!.text, /12 em 12/);
  const told = (noite: number) => narrate({ tick: 0, type: 'princípio', data: { noite } })!.text; assert.match(told(1), /olhos de noite/); assert.doesNotMatch(told(0), /olhos de noite/);
});
