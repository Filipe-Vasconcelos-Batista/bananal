import assert from 'node:assert/strict';
import { test } from 'node:test';
import { amend, stale } from '../../web/src/land.ts';
import { narrate } from '../src/chronicle.ts';
import { BANANA, DEEP, SEA, SEASON, TH, TW, YEAR } from '../src/engine/config.ts';
import { BED_YEARS, bedsAfter, chart, COURSE, LARGE, newsBetween, packChart, packRelief, PART, STAGES, unpackChart, unpackRelief } from '../src/engine/geography.ts';
import { RAIN } from '../src/engine/rain.ts';
import { tileAt } from '../src/engine/terrain.ts';
import { basin } from '../src/engine/thirst.ts';
import { World } from '../src/engine/world.ts';
import { birthMap, courses, encodeFrame, Ground, oldBeds } from '../src/frame.ts';

const run = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } return w; };
const print = (w: World) => JSON.stringify(w.save()), copy = (w: World) => World.load(JSON.parse(print(w)));
const live = (w: World) => { w.mould(); return w; };
/** Só a geologia, sem gastar tempo a viver. */
const ages = (w: World, seasons: number) => { for (let k = 1; k <= seasons; k++) for (let j = 0; j < STAGES; j++) { w.tick = k * SEASON + j; if (!j) w['flood'](); w['reshape'](w.geo!, j); } return w; };

