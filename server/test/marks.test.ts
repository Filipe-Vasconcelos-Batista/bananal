import assert from 'node:assert/strict';
import { test } from 'node:test';
import { narrate } from '../src/chronicle.ts';
import { middle } from '../src/engine/burrows.ts';
import { DAY, SEA, SEASON, TW, YEAR } from '../src/engine/config.ts';
import { EXTRA } from '../src/engine/extra.ts';
import { G, GENOME_LEN, NG, NH, NI, OUTPUTS } from '../src/engine/genome.ts';
import { FAMILIES } from '../src/engine/insects.ts';
import { BEAT, felt, FULL, noMarks, owner, PATCH, patchAt, PH, PW, REALM } from '../src/engine/marks.ts';
import { RAIN } from '../src/engine/rain.ts';
import { World, type Creature } from '../src/engine/world.ts';
import { encodeFrame, encodeMarks } from '../src/frame.ts';

const run = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } return w; };
const print = (w: World) => JSON.stringify(w.save()), near = (a: number, b: number, e = 1e-6) => assert.ok(Math.abs(a - b) <= e, `${a} e ${b}`);
const bias = (o: string) => NG + NI * NH + OUTPUTS.indexOf(o as never) * (NH + 1) + NH, OWN = EXTRA.findIndex((e) => e.name === 'cheiro: meus'), SENSES = NI + EXTRA.slice(0, OWN).filter((e) => e.on({ marks: true } as unknown as World)).length;
/** Uma ilha vazia com cheiro, um pedaço todo de terra, e quem lá se puser, parado. `kin` é a cor, de 0 a 5. */
function field(astray = false): { w: World; x: number; y: number; at: number; put: (kin?: number, size?: number, x?: number) => Creature; stay: (n: number) => void } {
  const w = new World(3, false); w.mark(astray); w.spontaneous = false; w.trees = []; const e = w.terrain.elevation;
  const p = Array.from({ length: PW * PH }, (_, i) => i).find((i) => { const px = i % PW * 4, py = Math.floor(i / PW) * 4; return py > 8 && [0, 1, 2, 3].every((dy) => Array.from({ length: 12 }, (_, dx) => dx - 4).every((dx) => e[(py + dy) * TW + px + dx]! > SEA + 0.03)); })!, x = (p % PW + 0.5) * PATCH, y = (Math.floor(p / PW) + 0.5) * PATCH;
  return { w, x, y, at: p * FAMILIES,
    put: (kin = 0, size = 0.5, x0 = x) => { const g = new Float32Array(GENOME_LEN); g[G.size] = size; g[G.hue] = kin / FAMILIES; g[bias('andar')] = g[bias('morder')] = g[bias('reproduzir')] = -3; return w.spawn(g, x0, y, null, 1000); },
    stay: (n) => { for (let i = 0; i < n; i++) { for (const c of w.creatures) { c.energy = c.emax; c.born = w.tick; } run(w, 1); } } };
}

