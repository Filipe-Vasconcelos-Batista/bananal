import assert from 'node:assert/strict';
import { test } from 'node:test';
import { narrate } from '../src/chronicle.ts';
import { BANANA, DAY, MEAT, SEASON } from '../src/engine/config.ts';
import { G, GENOME_LEN } from '../src/engine/genome.ts';
import { FRESH, HOSTS, KEEPS, LARVA, LAYS, LIVES, Lodgers, MEDDLES, ROOM, SOFTENS, WORM } from '../src/engine/lodgers.ts';
import { tileAt } from '../src/engine/terrain.ts';
import { World, type Creature } from '../src/engine/world.ts';
import { encodeLodged } from '../src/frame.ts';

const go = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } return w; }, print = (w: World) => JSON.stringify(w.save());
const put = (w: World, x: number, y: number, more: Partial<Record<keyof typeof G, number>> = {}): Creature => { const g = new Float32Array(GENOME_LEN); g[G.size] = 0.5; for (const [k, v] of Object.entries(more)) g[G[k as keyof typeof G]] = v; const c = w.spawn(g, x, y, null, 60); return c; };
const empty = (idle = false): World => { const w = new World(3, true, 2); w.spontaneous = false; w.creatures.length = 0; w.byId.clear(); w['nf'] = 0; w.lodge(idle); return w; };