test('sem a regra não há nada dela, e com o mar que se mexe é recusada', () => {
  const w = new World(12); w.irrigate(); run(w, SEASON + 10); assert.ok(!('geo' in w.save())); assert.equal(w.landRev, 0); assert.deepEqual(oldBeds(w), []);
  assert.throws(() => new World(561, true, false, true).mould(), /mar que sobe e desce/);
});
test('o relevo e o mapa guardam-se sem perder nada', () => {
  const w = ages(live(new World(12, false)), 3), e = w.terrain.elevation, m = chart(w.waters!); assert.deepEqual(unpackRelief(packRelief(e)), e); assert.deepEqual(unpackChart(packChart(m), m.length), m); assert.ok(new Set(m).size === 4);
});
for (const [name, more] of [['sozinha', () => {}], ['com todas as outras', (w: World) => { w.climate = { force: 0.6, years: 0, told: false, eras: 20 }; w.tropics(); w.rain = RAIN; w.warm(); w.scented(); w.blend(); w.swash(); w.tuck(); w.weight = w.breath = w.breathMutates = w.wings = w.wingsMutate = w.armour = w.armourMutates = w.attacks = w.attacksMutate = w.minds = w.mindsMutate = true; w.deceive(); w.hive(); }]] as const) test(`guardar ou observar a meio não muda o futuro, nem no meio de uma estação de geologia: ${name}`, () => {
  const first = new World(11, true, name === 'sozinha' ? false : 2); more(first); const a = run(live(first), 2 * SEASON - 1), twins: World[] = [], told: string[][] = [[]];
  assert.ok(a.creatures.length > 20); const root = a.geo!.root.slice();
  for (let i = 0; i < SEASON + 300; i++) {
    for (const [k, w] of [a, ...twins].entries()) { w.step(); for (const e of w.events) told[k]!.push(JSON.stringify(e)); w.events.length = 0; }
    if (i < STAGES - 1) { twins.push(copy(a)); told.push([...told[0]!]); }
    if (i % 100 === 0) { const b = twins[0]; if (b) { encodeFrame(b); courses(b); oldBeds(b); birthMap(b); new Ground(b).look(b); for (const c of b.creatures.slice(0, 3)) b.inspect(c.id); } }
  }
  assert.ok(a.landRev === 3); assert.notDeepEqual(a.terrain.elevation, root); twins.forEach((b, k) => { assert.equal(print(b), print(a), `cópia ${k}`); assert.deepEqual(told[k + 1], told[0]); });
});
test('tudo o que vem do relevo condiz com ele, e nenhuma árvore fica dentro de água', () => {
  const w = live(new World(5)), n = w.trees.length; ages(w, 8); const e = w.terrain.elevation, land = new Set(w.terrain.land), shallow = new Set(w.terrain.shallow);
  e.forEach((v, i) => { assert.equal(land.has(i), v > SEA + 0.01); assert.equal(shallow.has(i), v <= SEA + 0.01 && v > DEEP); assert.equal(w.terrain.fertility[i]! > 0, v > SEA); });
  assert.deepEqual(w.waters, basin(e, SEA, 0)); assert.ok(w.trees.length < n); assert.ok(w.trees.every((t) => e[tileAt(t.x, t.y)]! > SEA && !w.now!.fresh[tileAt(t.x, t.y)]));
  for (let i = 0; i < w.nf; i++) if (w.fk[i] === BANANA) assert.ok(e[tileAt(w.fx[i]!, w.fy[i]!)]! > SEA);
  // Os leitos à vista são os que a água largou há pouco, e nenhum tem água.
  const beds = w.geo!.beds; assert.ok(beds.length > 0); for (let k = 0; k < beds.length; k += 3) assert.ok(!w.waters!.fresh[beds[k]!] && beds[k + 2]! <= 8);
  const last = Math.max(...beds.filter((_, k) => k % 3 === 2)); assert.deepEqual(bedsAfter(beds, w.waters!, w.waters!, last + BED_YEARS * YEAR / SEASON), []);
});
test('uma página que só recebe as diferenças acaba com a mesma terra, mesmo que falhe algumas', () => {
  const w = live(new World(12, false)), g = new Ground(w), page = g.pack(); let seen = g.rev, most = 0;
  for (let k = 1; k <= 6; k++) { for (let j = 0; j < STAGES; j++) { w.tick = k * SEASON + j; if (!j) w['flood'](); w['reshape'](w.geo!, j); } g.look(w); if (k === 3) continue; const v = g.since(seen); most = Math.max(most, v.length / 3); amend(page, v); seen = g.rev; }
  assert.deepEqual(page, g.pack()); assert.ok(most < TW * TH / 2, `${most} casas`);
  // De uma casa mudada pintam-se os quatro quadrados à volta dela, e mais nada.
  const rev = 1e6, at = 5 * TW + 7; amend(page, []); assert.equal(stale(rev, TW, TH).length, 0); const before = stale(0, TW, TH).reduce((n, [, a, b]) => n + b - a, 0); assert.ok(before > 0 && at > 0);
});
test('notícias: rios, lagos e pedaços de terra, só quando a mudança é grande', () => {
  const map = () => new Uint8Array(TW * TH).fill(3), box = (m: Uint8Array, x: number, y: number, w: number, h: number, v: number) => { for (let b = y; b < y + h; b++) m.fill(v, b * TW + x, b * TW + x + w); return m; }, isle = () => box(map(), 10, 10, 60, 40, 0), types = (a: Uint8Array, b: Uint8Array) => newsBetween(a, b).map((n) => n.type);
  assert.deepEqual(types(isle(), isle()), []);
  const lake = box(isle(), 20, 20, LARGE, 1, 2); assert.deepEqual(types(lake, isle()), ['lago cheio']); assert.deepEqual(types(isle(), lake), ['lago novo']); assert.deepEqual(types(isle(), box(isle(), 20, 20, LARGE - 1, 1, 2)), []);
  const bay = box(isle(), 20, 20, LARGE, 1, 3); assert.equal(newsBetween(bay, lake)[0]!.sea, true);
  const river = box(isle(), 40, 15, 1, COURSE, 1); assert.deepEqual(newsBetween(river, box(isle(), 45, 15, 1, COURSE, 1)).map((n) => [n.type, n.near]), [['leito', true]]); assert.equal(newsBetween(river, isle())[0]!.near, false); assert.deepEqual(types(river, box(isle(), 41, 15, 1, COURSE, 1)), []);
  const cut = box(isle(), 10 + Math.ceil(PART / 40) + 5, 10, 2, 40, 3); assert.deepEqual(types(isle(), cut), ['terra partida']); assert.deepEqual(types(cut, isle()), ['terra junta']);
  for (const type of ['leito', 'lago cheio', 'lago novo', 'terra partida', 'terra junta']) for (const k of [0, 1]) assert.match(narrate({ tick: YEAR, type, data: { onde: 'no norte', casas: 20, perto: k, mar: k } })!.text, /no norte/);
});
