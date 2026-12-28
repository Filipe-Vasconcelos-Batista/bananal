import assert from 'node:assert/strict';
import { test } from 'node:test';
import { shares } from '../../web/src/share.ts';
import { narrate } from '../src/chronicle.ts';
import { MEAT } from '../src/engine/config.ts';
import { G } from '../src/engine/genome.ts';
import { LATER, ROUND } from '../src/engine/ward.ts';
import { World, type Creature } from '../src/engine/world.ts';
import { welcome } from '../src/newcomers.ts';

const run = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } return w; }, print = (w: World) => JSON.stringify(w.save());
/** Um dono com um fruto enterrado aos pés, e um estranho encostado a ele. */
function scene(gene: number, own = 0): { w: World; me: Creature; o: Creature } {
  const w = run(new World(5), 300); w.divvy(); w.hoard(); w.watchOver(); const [me, o] = w.creatures.slice(0, 2) as [Creature, Creature]; w.creatures.length = 2; w.byId.clear();
  for (const x of w.creatures) { w.byId.set(x.id, x); x.x = me.x; x.y = me.y; x.parent = 0; x.asleep = false; x.hid = 0; x.under = me.under; x.health = 1; x.energy = x.emax; x.r = 7; x.shell = 0; }
  me.genome[G.ward] = gene; me.genome[G.own] = own; const b = { x: me.x, y: me.y, by: me.id, at: w.tick, age: 900 }; w.larder!.all.push(b); w['shelves'].add(b); w.events.length = 0; w['index'](); return { w, me, o };
}
const watch = (s: ReturnType<typeof scene>, n: number) => { for (let i = 0; i < n; i++) s.w['keepOff'](s.w.ward!); };
test('quem vigia bate em quem se chega ao que é seu, paga por isso, e longe dali não bate', () => {
  const s = scene(1); watch(s, 3); assert.equal(s.w.ward!.blows, 3); assert.ok(s.o.health < s.me.health && s.me.health < 1 && s.me.energy < s.me.emax);
  const none = scene(0); watch(none, 3); assert.equal(none.o.health, 1); const away = scene(1); away.me.x += 300; away.o.x += 300; away.w['index'](); watch(away, 3); assert.equal(away.o.health, 1);
  const inside = scene(1); inside.o.hid = 3; watch(inside, 3); assert.equal(inside.o.health, 1);
});
test('com «aosSeus» deixa chegar os parecidos, e só esses', () => {
  const kin = scene(1, 0.5); kin.o.genome.set(kin.me.genome); watch(kin, 3); assert.equal(kin.o.health, 1); for (let i = 0; i < 6; i++) kin.o.genome[i] = 1 - kin.me.genome[i]!; watch(kin, 3); assert.ok(kin.o.health < 1);
  const same = scene(1); same.o.genome.set(same.me.genome); watch(same, 3); assert.ok(same.o.health < 1);
});
test('também vigia um ovo seu, e não o de outro', () => {
  for (const mine of [true, false]) {
    const s = scene(1), { w } = s; w.larder!.all.length = 0; w['shelves'].drop(w['shelves'].mine(s.me.id)[0]!); w.gestate(); w.layEggs(); const i = w.nf; w.addFood(MEAT, s.me.x, s.me.y, 20); w['fe'][i] = 77; w['layer'].set(77, mine ? s.me.id : 999999); watch(s, 2); assert.equal(s.o.health < 1, mine);
  }
});
test('é notícia uma só vez, quando o outro se foi embora e a fruta ficou', () => {
  const s = scene(0.5); watch(s, 1); const { w } = s; w.tick += LATER; w['keepOff'](w.ward!); assert.equal(w.events.length, 0, 'ainda ali está'); w.ward!.seen = null; watch(s, 1); s.o.x += s.o.x > 400 ? -300 : 300; w['index'](); w.tick += LATER; w['keepOff'](w.ward!);
  const e = w.events.filter((x) => x.type === 'vigiar'); assert.equal(e.length, 1); assert.doesNotMatch(narrate(e[0]!)!.text, /undefined|NaN/); assert.match(shares({ gene: 0, own: 0, gave: 0, got: 0, ward: 0.5 }), /seja quem for/); assert.equal(ROUND, 5);
});
test('liga-se num mundo vivo sem mudar nada, herda-se e guarda-se', () => {
  const w = run(new World(5), 600); assert.throws(() => w.watchOver(), /repartir/); w.divvy(); w.hoard(); const plain = World.load(JSON.parse(print(w))), at = (v: World) => v.creatures.map((c) => [c.x, c.energy]); assert.deepEqual(welcome(w, ['vigiar']), ['vigiar']); w.events.length = 0; assert.deepEqual(at(run(w, 1)), at(run(plain, 1)));
  for (const c of w.creatures) { c.genome[G.ward] = 0.7; c.genome[G.hoard] = 0.9; } run(w, 1500); assert.ok(w.ward!.blows > 0); const copy = World.load(JSON.parse(print(w))); assert.ok(print(copy) === print(w)); assert.ok(print(run(copy, 150)) === print(run(w, 150)));
});
