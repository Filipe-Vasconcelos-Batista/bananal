import assert from 'node:assert/strict';
import { test } from 'node:test';
import { narrate } from '../src/chronicle.ts';
import { DAY, SEASON, TILE, TW, YEAR } from '../src/engine/config.ts';
import { MOON, pull, REACH, SPRING, SUN, swell, TURN } from '../src/engine/ebb.ts';
import { G, GENOME_LEN } from '../src/engine/genome.ts';
import { SWEEP } from '../src/engine/grass.ts';
import { DRIES, DROUGHT, EVERY, Moon } from '../src/engine/moon.ts';
import { World } from '../src/engine/world.ts';
import { encodePools } from '../src/frame.ts';
import { welcome } from '../src/newcomers.ts';

const print = (w: World) => JSON.stringify(w.save()), copy = (w: World) => World.load(JSON.parse(print(w))), run = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } return w; };
const near = (a: number, b: number, e = 1e-6) => assert.ok(Math.abs(a - b) < e, `${a} ≠ ${b}`), mid = (i: number) => [(i % TW + 0.5) * TILE, (Math.floor(i / TW) + 0.5) * TILE] as const;
/** Uma ilha com marés e lua. Sem ninguém, se não se pedir gente, e ao mesmo calor em todo o lado. */
const born = (live = false, seed = 12): World => { const w = new World(seed, live, 2); w.spontaneous = live; w.swash(); w.wax(); return w; };
/** Só a água: passa o tempo sem mais nada. */
const wait = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.tick++; w.moon!.step(w); } return w; };
/** As poças mais altas, onde só chegam as marés vivas. */
const upper = (w: World) => w.moon!.cells.filter((i) => w.terrain.elevation[i]! > w.sea + REACH);

