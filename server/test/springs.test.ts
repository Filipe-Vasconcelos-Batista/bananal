import assert from 'node:assert/strict';
import { test } from 'node:test';
import { narrate } from '../src/chronicle.ts';
import { DAY, TILE, TW, YEAR } from '../src/engine/config.ts';
import { makeSprings, BROOD, GARDEN, HATCHES, meetings, pairOf, TRYING, WELLS } from '../src/engine/springs.ts';
import { makeTerrain, tileAt } from '../src/engine/terrain.ts';
import { World, type WorldEvent } from '../src/engine/world.ts';

const run = (w: World, n: number) => { const all: WorldEvent[] = []; for (let i = 0; i < n; i++) { w.step(); all.push(...w.events); w.events.length = 0; } return all; };
const tiles = (a: number, b: number) => Math.hypot(a % TW - b % TW, Math.floor(a / TW) - Math.floor(b / TW)), at = (t: number): [number, number] => [(t % TW + 0.5) * TILE, (Math.floor(t / TW) + 0.5) * TILE];
const world = (seed: number, bare = true) => { const w = new World(seed, true, 2); w.spring(bare); w.well(); return w; };
/** Quatro bichos, um de cada fonte, longe uns dos outros, num mundo onde já ninguém nasce do nada por si. */
const four = (w: World) => { const f = w.springs!; run(w, 1); for (const x of f.wells) x.left = 0; w.creatures.length = 0; w.byId.clear(); return f.wells.map((x, k) => { const c = w.spawn(x.eve!, ...at(x.at), null, 60); c.well = k + 1; return c; }); };
const look = (w: World) => { w.events.length = 0; w['lookAtLines'](w.springs!); const all = [...w.events]; w.events.length = 0; return all; };

