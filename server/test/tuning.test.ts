import assert from 'node:assert/strict';
import { test } from 'node:test';
import { narrate } from '../src/chronicle.ts';
import { DAY, SEASON } from '../src/engine/config.ts';
import { EXTRA } from '../src/engine/extra.ts';
import { decodeGenome, encodeGenome, extrasOf, fit, G, INPUTS, NG, NH, NI, randomGenome, think, widen } from '../src/engine/genome.ts';
import { Rng } from '../src/engine/rng.ts';
import { ajar, changed, countSenses, DULL, kindOf, newTuned, openCost, OPENS, RATE, refit, SENSES, shutAge, tune } from '../src/engine/tuning.ts';
import { World } from '../src/engine/world.ts';
import { bodyOf } from '../src/glossary.ts';
import { welcome } from '../src/newcomers.ts';

const run = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } return w; }, print = (w: World) => JSON.stringify(w.save());
/** Uma ilha com muitos sentidos, e metade dos bichos com ligações abertas. */
function island(seed = 7, more: (w: World) => void = () => {}): World { const w = new World(seed, true, 2); w.gale(); w.irrigate(); more(w); w.attune(); run(w, 600); w.creatures.forEach((c, i) => { if (i % 2) OPENS.forEach((k, j) => { c.genome[k] = j % 2 === i % 4 >> 1 ? 0.6 : 0; }); }); return w; }