test('desligada não deixa rasto e as marés são as de sempre, ligá-la não gasta a sorte do mundo, e sem marés recusa-se', () => {
  const w = new World(12, true, 2); w.swash(); run(w, 500); assert.doesNotMatch(print(w), /"moon"/); assert.deepEqual(encodePools(w), []);
  for (const t of [0, 77, 300, 12345]) assert.equal(swell(t), REACH * Math.sin(t % TURN / TURN * 2 * Math.PI));
  assert.throws(() => new World(12, true, 2).wax(), /marés/); const a = born(true), b = new World(12, true, 2); b.swash(); assert.deepEqual(a.rng.s, b.rng.s);
});
test('as marés vivas vêm de cinco em cinco dias, e a média delas é a de sempre', () => {
  near(pull(0), SPRING); near(pull(MOON / 2), SPRING); near(pull(MOON / 4), 1 - SUN); near(pull(MOON), pull(0)); let sum = 0, top = 0; for (let t = 0; t < MOON; t++) { sum += pull(t); top = Math.max(top, swell(t, true)); } near(sum / MOON, 1); assert.ok(top > REACH * 1.45 && top <= REACH * SPRING);
  assert.equal(TURN % EVERY, 0); assert.equal(TURN / 4 % EVERY, 0, 'a conta apanha sempre a água no mais alto'); assert.notEqual(YEAR % (MOON / 2), 0);
});
test('a água fica nas covas da praia quando a maré desce, e só nelas', () => {
  const w = wait(born(), TURN / 4 * 3), m = w.moon!, e = w.terrain.elevation; assert.ok(m.cells.length > 20); m.deep.forEach((v, i) => { assert.ok(v >= 0); if (v > 0) assert.ok(m.cells.includes(i) && Math.abs(e[i]! - w.sea) <= REACH * SPRING + 1e-6); });
  const left = encodePools(w); assert.ok(left.length / 2 > m.cells.length * 0.8, 'na maré vazia de uma maré viva quase todas têm água'); for (let k = 0; k < left.length; k += 2) { assert.ok(!w.covered(left[k]!) && w.awash(left[k]!)); assert.ok(left[k + 1]! >= 1 && left[k + 1]! <= 9); }
  assert.ok(e.some((v, i) => v > w.sea - REACH && v <= w.sea && !w.awash(i)), 'a areia fica em seco');
});
test('as poças altas secam ao longo de dias, e a maré viva seguinte volta a enchê-las', () => {
  const w = wait(born(), 2.5 * DAY), high = upper(w), e = w.terrain.elevation, full = (x: World) => high.filter((i) => x.moon!.deep[i]! > 0).length; assert.ok(high.length > 5); const start = wait(born(), DAY), was = full(start); assert.ok(was > full(w) && full(w) < high.length); assert.ok(high.every((i) => !w.covered(i) || w.moon!.deep[i]! > 0));
  wait(w, 2.5 * DAY + TURN / 4); for (const i of high) if (w.covered(i)) assert.ok(w.moon!.deep[i]! > 0); assert.ok(full(w) > high.filter((i) => e[i]! <= w.sea + 1.4 * REACH).length * 0.99);
});
test('seca ao ritmo do calor, e mais depressa numa seca', () => {
  const fall = (o: { heat?: number; dry?: boolean }) => { const w = born(), m = w.moon!; wait(w, EVERY); if (o.heat !== undefined) { w.climate = { force: 0.6, years: 0, told: false }; w.heat = () => o.heat!; } if (o.dry) w.weather = 'seca'; w.tick = MOON / 4 - EVERY; const i = upper(w)[0]!; m.deep[i] = 0.004; wait(w, EVERY); return 0.004 - m.deep[i]!; }, each = DRIES * EVERY / DAY;
  near(fall({}), each, 1e-7); near(fall({ heat: 1 }), 2 * each, 1e-7); near(fall({ heat: -1 }), each / 2, 1e-7); near(fall({ dry: true }), DROUGHT * each, 1e-7);
});
test('uma poça é água para quem lá está, e quando seca fica em seco como na praia', () => {
  const w = born(), i = upper(w).length ? upper(w)[0]! : wait(w, EVERY).moon!.cells.find((k) => w.terrain.elevation[k]! > w.sea + REACH)!; w.tick = MOON / 4; const g = new Float32Array(GENOME_LEN); g[G.aqua] = 1; const c = w.spawn(g, ...mid(i), null, 60);
  const feels = () => { w['index'](); w['sense'](c, w['inp']); return w['inp'][17]!; }; w.moon!.deep[i] = 0.004; assert.equal(w['bathing'](c), true); assert.equal(w.atSea(c), !w.now?.fresh[i]); assert.equal(feels(), 1);
  w.moon!.hollow = true; assert.equal(w['bathing'](c), false); w.moon!.hollow = false; w.moon!.deep[i] = 0; assert.equal(w['bathing'](c), false); assert.equal(feels(), 0);
});
test('numa poça com água crescem as algas do mar baixo, comem-se, e morrem quando ela seca', () => {
  for (const springs of [false, true]) {
    const w = born(); w.spring(); if (springs) w.well(); wait(w, EVERY); const b = w.brine!, i = upper(w)[0]!, sea = [...w.shoalNow().keys()].find((k) => w.shoalNow()[k] && !w.now?.fresh[k])!; assert.ok(!w.shoalNow()[i]); w.moon!.deep[i] = 0.004;
    const pass = () => { for (let k = 0; k < SWEEP; k++) { w.tick++; if (springs) w['creepSea'](b, w.springs!); else w['bloomSea'](b); } }; w.tick = MOON / 4; b.algae[i] = b.algae[sea] = 0.4; pass(); assert.ok(b.algae[i]! > 0.4); near(b.algae[i]!, b.algae[sea]!, 1e-3);
    const g = new Float32Array(GENOME_LEN); g[G.aqua] = 1; const c = w.spawn(g, ...mid(i), null, 60), had = b.algae[i]!; c.energy = 5; assert.ok(w['nibble'](c, b, 0, 1, 0, 0) > 0); assert.ok(b.algae[i]! < had);
    w.moon!.hollow = true; assert.equal(w['nibble'](c, b, 0, 1, 0, 0), 0); w.moon!.hollow = false; w.moon!.deep[i] = 0; pass(); assert.equal(b.algae[i], 0); assert.equal(w['nibble'](c, b, 0, 1, 0, 0), 0);
  }
});
test('chega a um mundo já vivo com marés, e diz-se na crónica', () => {
  const w = new World(12, true, 2); w.swash(); run(w, 700); const alive = w.creatures.length; assert.deepEqual(welcome(w, ['luas']), ['luas']); assert.deepEqual(welcome(w, ['luas']), []); assert.equal(w.creatures.length, alive); assert.match(narrate(w.events.at(-1)!)!.text, /Fui eu que o juntei/); assert.doesNotMatch(narrate({ type: 'princípio', tick: 0, data: { mares: 1, luas: 1 } })!.text, /undefined/);
});
test('guarda-se e volta igual a meio de uma poça a secar, e olhar não muda nada', () => {
  for (const together of [false, true]) {
    // Com a terra a mudar: os dois últimos passos apanham a volta da geologia.
    const w = born(true); w.climate = { force: 0.6, years: 0, told: false }; w.mould(); if (together) { w.unison(); w.spring(); w.well(); } run(w, 2 * DAY + 37); const c = copy(w); assert.equal(print(c), print(w)); assert.ok(encodePools(w).length > 4); assert.deepEqual([...c.moon!.deep], [...w.moon!.deep]);
    for (let k = 0; k < 5; k++) { run(w, 331); for (let i = 0; i < 331; i++) { c.step(); c.events.length = 0; if (i % 40 === 0) { encodePools(c); for (const x of c.creatures.slice(0, 5)) c.inspect(x.id); } } assert.equal(print(c), print(w)); }
    assert.ok(w.tick > SEASON && w.creatures.length > 0); const s = w.moon!.save(); assert.deepEqual(Moon.load(s).save(), s);
  }
});