test('as fontes são da semente, no mar baixo, com nomes diferentes e longe umas das outras', () => {
  for (const seed of [3, 1611, 77]) {
    const t = makeTerrain(seed), f = makeSprings(seed, t.shallow, t.elevation, []); assert.deepEqual(makeSprings(seed, t.shallow, t.elevation, []), f); assert.equal(f.wells.length, WELLS); assert.equal(new Set(f.wells.map((x) => x.name)).size, WELLS);
    for (const [i, a] of f.wells.entries()) { assert.ok(t.shallow.includes(a.at)); for (const b of f.wells.slice(i + 1)) assert.ok(tiles(a.at, b.at) > 25, `${seed}: ${tiles(a.at, b.at)}`); }
  }
  // Num mundo de ilhas, cada uma tem a sua.
  const t = makeTerrain(3), isles = [0, 1, 2, 3, 4, 5].map((k) => ({ x: 400 + k % 3 * 800, y: 375 + Math.floor(k / 3) * 750, name: `${k}` })), f = makeSprings(3, t.shallow, t.elevation, isles); assert.equal(f.wells.length, 6);
});
test('nasce-se só ao pé das fontes, cada uma com o seu antepassado, e as crias são da linha da mãe', () => {
  const w = world(1343), seen = new Set<number>(); let kids = 0;
  for (let i = 0; i < 4000; i++) { run(w, 1); for (const c of w.creatures) if (!seen.has(c.id)) { seen.add(c.id); assert.ok(c.well >= 1 && c.well <= WELLS); if (c.parent) { kids++; const m = w.byId.get(c.parent); if (m) assert.equal(c.well, m.well); } else assert.ok(tiles(tileAt(c.x, c.y), w.springs!.wells[c.well - 1]!.at) <= HATCHES + 1); } }
  const { wells } = w.springs!; assert.ok(kids); assert.ok(wells.every((x) => x.eve && x.tries >= 1 && x.left <= BROOD)); assert.equal(new Set(wells.map((x) => x.kin)).size, WELLS, 'uma espécie por fonte');
});
test('as algas começam só junto às fontes, e enchem o mar casa a casa', () => {
  const w = world(1343); w.spontaneous = false; const b = w.brine!, on = w.shoalNow(), sea = [...on].flatMap((v, i) => v ? [i] : []), count = () => sea.filter((i) => b.algae[i]! > 0).length, first = count();
  assert.ok(first > 100 && first < sea.length * 0.4, `${first} de ${sea.length}`); assert.ok(sea.every((i) => !b.algae[i] || w.springs!.wells.some((x) => tiles(x.at, i) <= GARDEN)));
  for (let i = 0; i < w.nf; i++) if (w.fk[i] === 2) assert.ok(b.algae[tileAt(w.fx[i]!, w.fy[i]!)]); run(w, YEAR); assert.ok(count() > first * 1.1); assert.ok(count() < sea.length, 'demora');
  for (let i = 0; i < w.nf; i++) if (w.fk[i] === 2) assert.ok(b.algae[tileAt(w.fx[i]!, w.fy[i]!)]);
});
test('uma fonte só tenta outra vez nos primeiros anos, e nunca com alguém ali ao pé', () => {
  const w = world(3), all = four(w), [, , , d] = all, f = w.springs!, x = f.wells[3]!; look(w); assert.equal(x.alive, 1); const drop = () => { w.creatures = w.creatures.filter((c) => c !== d); };
  drop(); const [a] = all; [a!.x, a!.y] = at(x.at); look(w); assert.equal(x.tries, 1, 'há gente ao pé'); [a!.x, a!.y] = at(f.wells[0]!.at); look(w); assert.equal(x.tries, 2); assert.equal(x.left, BROOD);
  x.left = 0; w.tick = TRYING * YEAR; look(w); look(w); assert.equal(x.tries, 2, 'calou-se'); assert.equal(x.left, 0);
  // Só se não ficar ninguém é que tudo recomeça.
  w.creatures.length = 0; assert.ok(look(w).some((e) => e.type === 'recomeço')); assert.equal(f.since, w.tick); assert.ok(f.wells.every((v) => v.left === BROOD));
});
test('é notícia quando duas linhas se encontram, quando uma acaba e quando só resta uma', () => {
  const w = world(3), all = four(w), f = w.springs!; assert.deepEqual(look(w).map((e) => e.type), []); [all[1]!.x, all[1]!.y] = [all[0]!.x, all[0]!.y]; assert.equal(meetings(w.creatures).size, 1); assert.deepEqual([...meetings(w.creatures).keys()], [pairOf(1, 2)]);
  assert.deepEqual(look(w).map((e) => e.type), ['linhas encontram-se']); assert.deepEqual(look(w), []); w.tick = TRYING * YEAR; for (const x of f.wells) x.peak = 50;
  w.creatures = w.creatures.slice(0, 2); assert.deepEqual(look(w).map((e) => e.type), ['linha acaba', 'linha acaba']); w.creatures = w.creatures.slice(0, 1); const last = look(w); assert.deepEqual(last.map((e) => e.type), ['linha acaba', 'só uma linha']); assert.equal(last[1]!.data.fonte, f.wells[0]!.name); assert.deepEqual(look(w), []);
});
test('a crónica conta-o, e nenhum texto fica por preencher', () => {
  const w = world(3), start = w.events.find((e) => e.type === 'fontes')!; assert.ok(narrate(start)!.text.includes(w.springs!.wells[2]!.name));
  for (const [type, data] of [['fontes', start.data], ['linhas encontram-se', { id: 1, a: 'Ana', b: 'Rui', fonteA: 'Fonte Morna', fonteB: 'Fonte Clara', primeira: 1, onde: 'no norte' }], ['linhas encontram-se', { id: 1, a: 'Ana', b: 'Rui', fonteA: 'Fonte Morna', fonteB: 'Fonte Clara', primeira: 0, onde: 'no norte' }], ...[0, 1, 3].map((restam) => ['linha acaba', { fonte: 'Fonte Morna', ha: 3 * YEAR, pico: 40, restam }] as const), ['só uma linha', { fonte: 'Fonte Morna', vivos: 90, de: 4, ha: 20 * YEAR }], ['recomeço', { quantas: 4 }]] as const) for (const big of [false, true]) { const n = narrate({ tick: 9, type, data }, big)!; assert.ok(n, type); assert.doesNotMatch(n.title + n.text, /undefined|NaN|null/); }
});
test('guardar ou observar a meio não muda o futuro, e sem a regra não fica rasto', () => {
  const w = world(12); run(w, 5000); const b = World.load(JSON.parse(JSON.stringify(w.save()))); assert.deepEqual(b.save(), w.save()); for (let i = 0; i < 2 * DAY; i++) { w.step(); b.step(); assert.deepEqual(b.events, w.events); w.events.length = b.events.length = 0; if (i % 50 === 0) for (const c of b.creatures.slice(0, 5)) b.inspect(c.id); } assert.deepEqual(b.save(), w.save());
  const plain = new World(12); plain.spring(); run(plain, 300); const s = plain.save(); assert.ok(!('springs' in s)); assert.ok(s.creatures.every((c) => !('well' in c)));
});
