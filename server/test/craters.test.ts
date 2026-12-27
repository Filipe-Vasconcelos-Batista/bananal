import assert from 'node:assert/strict';
import { test } from 'node:test';
import { narrate } from '../src/chronicle.ts';
import { BANANA, DAY, SEASON, TH, TILE, TW, YEAR } from '../src/engine/config.ts';
import { ASIDE, BEAT, COOLS, covers, Craters, FADES, faults, GREAT, OFF, PULSE, shapeOf, type Crater } from '../src/engine/craters.ts';
import { STAGES } from '../src/engine/geography.ts';
import { GENOME_LEN } from '../src/engine/genome.ts';
import { World, type WorldEvent } from '../src/engine/world.ts';
import { encodeCraters, encodeVolcano } from '../src/frame.ts';

const print = (w: World) => JSON.stringify(w.save()), copy = (w: World) => World.load(JSON.parse(print(w))), run = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } return w; };
const far = (v: Crater, i: number) => Math.hypot(i % TW - v.x, Math.floor(i / TW) - v.y), at = (i: number) => ({ x: (i % TW + 0.5) * TILE, y: (Math.floor(i / TW) + 0.5) * TILE });
/** Só a geologia e os vulcões, sem gastar tempo a viver. Devolve as notícias. */
function ages(w: World, ticks: number): WorldEvent[] {
  const out: WorldEvent[] = []; for (const end = w.tick + ticks; w.tick < end;) {
    w.tick++; const s = w.tick % SEASON; if (!s) w['flood'](); if (w.tick % DAY === 0) w['shade'](w.craters!); if (s < STAGES) w['reshape'](w.geo!, s); if (w.tick % BEAT === OFF) w.craters!.step(w); if (w.events.length) out.push(...w.events.splice(0));
  } return out;
}
/** Uma ilha sem ninguém, e um vulcão acabado de abrir em terra ou no mar, sem outros a caminho. */
function vent(sea = false, seed = 1242): { w: World; c: Craters; v: Crater } {
  const w = new World(seed, false, 2); w.spontaneous = false; w.crack(); const c = w.craters!; let v: Crater | null; do v = c.open(w); while (v && v.sea !== sea); assert.ok(v); c.all = [v]; c.next = v.next = v.ends = 1e12; return { w, c, v };
}

