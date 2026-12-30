import assert from 'node:assert/strict';
import { test } from 'node:test';
import { narrate } from '../src/chronicle.ts';
import { DAY, MEAT, SEASON } from '../src/engine/config.ts';
import { G } from '../src/engine/genome.ts';
import { COLD, opens, term, TERM, WARM, type Unborn } from '../src/engine/nursery.ts';
import { World, type Creature } from '../src/engine/world.ts';
import { welcome } from '../src/newcomers.ts';
import { expects } from '../../web/src/nursery.ts';

const run = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } return w; }, print = (w: World) => JSON.stringify(w.save());
/** Uma mãe sozinha, com uma cria acabada de gerar, e nada a acontecer à volta: só se vê quem está pronto. */
function mother(egg: number, wait = 0): { w: World; c: Creature; x: Unborn; pass: (n: number) => void } {
  const w = run(new World(5), 300); w.gestate(); w.layEggs(); const c = w.creatures[0]!; w.creatures.length = 1; w.byId.clear(); w.byId.set(c.id, c); w.nf = 0; for (const s of w.species.values()) s.count = s.id === c.species ? 1 : 0; w.events.length = 0;
  c.genome[G.egg] = egg; const g = c.genome.slice(); g[G.wait] = wait; w['conceive'](w.nursery!, c, g, 60, 1); return { w, c, x: w.nursery!.all[0]!, pass: (n) => { for (let i = 0; i < n; i += 10) { w.tick += 10; w['incubate'](w.nursery!); } } };
}
test('um corpo maior leva mais tempo a formar-se, e um ovo que espera só se abre com calor', () => {
  assert.equal(term(50, 50, 1), TERM); assert.equal(term(800, 50, 1), TERM * 2); assert.ok(opens(0, 0)); assert.ok(opens(1, WARM) && !opens(1, WARM - 0.01)); assert.ok(opens(0.5, 0.9) && !opens(0.5, COLD));
});
test('sem o gene nasce-se da mãe a seu tempo, e se ela morrer perdem-se as duas', () => {
  const s = mother(0), t = s.x.due - s.w.tick; s.pass(t - 20); assert.equal(s.w.creatures.length, 1); s.pass(40); assert.equal(s.w.creatures.length, 2); assert.equal(s.c.kids, 1); assert.equal(s.w.creatures[1]!.parent, s.c.id); assert.equal(s.w.nursery!.all.length, 0); assert.ok(s.c.cooldown > 0);
  const d = mother(0), was = d.c.energy; d.w['die'](d.c, 'fome'); assert.equal(d.w.nursery!.all.length, 0); assert.ok(was >= 0 && d.w.nf > 0); d.pass(2000); assert.equal(d.w.nursery!.count[0], 0);
});
test('o ovo sai cedo, é comida, perde-se se o morderem, e abre-se mesmo sem a mãe', () => {
  const s = mother(1); s.pass(20); assert.equal(s.w.nf, 1); assert.equal(s.w.fk[0], MEAT); assert.ok(s.x.laid && s.c.cooldown > 0); s.w['die'](s.c, 'fome'); s.w.creatures.length = 0; assert.ok(s.w.species.has(s.x.species), 'a espécie ainda não acabou'); s.pass(s.x.due - s.w.tick + 20); assert.equal(s.w.creatures.length, 1); assert.equal(s.w.creatures[0]!.species, s.x.species); assert.equal(s.w.nursery!.count[2], 1);
  const b = mother(1); b.pass(20); b.w.fl[0] = 0.5; b.pass(1000); assert.equal(b.w.creatures.length, 1); assert.equal(b.w.nursery!.count[3], 1); assert.equal(b.w.fe[0], 0);
  // Uma boca aberta em cima do ovo: a de quem o pôs não lhe toca, e a de outro come-o.
  for (const own of [true, false]) {
    const e = mother(1); e.w.spontaneous = false; e.pass(20); const o = e.w.spawn(e.c.genome.slice(), e.c.x, e.c.y, null, 60), eat = e.w.eat.bind(e.w), act = e.w.act.bind(e.w); let bites = 0; e.w.creatures.splice(0, 2, own ? e.c : o); e.w['index']();
    e.w.eat = (...a) => { if (e.w.fe[a[1]]) bites++; return eat(...a); }; e.w.act = (c, t) => { c.out[2] = 1; c.energy = c.emax * 0.3; c.x = e.w.fx[0]!; c.y = e.w.fy[0]!; act(c, t); }; for (let k = 0; k < 5; k++) e.w.step(); assert.equal(bites > 0, !own, `própria ${own}, dentadas ${bites}, comida ${e.w.nf}, ovo ${e.w.fe[0]}, vivos ${e.w.creatures.length}`);
  }
  const last = mother(1); last.pass(20); last.w['die'](last.c, 'fome'); last.w.fk[0] = 0; last.pass(10); assert.equal(last.w.species.has(last.x.species), false);
});
test('quem nasce de um ovo depois de a mãe morrer sabe na mesma de onde vem', () => {
  const s = mother(1); s.c.well = 3; s.c.anchor = 0.42; s.c.stock = 7; s.w.trail = {} as World['trail']; const g = s.c.genome.slice(); s.w.nursery!.all.length = 0; s.w['conceive'](s.w.nursery!, s.c, g, 60, 1); const x = s.w.nursery!.all[0]!; s.pass(20); s.w['die'](s.c, 'fome'); s.w.creatures.length = 0; s.pass(x.due - s.w.tick + 20);
  assert.equal(s.w.creatures.length, 1); assert.equal(s.w.creatures[0]!.well, 3); assert.equal(s.w.creatures[0]!.anchor, 0.42); assert.equal(s.w.creatures[0]!.stock, 7);
});
test('um ovo posto numa toca só o come quem lá está dentro, e a cria nasce na toca', () => {
  for (const where of ['dentro', 'fora', 'abatida']) {
    const e = mother(1), { w } = e; e.x.genome[G.size] = 0.1; w.spontaneous = false; w.burrow(); const h = { id: 1, at: 0, x: e.c.x, y: e.c.y, born: 0, used: w.tick, n: 0 }; w.burrows!.holes.push(h); w['enterHole'](e.c, h); e.pass(20); assert.equal(e.x.den, 1);
    if (where === 'abatida') { w.burrows!.holes.length = 0; e.pass(10); assert.equal(e.x.den, 0); }
    const o = w.spawn(e.c.genome.slice(), e.c.x, e.c.y, null, 60); if (where === 'dentro') o.hid = o.den = 1; assert.equal(w['outOfReach'](o, 0), where === 'fora'); w.creatures.length = 1; e.pass(e.x.due - w.tick + 20); assert.equal(w.creatures.at(-1)!.den, where === 'abatida' ? 0 : 1);
  }
});
test('um ovo passa o inverno à espera e nasce com menos, e sem fim à vista acaba', () => {
  const s = mother(1, 0.6); s.w.tick = SEASON * 3; s.x.since = s.x.out = s.w.tick; s.x.due = s.w.tick + 100; s.pass(SEASON); assert.equal(s.w.creatures.length, 1); s.pass(SEASON); assert.equal(s.w.creatures.length, 2); assert.ok(s.x.energy < s.x.whole && s.x.energy > 0.8 * s.x.whole);
  const e = s.w.events.find((x) => x.type === 'ovo que esperou')!; assert.doesNotMatch(narrate(e)!.text, /undefined|NaN/); const never = mother(1, 5); never.pass(DAY * 40); assert.equal(never.w.creatures.length, 1); assert.equal(never.w.nursery!.count[4], 1);
  assert.match(expects({ ready: 0.4, egg: 0.5, wait: 0.3, laid: 2 }), /40% feita.*2 ovos.*esperam/); assert.equal(expects({ ready: null }), '');
});
test('liga-se num mundo vivo, vive-se com ela, herda-se e guarda-se', () => {
  const w = run(new World(5), 600), plain = World.load(JSON.parse(print(w))), at = (v: World) => v.creatures.map((c) => [c.x, c.energy]); assert.deepEqual(welcome(w, ['gestacao', 'ovos']), ['gestacao', 'ovos']); w.events.length = 0; assert.deepEqual(at(run(w, 1)), at(run(plain, 1)));
  for (const c of w.creatures) { c.genome[G.egg] = 0.6; c.genome[G.wait] = 0.4; } run(w, 1500); const n = w.nursery!.count; assert.ok(n[1] > 5 && n[2] > 0, String(n)); assert.ok(w.creatures.some((c) => c.born > 700 && c.genome[G.egg] !== 0.6)); for (const c of w.creatures) assert.ok(c.genome.every((v) => Number.isFinite(v)));
  w.events.length = 0; w['lookForEggs'](w.nursery!); for (const e of w.events) assert.doesNotMatch(narrate(e)!.text, /undefined|NaN/); const copy = World.load(JSON.parse(print(w))); assert.ok(print(copy) === print(w)); assert.ok(print(run(copy, 150)) === print(run(w, 150)));
});
