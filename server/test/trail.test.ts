import assert from 'node:assert/strict';
import { test } from 'node:test';
import { narrate } from '../src/chronicle.ts';
import { H, SEASON, YEAR } from '../src/engine/config.ts';
import { driftAt, latitude } from '../src/engine/eras.ts';
import { encodeGenome, randomGenome } from '../src/engine/genome.ts';
import { Rng } from '../src/engine/rng.ts';
import { CLEAR, follower, herds, PACK, peaks, shifts, type Trail } from '../src/engine/trail.ts';
import { CLIMATE, World, type WorldEvent } from '../src/engine/world.ts';
import { ranges, strideOf, wanderings } from '../src/ranges.ts';
import { Store } from '../src/store.ts';

const near = (a: number, b: number, e = 1e-9) => assert.ok(Math.abs(a - b) <= e, `${a} e ${b}`), print = (w: World) => JSON.stringify(w.save());
const born = (seed: number, eras?: number) => { const w = new World(seed, true, 2); w.climate = { force: CLIMATE, years: 0, told: false, ...(eras && { eras }) }; w.tropics(); w.warm(); return w; };
const run = (w: World, n: number, each?: () => void) => { const all: WorldEvent[] = []; for (let i = 0; i < n; i++) { w.step(); all.push(...w.events); w.events.length = 0; each?.(); } return all; };
/** `n` bichos a esta distância do equador, com um pouco de espalhado, metade para cada lado. */
const pack = (species: number, n: number, away: number, anchor: number) => Array.from({ length: n }, (_, i) => ({ species: species + 10, stock: species, x: 100, y: H / 2 * (1 + (i % 2 ? 1 : -1) * (away + (i % 3 - 1) * 0.01)), anchor }));

