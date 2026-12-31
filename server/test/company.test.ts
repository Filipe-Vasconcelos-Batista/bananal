import assert from 'node:assert/strict';
import { test } from 'node:test';
import { narrate } from '../src/chronicle.ts';
import { encodeFrame, encodeGlances, encodeHunts, HUNT } from '../src/frame.ts';
import { BITING, FIRST, GIANT, LAST, lately, noteBite, sharedPart, SHOWN, type Bites } from '../src/engine/company.ts';
import { DAY, MEAT, SEASON, TILE, TW, YEAR } from '../src/engine/config.ts';
import { EXTRA } from '../src/engine/extra.ts';
import { fit, G, GENOME_LEN, NG, NH, NI, OUTPUTS, type Genome } from '../src/engine/genome.ts';
import { RAIN } from '../src/engine/rain.ts';
import { World, type Creature } from '../src/engine/world.ts';

const run = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } return w; };
const print = (w: World) => JSON.stringify(w.save()), near = (a: number, b: number, e = 1e-6) => assert.ok(Math.abs(a - b) <= e, `${a} e ${b}`);
const MASK = EXTRA.reduce((m, e, k) => e.on({ company: {} } as World) ? m | 1 << k : m, 0), NEAR = NI, SIDE = NI + 1;
/** O que um bicho quer sempre fazer, com um cérebro que não liga a nada. */
const wants = (g: Genome, o: (typeof OUTPUTS)[number], v: number) => { g[NG + NI * NH + OUTPUTS.indexOf(o) * (NH + 1) + NH] = v; };
/** Uma ilha vazia com um pedaço de terra seca, ao meio-dia, e quem lá se puser, parado. */
function empty(band = true) {
  const w = new World(3, false); w.spontaneous = false; if (band) w.band(); w.tick = 600; const dry = (i: number) => w.terrain.elevation[i]! > w.sea, at = w.terrain.land.find((i) => [0, 1, 2, 3, 4].every((k) => dry(i + k) && dry(i + k + TW)))!, x0 = (at % TW + 0.5) * TILE, y0 = (Math.floor(at / TW) + 0.5) * TILE;
  const put = (x: number, a: number, set: (g: Genome) => void = () => {}, y = 0): Creature => { const g = fit(new Float32Array(GENOME_LEN), w.extras); g[G.size] = 0.5; g[G.vision] = 1; g[G.fov] = 0.4; set(g); const c = w.spawn(g, x0 + x, y0 + y, null, 1000); c.a = a; return c; };
  return { w, put };
}
const felt = (w: World, c: Creature) => { const v = w.inspect(c.id)!.inputs; return [v[NEAR]!, v[SIDE]!]; }, hunter = (g: Genome) => { g[G.diet] = 1; wants(g, 'morder', 4); }, food = (w: World) => Array.from(w.fk.subarray(0, w.nf)).filter((k) => k === MEAT).length;

