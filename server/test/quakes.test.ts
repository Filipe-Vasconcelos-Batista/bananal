import assert from 'node:assert/strict';
import { test } from 'node:test';
// O tamanho e a terra leem-se ao abrir config.ts: têm de estar escritos antes.
process.env.MUNDO = '1'; process.env.TERRA = '';
const { DAY, SEASON, TH, TILE, TW, YEAR } = await import('../src/engine/config.ts');
const { STAGES } = await import('../src/engine/geography.ts');
const { gives, HOLE, paceOf, PASSES, patchesOf, Quakes, ROARS, shakes, SPENT } = await import('../src/engine/quakes.ts');
const { World } = await import('../src/engine/world.ts');
const { G } = await import('../src/engine/genome.ts');
const { asked, welcome } = await import('../src/newcomers.ts');
const { narrate } = await import('../src/chronicle.ts');
const { encodeSeams, encodeTremor } = await import('../src/frame.ts');
type W = InstanceType<typeof World>;
const print = (w: W): string => JSON.stringify(w.save()), run = (w: W, n: number): W => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } return w; };
const at = (i: number) => ({ x: (i % TW + 0.5) * TILE, y: (Math.floor(i / TW) + 0.5) * TILE });
const born = (seed = 12): W => { const w = new World(seed, true, 2); w.pasture(); w.burrow(); w.hark(); w.shatter(); w.tremble(); return w; };
/** Um mundo já com gente, e um troço posto onde se quiser. Não treme sozinho. */
function stage(tiles: (w: W) => number[], lifts = 0): { w: W; q: InstanceType<typeof Quakes>; shock: (force: number) => ReturnType<W['events']['splice']> } {
  const w = run(born(), 300), q = w.quakes!; q.tough.fill(1e9); q.patches[0]!.tiles = tiles(w); q.patches[0]!.lifts = lifts; return { w, q, shock: (force) => { w.events.length = 0; q.strike(w, [[0, force]]); return w.events.splice(0); } };
}
const inland = (w: W): number[] => { const e = w.terrain.elevation, i = w.terrain.land.reduce((b, k) => k % TW > 6 && k % TW < TW - 12 && e[k]! > e[b]! ? k : b); return Array.from({ length: 6 }, (_, k) => i + k); };

test('cada troço tem casas da borda, vizinhos que também o têm a ele, e afastar junta pouco', () => {
  const p = patchesOf(5); assert.ok(p.length > 10); p.forEach((a, k) => { assert.ok(a.tiles.length >= 6 && a.pace >= 0); for (const j of a.beside) assert.ok(j !== k && p[j]!.beside.includes(k)); });
  assert.equal(paceOf({ closing: 1, sliding: 0 }), paceOf({ closing: 0, sliding: 1 })); assert.ok(paceOf({ closing: -1, sliding: 0 }) < paceOf({ closing: 1, sliding: 0 }) / 3);
});
test('um troço só cede quando a tensão passa a resistência, volta a zero, e passa parte aos do lado', () => {
  const q = new Quakes(5), k = q.patches.findIndex((p) => p.beside.length === 2), [a, b] = q.patches[k]!.beside as [number, number]; q.load.fill(0); q.tough.fill(100); assert.deepEqual(q.strain(), []); assert.ok(Math.abs(q.load[k]! - q.patches[k]!.pace) < 1e-12);
  q.load.fill(0); q.load[k] = 100; const [[who, much]] = q.strain() as [[number, number]]; assert.equal(who, k); assert.ok(much >= 100); assert.equal(q.load[k], 0); assert.notEqual(q.tough[k], 100); for (const j of [a, b]) assert.ok(Math.abs(q.load[j]! - q.patches[j]!.pace - much * PASSES / 2) < 1e-9);
  q.load.fill(0); q.tough.fill(100); q.load[k] = 100; q.load[a] = 80; const chain = q.strain(); assert.deepEqual(chain.map(([j]) => j).sort(), [k, a].sort()); assert.equal(new Set(chain.map(([j]) => j)).size, chain.length);
});
test('há muitos pequenos e poucos grandes, e ninguém lhes marcou a data', () => {
  const all: number[] = []; for (const seed of [1, 2, 3]) { const q = new Quakes(seed); for (let d = 0; d < 1500 * YEAR / DAY; d++) { const b = q.strain(); if (b.length) all.push(b.reduce((s, [, v]) => s + v, 0)); } }
  const n = [1, 2, 4, 8, 16].map((f) => all.filter((v) => v >= f && v < 2 * f).length); assert.ok(n[1]! > n[3]! * 2 && n[3]! > n[4]! * 1.5, n.join(' ')); assert.ok(n[4]! > 0); const sorted = all.sort((a, b) => a - b); assert.ok(sorted.at(-1)! > 8 * sorted[sorted.length >> 1]!);
});
test('o abanão perde-se com a distância', () => { assert.equal(shakes(2, 0), 2); assert.ok(shakes(2, 5) > shakes(2, 6)); assert.equal(gives(HOLE, HOLE[0]), 0); assert.ok(gives(HOLE, 99) < 1); });