test('sem a regra não há nada dela, e ligá-la não gasta a sorte da ilha', () => {
  const w = run(new World(12), 2000); assert.doesNotMatch(print(w), /"marks"/); assert.equal(w.inspect(w.creatures[0]!.id)!.scent, null); assert.equal(encodeMarks(w), ''); assert.equal(w.singleScent(), null);
  const a = new World(12), b = new World(12); b.mark(); assert.deepEqual(a.rng.s, b.rng.s); assert.deepEqual(a.save().food, b.save().food);
});
test('quem está num sítio deixa lá o cheiro da sua cor, mais se for maior, e ele vai-se em dias, mais depressa à chuva', () => {
  const after = (size: number, weather: World['weather'] = 'normal') => { const { w, at, put, stay } = field(), c = put(2, size); w.weather = weather; stay(DAY); const full = w.marks!.scent[at + 2]!; assert.equal(w.marks!.scent.filter((v) => v).length, 1); c.health = 0; run(w, DAY); return { full, r: c.r, left: w.marks!.scent[at + 2]! / full, w, at }; };
  const small = after(0.2), big = after(0.9), dry = after(0.2, 'seca'), wet = after(0.2, 'abundância'); near(big.full / small.full, (big.r / small.r) ** 2, 0.2); assert.ok(small.left > 0.25 && small.left < 0.45); assert.ok(dry.left > small.left && small.left > wet.left);
  run(small.w, 9 * DAY); assert.equal(small.w.marks!.scent[small.at + 2], 0);
});
test('a água não guarda cheiro, quem voa não o deixa, e quem está numa toca deixa-o à boca dela', () => {
  const { w, x, at, put, stay } = field(), c = put(); stay(BEAT); assert.ok(w.marks!.scent[at]! > 0); for (let i = 0; i < w.terrain.elevation.length; i++) if (patchAt(...Object.values(middle(i)) as [number, number]) === at / FAMILIES) w.terrain.elevation[i] = SEA - 0.05; w.landRev++; run(w, BEAT);
  assert.equal(w.marks!.scent[at], 0); assert.deepEqual(w.inspect(c.id)!.inputs.slice(SENSES, SENSES + 2), [0, 0]); assert.ok(w.inspect(c.id)!.scent!.wet); assert.equal(encodeMarks(w).slice(at, at + FAMILIES), ' '.repeat(FAMILIES));
  const o = field(); o.w.wings = true; o.put(); o.w.aloft = () => true; o.w['waft'](o.w.marks!); assert.ok(o.w.marks!.scent.every((v) => !v));
  const d = field(), e = d.put(); d.w.burrow(); const hole = { id: 1, at: 0, x: x + PATCH, y: d.y, born: 0, used: 0, n: 1 }; d.w.burrows!.holes.push(hole); e.den = 1; d.w['waft'](d.w.marks!); assert.equal(d.w.marks!.scent[d.at], 0); assert.ok(d.w.marks!.scent[d.at + FAMILIES]! > 0);
});
test('cada um sente quanto cheira aos seus e quanto aos outros; na ilha de controlo, o que se cheira noutro sítio', () => {
  const { w, at, put } = field(), c = put(1), s = w.marks!.scent, feel = () => w.inspect(c.id)!.inputs.slice(SENSES, SENSES + 2); s[at + 1] = FULL; s[at + 3] = FULL; s[at + 5] = 2 * FULL; near(feel()[0]!, 0.5); near(feel()[1]!, felt(3 * FULL)); const said = w.inspect(c.id)!.scent!; assert.equal(said.top, 5); near(said.share, 0.5); near(said.own, 0.25); assert.equal(said.mine, 1);
  const o = field(true), far = (o.at + 5 * FAMILIES * PW) % o.w.marks!.scent.length, d = o.put(1); o.w.marks!.scent[o.at + 1] = 1; o.w.marks!.scent[far + 1] = 3 * FULL; near(o.w.inspect(d.id)!.inputs[SENSES]!, 0.75);
});
for (const [name, tide] of [['com todas as outras e o mar a mexer', true], ['com todas as outras e a terra a mudar', false]] as const) test(`guardar ou observar a meio não muda o futuro: ${name}`, () => {
  const w = new World(11, true, 2, tide); w.climate = { force: 0.6, years: 0, told: false, eras: 20 }; w.tropics(); w.rain = RAIN; w.weight = w.slips = w.breath = w.breathMutates = w.wings = w.wingsMutate = w.armour = w.armourMutates = w.attacks = w.attacksMutate = w.minds = w.mindsMutate = true; w.deceive(); w.hive(); if (tide) w.irrigate(); else w.mould(); w.acquaint(); w.choose(); w.pasture(); w.band(); w.darken(); w.deepen(); w.leaf(); w.burrow(); w.mark(); w.infest(); w.swallow(); w.gale(); w.teach(); w.spring(); w.hoard(); w.level(); w.thrift(); w.nourish(); w.satiate(); w.crowd(); w.warm(); w.scented(); w.hark(); w.speak(); w.ignite(); w.taint(); w.dawdle(); w.blend(); w.swash(); w.tuck(); w.skim(); w.rear();
  assert.equal(w.extras, EXTRA.reduce((m, e, k) => /^ar na água|quem me gerou|morde-me a cria|conhecido/.test(e.name) ? m : m + 2 ** k, 0)); const a = run(w, SEASON - 507), b = World.load(JSON.parse(print(a))); assert.equal(print(b), print(a)); assert.ok(a.marks!.scent.some((v) => v > 0));
  for (let i = 0; i < SEASON; i++) { a.step(); b.step(); assert.deepEqual(b.events, a.events); a.events.length = b.events.length = 0; if (i % 50 === 0) { encodeFrame(b); encodeMarks(b); b.singleScent(); for (const c of b.creatures.slice(0, 5)) b.inspect(c.id); } }
  assert.equal(print(b), print(a));
});
test('de quem é um sítio, a conta do ano, e a cor que ficou sem terra é notícia uma só vez', () => {
  const m = noMarks(); assert.equal(owner(m.scent, 0), null); m.scent[4] = FULL; m.scent[2] = FULL / 4; assert.deepEqual(owner(m.scent, 0), { family: 4, share: 0.8 });
  const { w, at, put, stay } = field(); put(3); const land = w.dryLand().reduce((a, b) => a + b, 0); stay(BEAT); assert.equal(w.singleScent(), Math.round(100 / land)); assert.equal(encodeMarks(w).length, PW * PH * FAMILIES); assert.ok(encodeMarks(w).charCodeAt(at + 3) > 48);
  w.tick = 2 * YEAR - 1; w.marks!.held[0] = Math.ceil(REALM * land); w.marks!.held[1] = 1; const news: string[] = []; for (let i = 0; i < DAY + 1; i++) { w.step(); for (const e of w.events) if (e.type === 'sem terra') news.push(narrate(e)!.text + narrate(e)!.title); w.events.length = 0; }
  assert.equal(news.length, 1); assert.match(news[0]!, /1[01]% da terra.*não há.*vermelhos/); assert.deepEqual(w.marks!.held.slice(0, 2), [0, 0]);
});
