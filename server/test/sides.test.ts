import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { test } from 'node:test';
import { SEASON, TH, TW, W, YEAR } from '../src/engine/config.ts';
import { F } from '../src/engine/flora.ts';
import { G, randomGenome, type Genome } from '../src/engine/genome.ts';
import { Rng } from '../src/engine/rng.ts';
import { makeTide, pieces, unbroken } from '../src/engine/tide.ts';
import { CLIMATE, World } from '../src/engine/world.ts';
import { banks, division, ENOUGH, measureSides, sidesOf, UNMEASURED } from '../src/sides.ts';
import { STAT_EVERY, Store } from '../src/store.ts';

const cold = (w: World) => { w.climate = { force: CLIMATE, years: 0, told: false }; return w; };
/** Uma ilha com clima, mar e árvores com clima e época. */
const full = (seed = 561) => cold(new World(seed, true, 2, true));
/** Troca os bichos por estes, uns a oeste e outros a leste. */
function people(w: World, west: Genome[], east: Genome[]): World {
  w.creatures.length = 0; w.byId.clear();
  for (const [v, x] of [[west, 200], [east, W - 200]] as const) for (const g of v) { const c = w.spawn(g.slice(), x, 700, null, 50); c.genome.set(g); }
  return w;
}
const some = (n: number, like?: Genome) => { const rng = new Rng(9), out: Genome[] = []; for (let i = 0; i < n; i++) { const g = randomGenome(rng); if (like) for (let k = 0; k < g.length; k++) g[k] = like[k]! + (g[k]! - like[k]!) * 0.05; g[G.aqua] = 0.1; out.push(g); } return out; };

