import assert from 'node:assert/strict';
import { test } from 'node:test';
import { narrate } from '../src/chronicle.ts';
import { adultOf, CLAN_DAYS, LARGE, MOST, radiusByte, TIMES } from '../src/engine/giants.ts';
import { whole } from '../src/engine/flesh.ts';
import { G } from '../src/engine/genome.ts';
import { digest, pluck, WHOLE } from '../src/engine/grass.ts';
import { chew, wade, WOODY } from '../src/engine/brush.ts';
import { burden, floating, gliding, nimble, plain } from '../src/engine/weight.ts';
import { World, type Creature } from '../src/engine/world.ts';
import { welcome } from '../src/newcomers.ts';
import { adultRadius, looms, radiusOf } from '../../web/src/giants.ts';

const run = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } return w; }, print = (w: World) => JSON.stringify(w.save());
/** Uma ilha com bichos, com ou sem a regra. */
const island = (on = true) => { const w = run(new World(5), 300); if (on) w.loom(); return w; };
const near = (a: number, b: number, by = 1e-6) => assert.ok(Math.abs(a - b) <= by * Math.max(1, Math.abs(b)), `${a} e ${b}`);
const grow = (w: World, c: Creature, size: number, giant: number) => { c.genome[G.size] = size; c.genome[G.giant] = giant; delete c.made; w['derive'](c); return c; };

test('a zero o corpo é o de sempre, e com o gene não há salto ao passar do maior', () => {
  for (const s of [0, 0.3, 1]) assert.equal(adultOf(s, 0), s); near(4 + 10 * adultOf(0.5, 0.5), 9 * TIMES ** 0.5); near(4 + 10 * adultOf(1, 1), MOST); near(adultRadius(0.5, 0.5), 9 * TIMES ** 0.5);
  for (const f of [plain, burden, nimble, whole, (s: number) => floating(s, 0.7), (s: number) => gliding(s, 0.7)]) near(f(1 + 1e-9), f(1), 1e-6);
  const w = island(); const c = w.creatures[0]!, at = (giant: number) => { grow(w, c, 1, giant); return [c.r, c.emax, c.vmax, c.life, c.upkeep]; }; for (const weight of [false, true]) { w.weight = weight; at(0); const a = at(0), b = at(1e-7); a.forEach((v, i) => near(b[i]!, v, 1e-5)); }
});
test('um gigante paga como na natureza, e nenhuma conta fica negativa', () => {
  const k = 2, s = adultOf(1, 1 / 3); near(4 + 10 * s, LARGE * k); near(whole(s) / whole(1), k ** 3); near(burden(s) / burden(1), k ** 2.25); near(nimble(s) / nimble(1), 1 / k); near(gliding(s, 1), 1);
  const most = adultOf(1, 1); assert.ok(nimble(most) > 0 && wade(MOST, 1) > 0); near(digest(MOST, 0), WHOLE); near(chew(MOST, 0), WOODY); assert.ok(pluck(28, 1, 1) > 3.9 * pluck(14, 1, 1));
});
test('toca-se e morde-se à distância certa, também a quem está longe do meio do gigante', () => {
  const w = island(); const [big, small] = w.creatures as [Creature, Creature]; w.creatures.length = 2; w.byId.clear(); w.byId.set(big.id, big); w.byId.set(small.id, small); grow(w, big, 1, 1); grow(w, small, 0.5, 0);
  big.x = 1200; big.y = 750; small.x = 1200 + MOST + small.r; small.y = 750; small.a = Math.PI; small.genome[G.diet] = 1; w['index'](); small.out[2] = 1; big.out[2] = 0; const had = big.health;
  const s = { x: small.x, y: small.y, air: false, ford: false, wet: false, swim: 0, force: 0, upkeep: 0, saved: 0, burying: false } as never; w.act(small, s); assert.ok(big.health < had && big.health > had - 0.01); assert.equal(big.attacker, small.id);
});
test('um gigante pasta em qualquer casa que tape', () => {
  const w = island(); const c = grow(w, w.creatures[0]!, 1, 1); c.x = 1210; c.y = 750; const heap = new Float32Array(w.terrain.elevation.length); const i = w['under'](c, heap); heap[i + 3] = 0.5; heap[i + 5] = 0.9; assert.equal(w['under'](c, heap), i + 3); grow(w, c, 1, 0); assert.equal(w['under'](c, heap), i);
});
test('ligar num mundo vivo não muda os corpos, o gene herda-se, e guarda-se', () => {
  const w = run(new World(5), 600), bodies = () => w.creatures.map((c) => [c.r, c.emax, c.vmax, c.life, c.upkeep]), before = bodies(); assert.deepEqual(welcome(w, ['gigantes']), ['gigantes']); for (const c of w.creatures) w['derive'](c); assert.deepEqual(bodies(), before);
  for (const c of w.creatures.slice(0, 20)) grow(w, c, c.genome[G.size]!, 0.5); let changed = 0; for (let i = 0; i < 60; i++) { w.nextId++; if (w['child'](w.creatures[0]!.genome, null)[G.giant] !== 0.5) changed++; } assert.ok(changed > 0 && changed < 60);
  run(w, 300); assert.ok(w.creatures.some((c) => c.r > LARGE)); const copy = World.load(JSON.parse(print(w))); assert.equal(print(copy), print(w)); assert.equal(print(run(copy, 200)), print(run(w, 200)));
  const before2 = print(w); const card = w.inspect(w.creatures[0]!.id)!; assert.ok(card.giants!.times >= 1); assert.equal(print(w), before2);
});
test('sem a regra, um gene trazido de fora não faz nada', () => { const w = island(false), c = w.creatures[0]!; grow(w, c, 1, 1); assert.equal(c.r, 14); assert.equal(w.inspect(c.id)!.giants, null); });
test('o raio cabe num byte, e a ficha e a crónica dizem-no', () => {
  for (const r of [4, 9.3, 14, 20]) near(radiusOf(Math.round(radiusByte(r))), r, 1e-9); for (const r of [21, 40.4, MOST]) assert.ok(Math.abs(radiusOf(Math.round(radiusByte(r))) - r) <= 0.5);
  assert.equal(looms({ times: 1, weight: 0.3 }), ''); assert.match(looms({ times: 2, weight: 8 }), /2 vezes.*Pesa 8 vezes/); assert.ok(!looms({ times: 1.5, weight: 0.5 }).includes('Pesa'));
  const w = island(); const id = w.creatures[0]!.species, sp = w.species.get(id)!; for (const c of w.creatures) { c.species = id; grow(w, c, 1, 1 / 3); } sp.recognised = true; sp.count = w.creatures.length; w.events.length = 0;
  for (let i = 0; i < CLAN_DAYS + 2; i++) w['lookForGiants'](w.giants!); const e = w.events.filter((x) => x.type === 'gigantes'); assert.ok(w.giants!.told); assert.equal(e[0]!.data['peso'], 8); assert.match(narrate(e[0]! as never)!.text, /8 vezes/);
});
