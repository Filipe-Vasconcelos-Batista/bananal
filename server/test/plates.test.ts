import assert from 'node:assert/strict';
import { test } from 'node:test';
// O tamanho e a terra leem-se ao abrir config.ts: têm de estar escritos antes.
process.env.MUNDO = '2'; process.env.TERRA = 'mar';
const { DEEP, SEASON, TH, TW, YEAR } = await import('../src/engine/config.ts');
const { fold, NATURE, pick, platesOf, SHORT, veins } = await import('../src/engine/plates.ts');
const { faults } = await import('../src/engine/craters.ts');
const { ranges, rangeOf } = await import('../src/engine/crust.ts');
const { narrate } = await import('../src/chronicle.ts');
const { World } = await import('../src/engine/world.ts');
const SEEDS = Array.from({ length: 40 }, (_, k) => k + 1);

test('cada casa é de uma placa, e a mesma semente dá sempre as mesmas', () => {
  const a = platesOf(5), copy = JSON.stringify({ p: a.plates, s: a.seams, of: [...a.of] }); platesOf(6); const b = platesOf(5); assert.equal(JSON.stringify({ p: b.plates, s: b.seams, of: [...b.of] }), copy);
  assert.equal(a.of.length, TW * TH); for (const k of a.of) assert.ok(k < a.plates.length);
});
test('as bordas ficam entre as duas placas, por ordem, e há das três maneiras', () => {
  const ways = new Set<string>(); for (const seed of SEEDS) for (const s of platesOf(seed).seams) {
    ways.add(s.way); assert.ok(s.tiles.length >= SHORT); assert.equal(new Set(s.tiles).size, s.tiles.length); const { of } = platesOf(seed);
    for (const i of s.tiles) { const near = new Set([of[i], i % TW + 1 < TW ? of[i + 1] : -1, of[i + TW] ?? -1]); assert.ok(near.has(s.a) && near.has(s.b)); } assert.ok(s.way !== 'choca' || s.closing > 0); assert.ok(s.way !== 'afasta' || s.closing < 0);
  } assert.deepEqual([...ways].sort(), ['afasta', 'choca', 'roça']);
});
test('duas placas que andam uma contra a outra chocam', () => {
  for (const seed of SEEDS) { const { plates, seams } = platesOf(seed); for (const s of seams) { if (s.tiles.length < 40 || Math.abs(s.closing) < 0.5 || s.way === 'roça') continue; const a = plates[s.a]!, b = plates[s.b]!, step = 0.01, d = (t: number) => Math.hypot(a.x + a.vx * t - b.x - b.vx * t, a.y + a.vy * t - b.y - b.vy * t); if (s.sliding < 0.2) assert.equal(d(step) < d(0), s.way === 'choca', `semente ${seed}`); } }
});
test('as serras nascem onde duas placas chocam, e os vulcões não nascem onde só roçam', () => {
  for (const seed of SEEDS) {
    const { seams } = platesOf(seed), hit = new Set(seams.filter((s) => s.way === 'choca').flatMap((s) => s.tiles)), alive = new Set(seams.filter((s) => s.way !== 'roça').flatMap((s) => s.tiles));
    for (let k = 0; k < 6; k++) { const r = rangeOf(seed, k, true); if (hit.size) assert.ok(hit.has(r.y * TW + r.x)); else assert.equal(r.start, Infinity); }
    const lines = veins(seed, faults(seed)); assert.ok(lines.length); for (const v of lines) { assert.ok(v.share > 0 && v.tiles.length); if (v.doze !== 1) for (const i of v.tiles) assert.ok(alive.has(i)); }
  }
  assert.ok(NATURE.choca.doze > 1 && NATURE.afasta.doze < 1);
});
test('sem nenhuma a chocar não há serras, e isso não rebenta nada', () => { assert.ok(ranges(1, 200, true).every((r) => Number.isFinite(r.start))); for (const seed of SEEDS) { const f = fold(seed, 0.999, 0.999); if (f) assert.ok(f.x >= 0 && f.x < TW && f.y >= 0 && f.y < TH && Number.isFinite(f.turn)); } });
test('escolhe-se mais vezes o que pesa mais', () => { assert.equal(pick([1, 0, 3], 0), 0); assert.equal(pick([1, 0, 3], 0.3), 2); assert.equal(pick([1, 0, 3], 0.9999999), 2); });

