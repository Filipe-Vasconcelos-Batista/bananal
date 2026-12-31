import assert from 'node:assert/strict';
import { test } from 'node:test';
import { narrate } from '../src/chronicle.ts';
import { DAY, H, SEASON, TILE, TW, W, YEAR } from '../src/engine/config.ts';
import { airAfter, APART, breed, BREED, CYCLE, deepAt, deepTiles, HOLD, LOW, POD, POD_DAYS, seafarer, SCHOOL, sip, TOP } from '../src/engine/depths.ts';
import { EXTRA } from '../src/engine/extra.ts';
import { decodeGenome, encodeGenome, G, GENOME_LEN, NG, NH, NI, OUTPUTS, randomGenome } from '../src/engine/genome.ts';
import { RAIN } from '../src/engine/rain.ts';
import { Rng } from '../src/engine/rng.ts';
import { World, type Creature } from '../src/engine/world.ts';
import { DIVE_AT, encodeFrame, encodeShoals, SHOAL } from '../src/frame.ts';

const run = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } return w; };
const print = (w: World) => JSON.stringify(w.save()), near = (a: number, b: number, e = 1e-6) => assert.ok(Math.abs(a - b) <= e, `${a} e ${b}`);
const sea = (w: World) => { w.deepen(); return w; };
const bias = (o: string) => NG + NI * NH + OUTPUTS.indexOf(o as never) * (NH + 1) + NH;
/** Uma ilha vazia com um só cardume, e quem se lá puser, parado por cima dele. */
function pond(): { w: World; put: (o?: { dive?: number; aqua?: number; size?: number; diet?: number; bite?: boolean }) => Creature } {
  const w = sea(new World(3, false)); w.spontaneous = false; w.trees = []; w.depths!.shoals.length = 1;
  const s = w.depths!.shoals[0]!, open = deepTiles(w.terrain.elevation, w.sea).find((t) => [-2, -1, 1, 2, -TW, TW].every((k) => deepAt(w.terrain.elevation[t + k] ?? 1, w.sea)) && t % TW > 4 && t % TW < TW - 4 && t > 4 * TW)!; s.x = (open % TW + 0.5) * TILE; s.y = (Math.floor(open / TW) + 0.5) * TILE; s.top = TOP; s.low = LOW;
  return { w, put: (o = {}) => { const g = new Float32Array(GENOME_LEN); g[G.size] = o.size ?? 0.5; g[G.aqua] = o.aqua ?? 1; g[G.dive] = o.dive ?? 0; g[G.diet] = o.diet ?? 0; g[G.vision] = 1; g[bias('andar')] = -3; g[bias('morder')] = o.bite ? 3 : -3; g[bias('reproduzir')] = -3; const c = w.spawn(g, s.x, s.y, null, 1000); c.a = 0; return c; } };
}
/** Energia que tira de um cardume sempre cheio em muitas voltas, e a parte do tempo que passa em baixo. */
function haul(o: Parameters<ReturnType<typeof pond>['put']>[0]): { got: number; below: number } {
  const { w, put } = pond(), c = put(o), s = w.depths!.shoals[0]!, n = CYCLE * 5; let got = 0, below = 0; w['index']();
  for (let i = 0; i < n; i++) { s.top = TOP; s.low = LOW; c.energy = c.emax / 2; c.x = s.x; c.y = s.y; const h = c.haul[0]; w.tick++; w['live'](c); got += c.haul[0] - h; if (c.under) below++; } return { got: got / n, below: below / n };
}