test('medir não muda o futuro da ilha', () => {
  // Uma ilha é medida a toda a hora e a outra nunca: têm de acabar iguais em tudo, incluindo os dois dados.
  const a = full(), b = full(); let seen = 0;
  for (let i = 1; i <= 2 * SEASON; i++) {
    a.step(); b.step(); assert.equal(a.events.length, b.events.length); a.events.length = b.events.length = 0;
    if (i % 100) continue;
    const before = JSON.stringify(b.save()), m = measureSides(b); sidesOf(b); assert.equal(JSON.stringify(b.save()), before); if (m.lados !== null && m.pedacos !== null && m.climaOeste !== null) seen++;
  }
  assert.ok(seen > 30, String(seen)); assert.deepEqual(b.save(), a.save()); assert.equal(b.treesRev, a.treesRev);
});
test('o mesmo instante dá sempre a mesma medida, mesmo depois de guardar e voltar', () => {
  const w = full(); for (let i = 0; i < 500; i++) { w.step(); w.events.length = 0; }
  const m = measureSides(w); assert.deepEqual(measureSides(w), m); assert.deepEqual(measureSides(World.load(JSON.parse(JSON.stringify(w.save())))), m);
});
test('mede-se uma vez por estação e repete-se até à seguinte', () => {
  const w = people(full(), some(30), some(30)); w.tick = SEASON; const m = sidesOf(w); assert.notEqual(m.lados, null); w.creatures.length = 0; w.tick = 2 * SEASON - 1; assert.equal(sidesOf(w), m);
  w.tick = 2 * SEASON; assert.equal(sidesOf(w).lados, null);
});
test('lados iguais dão perto de zero, lados opostos muito, e bichos todos iguais nada', () => {
  const [a, b] = some(2) as [Genome, Genome]; b[G.size] = 0.9; a[G.size] = 0.1;
  const same = measureSides(people(cold(new World(3)), some(30), some(30))), apart = measureSides(people(cold(new World(3)), some(30, a), some(30, b)));
  assert.ok(Math.abs(same.lados!) <= 5, String(same.lados)); assert.ok(apart.lados! > 80, String(apart.lados)); assert.ok(apart.tamLeste! - apart.tamOeste! > 60);
  assert.equal(measureSides(people(cold(new World(3)), Array(20).fill(a), Array(20).fill(a))).lados, null);
});
test('se faltam bichos de um lado fica em branco, e nunca a zero', () => {
  const m = measureSides(people(cold(new World(3)), some(30), some(ENOUGH - 1))); assert.equal(m.lados, null); assert.equal(m.tamLeste, null); assert.notEqual(m.tamOeste, null);
  // Quem vive na água não conta para lado nenhum.
  const w = people(cold(new World(3)), some(30), some(30)); for (const c of w.creatures) c.genome[G.aqua] = 0.9; assert.deepEqual(measureSides(w), UNMEASURED);
  assert.equal(division([], [], new Rng(1)), null);
});
test('só se mede o que a ilha tem', () => {
  assert.deepEqual(measureSides(new World(3, true, 2)), UNMEASURED);
  const c = measureSides(people(cold(new World(3)), some(30), some(30))); assert.notEqual(c.lados, null); assert.equal(c.pedacos, null); assert.equal(c.climaOeste, null);
  assert.equal(measureSides(cold(new World(3, true, 1))).climaOeste, null);
  const s = measureSides(people(new World(561, true, false, true), some(30), some(30))); assert.equal(s.lados, null); assert.equal(s.tamOeste, null);
  assert.deepEqual(measureSides(new World(561, true, false, unbroken(561))), UNMEASURED);
});
test('o clima das árvores é a média de cada metade', () => {
  const w = full(); for (const t of w.trees) { const g = [...t.genes!]; g[F.clime] = t.x < W / 2 ? 0.2 : 0.7; t.genes = g; }
  const m = measureSides(w); assert.equal(m.climaOeste, 20); assert.equal(m.climaLeste, 70);
});
test('cada pedaço grande de terra fica inteiro do seu lado do mar', () => {
  const { tide, terrain: { elevation } } = makeTide(561), side = banks(elevation, tide.top), [a, b] = pieces(elevation, tide.top);
  assert.equal(side.length, TW * TH); assert.ok(a!.every((t) => side[t] === 0)); assert.ok(b!.every((t) => side[t] === 1));
});
test('uma base antiga abre, continua e fica em branco no passado', () => {
  const dir = mkdtempSync(join(tmpdir(), 'bananal-')), path = join(dir, 'velha.db');
  try {
    // A primeira tabela que houve, e a de antes de se medirem os lados.
    for (const more of ['', ', skill INTEGER, polpa INTEGER, casca INTEGER, raiz INTEGER']) {
      const old = new DatabaseSync(path); old.exec(`DROP TABLE IF EXISTS stats; CREATE TABLE stats(tick INTEGER PRIMARY KEY, pop INTEGER, species INTEGER, carn INTEGER, swim INTEGER, food INTEGER, trees INTEGER, gen INTEGER${more})`);
      for (let i = 1; i <= 50; i++) old.prepare('INSERT INTO stats(tick, pop, species, carn, swim, food, trees, gen) VALUES(?, ?, 3, 4, 5, 6, 7, 8)').run(i * STAT_EVERY, i);
      old.close();
      const s = new Store(path), w = people(full(), some(30), some(30)); w.tick = 51 * STAT_EVERY;
      assert.equal(s.stats().length, 50); assert.ok(s.stats().every((r) => r.pop > 0 && r.lados === null && r.tamOeste === null && r.climaLeste === null));
      s.stat({ tick: w.tick, pop: 51, species: 1, carn: 0, swim: 0, food: 0, trees: 0, gen: 0, skill: null, muta: null, polpa: null, casca: null, raiz: null, neuronios: null, ...sidesOf(w) }); s.close();
      const again = new Store(path), r = again.stats(); assert.equal(r.length, 51); assert.deepEqual({ ...r.at(-1)!, ...sidesOf(w) }, { ...r.at(-1)! }); assert.notEqual(r.at(-1)!.lados, null);
      assert.equal(again.statsIn(0, YEAR * 9).length, 51); again.close();
    }
  } finally { rmSync(dir, { recursive: true }); }
});
