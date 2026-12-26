import assert from 'node:assert/strict';
import { test } from 'node:test';
import { narrate } from '../src/chronicle.ts';
import { AREA, BANANA, DAY, SEA, SEASON, TH, TILE, TW, YEAR } from '../src/engine/config.ts';
import { STAGES } from '../src/engine/geography.ts';
import { G, GENOME_LEN, NG, NH, NI, OUTPUTS } from '../src/engine/genome.ts';
import { RAIN } from '../src/engine/rain.ts';
import { COOLS, FIRST, flow, footprint, ISLET, makeVolcano, OFFING, PULSE, RICH, soil, WIDEST } from '../src/engine/volcano.ts';
import { World, type Creature, type WorldEvent } from '../src/engine/world.ts';
import { encodeFrame, encodeVolcano } from '../src/frame.ts';

const run = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } return w; };
const print = (w: World) => JSON.stringify(w.save()), copy = (w: World) => World.load(JSON.parse(print(w)));
const bias = (o: string) => NG + NI * NH + OUTPUTS.indexOf(o as never) * (NH + 1) + NH;
/** Só a geologia e o vulcão, sem gastar tempo a viver. Devolve as notícias. */
function ages(w: World, years: number): WorldEvent[] {
  const out: WorldEvent[] = []; for (const end = w.tick + years * YEAR; w.tick < end;) {
    w.tick++; const s = w.tick % SEASON; if (!s) w['flood'](); if (s < STAGES) w['reshape'](w.geo!, s); if (w.tick % PULSE === PULSE / 2 || w.tick % DAY === 0) w['smoulder'](w.volcano!); if (w.events.length) out.push(...w.events.splice(0));
  } return out;
}
/** Uma ilha sem ninguém, com o vulcão já calado e uma ilha feita, e quem se puser num sítio qualquer. */
function isle(years = 0): { w: World; at: (d: number) => { x: number; y: number }; put: (p: { x: number; y: number }, g?: Partial<Record<keyof typeof G, number>>) => Creature } {
  const w = new World(1242, false); w.kindle(100); w.spontaneous = false; w.volcano!.reach = 6; ages(w, 1 + years); w.volcano!.next = 1e9; const v = w.volcano!; assert.ok(v.quiet > 0);
  return { w, at: (d) => ({ x: (v.x + 0.5 + d) * TILE, y: (v.y + 0.5) * TILE }), put: (p, genes = {}) => { const g = new Float32Array(GENOME_LEN); g[G.size] = 0.5; for (const [k, x] of Object.entries(genes)) g[G[k as keyof typeof G]] = x; g[bias('andar')] = g[bias('morder')] = g[bias('reproduzir')] = -3; return w.spawn(g, p.x, p.y, null, 1000); } };
}

