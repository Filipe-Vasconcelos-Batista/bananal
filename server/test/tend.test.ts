import assert from 'node:assert/strict';
import { test } from 'node:test';
import { expects } from '../../web/src/nursery.ts';
import { narrate } from '../src/chronicle.ts';
import { G, inherit } from '../src/engine/genome.ts';
import { Rng } from '../src/engine/rng.ts';
import { type Unborn } from '../src/engine/nursery.ts';
import { tileAt } from '../src/engine/terrain.ts';
import { World, type Creature } from '../src/engine/world.ts';
import { welcome } from '../src/newcomers.ts';

const run = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } return w; }, print = (w: World) => JSON.stringify(w.save());
/** Uma mãe crescida, sozinha, com um ovo acabado de pôr aos pés. */
function mother(tend: number, wait = 0): { w: World; c: Creature; x: Unborn; pass: (n: number) => void } {
  const w = run(new World(5), 300); w.foster(); w.gestate(); w.layEggs(); w.tendTo(); const c = w.creatures[0]!; w.creatures.length = 1; w.byId.clear(); w.byId.set(c.id, c); w.nf = 0; w.events.length = 0; c.born = -99999; c.stage = 99; c.genome[G.egg] = 1; c.genome[G.tend] = tend; c.energy = c.emax;
  const g = c.genome.slice(); g[G.wait] = wait; w['conceive'](w.nursery!, c, g, 60, 1); const s = { w, c, x: w.nursery!.all[0]!, pass: (n: number) => { for (let i = 0; i < n; i += 10) { w.tick += 10; w['incubate'](w.nursery!); } } }; s.pass(10); assert.ok(s.x.laid); return s;
}
test('quem zela sente de que lado está o seu ovo, tanto mais quanto maior o gene; os outros não', () => {
  const feel = (tend: number, dx: number) => { const { w, c } = mother(tend); w.fx[0] = c.x + dx; w.fy[0] = c.y; c.a = 0; w.raising!.feel(w, c); return [...w.raising!.parent]; };
  const [near, , ahead] = feel(1, 60) as [number, number, number]; assert.ok(near > 0.5 && ahead > 0.5); assert.ok(feel(1, -60)[2]! < 0); assert.ok(feel(0.4, 60)[0]! < near); assert.deepEqual(feel(0, 60), [0, 0, 0]); assert.deepEqual(feel(1, 500), [0, 0, 0]);
});
test('encostado ao ovo aquece-o: abre-se mais cedo e com frio, e quem aquece gasta', () => {
  const time = (tend: number, away = false) => { const s = mother(tend), t0 = s.w.tick; if (away) s.c.x += s.c.x > 400 ? -200 : 200; while (!s.w.nursery!.count[2] && s.w.tick < t0 + 5000) s.pass(10); return { t: s.w.tick - t0, spent: s.c.emax - s.c.energy, s }; };
  const none = time(0), warm = time(1), far = time(1, true); assert.ok(warm.t < 0.6 * none.t, `${warm.t} e ${none.t}`); assert.equal(far.t, none.t); assert.ok(warm.spent > 0 && none.spent === 0); assert.equal(warm.s.w.tending!.hatched, 1); const e = warm.s.w.events.filter((x) => x.type === 'zelar'); assert.equal(e.length, 1); assert.doesNotMatch(narrate(e[0]!)!.text, /undefined|NaN/);
  assert.match(expects({ ready: null, tend: 0.5 }), /Sente onde/);
});
test('também sente a cria enquanto ela cresce', () => {
  const { w, c } = mother(1); w.nf = 0; const k = w.spawn(c.genome.slice(), c.x + 50, c.y, c, 60); w['dearsAt'] = -1; assert.equal(w.dearest(c), k); k.born = -99999; k.stage = 99; w['dearsAt'] = -1; assert.equal(w.dearest(c), null);
});
test('liga-se num mundo vivo sem mudar nada, herda-se e guarda-se', () => {
  const w = run(new World(5), 600); assert.throws(() => w.tendTo(), /nascer por acabar/); w.foster(); w.gestate(); w.layEggs(); const plain = World.load(JSON.parse(print(w))), at = (v: World) => v.creatures.map((c) => [c.x, c.energy]); assert.deepEqual(welcome(w, ['zelar']), ['zelar']); w.events.length = 0; assert.deepEqual(at(run(w, 1)), at(run(plain, 1)));
  for (const c of w.creatures) { c.genome[G.tend] = 0.7; c.genome[G.egg] = 0.8; } run(w, 1503); assert.ok(w.tending!.sat > 0); const copy = World.load(JSON.parse(print(w))); assert.ok(print(copy) === print(w)); assert.ok(print(run(copy, 157)) === print(run(w, 157)));
});
test('com «casal» o pai também sente o ovo, aquece-o, não o come e dá de comer à cria; dois a criar a mesma é notícia', () => {
  const s = mother(0), { w, c, x } = s; assert.equal(x.sire, undefined); w.pairUp(); const f = w.spawn(c.genome.slice(), c.x, c.y, null, 60); f.born = -99999; f.stage = 99; f.genome[G.tend] = 1; x.sire = f.id; w['sires'].set(x.id, f.id); w['dearsAt'] = -1; assert.ok(w.dearest(f)); assert.equal(w.dearest(c), null);
  const e0 = f.energy = f.emax; s.pass(100); assert.ok(f.energy < e0 && x.sat! >= 100); const again = World.load(JSON.parse(print(w))); assert.equal(print(again), print(w)); assert.equal(again['sires'].get(x.id), f.id); while (!w.nursery!.count[2]) s.pass(10);
  const k = w.creatures.at(-1)!; assert.equal(k.sire, f.id); assert.equal(f.kids, 1); for (const p of [c, f]) { p.x = k.x; p.y = k.y; p.energy = p.emax; p.genome[G.stay] = 0.8; } k.energy = 1; w.events.length = 0; w.nurse(k); assert.ok(c.energy < c.emax && f.energy < f.emax || w.atOnce); const e = w.events.filter((v) => v.type === 'casal'); assert.equal(e.length, 1); assert.doesNotMatch(narrate(e[0]!)!.text, /undefined|NaN/);
});
test('zelar e vigiar podem ser negativos: aí não fazem nada nem custam nada, e ao acaso não sobem', () => {
  const s = mother(-0.8), z = mother(0), out = [s, z].map(({ w, c, x }) => { const t0 = w.tick; while (!w.nursery!.count[2] && w.tick < t0 + 5000) { w.tick += 10; w['incubate'](w.nursery!); } assert.equal(w.dearest(c), null); assert.equal(x.sat, undefined); return [w.tick - t0, c.energy]; }); assert.deepEqual(out[0], out[1]);
  const rng = new Rng(7); for (const [gene, free] of [[G.tend, true], [G.ward, true], [G.defend, false]] as const) { let sum = 0; const n = 400; for (let k = 0; k < n; k++) { let g = s.c.genome.slice(); g[gene] = 0; for (let i = 0; i < 60; i++) { const next = g.slice(); inherit(gene, next, g, null, rng); g = next; } sum += g[gene]!; } if (free) assert.ok(Math.abs(sum / n) < 0.06, `${sum / n}`); else assert.ok(sum / n > 0.1, `${sum / n}`); }
});
test('o fogo queima os ovos do chão, e não os que estão numa toca', () => {
  const burn = (den: number) => { const { w, x, pass } = mother(0); if (den) { x.den = den; w['nests'].set(x.id, den); } const eggs = w.scorchFruit(new Set([tileAt(w.fx[0]!, w.fy[0]!)])); if (!den) pass(10); return [eggs, w.nursery!.all.length, w.nursery!.count[3]]; };
  assert.deepEqual(burn(0), [1, 0, 0]); assert.deepEqual(burn(7), [0, 1, 0]);
  const told = (ovos: number) => narrate({ tick: 1, type: 'fogo', data: { casas: 80, onde: 'no norte', arvores: 1, mortos: 0, ...(ovos && { ovos }), horas: 9, tempo: 'sol' } } as never)!.text; assert.match(told(1), /Ardeu um ovo/); assert.match(told(3), /Arderam 3 ovos/); assert.doesNotMatch(told(0), /ovo/);
});