test('os auges caem no máximo do calor e do frio, uma vez cada em cada volta', () => {
  const at = [...Array(80 * 2).keys()].filter((s) => peaks(20, s)); assert.deepEqual(at, [20, 60, 100, 140]); at.forEach((s, i) => near(driftAt(20, s * SEASON), i % 2 ? -1 : 1));
  assert.deepEqual([...Array(17).keys()].filter((s) => peaks(4, s)), [4, 12]);
});
test('o que uma espécie mudou reparte-se, sem resto, entre o que se andou e quem morreu e nasceu', () => {
  const all = [...pack(1, 12, 0.6, 0.35), ...pack(1, 6, 0.3, 0.3), ...pack(2, PACK - 1, 0.5, 0.5)], heat = () => 0, h = herds(all, heat, (c) => c.stock); assert.deepEqual(h.map((x) => x.id), [1]); near(h[0]!.at, 0.5, 1e-3);
  const t: Trail = { since: 0, drift: -1, was: [{ id: 1, n: 20, at: 0.3, slack: 1e-4, heat: 0, name: 'Musa a' }, { id: 9, n: 20, at: 0.3, slack: 0, heat: 0, name: 'Musa b' }] }, [s, ...more] = shifts(t, all, heat, 1, 0.7); assert.equal(more.length, 0); assert.equal(s!.name, 'Musa a'); assert.equal(s!.heir, 11); assert.equal(herds(pack(0, 20, 0.5, 0.5), heat, (c) => c.stock).length, 0);
  near(s!.to - s!.from, 0.2, 1e-3); near(s!.walked, s!.to - (12 * 0.35 + 6 * 0.3) / 18, 1e-9); assert.ok(s!.bandTo > s!.bandFrom); assert.equal(follower([s!]), s);
});
test('só é notícia quem foi para o lado da sua faixa, e uma distância que se veja', () => {
  const s = { id: 1, name: 'Musa', heir: 1, n: 20, from: 0.3, to: 0.5, bandFrom: 0.1, bandTo: 0.7, walked: 0.1 };
  assert.equal(follower([{ ...s, to: 0.1 }]), null); assert.equal(follower([{ ...s, to: 0.3 + CLEAR / 2 }]), null); assert.equal(follower([{ ...s, bandTo: 0.15 }]), null); assert.equal(follower([s, { ...s, id: 2, to: 0.6 }])!.id, 2);
  const told = (o: Record<string, number | string>) => narrate({ tick: 9 * YEAR, type: 'atrás da faixa', data: { id: 3, nome: 'Musadon natans', outra: 0, hoje: null, total: 20, de: 30, para: 50, faixaDe: 10, faixaPara: 70, andado: 5, ha: 10 * YEAR, ...o } })!;
  assert.match(told({}).title, /atrás do frio/); assert.match(told({}).text, /10% para 70%.*a 30%.*a 50%.*Dos 20 pontos que mudaram, 5 foram andados/); assert.match(told({ andado: -2 }).text, /ninguém foi para lá a andar/); assert.match(told({ andado: 25 }).text, /Foram a andar/);
  assert.match(told({ outra: 1 }).title, /^Os descendentes dos Musadon natans foram/); assert.match(told({ outra: 1, hoje: 'Musadon novus' }).text, /os 20 que hoje descendem deles vivem a 50%\. A maior parte são Musadon novus\./);
  assert.match(told({ de: 50, para: 30, andado: -5 }).title, /atrás do calor/); assert.match(told({ de: 50, para: 30, andado: -5 }).text, /5 foram andados/);
});
test('a cria herda o sítio da mãe no último auge, e um mundo sem equador não guarda nada', () => {
  const w = born(4), a = w.spawn(randomGenome(new Rng(2)), 900, 700, null, 60); a.anchor = 0.123; a.stock = 7; const kid = w.spawn(a.genome, a.x, a.y, a, 30); assert.equal(kid.anchor, 0.123); assert.equal(kid.stock, 7); const lone = w.spawn(a.genome, 500, 300, null, 30); near(lone.anchor, latitude(300)); assert.equal(lone.stock, 0);
  const old = new World(4); run(old, 300); assert.doesNotMatch(print(old), /anchor|stock|trail/); assert.deepEqual(ranges(old), []);
});
test('medir, guardar e carregar nunca muda o futuro, com o auge pelo meio', () => {
  const a = born(4, 1), twin = born(4, 1); run(a, 700, () => { ranges(a); }); run(twin, 700); assert.equal(print(a), print(twin));
  run(a, SEASON); assert.ok(a.trail && a.trail.since === SEASON); const b = World.load(JSON.parse(print(a))); assert.equal(print(b), print(a)); assert.deepEqual(run(b, 2 * SEASON), run(a, 2 * SEASON)); assert.equal(print(b), print(a)); assert.equal(a.trail!.since, 3 * SEASON);
  // Seguir as espécies não é uma regra: sem isso a história é a mesma.
  const blind = born(4, 1); blind['lookBehind'] = () => {}; run(blind, 700 + 3 * SEASON); const strip = (w: World) => print(w).replace(/"(anchor|stock)":[^,}]+,?/g, '').replace(/"trail":\{.*?\]\},/, ''); assert.equal(strip(blind), strip(a));
});
test('a página recebe as famílias vivas com os antepassados, e o que é velho ocupa menos', () => {
  const w = born(4, 4), s = new Store(':memory:'), c = w.spawn(randomGenome(new Rng(2)), 900, 700, null, 60), g = encodeGenome(c.genome); w.creatures.length = 0; w.species.clear();
  for (const [id, pai] of [[1, 0], [2, 1], [3, 1]] as const) s.track({ tick: id * SEASON, type: 'espécie', data: { id, pai, nome: `Musa ${id}`, nasceu: 1, genoma: g } });
  w.species.set(2, { id: 2, parent: 1, root: 1, name: 'Musa 2', born: 1, count: 20, peak: 20, recognised: true, founder: c.genome }); w.tick = 6 * SEASON;
  for (let k = 1; k <= 6; k++) s.roam(k * SEASON, [[k < 3 ? 1 : 2, 20, 50, 50, 10 * k, 0, 0, 100, 1], [3, 15, 50, 50, 90, 0, 0, 0, 0]]);
  const r = wanderings(s, w); assert.deepEqual(r.lines.map((l) => [l.id, l.parent, l.at.length]), [[1, 0, 2], [2, 1, 4]]); assert.equal(r.lines[1]!.at[0]![2], 30); assert.equal(r.equator, w.climate!.equator);
  for (let k = 7; k <= 260 * 4; k++) s.roam(k * SEASON, []); const all = s.ranges(0, 1e6).rows.map((x) => x.tick / SEASON); assert.equal(all[0], 1); assert.ok(all.length < 4 * 200 + 70 && all.length > 4 * 199); assert.ok(s.ranges(0, 100).rows.length <= 102); assert.equal(strideOf(400 * SEASON, 100) % YEAR, 0); s.close();
});