test('sem a regra não há nada dela, e ligá-la traz a terra que muda sem gastar a sorte da ilha', () => {
  const w = run(new World(12), 2000); assert.doesNotMatch(print(w), /volcano|lava/); assert.equal(w.inspect(w.creatures[0]!.id)!.native, null); assert.equal(w.settlers(), null); assert.equal(encodeVolcano(w), null);
  const a = new World(12), b = new World(12); a.mould(); b.kindle(); assert.ok(b.geo && b.rivers); assert.deepEqual(a.rng.s, b.rng.s); assert.deepEqual(a.save().food, b.save().food); assert.throws(() => new World(561, true, false, true).kindle(), /mar que sobe e desce/);
});
test('a boca fica no mar, longe da costa e da borda, e acorda ao fim de uns anos', () => {
  for (let s = 1; s <= 12; s++) {
    const e = new World(s, false).terrain.elevation, v = makeVolcano(s, e), at = v.y * TW + v.x; assert.ok(e[at]! <= SEA); assert.ok(v.next >= FIRST[0] * YEAR && v.next <= FIRST[1] * YEAR); assert.ok(v.most > 4 && v.most <= WIDEST, `${s}: ${v.most}`);
    let coast = 99; e.forEach((h, i) => { if (h > SEA) coast = Math.min(coast, Math.hypot(i % TW - v.x, Math.floor(i / TW) - v.y)); }); assert.ok(coast >= OFFING[0] - 1 - WIDEST + v.most, `${s}: ${coast}`); assert.ok(Math.min(v.x, v.y, TW - 1 - v.x, TH - 1 - v.y) > v.most);
  }
});
test('as erupções fazem uma ilha que cresce até um limite, com um lago na cratera, e o mar vai-a gastando', () => {
  const w = new World(1242, false); w.kindle(); const land = w.terrain.land.length / AREA, news = ages(w, 75).filter((e) => /vulc|erup|ilha/.test(e.type)), ends = news.filter((e) => e.type === 'vulcão calado').map((e) => +e.data.casas!); const v = w.volcano!;
  assert.ok(ends.length >= 4); assert.ok(ends[0]! < ends.at(-1)!); assert.ok(Math.max(...ends) > 150 && Math.max(...ends) < 0.08 * land, `${ends} de ${land}`); assert.equal(news.filter((e) => e.type === 'ilha nova').length, 1);
  assert.ok(v.land < ends.at(-1)!); assert.equal(w.now!.fresh[v.y * TW + v.x], 2); const e = w.terrain.elevation, root = w.geo!.root, far = new Set(footprint(v)); assert.ok([...v.laid.keys()].every((i) => far.has(i) && root[i]! <= SEA));
  const shallow = new Set(w.terrain.shallow); assert.ok([...v.laid.keys()].every((i) => e[i]! > SEA + 0.01 || shallow.has(i)));
});
test('a rocha nova não dá nada, e passados uns anos é a terra mais rica que há', () => {
  assert.equal(soil(0), 0); assert.equal(soil(3), 0); assert.equal(soil(RICH * 4), 1); const { w, at } = isle(), p = at(4), i = Math.floor(p.y / TILE) * TW + Math.floor(p.x / TILE); assert.ok(w.newLand(p.x, p.y)); assert.equal(w.terrain.fertility[i], 0); w.pasture(); w.burrow(); assert.equal(w.lawnCaps()[i], 0); assert.equal(w['rootCaps']()[i], 0); assert.equal(w.apply({ type: 'tree', ...p }), false);
  ages(w, RICH + 1); assert.ok(w.terrain.fertility[i]! > 0.999); assert.ok(w.lawnCaps()[i]! > 0.6); w.trees = []; assert.equal(w.apply({ type: 'tree', ...p }), true);
});
test('a lava mata quem lá está e queima o resto, mas não quem voa nem quem está ao lado', () => {
  const { w, at, put } = isle(RICH + 1), v = w.volcano!; w.trees = []; const inside = put(at(0)), away = put({ x: 1200, y: 740 }); w.addFood(BANANA, at(1).x, at(1).y); w.wings = true; const flyer = put(at(1)), real = w.aloft.bind(w); w.aloft = (c) => c === flyer || real(c);
  v.next = w.tick; while (!v.left) run(w, 1); run(w, 2); assert.ok(!w.byId.has(inside.id)); assert.ok(w.byId.has(away.id) && w.byId.has(flyer.id)); assert.equal(w.year.lava, 1); assert.equal(v.burnt, 1); const lost = flow(v, v.streams.at(-1)!, 1).find((i) => i !== v.y * TW + v.x && w.terrain.fertility[i]! > 0.9)!, spot = { x: (lost % TW + 0.5) * TILE, y: (Math.floor(lost / TW) + 0.5) * TILE }; assert.ok(w.sprout(spot.x, spot.y));
  assert.ok(![...Array(w.nf).keys()].some((i) => w.fk[i] && Math.hypot(w.fx[i]! - at(1).x, w.fy[i]! - at(1).y) < 5)); while (v.left) run(w, 1); assert.ok(!w.trees.some((t) => t.x === spot.x && t.y === spot.y)); run(w, COOLS + 1); assert.equal(v.hot.size, 0);
});
test('o primeiro a chegar, a primeira planta, a primeira cria e a primeira espécie de lá são notícia uma vez, e sabe-se como veio', () => {
  for (const [how, genes, wet] of [['nadar', { aqua: 0.9 }, 12], ['nadar', {}, 12], ['vau', {}, 8]] as const) {
    const { w, at, put } = isle(3), v = w.volcano!; v.told.plant = false; w.trees = []; const c = put(at(wet), genes), seen: WorldEvent[] = [], step = () => { w.step(); seen.push(...w.events.splice(0)); }; if (how === 'nadar' && !Object.keys(genes).length) assert.ok(w['isDeep'](c.x, c.y)); step(); assert.ok(v.way.get(c.id)); if (how === 'vau') v.way.set(c.id, 1);
    const kept = copy(w), way = v.way.get(c.id); c.x = at(3).x; step(); assert.deepEqual(seen.filter((e) => e.type === 'primeiro pé').map((e) => [e.data.id, e.data.como]), [[c.id, how]]); assert.equal(kept.volcano!.way.get(c.id), way);
    const kid = w.spawn(c.genome.slice(), c.x, c.y, c, 60), odd = c.genome.slice(); for (let i = 0; i < NG; i++) odd[i] = 1 - odd[i]!; const other = w.spawn(odd, c.x, c.y, kid, 60); assert.notEqual(other.species, kid.species);
    for (let i = 0; i < 12; i++) w.spawn(odd.slice(), c.x, c.y, other, 60); step(); assert.ok(w['sprout'](at(-4).x, at(-4).y)); w['rooted'](at(-4).x, at(-4).y, 'mar'); step(); w['rooted'](at(-4).x, at(-4).y, 'mar');
    step(); for (const type of ['primeiro pé', 'primeira planta', 'primeira cria', 'espécie de lá']) { const e = seen.filter((x) => x.type === type); assert.equal(e.length, 1, type); const said = narrate(e[0]!)!; assert.ok(said.text.length > 30); assert.match(said.title, /Brasa/); }
    assert.equal(w.inspect(kid.id)!.native, 'Brasa'); assert.equal(w.inspect(c.id)!.native, null); assert.deepEqual(w.settlers(), { here: 15, born: 14 });
  }
});
test('ninguém é posto na ilha nova por aparecer do nada ou vir de fora', () => {
  const { w } = isle(8); w.volcano!.told.foot = true; w.spontaneous = true; let n = 0; for (let i = 0; i < 3000; i++) { w.step(); for (const c of w.creatures) if (c.born === w.tick) { n++; assert.ok(!w.newLand(c.x, c.y)); } } assert.ok(n > 60);
});
const all = (w: World) => { w.climate = { force: 0.6, years: 0, told: false, eras: 20 }; w.tropics(); w.rain = RAIN; w.weight = w.slips = w.breath = w.breathMutates = w.wings = w.wingsMutate = w.armour = w.armourMutates = w.attacks = w.attacksMutate = w.minds = w.mindsMutate = true; w.deceive(); w.hive(); w.acquaint(); w.choose(); w.pasture(); w.band(); w.darken(); w.deepen(); w.leaf(); w.burrow(); w.mark(); w.infest(); w.float(); w.swallow(); w.gale(); w.teach(); w.spring(); w.hoard(); w.level(); w.thrift(); w.nourish(); w.satiate(); w.crowd(); w.warm(); w.scented(); w.blend(); w.swash(); w.tuck(); w.skim(); w.rear(); };
for (const [name, more] of [['sozinha', () => {}], ['com todas as outras', all]] as const) test(`guardar ou observar a meio não muda o futuro, nem no meio de uma erupção, nem na viragem da estação: ${name}`, () => {
  // Acorda mesmo antes de a estação mudar, já com uma ilha: a lava corre dos dois lados da viragem.
  const a = new World(1242, true, name === 'sozinha' ? false : 2); if (name === 'sozinha') a.kindle(SEASON - 300); else { more(a); a.kindle(SEASON - 300); } a.volcano!.reach = 6; run(a, SEASON - 350); const twins: World[] = [], told: string[][] = [[]], cuts = [60, 251, 351, 900];
  for (let i = 0; i < 1800; i++) {
    // Encurta a erupção, para o teste passar também pelo fim dela.
    if (i === 800) for (const w of [a, ...twins]) w.volcano!.left = 4;
    if (cuts.includes(i)) { twins.push(copy(a)); told.push([...told[0]!]); assert.equal(print(twins.at(-1)!), print(a), `cópia ${i}`); }
    for (const [k, w] of [a, ...twins].entries()) { w.step(); for (const e of w.events) told[k]!.push(JSON.stringify(e)); w.events.length = 0; }
    if (i % 100 === 0 && twins[0]) { encodeFrame(twins[0]); encodeVolcano(twins[0]); twins[0].settlers(); for (const c of twins[0].creatures.slice(0, 3)) twins[0].inspect(c.id); }
  }
  assert.ok(a.volcano!.land >= ISLET && a.volcano!.quiet > 0); twins.forEach((b, k) => { assert.equal(print(b), print(a), `cópia do instante ${cuts[k]}`); assert.deepEqual(told[k + 1], told[0]); });
});
