import assert from 'node:assert/strict';
import { test } from 'node:test';
import { narrate } from '../src/chronicle.ts';
import { BANANA, DEEP, SEA, SEASON, TILE, TW, YEAR } from '../src/engine/config.ts';
import { G } from '../src/engine/genome.ts';
import { tileAt } from '../src/engine/terrain.ts';
import { DRY, makeTide, PERIOD, PIECE, pieces, seaAt, unbroken } from '../src/engine/tide.ts';
import { World, type WorldEvent } from '../src/engine/world.ts';

const run = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } return w; };
const copy = (w: World) => World.load(JSON.parse(JSON.stringify(w.save())));
/** Um ciclo inteiro sem gastar tempo a viver: só os degraus do mar. */
function cycle(w: World, each?: () => void): WorldEvent[] {
  const told: WorldEvent[] = [];
  for (let s = 1; s <= 2 * PERIOD * 4; s++) { w.tick = s * SEASON; w['moveSea'](w.tide!); told.push(...w.events); w.events.length = 0; each?.(); }
  return told;
}

test('sem maré, a ilha guarda-se como dantes e o mar não se mexe', () => {
  const w = new World(3); assert.ok(!('tide' in w.save())); assert.equal(w.sea, SEA); assert.equal(copy(w).tide, null);
});
test('guardar e carregar a meio de um ciclo dá o mesmo futuro', () => {
  const a = new World(578, true, false, true), t = a.tide!;
  // Mesmo antes do degrau que parte a ilha, com o mar a subir.
  let s = 1; while (seaAt(t, s * SEASON) < t.split!) s++;
  a.tick = (s - 1) * SEASON; a['moveSea'](t); run(a, 1000); a.events.length = 0;
  const b = copy(a); assert.equal(b.sea, a.sea); assert.deepEqual(b.terrain, a.terrain); assert.ok(a.sea > SEA);
  run(a, SEASON); run(b, SEASON); assert.notEqual(a.tide!.since, null); assert.deepEqual(b.save(), a.save());
  const c = copy(a); assert.deepEqual(c.terrain, a.terrain); run(a, 500); run(c, 500); assert.deepEqual(c.save(), a.save());
});
test('em cada degrau, terra, mar baixo e o que lá está condizem com o nível', () => {
  const w = new World(561, true, false, true), e = w.terrain.elevation, levels = new Set<number>(); let trees = w.trees.length, fell = 0;
  cycle(w, () => {
    levels.add(w.sea); assert.equal(w.sea, seaAt(w.tide, w.tick)); assert.ok(w.sea >= SEA && w.sea <= w.tide!.top);
    const land = new Set(w.terrain.land), shallow = new Set(w.terrain.shallow);
    for (let i = 0; i < e.length; i++) { const v = e[i]!; assert.equal(land.has(i), v > w.sea + 0.01); assert.equal(shallow.has(i), v <= w.sea + 0.01 && v > w.sea - (SEA - DEEP)); }
    for (const t of w.trees) assert.ok(e[tileAt(t.x, t.y)]! > w.sea);
    for (let i = 0; i < w.nf; i++) if (w.fk[i] === BANANA) assert.ok(e[tileAt(w.fx[i]!, w.fy[i]!)]! > w.sea);
    fell += trees - w.trees.length; trees = w.trees.length;
  });
  assert.ok(fell > 0); assert.ok(levels.size > 20); assert.ok(levels.has(SEA)); assert.ok(levels.has(w.tide!.top));
});
test('a terra parte-se e junta-se, cada uma anunciada uma só vez por ciclo, com os anos certos', () => {
  for (const seed of [561, 571, 578]) {
    const w = new World(seed, true, false, true), told = cycle(w); assert.deepEqual(told.map((e) => e.type), ['partida', 'junta', 'partida', 'junta']);
    assert.equal(told[1]!.data.ha, told[1]!.tick - told[0]!.tick);
    const text = narrate(told[1]!)!.text, years = Number(told[1]!.data.ha) / YEAR; assert.ok(text.includes(`${years.toFixed(1).replace('.', ',').replace(',0', '')} anos`), text); assert.match(narrate(told[0]!)!.text, /dois grandes pedaços/);
  }
});
test('partida quer dizer mesmo dois pedaços grandes, sem passagem a pé, e nunca se afoga mais do que o combinado', () => {
  for (const seed of [561, 571, 578]) {
    const { tide: t, terrain: { elevation: e } } = makeTide(seed), all = e.filter((v) => v > SEA).length, high = pieces(e, t.top), [a, b] = high;
    assert.ok(b!.length >= PIECE * all); assert.ok(high.reduce((n, p) => n + p.length, 0) >= DRY * all);
    const together = (sea: number) => pieces(e, sea).some((p) => p.includes(a![0]!) && p.includes(b![0]!));
    assert.ok(!together(t.split!)); assert.ok(together(t.split! - 0.0041)); assert.ok(together(SEA));
  }
  // A mesma semente dá sempre o mesmo terreno, e o da própria ilha se servir.
  assert.deepEqual(makeTide(571).tide, makeTide(571).tide); assert.equal(makeTide(578).tide.ground, 578);
});
test('uma terra que nunca se parte tem mar que se mexe e nada para contar', () => {
  const w = new World(561, true, false, unbroken(561)); assert.equal(w.tide!.split, null); assert.ok(w.tide!.top > SEA + 0.02);
  assert.deepEqual(cycle(w), []);
});
test('quem fica debaixo de água não é tirado de lá: paga o que o motor já cobra a quem não nada', () => {
  const w = new World(561, true, false, true), e = w.terrain.elevation, t = w.terrain.land.find((i) => e[i]! < w.tide!.top)!;
  w.creatures.length = 0; w.byId.clear(); w.nf = 0; w.spontaneous = false;
  const c = w.spawn(new Float32Array(new World(5).creatures[0]?.genome.length ?? 308), (t % TW + 0.5) * TILE, (Math.floor(t / TW) + 0.5) * TILE, null, 1000), spent = () => { w.nf = 0; c.energy = c.emax * 0.5; w['index'](); const was = c.energy; w['live'](c); return was - c.energy; };
  assert.equal(c.genome[G.aqua], 0); const on = spent(), x = c.x, y = c.y;
  w.tick = PERIOD / 2 * YEAR; w['moveSea'](w.tide!); assert.equal(c.x, x); assert.equal(c.y, y); assert.ok(e[tileAt(x, y)]! <= w.sea); assert.ok(Math.abs(spent() - on - 0.03) < 1e-6);
});