test('sem a regra não há rasto dela, e a crónica só a conta onde existe', () => {
  const w = run(new World(12), 3000); assert.doesNotMatch(print(w), /"company"|"bites"|"shared"|"prey"|"dead":\[/); assert.ok(w.creatures.every((c) => c.genome.length === GENOME_LEN && !c.bites.length)); assert.equal(w.inspect(w.creatures[0]!.id)!.company, null); assert.deepEqual(encodeHunts(w), []);
  const told = (bando: number) => narrate({ tick: 0, type: 'princípio', data: { bando } })!.text; assert.match(told(1), /quem ajudar a matar come primeiro/); assert.doesNotMatch(told(0), /matar/);
});
test('sente-se quem da mesma cor anda a morder outro, perto e de que lado, e mais ninguém', () => {
  const { w, put } = empty(), c = put(0, 0), mate = put(60, 0, () => {}, 20); assert.deepEqual(felt(w, c), [0, 0]);
  mate.bit = w.tick; mate.prey = 99; const d = Math.hypot(60, 20), range = w.inspect(c.id)!.range; near(felt(w, c)[0]!, 1 - d / range); near(felt(w, c)[1]!, 20 / d);
  c.a = Math.PI; assert.deepEqual(felt(w, c), [0, 0]); c.a = 0;
  mate.prey = c.id; assert.deepEqual(felt(w, c), [0, 0]); mate.prey = 99;
  mate.genome[G.hue] = 0.5; assert.deepEqual(felt(w, c), [0, 0]); mate.genome[G.hue] = 0;
  w.misled = () => -0.7; near(felt(w, c)[1]!, -0.7); near(felt(w, c)[0]!, 1 - d / range); w.misled = null;
  mate.bit = w.tick - BITING - 1; assert.deepEqual(felt(w, c), [0, 0]);
});
test('quem mordeu nos últimos momentos come primeiro, depois é de todos, e a carne é a mesma', () => {
  const b: Bites = []; noteBite(b, 1, 10); noteBite(b, 2, 20); noteBite(b, 1, 30); assert.deepEqual(lately(b, 30), [1, 2]); assert.deepEqual(lately(b, 20 + LAST), [1]); noteBite(b, 3, 20 + LAST); assert.deepEqual(b.map((x) => x[0]), [1, 3]);
  // O mesmo morto, com o mesmo ladrão ao lado, com e sem a regra.
  const scene = (band: boolean) => { const { w, put } = empty(band), prey = put(0, 0), thief = put(8, 0, (g) => { g[G.diet] = 1; }); thief.energy = 30; if (band) noteBite(prey.bites, 777, w.tick); prey.health = 0; w['bury'](); return { w, thief, left: food(w), sum: w.fv.subarray(0, w.nf).reduce((a, v) => a + v, 0) }; };
  const on = scene(true), off = scene(false); assert.ok(on.left > 1); assert.equal(on.left, off.left); near(on.sum, off.sum);
  run(off.w, 3); assert.ok(food(off.w) < off.left); run(on.w, FIRST); assert.equal(food(on.w), on.left); assert.ok(on.w['claimed'](0, 0)); assert.ok(!on.w['claimed'](0, 777)); run(on.w, 4); assert.ok(food(on.w) < on.left); assert.ok(!on.w['claimed'](0, 0));
});
test('conta-se quem ajudou a matar, vê-se a caçada, e uma presa muito maior é notícia uma vez', () => {
  const { w, put } = empty(), prey = put(0, 0, (g) => { g[G.size] = 1; }), small = (g: Genome) => { hunter(g); g[G.size] = 0.1; }, a = put(-20, 0, small), b = put(20, Math.PI, small); assert.ok(prey.r > GIANT * a.r);
  for (const s of w.species.values()) s.recognised = true; prey.health = 0.05; w.tick = YEAR + 600; const seen: string[] = []; let who: number[] = []; w.felled = (_, ids) => { who = ids; };
  // Só se pensa de dois em dois instantes: ao segundo já mordem ambos.
  run(w, 2); assert.deepEqual(encodeHunts(w), [prey.id, Math.round(prey.x), Math.round(prey.y), Math.round(prey.r * 10) / 10, 2, ...prey.bites.map((x) => x[0])]); assert.equal(encodeHunts(w).length, HUNT);
  for (let i = 0; i < 400 && w.byId.has(prey.id); i++) { w.step(); seen.push(...w.events.filter((e) => e.type === 'caçada').map((e) => narrate(e)!.text)); w.events.length = 0; }
  assert.deepEqual(who.sort(), [a.id, b.id]); assert.deepEqual(w.company!.kills, [0, 1]); assert.equal(a.shared + b.shared, 1); assert.equal(a.kills + b.kills, 1); assert.equal(w.inspect(a.id)!.company!.shared, a.shared);
  assert.equal(seen.length, 1); assert.match(seen[0]!, new RegExp(w.species.get(a.species)!.name)); assert.ok(w.company!.told); run(w, SHOWN + 1); assert.equal(encodeHunts(w).length, 0);
  assert.equal(sharedPart(w.company), null); w.company!.last = [3, 1]; assert.equal(sharedPart(w.company), 25);
});
for (const [name, more] of [['sozinha', () => {}], ['com as outras', (w: World) => { w.climate = { force: 0.6, years: 0, told: false, eras: 20 }; w.tropics(); w.rain = RAIN; w.weight = w.slips = w.breath = w.breathMutates = w.wings = w.wingsMutate = w.armour = w.armourMutates = w.attacks = w.attacksMutate = w.minds = w.mindsMutate = true; w.deceive(); w.hive(); w.mould(); w.acquaint(); w.choose(); w.pasture(); w.deepen(); w.burrow(); w.mark(); w.infest(); w.swallow(); w.gale(); w.teach(); w.spring(); w.hoard(); w.level(); w.thrift(); w.nourish(); w.satiate(); w.crowd(); w.warm(); w.scented(); w.hark(); w.speak(); w.ignite(); w.taint(); w.dawdle(); w.blend(); w.swash(); w.tuck(); w.skim(); w.rear(); }]] as const) test(`guardar ou observar a meio não muda o futuro: ${name}`, () => {
  // Sozinha, espera-se por uma caçada a sério. Com tantas regras juntas podia não haver nenhuma: monta-se uma, com um morto que tem dono e um vivo que dois estão a morder.
  const other = name !== 'sozinha', a = new World(other ? 19 : 11, true, other ? 2 : false); more(a); a.band(); run(a, 3000);
  if (other) {
    const [dead, prey, x, y] = a.creatures.filter((c) => c.health > 0); assert.ok(dead && prey && x && y); for (const c of [dead, prey]) for (const by of [x, y]) noteBite(c.bites, by.id, a.tick); for (const by of [x, y]) { by.bit = a.tick; by.prey = prey.id; }
    dead.health = 0; dead.attacker = x.id; a['bury']();
  } else for (let i = 0; i < SEASON && !(a.company!.claims.length && a.creatures.some((c) => c.bites.length > 1)); i++) run(a, 1);
  assert.ok(a.company!.claims.length && a.creatures.some((c) => c.bites.length > 1));

  const b = World.load(JSON.parse(print(a))); assert.equal(print(b), print(a)); assert.equal(b.extras, other ? EXTRA.reduce((m, e, k) => /^ar na água|quem me gerou|morde-me a cria|conhecido/.test(e.name) ? m : m + 2 ** k, 0) : MASK);
  for (let i = 0; i < SEASON + DAY; i++) { a.step(); b.step(); assert.deepEqual(b.events, a.events); a.events.length = b.events.length = 0; if (i % 50 === 0) { for (const c of b.creatures.slice(0, 5)) b.inspect(c.id); encodeFrame(b); encodeGlances(b); encodeHunts(b); } }
  assert.equal(print(b), print(a)); assert.ok(other || a.company!.kills[0] + a.company!.kills[1] > 0);
});
