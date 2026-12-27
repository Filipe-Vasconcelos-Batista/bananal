import assert from 'node:assert/strict';
import { test } from 'node:test';
import { voiced } from '../../web/src/shout.ts';
import { narrate } from '../src/chronicle.ts';
import { DAY, SEASON } from '../src/engine/config.ts';
import { fit, G, GENOME_LEN, moreOf } from '../src/engine/genome.ts';
import { carries, COST, HOARSE, HUSH, loud, REACH, SPELL, voice } from '../src/engine/shout.ts';
import { BODY, encodeFrame, MANE_AT } from '../src/frame.ts';
import { World, type Creature } from '../src/engine/world.ts';

const go = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } return w; }, print = (w: World) => JSON.stringify(w.save());
function quiet(astray = false): { w: World; put: (x: number, y: number, v: number, hue?: number) => Creature; hear: (c: Creature) => number[] } {
  const w = new World(3, false); w.speak(astray); w.spontaneous = false; w.creatures = []; const put = (x: number, y: number, v: number, hue = 0) => { const g = new Float32Array(GENOME_LEN); g[G.size] = 0.5; g[G.hue] = hue; const c = w.spawn(g, x, y, null, 100); c.a = 0; c.out[4] = -v; return c; };
  return { w, put, hear: (c) => { w['index'](); w.shout!.listen(w, c); return [...w.shout!.heard]; } };
}
test('grita-se com o que fica abaixo de zero, e a brilhar está-se calado', () => {
  assert.equal(voice(0.8), 0); assert.equal(voice(-HOARSE / 2), 0); assert.equal(voice(-0.8), 0.8); assert.ok(loud(1, 14) > loud(1, 6)); assert.equal(carries(REACH), 0); assert.ok(carries(100) > carries(300));
});
test('ouve-se de longe, do lado certo, e conhecem-se as vozes da mesma cor; a própria não', () => {
  const { put, hear } = quiet(), c = put(595, 500, 1), o = put(595, 800, 1); let [much, side, kin] = hear(c) as [number, number, number]; const l = loud(1, o.r) * carries(300);
  assert.ok(Math.abs(much - l / (l + HUSH)) < 1e-6); assert.ok(side > 0.99 * much); assert.ok(Math.abs(kin - much) < 1e-9); o.genome[G.hue] = 0.5; assert.equal(hear(c)[2], 0); assert.ok(Math.abs(hear(c)[0]! - much) < 1e-9);
  put(595, 200, 1); [much, side, kin] = hear(c) as [number, number, number]; assert.ok(Math.abs(side) < 1e-6, 'um de cada lado'); assert.ok(kin > 0 && kin < much); o.y = 500 + REACH + 1; o.out[4] = 1; assert.ok(hear(c)[1]! < 0);
});
test('gritar custa', () => {
  const spent = (v: number) => { const { w, put } = quiet(), c = put(600, 500, v); c.out[0] = 0; w['index'](); w.tick = c.id % 2 + 1; w.tick += (w.tick + c.id) % 2 ? 0 : 1; const had = c.energy; w['live'](c); return had - c.energy; };
  assert.ok(COST > 0); const one = spent(1), none = spent(0); assert.ok(one > none * 1.2, `${one} ${none}`);
});
test('no controlo ouve-se o que se ouve ao pé de outro, sempre o mesmo durante algum tempo', () => {
  const { w, put } = quiet(true), all = Array.from({ length: 30 }, (_, i) => put(100 + i * 70, 400, i % 3 / 3)), who = () => { w['index'](); return all.map((c) => w.shout!['stranger'](w, c).id); };
  w.tick = 1; const a = who(); a.forEach((id, i) => assert.notEqual(id, all[i]!.id)); w.tick += SPELL - 1; assert.deepEqual(who(), a); w.tick += 1; assert.notDeepEqual(who(), a);
});
test('sem a regra não fica rasto; chega a uma ilha viva, ao lado do barulho, sem mudar o que lá se pensa', () => {
  assert.doesNotMatch(print(go(new World(12), 600)), /"shout"/); const w = go(new World(11, true, 2), 2 * DAY), had = w.creatures.map((c) => c.genome); assert.ok(had.length > 10); w.speak(); w.hark(); w.creatures.forEach((c, i) => { assert.equal(moreOf(c.genome), 6); assert.deepEqual(fit(c.genome, 0), had[i]); });
  go(w, SEASON); assert.ok(w.creatures.some((c) => voice(c.out[4]!) > 0)); const first = (grito: number) => narrate({ tick: 0, type: 'princípio', data: { grito } })!.text; assert.match(first(1), /Têm voz/); assert.doesNotMatch(first(0), /voz/);
});
test('guardar ou observar a meio não muda o futuro', () => {
  const w = new World(11, true, 2); w.irrigate(); go(w, 700); w.speak(); go(w, 1337); const b = World.load(JSON.parse(print(w))); assert.equal(print(b), print(w)); assert.ok(b.shout);
  for (let i = 0; i < SEASON; i++) { w.step(); b.step(); assert.deepEqual(b.events, w.events); w.events.length = b.events.length = 0; if (i % 50 === 0) for (const c of b.creatures.slice(0, 5)) assert.doesNotMatch(voiced(b.inspect(c.id)!.shout!), /NaN|undefined/); } assert.equal(print(b), print(w));
});
test('a página recebe a força do grito, e a juba continua lá', () => {
  const { w, put } = quiet(), c = put(600, 500, 0.8), i = 12 + w.creatures.indexOf(c) * BODY + MANE_AT; assert.equal(encodeFrame(w)[i]! & 15, 12); c.out[4] = 0.5; assert.equal(encodeFrame(w)[i], 0); w.flaunt(); c.genome[G.mane] = 1; c.out[4] = -1; assert.equal(encodeFrame(w)[i], 255);
});
