import assert from 'node:assert/strict';
import { test } from 'node:test';
import { narrate } from '../src/chronicle.ts';
import { SEASON, TILE, TW } from '../src/engine/config.ts';
import { deepAt, deepTiles, LOW, sip, TOP } from '../src/engine/depths.ts';
import { G, GENOME_LEN, NG, NH, NI, OUTPUTS } from '../src/engine/genome.ts';
import { COLONY, COLONY_DAYS, PUSHED, snatch, SWOOP } from '../src/engine/seabirds.ts';
import { GROUNDED } from '../src/engine/wings.ts';
import { World, type Creature } from '../src/engine/world.ts';
import { encodeFishing } from '../src/frame.ts';

const run = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } return w; };
const near = (a: number, b: number, e = 1e-6) => assert.ok(Math.abs(a - b) <= e, `${a} e ${b}`);
const bias = (o: string) => NG + NI * NH + OUTPUTS.indexOf(o as never) * (NH + 1) + NH;
/** Uma ilha vazia com um só cardume, e quem se lá puser por cima dele, a andar com força. */
function sky(rule = true): { w: World; put: (o?: { wings?: number; aqua?: number; size?: number }) => Creature; live: (c: Creature) => void } {
  const w = new World(3, false); w.wings = w.wingsMutate = true; w.deepen(); w.gale(); if (rule) w.skim(); w.spontaneous = false; w.trees = []; w.depths!.shoals.length = 1;
  const s = w.depths!.shoals[0]!, open = deepTiles(w.terrain.elevation, w.sea).find((t) => [-2, -1, 1, 2, -TW, TW].every((k) => deepAt(w.terrain.elevation[t + k] ?? 1, w.sea)) && t % TW > 4 && t % TW < TW - 4 && t > 4 * TW)!; s.x = (open % TW + 0.5) * TILE; s.y = (Math.floor(open / TW) + 0.5) * TILE; s.top = TOP; s.low = LOW;
  const put = (o: { wings?: number; aqua?: number; size?: number } = {}) => { const g = new Float32Array(GENOME_LEN); g[G.size] = o.size ?? 0.3; g[G.aqua] = o.aqua ?? 0; g[G.wings] = o.wings ?? 1; g[G.speed] = 0.3; g[bias('andar')] = 3; g[bias('morder')] = -3; g[bias('reproduzir')] = -3; const c = w.spawn(g, s.x, s.y, null, 1000); c.a = 0; c.out[0] = 1; c.energy = c.emax / 2; return c; };
  return { w, put, live: (c) => { w['index'](); w.tick++; w['live'](c); } };
}
test('sem a regra não há nada dela; ligá-la traz as asas, os cardumes e o vento, e não gasta a sorte da ilha', () => {
  const plain = run(new World(12), 3000); assert.doesNotMatch(JSON.stringify(plain.save()), /"seabirds"|"caught"|"swooped"/); assert.equal(plain.inspect(plain.creatures[0]!.id)!.seabird, null); assert.deepEqual(encodeFishing(plain), []);
  const a = new World(12), b = new World(12); b.skim(); assert.ok(b.wings && b.wingsMutate && b.depths && b.air); assert.deepEqual(a.rng.s, b.rng.s);
  const off = sky(false), c = off.put(); off.live(c); assert.ok(off.w.aloft(c)); assert.equal(c.haul[0], 0); assert.equal(off.w.depths!.shoals[0]!.top, TOP);
});
test('quem voa por cima de um cardume tira um pouco do que anda à superfície, menos do que quem nada bem, e continua no ar', () => {
  const { w, put, live } = sky(), c = put(), s = w.depths!.shoals[0]!; live(c); const got = c.caught;
  near(got, snatch(c.r, TOP) * (1 - SWOOP)); near(TOP - s.top, snatch(c.r, TOP), 1e-9); assert.equal(s.low, LOW); assert.deepEqual([c.haul[0], c.haul[1]], [got, got]); assert.ok(w.aloft(c)); assert.equal(c.under, false);
  assert.ok(got < 0.6 * sip(c.r, TOP)); assert.deepEqual(encodeFishing(w), [c.id]); assert.deepEqual(w.inspect(c.id)!.seabird, { flies: true, share: 1, fishing: true });
  // Num cardume cheio paga-se o voo; num vazio não se perde nada com a tentativa.
  assert.ok(got > 2 * c.upkeep); s.top = 0; const before = c.caught; live(c); assert.equal(c.caught, before);
  s.top = TOP; c.energy = c.emax; live(c); assert.equal(c.caught, before); c.energy = c.emax / 2; s.x += 200; live(c); assert.equal(c.caught, before);
});
test('quem não chega a voar, ou pousou, só come do cardume se souber nadar', () => {
  const { w, put, live } = sky(), low = put({ wings: 0.3 }), down = put(); down.down = w.tick + GROUNDED; live(low); live(down); assert.equal(low.haul[0] + down.haul[0], 0);
  const swims = put({ wings: 0.3, aqua: 1 }); live(swims); assert.ok(swims.haul[0] > 0); assert.equal(swims.caught, 0);
});
test('o vento empurra quem está no ar, para onde sopra, e mais ninguém', () => {
  for (const flies of [true, false]) {
    const [a, b] = [sky(), sky(false)].map(({ w, put, live }) => { const c = put({ wings: flies ? 1 : 0 }), x = c.x, y = c.y; live(c); return { w, dx: c.x - x, dy: c.y - y }; }) as [{ w: World; dx: number; dy: number }, { w: World; dx: number; dy: number }];
    const { angle, force } = a.w.wind, k = flies ? force * PUSHED : 0; near(a.dx - b.dx, Math.cos(angle) * k); near(a.dy - b.dy, Math.sin(angle) * k);
  }
});
test('a conta guarda-se com a ilha, e guardar ou observar a meio não muda o futuro', () => {
  const w = new World(7, true, 2); w.weight = w.breath = w.breathMutates = true; w.level(); w.thrift(); w.skim(); run(w, SEASON); for (const c of w.creatures) if (c.id % 2) { c.genome[G.wings] = 0.9; w['derive'](c); } run(w, SEASON);
  assert.ok(w.creatures.some((c) => c.caught > 0), 'há quem pesque'); assert.ok(w.creatures.every((c) => c.caught <= c.haul[0] + 1e-9 && c.haul[0] <= c.haul[1] + 1e-9));
  const b = World.load(JSON.parse(JSON.stringify(w.save()))); assert.ok(b.seabirds); assert.deepEqual(b.save(), w.save()); for (let i = 0; i < 10; i++) { run(w, 200); run(b, 200); encodeFishing(w); for (const c of w.creatures.slice(0, 5)) w.inspect(c.id); } assert.deepEqual(b.save(), w.save());
});
test('a primeira espécie que vive do mar a voar é notícia, uma só vez, e não se confunde com quem voltou ao mar', () => {
  const { w, put } = sky(), all = Array.from({ length: COLONY }, () => put()), s = w.species.get(all[0]!.species)!; s.recognised = true; s.name = 'Avis maris'; for (const c of all) { c.species = s.id; c.caught = 40; c.haul = [40, 50]; } s.count = all.length;
  for (let i = 0; i < COLONY_DAYS + 5; i++) { w['lookForColony'](w.seabirds!); if (w.seabirds!.told) break; } const e = w.events.filter((x) => x.type === 'aves do mar'); assert.equal(e.length, 1); assert.match(narrate(e[0]!)!.text, /Avis maris.*12 em 12/);
  for (let i = 0; i < 2 * COLONY_DAYS; i++) w['lookForPod'](w.depths!); assert.ok(!w.events.some((x) => x.type === 'mar adentro'));
});