const born = (): InstanceType<typeof World> => { const w = new World(3, true, 2); w.shatter(); w.crack(); w.rise(); return w; };
test('nasce só mar, com fundos altos e baixos, e o mar que desce mostra terra', () => {
  const w = born(); assert.equal(w.terrain.land.length, 0); assert.ok(w.terrain.shallow.length > 0.05 * TW * TH); assert.ok(w.terrain.elevation.some((e) => e < DEEP));
  w.trees = []; w.spontaneous = false; w.creatures = []; w.tick = 60 * YEAR; for (let k = 0; k < 40; k++) { for (let s = 0; s < 8; s++) { w['reshape'](w.geo!, s); w.tick++; } w.tick += SEASON - 8; } assert.ok(w.terrain.land.length > 0);
  const told = w.events.filter((e) => e.type === 'primeira terra'); assert.equal(told.length, 1); assert.equal(w.sunken, false); const n = narrate(told[0]!)!; assert.doesNotMatch(n.title + n.text, /undefined|NaN/);
});
test('as placas escolhem-se no princípio, guardam-se, e o mundo continua igual depois de carregado', () => {
  const w = born(); assert.throws(() => w.shatter(), /antes das serras/); for (let i = 0; i < 1500; i++) w.step(); const s = JSON.stringify(w.save()), b = World.load(JSON.parse(s)); assert.equal(b.plates, true); assert.deepEqual(b.craters!.veins, w.craters!.veins); assert.equal(JSON.stringify(b.save()), s);
  for (let i = 0; i < 1500; i++) { w.step(); b.step(); } assert.equal(JSON.stringify(b.save()), JSON.stringify(w.save()));
});
test('ninguém nasce num sítio que não existe por não haver terra', () => {
  for (const sea of [false, true]) { const w = born(); if (sea) { w.spring(true); w.well(); } for (let i = 0; i < 2400; i++) { w.step(); w.events.length = 0; } assert.ok(sea || w.creatures.length); for (const c of w.creatures) assert.ok(Number.isFinite(c.x) && Number.isFinite(c.y) && Number.isFinite(c.energy)); for (const t of w.trees) assert.ok(Number.isFinite(t.x)); }
});
test('sem terra o equador conta o mundo todo, e o calor não fica só numa risca', () => { const w = born(); w.tropics(); assert.ok(w.climate!.equator! > 0.9); });
test('enquanto não há terra, a crónica não fala de bananeiras nem de costa', () => {
  for (const tipo of ['seca', 'abundância', 'rigor']) for (let k = 0; k < 6; k++) { const n = narrate({ tick: k * SEASON, type: 'clima', data: { tipo, repetido: 0, ...(k % 2 ? { so_mar: 1 } : { sem_arvores: 1, ...(tipo === 'rigor' && { so_mar: 1 }) }) } })!; assert.doesNotMatch(n.title + n.text, /bananeira|fruta|costa/); }
});
test('o balanço de um ano sem terra não conta o que lá não aconteceu', () => {
  const data = { ano: 3, fome: 5, predacao: 1, velhice: 0, nasceram: 9, total: 20, especies: 2, dominante: 'Moraphila caecus', dominantes: 12, arvores: 0, erva: 0, folhas: 0, noite: 50, fundo: 5, tocas: 0, territorios: 0, terra: 0, guardados: 0, seus: 0, alheios: 0, rebentos: 0, mato: 0 };
  for (let k = 1; k < 4; k++) { const { text } = narrate({ tick: k * YEAR, type: 'ano', data })!; assert.doesNotMatch(text, /bananeiras|erva|toca|mato|enterrou/i); assert.match(text, /Em terra firme não há ninguém/); assert.match(narrate({ tick: k * YEAR, type: 'ano', data: { ...data, arvores: 2, terra: 4 } })!.text, /4% dos bichos/); }
});
