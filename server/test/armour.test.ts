import assert from 'node:assert/strict';
import { test } from 'node:test';
import { narrate } from '../src/chronicle.ts';
import { BODY, encodeFrame } from '../src/frame.ts';
import { duel } from '../src/duel.ts';
import { ALGA, BANANA, DAY, MEAT, SEASON } from '../src/engine/config.ts';
import { ERAS } from '../src/engine/eras.ts';
import { CHEW, CLAD_DAYS, HEAVY, pierce, SHELL_KEEP, TEETH_KEEP } from '../src/engine/armour.ts';
import { decodeGenome, distance, encodeGenome, G, GENOME_LEN, inherit, NG, NH, NI, randomGenome } from '../src/engine/genome.ts';
import { RAIN } from '../src/engine/rain.ts';
import { Rng } from '../src/engine/rng.ts';
import { Pedigree } from '../src/pedigree.ts';
import { CLIMATE, World, type Creature } from '../src/engine/world.ts';

const run = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } return w; };
const print = (w: World) => JSON.stringify(w.save()), strict = (w: World) => print(w).replace(/"genome":"[^"]+"|"founder":"[^"]+"/g, '');
const armed = (w: World): World => { w.armour = w.armourMutates = true; return w; };
const near = (a: number, b: number, e = 1e-9) => assert.ok(Math.abs(a - b) <= e, `${a} e ${b}`);
const spot = (w: World, sea = false) => { const e = w.terrain.elevation, t = (sea ? w.terrain.shallow : w.terrain.land).find((t) => [t, t - 1, t + 1, t - 120, t + 120].every((k) => (e[k]! <= w.sea) === sea))!; return { x: (t % 120 + 0.5) * 20, y: (Math.floor(t / 120) + 0.5) * 20 }; };
/** Um mundo vazio, sem árvores nem comida, com quem se lá puser. */
function empty(): World { const w = new World(3, false); w.spontaneous = false; w.armour = true; w.trees = []; return w; }
interface Body { shell?: number; teeth?: number; size?: number; force?: number; bite?: boolean; diet?: number; aqua?: number }
/** Um bicho que faz sempre o mesmo: anda com esta força e morde ou não. */
function put(w: World, at: { x: number; y: number }, o: Body): Creature {
  const g = new Float32Array(GENOME_LEN); g[G.breath] = 0.5; g[G.size] = o.size ?? 0.5; g[G.speed] = 0.5; g[G.shell] = o.shell ?? 0; g[G.teeth] = o.teeth ?? 0; g[G.diet] = o.diet ?? 0; g[G.aqua] = o.aqua ?? 0;
  const bias = (k: number, v: number) => { g[NG + NI * NH + k * (NH + 1) + NH] = v; };
  bias(0, Math.atanh(o.force ?? 0.999)); bias(2, o.bite ? 3 : -3); bias(3, -3);
  const c = w.spawn(g, at.x, at.y, null, 1000); c.a = 0; c.out[0] = o.force ?? 0.999; return c;
}

