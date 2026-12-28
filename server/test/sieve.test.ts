import assert from 'node:assert/strict';
import { test } from 'node:test';
import { narrate } from '../src/chronicle.ts';
import { TILE, TW } from '../src/engine/config.ts';
import { encodeGenome, G, randomGenome } from '../src/engine/genome.ts';
import { SWIMMER } from '../src/engine/brine.ts';
import { Rng } from '../src/engine/rng.ts';
import { SIFTERS, strainOut } from '../src/engine/sieve.ts';
import { World } from '../src/engine/world.ts';
import { welcome } from '../src/newcomers.ts';

const sea = (): World => { const w = new World(3, false); w.spring(); w.spontaneous = false; w.school(); return w; };
const run = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } return w; }, print = (w: World) => JSON.stringify(w.save());
/** Um nadador no mar largo, onde não há fundo que rapar. */
function put(w: World, gene: number, size = 0.5) {
  const on = w.terrain.elevation.findIndex((v, i) => v <= w.sea && !w.shoalNow()[i] && i % TW > 4 && i % TW < TW - 4 && w.brine!.algae[i]! === 0), g = randomGenome(new Rng(2)); g.fill(0); g.set(SWIMMER); g[G.size] = size; g[G.sieve] = gene;
  const c = w.spawn(g, (on % TW + 0.5) * TILE, (Math.floor(on / TW) + 0.5) * TILE, null, 40); c.out[2] = 0; return { c, on };
}
const act = (w: World, c: ReturnType<typeof put>['c'], v: number) => { c.v = v; const s = { x: c.x, y: c.y, air: false, ford: false, wet: true, swim: 1, force: 0.5, upkeep: 0, saved: 0, burying: false } as never; w['index'](); w.act(c, s); };

test('apanha-se o que havia na água por onde a boca passou, e nunca mais do que lá há', () => {
  assert.equal(strainOut(9, 1, 0, 1), 0); assert.ok(strainOut(9, 2, 1, 1) > strainOut(9, 1, 1, 1)); assert.ok(strainOut(12, 1, 1, 1) > strainOut(9, 1, 1, 1)); assert.ok(strainOut(9, 0, 1, 1) > 0, 'a corrente traz algum'); assert.equal(strainOut(75, 50, 1, 0.4), 0.4);
});
test('só come plâncton quem o sabe coar, e ele falta depois na água', () => {
  const w = sea(); w.sift(); for (const gene of [0, 1]) { const { c, on } = put(w, gene); w.soup![on] = 0.8; const e = c.energy; act(w, c, 1.5); if (gene) { assert.ok(c.energy > e); assert.ok(w.soup![on]! < 0.8 && w.soup![on]! > 0); } else assert.ok(Math.abs(w.soup![on]! - 0.8) < 1e-6); w.creatures.length = 0; w.byId.clear(); }
});
test('precisa de plâncton, liga-se num mundo vivo, herda-se e guarda-se', () => {
  assert.throws(() => new World(3, false).sift()); const w = sea(); w.spontaneous = true; run(w, 900); assert.ok(w.creatures.length > 5); assert.deepEqual(welcome(w, ['coar']), ['coar']); assert.ok(w.creatures.every((c) => c.genome[G.sieve] === 0));
  let changed = 0; for (let i = 0; i < 80; i++) { w.nextId++; if (w['child'](w.creatures[0]!.genome, null)[G.sieve]! > 0) changed++; } assert.ok(changed > 0 && changed < 80);
  for (const c of w.creatures) c.genome[G.sieve] = 0.6; const copy = World.load(JSON.parse(print(w))); assert.equal(print(copy), print(w)); assert.equal(print(run(copy, 150)), print(run(w, 150)));
});
test('é notícia uma só vez, na primeira espécie que o faz', () => {
  const w = sea(); w.sift(); const first = put(w, 0.5).c; for (let i = 1; i < SIFTERS; i++) { const c = put(w, 0.5).c; c.species = first.species; } w.species.get(first.species)!.recognised = true; w.events.length = 0; w['lookForSieve'](w.sieve!);
  const e = w.events.find((x) => x.type === 'coar')!; assert.ok(e && w.sieve!.told); const said = narrate(e)!; assert.match(said.text, /coa a água/); assert.doesNotMatch(said.text, /undefined|NaN/);
});
test('a crónica diz o tamanho que têm e do que vivem', () => {
  const g = randomGenome(new Rng(2)); g.fill(0); g.set(SWIMMER); g[G.size] = 0.1; const tell = () => narrate({ tick: 0, type: 'espécie', data: { id: 1, nome: 'A b', paiNome: null, berco: 1, dieta: 0, agua: 1, tamanho: 0.1, genoma: encodeGenome(g) } })!.text;
  assert.match(tell(), /miúdos e pastam algas/); g[G.sieve] = 0.6; g[G.giant] = 0.6; assert.match(tell(), /maiores do que qualquer bicho de antigamente e comem algas e o plâncton/);
});
test('uma boca aberta engole quem lá cabe, e só quem lá cabe', () => {
  const meet = (size: number, gene: number, v = 1.5) => { const w = sea(); w.sift(); w.gape(); const { c } = put(w, gene, 1), { c: o } = put(w, 0, size); c.genome[G.diet] = 0.5; c.r = 14; o.r = size * 10; o.x = c.x + 6; o.y = c.y; c.a = 0; c.v = v; c.energy = c.emax * 0.3; w['index']();
    for (let i = 0; i < 200 && o.health > 0; i++) { w.tick++; w['engulf'](w.gulp!); } return { w, c, o }; };
  const { w, c, o } = meet(0.4, 1); assert.equal(o.health, 0); assert.equal(o.attacker, c.id); const e = c.energy; w['bury'](); assert.ok(!w.byId.has(o.id)); assert.ok(c.energy > e, 'a carne foi para quem o engoliu'); assert.equal(w['gulped'].size, 0);
  const said = narrate(w.events.find((x) => x.type === 'engolir')!)!; assert.match(said.text, /boca aberta/); assert.doesNotMatch(said.text, /undefined|NaN/);
  assert.ok(meet(0.9, 1).o.health > 0, 'não cabe'); assert.ok(meet(0.4, 0).o.health > 0, 'não coa'); assert.ok(meet(0.4, 1, 0).o.health > 0, 'está parado'); assert.throws(() => sea().gape());
});