test('engole-se com a comida, onde há ovos e enquanto duram, e cabe uma larva só', () => {
  const l = new Lodgers(1); l.scatter([7], 0); l.swallow(1, 8, 1e9, 1, 0); assert.equal(l.larvae.size, 0, 'noutra casa não há'); l.swallow(1, 7, 40, 1, 0.9); assert.equal(l.larvae.size, 0, 'teve sorte'); l.swallow(1, 7, 40, 1, 0); assert.equal(l.larvae.get(1), 0);
  l.eggs.set(7, [0.8, KEEPS]); l.swallow(1, 7, 1e9, 1, 0); assert.equal(l.larvae.get(1), 0, 'o lugar está tomado'); l.swallow(2, 7, 1e9, KEEPS, 0); assert.equal(l.larvae.has(2), false, 'já não prestam'); assert.deepEqual(l.year, [1, 0, 0]);
});
test('a larva não larga ovos, e o adulto larga-os até morrer', () => {
  const l = new Lodgers(1); l.larvae.set(1, 0.5); for (let t = 1; t <= LAYS * 3; t++) l.step(t, () => 5); assert.equal(l.eggs.size, 0);
  for (let k = 0; k < ROOM; k++) assert.ok(l.arrive(2, 0.5, 0)); assert.equal(l.arrive(2, 0.5, 0), false, 'não cabem mais'); for (let t = 1; t <= LAYS; t++) l.step(t, () => 5); assert.equal(l.eggs.size, 1);
  for (let t = LAYS + 1; t <= LIVES + LAYS + KEEPS + DAY; t++) l.step(t, () => 5); assert.equal(l.worms.size, 0); assert.equal(l.eggs.size, 0); l.leave(1); assert.ok(l.gone);
});
test('o gene começa a zero, muda um pouco de cada vez, e nunca sai de 0 a 1', () => {
  const l = new Lodgers(4); l.scatter([1, 2], 0); assert.ok([...l.eggs.values()].every((e) => e[0] === 0)); let m = 0; const seen = new Set<number>(); for (let k = 0; k < 4000; k++) { l.lay(1, m, 0); const n = l.eggs.get(1)![0]; assert.ok(n >= 0 && n <= 1 && Math.abs(n - m) < 0.4); m = n; seen.add(n); } assert.ok(seen.size > 1000);
  l.frozen = true; l.lay(1, 0.4, 0); assert.equal(l.eggs.get(1)![0], 0.4);
});
test('mexer custa sempre o mesmo, e só muda o corpo onde a ligação não está cortada', () => {
  for (const idle of [false, true]) { const l = new Lodgers(1, idle); l.larvae.set(1, 1); l.arrive(2, 0, 0); assert.equal(l.toll(1), LARVA + MEDDLES); assert.equal(l.toll(2), WORM); assert.equal(l.toll(3), 0); assert.equal(l.flesh(1), idle ? 1 : 1 + SOFTENS); assert.equal(l.flesh(2), 1); }
  const w = empty(), c = put(w, 500, 500), o = put(w, 505, 500), lost = () => { o.health = 1; w.wound(c, o, 0.05, 0.05, false, false, 1); return 1 - o.health; }, plain = lost(); w.lodgers!.larvae.set(o.id, 1); assert.ok(Math.abs(lost() / plain - 1 - SOFTENS) < 1e-9);
});
test('de quem come plantas para a carne dele, e daí para quem a comer enquanto está fresca', () => {
  const w = empty(), l = w.lodgers!, a = put(w, 500, 500); l.eggs.set(tileAt(500, 500), [0.7, 1e9]); for (let k = 0; k < 60 && !l.larvae.size; k++) { w.tick++; a.energy = 1; w['addFood'](BANANA, 500, 500, 0, w.tick - 900); w.eat(a, w['nf'] - 1, false); } assert.equal(l.larvae.get(a.id), 0.7);
  w['nf'] = 0; w['die'](a, 'fome'); assert.equal(l.larvae.size, 0); const n = w['nf']; assert.ok(n > 0); for (let i = 0; i < n; i++) { assert.equal(w['fk'][i], MEAT); assert.equal(w.fw[i], 1.7); }
  const b = put(w, 500, 500, { diet: 1 }); b.energy = 1; w.eat(b, 0, false); assert.equal(l.worms.get(b.id)!.length, 1); assert.equal(l.worms.get(b.id)![0]![0], 0.7); assert.equal(l.larvae.size, 0);
  const late = put(w, 500, 500, { diet: 1 }); late.energy = 1; w['fk'][1] = MEAT; w.tick += FRESH; w.eat(late, 1, false); assert.equal(l.worms.has(late.id), false, 'já morreu na carne'); assert.deepEqual(encodeLodged(w), [b.id, -1, 1]); assert.equal(w.inspect(b.id)!.lodging!.worms, 1);
});
test('quando se acaba, voltam ovos com o gene a zero', () => {
  const w = go(new World(9, true, 2), 50); w.lodge(); const l = w.lodgers!; l.eggs.clear(); l.larvae.clear(); l.worms.clear(); let back = 0; for (let d = 0; d < 400 && !back; d++) { w.tick = (d + 1) * DAY; w['hostLodgers'](l); back = l.eggs.size; } assert.ok(back > 0); assert.ok([...l.eggs.values()].every((e) => e[0] === 0));
});
test('sem a regra não fica rasto, e ligá-la não gasta a sorte da ilha', () => {
  const w = go(new World(12, true, 2), 1500); assert.doesNotMatch(print(w), /"lodgers"|"guest"/); assert.equal(w.inspect(w.creatures[0]!.id)!.lodging, null); assert.deepEqual(encodeLodged(w), []);
  const s = [...w.rng.s], t = [...w['floraRng'].s]; w.lodge(); assert.deepEqual(w.rng.s, s); assert.deepEqual(w['floraRng'].s, t);
});
test('a notícia sai uma só vez, quando muitos têm larvas que mexem muito', () => {
  const w = empty(), l = w.lodgers!; w.creatures.length = 0; const all = Array.from({ length: HOSTS }, () => put(w, 500, 500)); for (const c of all) l.larvae.set(c.id, 0.1); l.arrive(all[0]!.id, 0.5, w.tick); w.events.length = 0; w.tick = DAY; w['hostLodgers'](l); assert.equal(w.events.length, 0);
  for (const c of all) l.larvae.set(c.id, 0.5); w['hostLodgers'](l); w['hostLodgers'](l); const e = w.events.filter((x) => x.type === 'hóspedes'); assert.equal(e.length, 1); const told = narrate(e[0]!)!.text; assert.match(told, new RegExp(`larvas em ${HOSTS} bichos`)); assert.match(told, /mexem 50/); assert.doesNotMatch(told, /undefined|NaN/);
});
for (const more of [false, true]) test(`guardar ou observar a meio não muda o futuro${more ? ', também com erva, barriga e todos a decidir ao mesmo tempo' : ''}`, () => {
  const w = new World(11, true, 2); w.irrigate(); if (more) { w.pasture(); w.satiate(); w.unison(); } go(w, 700); w.lodge(); for (const [k, e] of w.lodgers!.eggs) w.lodgers!.eggs.set(k, [0.5, e[1]]); w.creatures.slice(0, 40).forEach((c, i) => { w.lodgers!.larvae.set(c.id, i / 40); if (i % 4 === 0) w.lodgers!.arrive(c.id, i / 40, w.tick); });
  go(w, 1337); const l = w.lodgers!; assert.ok(l.larvae.size && l.worms.size && l.eggs.size); const b = World.load(JSON.parse(print(w))); assert.equal(print(b), print(w));
  for (let i = 0; i < SEASON / 2; i++) { w.step(); b.step(); assert.deepEqual(b.events, w.events); w.events.length = b.events.length = 0; if (i % 50 === 0) { encodeLodged(b); for (const c of b.creatures.slice(0, 5)) b.inspect(c.id); } } assert.equal(print(b), print(w)); assert.ok([...l.larvae.keys(), ...l.worms.keys()].every((id) => w.byId.has(id)));
});
test('com todos ao mesmo tempo, decidir não escreve nos hóspedes', () => {
  const w = new World(11, true, 2); w.unison(); go(w, 400); w.lodge(); go(w, 600); w['index'](); const l = w.lodgers!, was = JSON.stringify(l.save()); w.atOnce!.decide(w, w.creatures.length); assert.equal(JSON.stringify(l.save()), was);
});