test('sem a regra não há nada dela, e ligá-la não gasta a sorte da ilha', () => {
  const w = run(new World(12), 3000); assert.doesNotMatch(print(w), /"depths"|"lung"|"haul"|"under"/); assert.equal(w.inspect(w.creatures[0]!.id)!.depths, null); assert.deepEqual(encodeShoals(w), []);
  const a = new World(12), b = sea(new World(12)); assert.deepEqual(a.rng.s, b.rng.s); assert.deepEqual(a.save().food, b.save().food);
  const g = randomGenome(new Rng(2)), s = encodeGenome(g); assert.equal(Buffer.from(s, 'base64').length, (GENOME_LEN - (NG - G.breath - 1) - (g[G.breath] === 0.5 ? 1 : 0)) * 4); g[G.dive] = 0.3; assert.deepEqual(decodeGenome(encodeGenome(g)), g);
});
test('quem não mergulha só come à superfície; cada bocado de mergulho dá mais um bocado, em linha reta', () => {
  const dives = [0, 0.05, 0.1, 0.25, 0.5, 0.75, 1], all = dives.map((dive) => haul({ dive })); assert.equal(all[0]!.below, 0); near(all[0]!.got, sip(9, TOP), 1e-6);
  all.forEach((v, i) => { if (!i) return; assert.ok(v.got > all[i - 1]!.got); near(v.below, dives[i]! * HOLD / CYCLE, 0.03); });
  // Nem um passo pequeno fica a perder: o que se ganha a mais paga o que o corpo gasta a mais.
  const { put } = pond(), plain = put(), diver = put({ dive: 0.05 }); assert.ok(all[1]!.got - all[0]!.got > diver.upkeep - plain.upkeep);
  assert.equal(haul({ aqua: 0, dive: 1 }).got, 0); near(haul({ diet: 1 }).got, all[0]!.got); assert.ok(haul({ size: 0.9 }).got > all[0]!.got);
});
test('o ar acaba-se em baixo e volta à tona; em baixo só morde quem também mergulhou', () => {
  let air = 1, n = 0; while (air > 0) { air = airAfter(air, 0.5, true); n++; } near(n, HOLD / 2, 1); while (air < 1) { air = airAfter(air, 0.5, false); n++; } near(n, CYCLE, 2);
  const hurt = (hunter: number, prey: number) => { const { w, put } = pond(), a = put({ diet: 1, bite: true, dive: hunter }), b = put({ dive: prey }); b.x += 15; a.under = hunter > 0; b.under = prey > 0; a.lung = b.lung = 0.9; a.energy = a.emax / 2; b.energy = b.emax / 2; a.out[2] = 1; w['index'](); w.tick += (w.tick + a.id) % 2 ? 2 : 1; w['live'](a); return b.health < 1; };
  assert.ok(hurt(0, 0) && hurt(1, 1) && hurt(1, 0) && !hurt(0, 1));
});
test('um corpo que mergulha gasta mais e anda pior em terra, mas não no mar', () => {
  const pace = (dive: number, land: boolean) => { const { w, put } = pond(), c = put({ dive, aqua: 0.5 }), s = w.depths!.shoals[0]!, t = w.terrain.land[100]!, at = land ? { x: (t % TW + 0.5) * TILE, y: (Math.floor(t / TW) + 0.5) * TILE } : { x: s.x, y: s.y }; c.genome[bias('andar')] = 3; for (let i = 0; i < 40; i++) { c.x = at.x; c.y = at.y; c.energy = c.emax; w.step(); } return c.v; };
  assert.ok(pace(1, true) < 0.8 * pace(0, true)); near(pace(1, false), pace(0, false)); const { put } = pond(); assert.ok(put({ dive: 1 }).upkeep > put().upkeep);
});
test('os cardumes só estão no mar fundo, andam sem se amontoar, e voltam a crescer sem passar do limite', () => {
  const w = sea(new World(5)), d = w.depths!, n = d.shoals.length, from = d.shoals.map((s) => ({ ...s })); assert.ok(n > 10); for (let i = 0; i < 10 * YEAR / 20; i++) w['flow'](d);
  assert.ok(d.shoals.every((s) => deepAt(w.terrain.elevation[Math.floor(s.y / TILE) * TW + Math.floor(s.x / TILE)]!, w.sea) && s.x > 0 && s.x < W && s.y > 0 && s.y < H)); assert.ok(d.shoals.filter((s, i) => Math.hypot(s.x - from[i]!.x, s.y - from[i]!.y) > APART).length > n / 2);
  assert.ok(d.shoals.filter((s, i) => d.shoals.some((o, j) => j < i && Math.hypot(s.x - o.x, s.y - o.y) < SCHOOL)).length < n / 3); assert.ok(d.shoals.every((s) => s.top > 0.95 * TOP && s.top <= TOP && s.low <= LOW));
  let v = 0, rounds = 0; while (v < 0.9 * TOP) { v = breed(v, TOP, BREED); rounds++; } assert.ok(rounds * 20 > DAY && rounds * 20 < SEASON, `${rounds * 20}`);
});
test('quem o tem à vista sente o cardume a que chega, e de que lado', () => {
  const { w, put } = pond(), c = put(), s = w.depths!.shoals[0]!, at = NI, felt = () => w.inspect(c.id)!.inputs.slice(at, at + 2); c.x = s.x - 60; assert.ok(felt()[0]! > 0.3); near(felt()[1]!, 0); c.a = -Math.PI / 2; near(felt()[1]!, 1);
  s.top = 0; assert.deepEqual(felt(), [0, 0]); c.dive = 0.1; assert.ok(felt()[0]! > 0.3); c.x = s.x - 2 * c.range; assert.deepEqual(felt(), [0, 0]);
});
for (const [name, tide] of [['com todas as outras e o mar a mexer', true], ['com todas as outras e a terra a mudar', false]] as const) test(`guardar ou observar a meio não muda o futuro: ${name}`, () => {
  const first = new World(11, true, 2, tide); first.climate = { force: 0.6, years: 0, told: false, eras: 20 }; first.tropics(); first.rain = RAIN; first.weight = first.slips = first.breath = first.breathMutates = first.wings = first.wingsMutate = first.armour = first.armourMutates = first.attacks = first.attacksMutate = first.minds = first.mindsMutate = true; first.deceive(); first.hive(); if (tide) first.irrigate(); else first.mould(); first.acquaint(); first.choose(); first.pasture(); first.band(); first.burrow(); first.mark(); first.infest(); first.swallow(); first.gale(); first.teach(); first.spring(); first.hoard(); first.level(); first.thrift(); first.nourish(); first.satiate(); first.crowd(); first.warm(); first.scented(); first.hark(); first.speak(); first.ignite(); first.taint(); first.dawdle(); first.skim(); first.rear();
  // Há sempre quem mergulhe: larga-se uma dúzia no mar fundo.
  const w = sea(first); assert.equal(w.extras, EXTRA.reduce((m, e, k) => /^ar na água|quem me gerou|morde-me a cria|conhecido/.test(e.name) ? m : m + 2 ** k, 0)); const s = w.depths!.shoals[0]!; for (let i = 0; i < POD; i++) { const g = randomGenome(new Rng(i), true); g[G.aqua] = 1; g[G.dive] = 0.8; w.spawn(g, s.x + i, s.y, null, 60); }
  const a = run(w, 101), b = World.load(JSON.parse(print(a))); assert.equal(print(b), print(a)); assert.ok(a.creatures.some((c) => c.under && c.haul[0] > 0));
  const told: string[][] = [[], []];
  for (let i = 0; i < SEASON + 900; i++) { [a, b].forEach((o, k) => { o.step(); for (const e of o.events) told[k]!.push(JSON.stringify(e)); o.events.length = 0; }); if (i % 50 === 0) { encodeFrame(b); encodeShoals(b); for (const c of b.creatures.slice(0, 3)) b.inspect(c.id); } }
  assert.equal(print(b), print(a)); assert.deepEqual(told[1], told[0]);
});
test('a página recebe o gene e quem está em baixo, e a primeira espécie do fundo é notícia uma só vez', () => {
  const { w, put } = pond(), first = put({ dive: 0.5 }); first.under = true; const f = encodeFrame(w); assert.equal(f[12 + DIVE_AT], 128 | 64); assert.equal(encodeShoals(w).length, SHOAL);
  for (let i = 1; i < POD; i++) w.spawn(first.genome, first.x, first.y, first, 100); w.events.length = 0; for (const c of w.creatures) c.haul = [30, 40]; assert.ok(!seafarer([5, 5]) && !seafarer([30, 80]));
  const news = () => w.events.filter((e) => e.type === 'mar adentro'); for (let d = 1; d < POD_DAYS; d++) w['lookForPod'](w.depths!); assert.equal(news().length, 0); w['lookForPod'](w.depths!); assert.equal(news().length, 1); assert.ok(w.depths!.told); assert.match(narrate(news()[0]!)!.text, /mar fundo: 12 em 12.*mergulham/);
});