test('cada passo da carapaça conta o mesmo, os dentes desfazem-na, e sem carapaça não servem para nada', () => {
  assert.equal(pierce(0, 0), 1); assert.equal(pierce(0, 1), 1); near(pierce(1, 0), 0.1); assert.ok(pierce(1, 1) > 0.6 && pierce(1, 1) < 1);
  for (let s = 0; s < 1; s += 0.1) { near(pierce(s + 0.1, 0) / pierce(s, 0), 10 ** -0.1); for (let t = 0; t < 1; t += 0.1) { assert.ok(pierce(s + 0.1, t) < pierce(s, t)); if (s) assert.ok(pierce(s, t + 0.1) > pierce(s, t)); assert.ok(pierce(s, t) > 0); } }
});
test('a dentada perde força na carapaça e recupera-a com os dentes', () => {
  const hurt = (prey: Body, hunter: Body = {}) => { const w = empty(), at = spot(w), h = put(w, at, { diet: 1, bite: true, force: 0, ...hunter }), p = put(w, { x: at.x + 8, y: at.y }, prey); w.tick++; w['index'](); w['live'](h); return 1 - p.health; };
  assert.ok(hurt({}) > 0.05); assert.equal(hurt({}, { teeth: 1 }), hurt({}));
  for (const [s, t] of [[1, 0], [0.5, 0], [0.5, 0.5], [1, 1]] as const) near(hurt({ shell: s }, { teeth: t }), hurt({}) * pierce(s, t), 1e-9);
  // A carapaça de quem morde não o ajuda, e os dentes de quem é mordido também não.
  assert.equal(hurt({ teeth: 1 }, { shell: 1 }), hurt({}));
});
test('pagam-se: a carapaça e os dentes parados, a carapaça ao andar em terra e na água, e com o mesmo esforço', () => {
  const w = empty(), at = spot(w), keep = (o: Body) => put(w, at, o).upkeep, base = keep({});
  near(keep({ shell: 1 }), base * (1 + SHELL_KEEP)); near(keep({ teeth: 1 }), base * (1 + TEETH_KEEP));
  const go = (o: Body, water: boolean) => { const w = empty(), at = spot(w, water), c = put(w, at, o); let spent = 0; for (let i = 0; i < 40; i++) { c.x = at.x; c.y = at.y; const e = c.energy = c.emax; w.step(); spent = e - c.energy; } return { v: c.v, moving: spent - c.upkeep }; };
  for (const water of [false, true]) { const bare = go({ aqua: water ? 1 : 0 }, water), clad = go({ aqua: water ? 1 : 0, shell: 1 }, water); near(clad.v, bare.v * (1 - HEAVY), 1e-9); near(clad.moving, bare.moving, 1e-9); }
});
test('os dentes estragam a fruta e as algas, mas não a carne', () => {
  const eat = (kind: number, teeth: number) => { const w = empty(), at = spot(w), c = put(w, at, { teeth, diet: 0.5, force: 0 }); c.energy = 20; w.addFood(kind, at.x, at.y, 20, w.tick - 800); const e = c.energy; w['index'](); w['live'](c); assert.equal(c.eaten, 1); return c.energy - e + c.upkeep; };
  for (const k of [BANANA, ALGA]) near(eat(k, 1), eat(k, 0) * (1 - CHEW), 1e-9); near(eat(MEAT, 1), eat(MEAT, 0), 1e-9);
});
test('sem a regra, os genes mudam mas a história é a mesma, e guarda-se como dantes', () => {
  const off = run(new World(12), 12000), drift = new World(12); drift.armourMutates = true; run(drift, 12000);
  assert.ok(drift.creatures.some((c) => c.genome[G.shell]! > 0) && drift.creatures.some((c) => c.genome[G.teeth]! > 0)); assert.equal(strict(off), strict(drift));
  assert.doesNotMatch(print(off), /"armour"|"shell"|"teeth"/);
  for (const c of off.save().creatures) assert.equal(Buffer.from(c.genome, 'base64').length, (GENOME_LEN - NG + G.breath) * 4);
  const g = randomGenome(new Rng(1)), h = g.slice(); assert.equal(g[G.shell], 0); assert.equal(g[G.teeth], 0); h[G.shell] = h[G.teeth] = 1; assert.equal(distance(g, h), 0);
});
test('no controlo os genes mudam, mas a história é a de uma ilha sem a regra', () => {
  const w = armed(new World(12)); w.armourNumb = true; run(w, 9000); assert.ok(w.creatures.some((c) => c.genome[G.shell]! > 0)); assert.ok(w.creatures.every((c) => !c.shell && !c.teeth));
  assert.equal(strict(w).replace(/"armour":\{.*?\}\},/, ''), strict(run(new World(12), 9000)));
  // Com a regra ligada, a história já é outra.
  assert.notEqual(strict(run(armed(new World(12)), 9000)), strict(w));
});
test('genomas de antes destes genes entram com eles a 0 e o cérebro no sítio', () => {
  const g = randomGenome(new Rng(4)), all = Array.from(g), pack = (v: number[]) => Buffer.from(Float32Array.from(v).buffer).toString('base64');
  for (const n of [G.care, G.breath, G.wings, G.learn, G.shell, G.teeth]) assert.deepEqual(decodeGenome(pack([...all.slice(0, n), ...all.slice(NG)])), g);
  for (const k of [G.shell, G.teeth]) { const a = g.slice(); a[k] = 0.3; assert.deepEqual(decodeGenome(encodeGenome(a)), a); const rng = new Rng(5); for (let i = 0; i < 300; i++) { const c = g.slice(); inherit(k, c, g, a, rng); assert.ok(c[k]! >= 0 && c[k]! <= 1); } }
});
test('a regra guarda-se com a ilha, e guardar ou observar a meio não muda o futuro, sozinha ou com as outras', () => {
  const all = (w: World) => { armed(w); w.climate = { force: CLIMATE, years: 0, told: false, eras: ERAS }; w.tropics(); w.rain = RAIN; w.warm(); w.scented(); w.blend(); w.swash(); w.tuck(); w.weight = true; w.breath = w.breathMutates = w.wings = w.wingsMutate = true; return w; };
  for (const make of [() => armed(new World(11)), () => all(new World(13, true, 2, true))]) {
    const a = make(); run(a, 3000);
    a.creatures.forEach((c, i) => { c.genome[G.shell] = i % 3 / 2; c.genome[G.teeth] = i % 2; a['derive'](c); }); a.arms.shell.days = 4; run(a, SEASON - 50);
    const b = World.load(JSON.parse(print(a))); assert.ok(b.armour && b.armourMutates); assert.deepEqual(b.arms, a.arms); assert.deepEqual(b.creatures.map((c) => [c.shell, c.teeth, c.upkeep]), a.creatures.map((c) => [c.shell, c.teeth, c.upkeep]));
    for (let i = 0; i < 3000; i++) { a.step(); b.step(); a.events.length = b.events.length = 0; if (i % 50 === 0) { for (const c of b.creatures.slice(0, 5)) b.inspect(c.id); encodeFrame(b); b.notables(); b.portrait(b.creatures[0]!.species); } }
    assert.equal(print(b), print(a));
  }
  assert.equal(World.load(JSON.parse(print(run(new World(11), 100)))).armour, false);
});
test('cada lado é notícia uma só vez, e só depois de durar um ano', () => {
  const w = empty(), at = spot(w), g = put(w, at, { shell: 0.6 }).genome; for (let i = 0; i < 13; i++) w.spawn(g.slice(), at.x, at.y, w.creatures[0]!, 1000); w.events.length = 0;
  const look = (n: number) => { for (let d = 0; d < n; d++) w['lookForArms'](); return w.events.splice(0).map((e) => e.type); };
  assert.deepEqual(look(CLAD_DAYS - 1), []); w.creatures.forEach((c, i) => { c.genome[G.shell] = i % 2 ? 0.6 : 0.4; }); assert.deepEqual(look(1), []); assert.equal(w.arms.shell.days, CLAD_DAYS - 2);
  w.creatures.forEach((c) => { c.genome[G.shell] = 0.6; }); w['lookForArms'](); assert.equal(w.events.length, 0); w['lookForArms']();
  assert.match(narrate(w.events[0]!)!.text, /carapaça.*14 em 14/); assert.deepEqual(look(40), ['carapaça']); assert.equal(w.arms.teeth.days, 0);
  w.creatures.forEach((c) => { c.genome[G.teeth] = 0.9; }); for (let d = 0; d < CLAD_DAYS; d++) w['lookForArms'](); assert.match(narrate(w.events[0]!)!.text, /dentes.*14 em 14/); assert.deepEqual(look(40), ['dentes']);
  // Uma dúzia de ilhas pequenas ou uma espécie sem nome não chegam.
  const o = empty(); for (let i = 0; i < 5; i++) put(o, at, { shell: 1, teeth: 1 }); for (let d = 0; d < 30; d++) o['lookForArms'](); assert.equal(o.arms.shell.days + o.arms.teeth.days, 0);
});
test('o fotograma, o painel e a crónica do princípio falam deles só nas ilhas que os têm', () => {
  const w = empty(), at = spot(w), c = put(w, at, { shell: 0.8, teeth: 0.4 }), b = encodeFrame(w); assert.equal(b.length, 12 + BODY); assert.equal(b[12 + 25], 204); assert.equal(b[12 + 26], 102);
  const a = w.inspect(c.id)!.armour!; near(a.shell, 0.8, 1e-6); near(a.lets[0], 10 ** -0.8, 1e-6); near(a.pace, 0.8, 1e-6); assert.ok(w.portrait(c.species).shell! > 0.79); assert.ok(w.notables().best[0]!.look.teeth! > 0.39);
  w.armour = false; assert.equal(encodeFrame(w)[12 + 25], 0); assert.equal(w.inspect(c.id)!.armour, null); assert.equal(w.portrait(c.species).shell, undefined);
  const start = (carapaca: number) => narrate({ tick: 0, type: 'princípio', data: { clima: 0, flora: 0, mar: 0, folego: 0, carapaca } })!.text; assert.match(start(1), /carapaça/); assert.doesNotMatch(start(0), /carapaça/);
  assert.ok(DAY);
});
test('a família lembra-se da carapaça e dos dentes, com ou sem asas, e nas outras ilhas não fala deles', () => {
  for (const wings of [false, true]) {
    const w = empty(), at = spot(w); w.wings = wings; const a = put(w, at, { shell: 0.8, teeth: 0.4 }), b = w.spawn(a.genome.slice(), at.x, at.y, a, 1000), look = new Pedigree(w).family(w, b.id)!.ancestors[0]!.look;
    assert.equal(look.shell, 0.8); assert.equal(look.teeth, 0.4); assert.equal(look.wings, undefined); w.armour = false; assert.equal(new Pedigree(w).family(w, b.id)!.ancestors[0]!.look.shell, undefined);
  }
});
test('o duelo aceita a regra', () => { const g = [randomGenome(new Rng(1))], n = duel(g, g, 5, 6, 0.05, undefined, (w) => { armed(w); }); assert.ok(n[0] + n[1] > 0); });