test('desligada não se guarda nada, e ligá-la não gasta a sorte da ilha', () => {
  const w = run(new World(12), 1500); assert.doesNotMatch(print(w), /quakes|terramoto/); assert.equal(encodeTremor(w), null); assert.equal(encodeSeams(w), null); assert.throws(() => new World(12).tremble(), /placas/);
  const a = born(), b = new World(12, true, 2); b.pasture(); b.burrow(); b.hark(); b.shatter(); b.mould(); assert.deepEqual(a.rng.s, b.rng.s); a.quakes!.tough.fill(1e9); run(a, 3700); run(b, 3700); const { quakes, ...rest } = a.save(); assert.ok(quakes); assert.equal(JSON.stringify(rest).replace(/,"terramoto":0/g, ''), print(b));
});
test('guardar e carregar dá o mesmo futuro, mesmo com o chão ainda a ouvir-se', () => {
  const w = born(); run(w, 900); w.quakes!.load.fill(0.9); w.quakes!.tough.fill(1); let hit = 0; const again = (n: number) => { const c = World.load(JSON.parse(print(w))); assert.equal(print(c), print(w)); run(w, n); run(c, n); assert.equal(print(c), print(w)); };
  for (let i = 0; i < 12 * DAY && !hit; i++) { run(w, 1); if (w.quakes!.last?.at === w.tick) hit = w.tick; if (i % DAY === 0) w.quakes!.load.fill(0.9999); } assert.ok(hit); again(ROARS + 40); run(w, SEASON - w.tick % SEASON - 1); again(1); again(STAGES + 2 * DAY);
});
test('uma toca desaba com quem lá está, e quem morre conta como morto no terramoto', () => {
  const { w, shock } = stage(inland), b = w.burrows!, home = w.quakes!.patches[0]!.tiles[2]!; let dead = 0, hurt = 0, kept = 0;
  for (let k = 0; k < 40; k++) {
    const h = { id: b.next++, at: home, ...at(home), born: w.tick, used: w.tick, n: 0 }; if (!b.holes.some((x) => x.at === home)) { b.holes.push(h); w['holeAt'].set(home, h); } const c = w.creatures.find((x) => !x.den && x.health > 0)!; if (!c) break; Object.assign(c, at(home), { health: 1 }); w['enterHole'](c, b.holes.find((x) => x.at === home)!);
    w.tick++; shock(4); if (b.holes.some((x) => x.at === home)) { kept++; w['leaveHole'](c); continue; } assert.equal(c.den, 0); assert.equal(c.hid, 0); if (c.health <= 0) dead++; else { assert.ok(c.health < 1); hurt++; } c.x = c.y = TILE;
  }
  // Alguma encosta ali ao pé também pode ter apanhado alguém.
  const all = w.creatures.filter((c) => c.health <= 0).length; assert.ok(dead && hurt && all >= dead, `${dead} mortos, ${hurt} feridos, ${kept} de pé`); w['bury'](); assert.equal(w.year.terramoto, all); assert.ok(w.creatures.every((c) => !c.den || b.holes.some((h) => h.id === c.den)));
});
test('as árvores tombam mais ao pé, e sem partir nada quando é só para ouvir', () => {
  const { w, q, shock } = stage((w) => Array.from({ length: 3 }, (_, k) => Math.floor(w.trees[0]!.y / TILE) * TW + Math.floor(w.trees[0]!.x / TILE) + k)); q.harmless = true; const all = w.trees.length, e = w.terrain.elevation; assert.equal(shock(30).length, 0); assert.equal(w.trees.length, all); assert.equal(w.terrain.elevation, e); assert.equal(q.last!.at, w.tick);
  q.harmless = false; w.tick++; const news = shock(12); assert.ok(w.trees.length < all && w.trees.length > 0); assert.equal(news[0]!.type, 'terramoto'); assert.equal(news[0]!.data.arvores !== 0, true);
});
test('ouve-se durante uns instantes, do lado de onde vem, e não se diz o que é', () => {
  const { w, q, shock } = stage(inland), i = q.patches[0]!.tiles[0]!, { x, y } = at(i); q.harmless = true; assert.equal(q.roar(w.tick, x - 100, y), null); shock(5); const [much, dx, dy] = q.roar(w.tick, x - 100, y)!; assert.ok(much > 0 && dx > Math.abs(dy)); assert.ok(q.roar(w.tick, x - 300, y)![0] < much); assert.equal(q.roar(w.tick + ROARS, x - 100, y), null);
  const c = w.creatures[0]!; Object.assign(c, { x: x - 100, y, a: 0 }); w.creatures = [c]; w.noise!.gather(w); w.noise!.listen(w, c); assert.ok(w.noise!.heard[0] > 0.5 && w.noise!.heard[2] > 0.4); w.tick += ROARS; w.noise!.listen(w, c); assert.equal(w.noise!.heard[0], 0);
});
test('numa encosta a terra desce para a casa ao lado, não se perde nenhuma, e se tapar um rio nasce um lago', () => {
  const y0 = 37, { w, q, shock } = stage(() => [y0 * TW + 50, y0 * TW + 51]), e = new Float32Array(TW * TH).fill(0.1);
  // Um vale estreito que desce para oeste, com paredes a pique dos dois lados.
  for (let y = 12; y < 63; y++) for (let x = 10; x < 110; x++) e[y * TW + x] = y === y0 ? 0.4 + x * 0.0008 : 0.6 + Math.abs(y - y0) * 0.002; w.trees = []; w.reland(e); const was = w.waters!.fresh, before = w.terrain.elevation.reduce((a, v) => a + v, 0); assert.ok(was[y0 * TW + 50] === 1); assert.ok(!was.includes(2));
  const news = shock(3), now = w.terrain.elevation; assert.ok(Math.abs(now.reduce((a, v) => a + v, 0) - before) < 0.01); assert.ok(now[y0 * TW + 50]! > e[y0 * TW + 50]!); assert.ok(w.waters!.fresh.includes(2)); assert.ok(q.last); const lake = news.find((n) => n.type === 'barragem'); assert.ok(lake && +lake.data.casas! >= 5); assert.match(narrate(lake)!.text, /lago novo/);
});
test('a onda perde altura, entra só na terra baixa, e volta pelo caminho por onde veio', () => {
  const e = new Float32Array(TW * TH).fill(0.1); for (let y = 0; y < TH; y++) for (let x = 60; x < TW; x++) e[y * TW + x] = 0.365 + (x - 60) * 0.004; const y = 30 * TW, { deep, from } = Quakes.spread(e, 0.36, (i) => e[i]! <= 0.36, [y + 40], 0.06);
  assert.ok(deep[y + 60]! > deep[y + 62]! && deep[y + 62]! > 0); assert.equal(deep[y + 75], 0); assert.equal(deep[y + 50], 0); let i = y + 62, n = 0; while (from[i]! >= 0 && n++ < 200) i = from[i]!; assert.equal(i, y + 40); assert.ok(SPENT > 0);
});
test('a onda leva quem está na costa e não voa, menos a quem sabe nadar, e a fruta do chão', () => {
  // Uma praia direita, para não haver derrocadas pelo meio.
  const y0 = 30 * TW, { w, q, shock } = stage(() => [y0 + 44, y0 + 45, y0 + 46], 1), shore = y0 + 60, e = new Float32Array(TW * TH).fill(0.1); for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) e[y * TW + x] = Math.max(0.1, 0.365 + (x - 60) * (x < 60 ? 0.01 : 0.004)); w.reland(e); const [a, b] = w.creatures.filter((c) => c.health > 0) as [W['creatures'][0], W['creatures'][0]]; a.genome[G.aqua] = 0; b.genome[G.aqua] = 1; w.creatures = [a, b]; Object.assign(a, at(shore), { health: 1 }); Object.assign(b, at(shore), { health: 1 });
  w.trees = []; w['addFood'](1, at(shore).x, at(shore).y, 1, w.tick - 900); const fruit = w.nf - 1; const news = shock(40).find((e) => e.type === 'onda')!; assert.ok(news); assert.ok(q.last!.wave > 0); assert.equal(news.data.levados, 2); assert.ok(w.terrain.elevation[w.tileOf(a)]! <= w.sea); assert.ok(a.health < b.health); assert.equal(b.health, 1); assert.equal(w.fk[fruit], 0); assert.match(narrate({ ...news, tick: w.tick })!.text, /Apanhou 2 bichos/);
  // Em terra, ou com placas que só roçam, não há onda.
  q.patches[0]!.lifts = 0; w.tick++; assert.ok(!shock(40).some((e) => e.type === 'onda'));
});
test('as notícias não têm buracos, e um mundo antigo pode recebê-los', () => {
  const base = { forca: 5, grande: 0, ha: 0, mar: 0, mortos: 0, tocas: 0, arvores: 0, derrocadas: 0, onde: 'em Canela', x: 1, y: 1 };
  for (const type of ['terramoto', 'onda', 'barragem']) for (const more of [{}, { grande: 1 }, { grande: 1, ha: 90 * YEAR, mar: 1, mortos: 12 }, { mortos: 1, tocas: 1, arvores: 1, derrocadas: 1 }, { tocas: 3, arvores: 4 }]) { const n = narrate({ tick: 5, type, data: { ...base, casas: 40, levados: more.mortos ?? 0, ...more } })!; assert.ok(n.title && n.text); assert.doesNotMatch(n.title + n.text, /undefined|NaN|null|false| {2}|—|\.\./); }
  assert.match(narrate({ tick: 5, type: 'morte', data: { nome: 'Ana', causa: 'terramoto', idade: 9, filhos: 0 } })!.text, /terramoto/);
  const w = new World(12, true, 2); assert.deepEqual(welcome(w, asked('x:sismos', 'x')), ['sismos']); assert.deepEqual(welcome(w, ['sismos']), []); assert.equal(encodeSeams(w)!.length > 0, true); assert.match(narrate(w.events.at(-1)!)!.text, /placas/);
});
