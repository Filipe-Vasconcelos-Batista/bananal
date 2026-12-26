import assert from 'node:assert/strict';
import { test } from 'node:test';
import { narrate } from '../src/chronicle.ts';
import { encodeFrame, KIT_AT } from '../src/frame.ts';
import { KIT, kitKeep, kitOf, killShares, lets, PLAIN, RESIST, VENOM_DAYS } from '../src/engine/attacks.ts';
import { SEASON, YEAR } from '../src/engine/config.ts';
import { decodeGenome, distance, encodeGenome, G, GENOME_LEN, NG, NH, NI, randomGenome } from '../src/engine/genome.ts';
import { Rng } from '../src/engine/rng.ts';
import { Pedigree } from '../src/pedigree.ts';
import { World, type Creature } from '../src/engine/world.ts';

const run = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } return w; };
const print = (w: World) => JSON.stringify(w.save());
/** Tudo menos o que só existe com a regra. */
const strict = (w: World) => print(w).replace(/"genome":"[^"]+"|"founder":"[^"]+"/g, '').replace(/"attacks":\{.*?\},/, '').replace(/"dose":0,"held":0,/g, '');
const on = (w: World): World => { w.attacks = w.attacksMutate = true; return w; };
const near = (a: number, b: number, e = 1e-6) => assert.ok(Math.abs(a - b) <= e, `${a} e ${b}`);
/** Um mundo vazio, sem árvores nem comida, com quem se lá puser. */
function empty(): World { const w = on(new World(3, false)); w.spontaneous = false; w.trees = []; return w; }
type Body = Partial<Record<keyof typeof G, number>> & { force?: number; bite?: boolean };
/** Um bicho que faz sempre o mesmo: anda com esta força e morde ou não. */
function put(w: World, x: number, o: Body = {}): Creature {
  const e = w.terrain.elevation, t = w.terrain.land.find((t) => [t, t - 1, t + 1, t + 2, t - 120, t + 120].every((k) => e[k]! > w.sea))!;
  const g = new Float32Array(GENOME_LEN); g[G.breath] = g[G.size] = g[G.speed] = 0.5; for (const k of Object.keys(G) as (keyof typeof G)[]) if (o[k] !== undefined) g[G[k]] = o[k];
  const bias = (k: number, v: number) => { g[NG + NI * NH + k * (NH + 1) + NH] = v; }; bias(0, Math.atanh(o.force ?? 0)); bias(2, o.bite ? 3 : -3); bias(3, -3);
  const c = w.spawn(g, (t % 120 + 0.5) * 20 + x, (Math.floor(t / 120) + 0.5) * 20, null, 1000); c.a = 0; c.out[0] = o.force ?? 0; return c;
}
/** Quanto perde uma presa parada, com um caçador colado a ela durante `n` instantes, e o veneno que lhe fica. */
function bitten(hunter: Body, prey: Body, n = 1): { harm: number; dose: number; held: number } {
  const w = empty(), h = put(w, 0, { diet: 1, bite: true, ...hunter }), p = put(w, 8, prey);
  for (let i = 0; i < n; i++) { w.tick++; w['index'](); w['live'](h); } return { harm: 1 - p.health, dose: p.dose, held: p.held };
}