test('cada sentido é de um grupo só, menos a constante e o acaso', () => {
  for (const name of [...INPUTS, ...EXTRA.map((e) => e.name)]) assert.equal(kindOf(name) < 0, name === 'constante' || name === 'acaso', name);
  assert.equal(countSenses(EXTRA).reduce((a, b) => a + b, 0), INPUTS.length + EXTRA.length - 2); assert.ok(countSenses(EXTRA).every((n) => n > 0)); assert.equal(SENSES.length, OPENS.length);
});
test('só mudam as ligações dos sentidos abertos, nunca trocam de sinal, e nunca passam do dobro', () => {
  for (const big of [false, true]) {
    const g0 = randomGenome(new Rng(5)), g = big ? widen(g0) : g0; g[G.openFood] = 1; const t = newTuned(g, [], 1), inp = new Float64Array(NI), hid = new Float32Array(24), out = new Float32Array(7), rng = new Rng(9);
    for (let i = 0; i < 4000; i++) { for (let j = 0; j < NI; j++) inp[j] = rng.next(); think(t.mind, inp, out, hid); if (i % 7 === 0) t.joy = rng.next() * 0.2; tune(t, g, inp, hid, 1, 1); }
    assert.ok(changed(t, g) > 0.005); let moved = 0;
    for (let i = 0; i < g.length; i++) if (t.mind[i] !== g[i]) { moved++; assert.ok(t.mind[i]! * g[i]! >= 0); assert.ok(Math.abs(t.mind[i]!) <= 2 * Math.abs(g[i]!) + 1e-6); const j = big ? (i - NG - 7) % 31 - 2 : (i - NG) % NI; assert.equal(kindOf(INPUTS[j]!), 1); }
    assert.ok(moved > 0 && moved <= 7 * NH);
  }
});
/** Um neurónio que segue o sentido 4 e um pouco o acaso. Come quando, com o sentido aceso, passou tempo que chegue ativo (`way` 1) ou calado (−1), ou então quando calha (0). Quanto ficou a valer a ligação, que nasceu a valer 0,5. */
function school(way: number, seed: number): number {
  const g = randomGenome(new Rng(1)); g.fill(0, NG); g[G.openFood] = 1; g[NG + 4] = 0.5; g[NG + 21] = 1; const t = newTuned(g, [], 1), inp = new Float64Array(NI), hid = new Float32Array(24), out = new Float32Array(7), rng = new Rng(seed); let drift = 0, gone = 0;
  for (let i = 0; i < 4000; i++) { if (i % 60 === 0) inp[4] = rng.chance(0.5) ? 0.9 : 0; inp[21] = drift = 0.9 * drift + 0.44 * (rng.next() * 2 - 1); think(t.mind, inp, out, hid); gone = Math.max(0, gone + (inp[4] ? hid[0]! * way : 0)); if (way ? gone > 5 : rng.chance(0.02)) { gone = 0; t.joy = 0.05; } tune(t, g, inp, hid, 1, 0.2 / RATE); }
  return t.mind[NG + 4]! / g[NG + 4]!;
}
test('uma ligação fica mais forte se o que ela acende traz comida, e mais fraca se o que traz comida é estar calado', () => {
  const all = (way: number) => [1, 2, 3, 4, 5, 6, 7, 8].map((s) => school(way, s)).reduce((a, b) => a + b, 0) / 8, up = all(1), down = all(-1), luck = all(0); assert.ok(up > 1.2, `${up}`); assert.ok(down < 0.9, `${down}`); assert.ok(Math.abs(luck - 1) < 0.2, `${luck}`);
});
test('abertas custam na medida do gene e da idade, e fecham na idade que se herda', () => {
  const g = randomGenome(new Rng(2)), n = countSenses([]); assert.equal(openCost(g, n, 10), 0); g[G.openFood] = DULL / 2; assert.equal(openCost(g, n, 10), 0); g[G.openFood] = 0.4; const a = openCost(g, n, 10); g[G.openFood] = 0.8; assert.ok(Math.abs(openCost(g, n, 10) / a - 2) < 1e-6); assert.ok(openCost(g, n, 20) > openCost(g, n, 10));
  assert.equal(ajar(0, 100), 1); assert.equal(ajar(50, 100), 0.5); assert.equal(ajar(100, 100), 0); g[G.shut] = 0; assert.ok(shutAge(g, 1000) > 0); g[G.shut] = 1; assert.ok(Math.abs(shutAge(g, 1000) - 1000) < 1e-9);
});
test('desligada não deixa rasto, ligá-la não gasta a sorte da ilha, e os genes só contam onde há a regra', () => {
  const w = new World(12, true, 2); w.irrigate(); run(w, 2000); assert.doesNotMatch(print(w), /"tun/); assert.ok(w.creatures.every((c) => OPENS.every((k) => c.genome[k] === 0) && c.genome[G.shut] === 0.5)); assert.equal(w.inspect(w.creatures[0]!.id)!.tuning, null);
  const was = print(w), n = bodyOf(w, w.creatures[0]!.genome).length; assert.deepEqual(welcome(w, ['afinar']), ['afinar']); w.events.length = 0; assert.equal(print(w).replace('"tuning":{"told":false,"days":0},', ''), was); assert.equal(bodyOf(w, w.creatures[0]!.genome).length, n + 7); assert.deepEqual(welcome(w, ['afinar']), []);
  // Sem ninguém que tenha os genes, quem nasce é o mesmo, e só difere nos genes novos.
  const plain = World.load(JSON.parse(was)), before = w.nextId; while (w.nextId === before) { w.step(); plain.step(); } const a = w.creatures.at(-1)!, b = plain.creatures.at(-1)!; assert.equal(a.id, b.id); assert.deepEqual([...a.genome].filter((_, i) => i < G.openBody || i >= NG), [...b.genome].filter((_, i) => i < G.openBody || i >= NG));
  const g = a.genome.slice(); g[G.openSmell] = 0.25; g[G.shut] = 0.75; assert.deepEqual(decodeGenome(encodeGenome(g)), g);
});
test('a cria nasce com o instinto e não com o que se aprendeu, e quem fecha deixa de mudar e de pagar', () => {
  const w = island(); run(w, 600); const c = w.creatures.find((x) => x.tuned && changed(x.tuned, x.genome) > 0.001)!; assert.ok(c); assert.notDeepEqual(c.mind, c.genome);
  const kid = w.spawn(c.genome, c.x, c.y, c, 50); assert.equal(kid.tuned, null); assert.deepEqual(kid.mind, c.genome); assert.ok(w['openness'](c) > 0);
  const seen = w.inspect(c.id)!.tuning!; assert.ok(seen.changed > 0.001 && seen.left > 0 && seen.open.length > 0);
  c.born = w.tick - Math.ceil(c.life); assert.equal(w['openness'](c), 0); w['hone'](c, w.tuning!); assert.ok(c.tuned!.shut); const mind = c.mind.slice(); c.tuned!.joy = 1; w['hone'](c, w.tuning!); assert.deepEqual(c.mind, mind); assert.notDeepEqual(mind, c.genome);
});
test('guarda-se e volta igual a meio do que se está a aprender, e olhar não muda nada', () => {
  for (const more of [() => {}, (w: World) => w.unison(), (w: World) => { w.minds = w.mindsMutate = true; }]) {
    const w = more.length && String(more).includes('minds') ? island(7) : island(7, more); run(w, 700); const b = World.load(JSON.parse(print(w))); assert.equal(print(b), print(w)); assert.ok(w.creatures.some((c) => c.tuned));
    for (let i = 0; i < SEASON / 2; i++) { w.step(); b.step(); w.events.length = b.events.length = 0; if (i % 50 === 0) for (const c of b.creatures.slice(0, 5)) b.inspect(c.id); } assert.equal(print(b), print(w));
  }
});
test('quando chegam sentidos novos à ilha, fica o que já se tinha aprendido', () => {
  const w = island(); run(w, 600); const c = w.creatures.find((x) => x.tuned && changed(x.tuned, x.genome) > 0.001)!, was = c.mind.slice(NG, NG + NI * NH), n = c.genome.length; w.hark();
  assert.ok(c.genome.length > n); assert.equal(c.mind, c.tuned!.mind); assert.equal(c.mind.length, c.genome.length); assert.equal(extrasOf(c.mind), w.extras); assert.deepEqual(c.mind.slice(NG, NG + NI * NH), was); run(w, 200); const b = World.load(JSON.parse(print(w))); assert.equal(print(b), print(w));
  const g = randomGenome(new Rng(3)); assert.deepEqual(refit(newTuned(g, [], 1), fit(g, 0), []).mind, g);
});
test('a notícia só sai quando mais de metade de uma espécie nasce assim, e diz o que se mediu', () => {
  const w = new World(12, true, 2); w.attune(); run(w, 3 * DAY); const all = w.creatures; assert.ok(all.length >= 12); const s = w.species.get(all[0]!.species)!; for (const c of all) { c.species = s.id; for (const k of OPENS) c.genome[k] = 0; } s.recognised = true; s.count = all.length; w.tuning!.days = 50;
  w['lookForOpen'](w.tuning!); assert.equal(w.events.length, 0); all.forEach((c, i) => { if (i % 3) c.genome[G.openSmell] = 0.3; }); w.tuning!.days = 50; w['lookForOpen'](w.tuning!); const e = w.events.filter((x) => x.type === 'afinar'); assert.equal(e.length, 1); assert.ok(w.tuning!.told);
  const told = narrate(e[0]!)!; assert.match(told.text, new RegExp(`Dos ${all.length} .* ${all.filter((_, i) => i % 3).length} nasceram`)); assert.match(told.text, /o que cheiram/); assert.match(told.text, /mudaram em média \d+%|Ainda não há entre eles/);
});