test('sem a regra não há nada dela, e ligá-la não gasta a sorte da ilha', () => {
  const w = run(new World(12), 1500); assert.doesNotMatch(print(w), /craters/); assert.equal(encodeCraters(w), null);
  const a = new World(12), b = new World(12); a.mould(); b.crack(); assert.deepEqual(a.rng.s, b.rng.s); run(a, 3700); run(b, 3700); const { craters, ...rest } = b.save(); assert.ok(craters); assert.equal(JSON.stringify(rest).replace(/"lava":0,?/g, ''), print(a).replace(/"lava":0,?/g, ''));
  assert.throws(() => new World(561, true, false, true).crack(), /mar que sobe e desce/);
});
test('as linhas vêm da semente, são seguidas, e só nelas se abrem vulcões', () => {
  assert.deepEqual(faults(7), faults(7)); assert.notDeepEqual(faults(7), faults(8));
  for (let s = 1; s <= 20; s++) for (const l of faults(s)) { assert.ok(l.length > 20, `${s}: ${l.length}`); for (let k = 1; k < l.length; k++) assert.ok(Math.abs(l[k]! % TW - l[k - 1]! % TW) <= 1 && Math.abs(Math.floor(l[k]! / TW) - Math.floor(l[k - 1]! / TW)) <= 1); }
  const w = new World(3, false); w.crack(); const c = w.craters!; for (let k = 0; k < 8; k++) c.open(w); assert.ok(c.all.length > 4); for (const v of c.all) assert.ok(c.lines[v.line]!.includes(v.y * TW + v.x)); assert.equal(new Set(c.all.map((v) => v.name)).size, c.all.length);
});
test('em terra a lava desce, mata e queima o que apanha, e deixa rocha que primeiro não dá nada e depois é a melhor', () => {
  const { w, c, v } = vent(), home = v.y * TW + v.x, before = w.terrain.elevation.slice(), g = new Float32Array(GENOME_LEN); w.trees = []; const p = at(home); assert.ok(w.sprout(p.x, p.y)); const c0 = w.spawn(g.slice(), p.x, p.y, null, 1000); w.addFood(BANANA, p.x, p.y);
  const up = Math.floor(TW * 0.5), other = w.terrain.land.find((i) => far(v, i) > 25)! ?? up, away = w.spawn(g.slice(), at(other).x, at(other).y, null, 1000);
  c.wake(w, v, 2); const paths: number[] = []; let guard = 0; w.tick -= w.tick % BEAT; while (v.left && guard++ < 20_000) { w.step(); for (const s of v.streams) paths.push(...s); if (guard === BEAT) { assert.ok(!w.trees.some((t) => t.x === p.x && t.y === p.y)); assert.ok(!w.byId.has(c0.id)); assert.ok(w.byId.has(away.id)); } }
  assert.ok(v.burnt >= 1); assert.equal(w.year.lava, v.burnt); assert.ok(new Set(paths).size > 6); assert.ok(paths.some((i) => far(v, i) > 4)); assert.ok(w.terrain.elevation.some((e, i) => e > before[i]! + 0.02 && far(v, i) < 3));
  const rock = paths.find((i) => w.terrain.elevation[i]! > w.sea && w.now!.fresh[i] !== 2)!; assert.equal(w.terrain.fertility[rock], 0); w.trees = []; assert.equal(w.sprout(at(rock).x, at(rock).y), false);
  assert.ok(c.dust.some((d) => d > 0.1)); run(w, COOLS + 1); assert.equal(c.hot.size, 0); ages(w, 7 * YEAR); if (w.terrain.elevation[rock]! > w.sea) assert.ok(w.terrain.fertility[rock]! > 0.99); assert.ok(c.feed.some((f) => f > 0.05)); ages(w, 60 * YEAR); assert.ok(!c.dust.some((d) => d > 0)); 
});
test('no mar cresce por baixo de água até sair, sem mexer nos rios enquanto não sai', () => {
  const { w, c, v } = vent(true); assert.ok(v.reach <= 0 && !v.dry); const rivers = w.waters; c.wake(w, v, 0.3); const news: WorldEvent[] = [], done = () => { while (v.left) news.push(...ages(w, BEAT)); }; done(); if (v.reach < 0) assert.equal(w.waters, rivers);
  assert.deepEqual(w.waters, copy(w).waters); for (let k = 0; k < 12; k++) { c.wake(w, v, 3); done(); } assert.ok(v.dry); assert.equal(news.filter((e) => e.type === 'terra de fogo').length, 1); assert.ok(v.pit > 0); assert.ok(shapeOf(v, v.y * TW + v.x)[1]); assert.equal(encodeCraters(w)!.all[0]!.name, v.name);
});
test('a vida de cada um: dorme, acorda, apaga-se de vez, e o monte gasta-se', () => {
  const { w, c, v } = vent(), twin = copy(w); twin.craters!.all = []; c.wake(w, v, 6); while (v.left) ages(w, BEAT); assert.ok(v.next > w.tick + YEAR);
  // O monte é o que esta ilha tem a mais do que a mesma ilha sem ele.
  const mound = () => { ages(twin, w.tick - twin.tick); let n = 0; for (let i = 0; i < TW * TH; i++) if (far(v, i) < 4) n += w.terrain.elevation[i]! - twin.terrain.elevation[i]!; return n; }, was = mound(); assert.ok(was > 0.3, `${was}`);
  v.ends = w.tick + 1; const news = ages(w, BEAT); assert.deepEqual(news.map((e) => e.type), ['vulcão morre']); v.next = w.tick; assert.ok(!ages(w, 300 * YEAR).some((e) => e.type === 'vulcão acorda')); const now = mound(); assert.ok(now < was / 2, `${now} de ${was}`); ages(w, 250 * YEAR); assert.equal(c.all.length, 0);
});
test('com o vulcão antigo na mesma ilha cada um faz a sua vida, e nas notícias não se confundem', () => {
  const alone = new World(8, false, 2), w = new World(8, false, 2); alone.kindle(1000); w.kindle(1000); w.crack(); alone.spontaneous = w.spontaneous = false; const c = w.craters!, o = w.volcano!; for (let k = 0; k < 12; k++) c.open(w); assert.ok(c.all.length); for (const v of c.all) assert.ok(Math.hypot(v.x - o.x, v.y - o.y) >= o.most + ASIDE);
  c.next = 1e12; for (const v of c.all) v.next = v.ends = 1e12; const v = c.all[0]!; c.wake(w, v, 3); const news: WorldEvent[] = [], old: WorldEvent[] = [];
  for (let i = 0; i < 9 * DAY; i++) { w.step(); alone.step(); news.push(...w.events.splice(0)); old.push(...alone.events.splice(0)); if (i === 3000) { const b = copy(w); assert.equal(print(b), print(w)); } }
  assert.deepEqual([o.x, o.y, o.name, o.next, o.count], [alone.volcano!.x, alone.volcano!.y, alone.volcano!.name, alone.volcano!.next, 1]); assert.ok(encodeVolcano(w)); assert.ok(!encodeCraters(w)!.all.some((x) => x.label === o.name));
  const say = (l: WorldEvent[], type: string) => narrate(l.find((e) => e.type === type)!)!; assert.match(say(news, 'erupção').title, /antigo/); assert.match(say(news, 'vulcão calado').title, /antigo/); assert.doesNotMatch(say(old, 'erupção').title + say(old, 'vulcão calado').title, /antigo/); assert.ok(say(news, 'vulcão sossega').title.includes(v.name));
});
test('uma erupção enorme tapa o sol a todos: cresce menos, arrefece, e passa', () => {
  assert.equal(covers(GREAT * 0.99), 0); assert.ok(covers(GREAT) > 0.4 && covers(GREAT * 4) < 1); const { w, c, v } = vent(); w.climate = { force: 0.6, years: 0, told: false }; c.wake(w, v, GREAT * 1.5); const at0 = w.tick, bright = copy(w), news: WorldEvent[] = [];
  const low: number[] = [], cold: number[] = []; for (let d = 0; d < 60; d++) { news.push(...ages(w, DAY)); low.push(w['dim']); cold.push(w['chill']); }
  assert.ok(Math.min(...low) < 0.6 && Math.min(...low) > 0.2); assert.equal(low.at(-1), 1); assert.ok(Math.max(...cold) > 0.2); assert.ok(low.indexOf(Math.min(...low)) < cold.indexOf(Math.max(...cold))); assert.ok(cold.lastIndexOf(cold.findLast((q) => q > 0)!) > low.findLastIndex((q) => q < 1));
  assert.equal(news.filter((e) => e.type === 'grande cinza').length, 1); assert.equal(news.filter((e) => e.type === 'sol voltou').length, 1); assert.ok(bright.tick === at0);
  const s = c.skies[0]!;
  w.tick = s.at + 4 * DAY; w['shade'](c); const dark = w.growth, heat = w.heat(1200, 700); c.clear = true; w['shade'](c); assert.ok(dark < w.growth * 0.7); w.tick = s.at + 2 * SEASON; w['shade'](c); const plain = w.heat(1200, 700); c.clear = false; w['shade'](c); assert.ok(w.heat(1200, 700) < plain - 0.2); assert.ok(heat <= plain); assert.ok(FADES > 0);
});
test('guardar e abrir a meio de uma erupção, com cinza no céu, dá a mesma história, e olhar não muda nada', () => {
  const w = new World(5, true, 2); w.climate = { force: 0.6, years: 0, told: false }; w.irrigate(); w.warm(); w.crack(); w.pasture(); w.crowd(); w.ignite(); run(w, 600); let v: Crater | null; do v = w.craters!.open(w); while (v && v.sea); w.craters!.wake(w, v!, GREAT * 2);
  for (const n of [BEAT * 3 + 20, PULSE, 2 * DAY + 7, 3601 - (w.tick % 3600)]) { run(w, n); const b = copy(w); assert.equal(print(b), print(w)); for (let i = 0; i < 900; i++) { w.step(); b.step(); encodeCraters(b); b.inspect(b.creatures[0]!.id); b.events.length = w.events.length = 0; } assert.equal(print(b), print(w)); }
});
test('ao longo dos séculos: poucos vulcões, sonos muito diferentes, e grandes cinzas raras', () => {
  let great = 0, woke = 0, died = 0; const slept: number[] = []; for (const seed of [21, 22]) { const w = new World(seed, false); w.crack(); w.trees = []; for (const e of ages(w, 500 * YEAR)) { if (e.type === 'grande cinza') great++; if (e.type === 'vulcão acorda') { woke++; slept.push(+e.data.ha! / YEAR); } if (e.type === 'vulcão morre') died++; } }
  assert.ok(great <= 8, `${great}`); assert.ok(woke > 20 && woke < 400, `${woke}`); assert.ok(died > 4); assert.ok(Math.min(...slept) < 5 && Math.max(...slept) > 60);
});
test('cada acontecimento tem a sua notícia, sem buracos', () => {
  const base = { vulcao: 'Tição', onde: 'em Tamareira', x: 10, y: 10, vez: 3, ha: 40 * YEAR, forca: 9, mortos: 12, vezes: 4, durou: 90 * YEAR, tapa: 70, vivos: 300, antes: 400 };
  for (const type of ['vulcão nasce', 'vulcão acorda', 'vulcão sossega', 'vulcão morre', 'terra de fogo', 'grande cinza', 'sol voltou']) for (const mar of [0, 1]) for (const lago of [0, 1]) { const n = narrate({ tick: 5, type, data: { ...base, mar, lago } })!; assert.ok(n.title && n.text.length > 25, type); assert.doesNotMatch(n.title + n.text, /undefined|NaN|null/); }
  assert.match(narrate({ tick: 5, type: 'vulcão acorda', data: { ...base, mar: 0 } })!.title, /ao fim de 40 anos/);
});
test('todas as casas ficam dentro do mapa', () => { const { w, c, v } = vent(); v.x = 6; v.y = TH - 7; c.wake(w, v, 60); while (v.left) ages(w, BEAT); for (const i of [...c.laid.keys(), ...c.hot.keys()]) assert.ok(i >= 0 && i < TW * TH); });
test('num mundo sem terra nenhuma são os vulcões que fazem as ilhas: de vários tamanhos, com mar baixo à volta, rios e sítio para árvores', () => {
  const w = new World(31, false, 2); w.spontaneous = false; w.trees = []; const floor = w.terrain.elevation.map((v, i) => 0.12 + 0.08 * v + 0.01 * Math.sin(i)); w.mould(); w.geo!.root = floor; w.reland(floor.slice()); assert.equal(w.terrain.land.length, 0); assert.equal(w.terrain.shallow.length, 0);
  w.crack(); const news = ages(w, 400 * YEAR), c = w.craters!, isles = w.waters!; assert.ok(isles); assert.ok(news.filter((e) => e.type === 'terra de fogo').length >= 2); assert.ok(news.every((e) => { const n = narrate(e); return !n || !/undefined|NaN/.test(n.title + n.text); }));
  // As ilhas, contadas por terra seguida.
  const e = w.terrain.elevation, seen = new Set<number>(), sizes: number[] = []; for (let i = 0; i < e.length; i++) { if (e[i]! <= w.sea || seen.has(i)) continue; const l = [i]; seen.add(i); for (const j of l) for (const k of [j - 1, j + 1, j - TW, j + TW]) if (e[k]! > w.sea && !seen.has(k)) { seen.add(k); l.push(k); } sizes.push(l.length); } sizes.sort((a, b) => b - a);
  assert.ok(sizes[0]! > 300, `${sizes}`); assert.ok(w.terrain.shallow.length > 200, `${w.terrain.shallow.length}`); assert.ok(w.now!.fresh.some((f) => f === 1)); assert.ok(c.all.some((v) => v.reach > 9));
  for (let k = 0; k < 40; k++) w['sproutAnywhere'](); assert.ok(w.trees.length > 5, `${w.trees.length}`); assert.equal(print(copy(w)), print(w));
});