test('a boca soma sempre um, o corpo no máximo um, e um pouco conta por um pouco', () => {
  const kit = (o: Body) => { const g = new Float32Array(NG); for (const k of Object.keys(o) as (keyof typeof G)[]) g[G[k]] = o[k]!; return kitOf(g); };
  assert.deepEqual(kit({}), PLAIN); assert.equal(kitKeep(PLAIN), 0);
  for (const a of [0, 0.3, 0.8, 1]) for (const v of [0, 0.4, 1]) for (const s of [0, 0.5, 1]) { const k = kit({ squeeze: a, venom: v, skin: s, slip: a, antidote: v }); near(k.mouth[0] + k.mouth[1] + k.mouth[2], 1); assert.ok(k.body[0] + k.body[1] + k.body[2] <= 1 + 1e-9); }
  near(kit({ venom: 0.1 }).mouth[0], 0.9); near(kit({ skin: 0.1 }).body[0], 0.1); assert.ok(kitKeep(kit({ skin: 0.1 })) < kitKeep(kit({ skin: 0.2 })));
});
test('uma dentada de sempre dá o mesmo com e sem a regra, e cada resistência só trava o seu ataque', () => {
  const plain = empty(); plain.attacks = false; const h = put(plain, 0, { diet: 1, bite: true }), p = put(plain, 8); plain.tick++; plain['index'](); plain['live'](h);
  assert.equal(bitten({}, {}).harm, 1 - p.health);
  const attacks = [{}, { squeeze: 1 }, { venom: 1 }], guards = [{ skin: 1 }, { slip: 1 }, { antidote: 1 }], total = (a: Body, d: Body) => { const r = bitten(a, d); return r.harm + r.dose; };
  attacks.forEach((a, i) => guards.forEach((d, j) => { const r = total(a, d) / total(a, {}); if (i !== j) near(r, 1); else assert.ok(r <= lets(1) + 1e-6 && r > 0); }));
  near(lets(1), 1 - RESIST);
});
test('o aperto cresce com o contacto e prende, e o veneno mata um corpo grande depois da dentada', () => {
  const first = bitten({ squeeze: 1 }, {}).harm, long = bitten({ squeeze: 1 }, {}, 6); assert.ok(first < bitten({}, {}).harm / 2); assert.ok(long.harm > first * 12); assert.ok(long.held > 0.7);
  // Sem vale escondido: um décimo de aperto faz um décimo do mal de um aperto inteiro.
  const part = (s: number) => bitten({ squeeze: s }, {}, 5).harm - bitten({}, {}, 5).harm * (1 - s); near(part(0.1) / part(1), 0.1, 1e-3);
  const go = (held: number) => { const w = empty(), c = put(w, 0, { force: 0.9 }); for (let i = 0; i < 20; i++) { c.held = held; w.step(); } return c.v; }; assert.ok(go(1) < go(0) * 0.25);
  // Um corpo pequeno faz quase nada a um gigante, a não ser com veneno.
  assert.ok(bitten({ size: 0 }, { size: 1 }).harm < bitten({ size: 0, venom: 1 }, { size: 1 }).dose / 4);
  const w = empty(), hunter = put(w, 0, { diet: 1, venom: 1 }), prey = put(w, 60, { size: 1 }); prey.dose = 3; prey.attacker = hunter.id;
  let t = 0; while (w.byId.has(prey.id) && t++ < 400) w.step(); assert.ok(t > 5 && t < 100); assert.equal(hunter.kills, 1); assert.deepEqual(w.foes.kills, [0, 0, 1]); assert.equal(w.year['predação'], 1);
});
test('sem a regra nada muda, e no controlo os genes mudam mas a história é a mesma', () => {
  const off = run(new World(12), 8000), numb = on(new World(12)); numb.attacksNumb = true; run(numb, 8000);
  assert.ok(numb.creatures.some((c) => KIT.some((k) => c.genome[k]! > 0))); assert.equal(strict(numb).replace(/"attacks":\{.*?\},/, ''), strict(off));
  assert.doesNotMatch(print(off), /"attacks"|"dose"|"held"|"kit"/); assert.notEqual(strict(run(on(new World(12)), 8000)), strict(numb));
  for (const c of off.save().creatures) assert.equal(Buffer.from(c.genome, 'base64').length, (GENOME_LEN - NG + G.breath) * 4);
  const g = randomGenome(new Rng(1)), h = g.slice(); for (const k of KIT) h[k] = 0.4; assert.equal(distance(g, h), 0); assert.deepEqual(decodeGenome(encodeGenome(h)), h);
  const old = Array.from(g), pack = Buffer.from(Float32Array.from([...old.slice(0, G.squeeze), ...old.slice(NG)]).buffer).toString('base64'); assert.deepEqual(decodeGenome(pack), g);
});
test('guardar ou observar a meio não muda o futuro, sozinha ou com as outras regras', () => {
  const all = (w: World) => { on(w); w.armour = w.armourMutates = w.breath = w.breathMutates = w.wings = w.wingsMutate = w.weight = true; w.hive(); w.warm(); w.scented(); w.blend(); w.swash(); w.tuck(); return w; };
  for (const make of [() => on(new World(11)), () => all(new World(13, true, 2, true))]) {
    const a = run(make(), 3000); a.creatures.forEach((c, i) => { KIT.forEach((k, j) => { c.genome[k] = (i + j) % 3 / 2; }); a['derive'](c); }); run(a, SEASON - 50);
    assert.ok(a.creatures.some((c) => c.dose > 0)); const b = World.load(JSON.parse(print(a))); assert.ok(b.attacks && b.attacksMutate); assert.deepEqual(b.creatures.map((c) => [c.kit, c.upkeep]), a.creatures.map((c) => [c.kit, c.upkeep]));
    for (let i = 0; i < 2000; i++) { a.step(); b.step(); a.events.length = b.events.length = 0; if (i % 50 === 0) { for (const c of b.creatures.slice(0, 5)) b.inspect(c.id); encodeFrame(b); b.notables(); b.portrait(b.creatures[0]!.species); } }
    assert.equal(print(b), print(a));
  }
});
test('a página recebe os cinco genes só onde há a regra, e a primeira espécie venenosa é notícia uma vez', () => {
  const w = empty(), c = put(w, 0, { diet: 0.8, venom: 0.8, skin: 0.4 }), at = 12 + KIT_AT, bytes = () => [...encodeFrame(w).subarray(at, at + KIT.length)];
  assert.deepEqual(bytes(), [0, 204, 102, 0, 0]); const a = w.inspect(c.id)!.attacks!; near(a.mouth[2], 0.8); near(a.lets[0]!, 1 - RESIST * 0.4); near(w.portrait(c.species).kit![1]!, 0.8);
  const kid = w.spawn(c.genome.slice(), c.x, c.y, c, 1000); assert.deepEqual(new Pedigree(w).family(w, kid.id)!.ancestors[0]!.look.kit, [0, 0.8, 0.4, 0, 0]);
  for (let i = 0; i < 13; i++) w.spawn(c.genome.slice(), c.x, c.y, c, 1000); w.events.length = 0;
  for (let d = 0; d < 3 * VENOM_DAYS; d++) if (!w.foes.told) w['lookForVenom'](); assert.deepEqual(w.events.map((e) => e.type), ['veneno']); assert.match(narrate(w.events[0]!)!.text, /veneno.*15 em 15/); assert.equal(w.foes.days, VENOM_DAYS);
  w.foes.kills = [6, 1, 3]; w.tick = YEAR - 1; w.step(); assert.deepEqual(killShares(w.foes), { agarrar: 60, apertar: 10, veneno: 30 }); assert.deepEqual(w.foes.kills, [0, 0, 0]);
  w.attacks = false; assert.deepEqual(bytes(), [0, 0, 0, 0, 0]); assert.equal(w.inspect(c.id)!.attacks, null); assert.equal(w.portrait(c.species).kit, undefined); assert.equal(killShares(null).veneno, null);
});
