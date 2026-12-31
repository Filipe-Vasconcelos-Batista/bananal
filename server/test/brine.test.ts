import assert from 'node:assert/strict';
import { test } from 'node:test';
import { narrate } from '../src/chronicle.ts';
import { DAY, SEASON, TILE, TW, YEAR } from '../src/engine/config.ts';
import { ASHORE_DAYS, BAND, coastOf, COPIES, CRAWL, scrape, SWIMMER, treads, yields } from '../src/engine/brine.ts';
import { EXTRA } from '../src/engine/extra.ts';
import { decodeGenome, distance, encodeGenome, G, grows, moreOf, mutate, mutateExtras, NG, NI, NO, randomGenome, think, type Genome } from '../src/engine/genome.ts';
import { RAIN } from '../src/engine/rain.ts';
import { Rng } from '../src/engine/rng.ts';
import { tileAt } from '../src/engine/terrain.ts';
import { World, type WorldEvent } from '../src/engine/world.ts';

const run = (w: World, n: number) => { const all: WorldEvent[] = []; for (let i = 0; i < n; i++) { w.step(); all.push(...w.events); w.events.length = 0; } return all; };
const at = (t: number): [number, number] => [(t % TW + 0.5) * TILE, (Math.floor(t / TW) + 0.5) * TILE];
const plain = (change: Partial<Record<keyof typeof G, number>> = {}): Genome => { const g = randomGenome(new Rng(2)); g.fill(0); g.set(SWIMMER); for (const [k, v] of Object.entries(change)) g[G[k as keyof typeof G]] = v!; return g; };

test('os primeiros nascem no mar baixo, junto à costa, e são todos cópias quase iguais de um só, sem patas', () => {
  const w = new World(1343); w.spring(); assert.ok(w.origin, 'traz o corpo igual para todos'); const coast = new Set(coastOf(w.terrain.shallow, w.terrain.elevation)), first: Genome[] = []; assert.ok(coast.size > 100);
  const seen = new Set<number>(); for (let i = 0; i < 1500; i++) { w.step(); for (const c of w.creatures) if (!seen.has(c.id)) { seen.add(c.id); if (c.parent) continue; first.push(c.genome); assert.equal(c.genome[G.legs], 0); if (c.born === w.tick) assert.ok(coast.has(tileAt(c.x, c.y)) || w.shoalNow()[tileAt(c.x, c.y)]); } }
  assert.ok(first.length > 30 && first.length <= COPIES); const eve = w.brine!.eve!; assert.deepEqual([...eve.subarray(0, NG)], [...Float32Array.from(SWIMMER)]);
  assert.ok(first.every((g) => distance(g, eve) < 1), 'são da mesma espécie'); assert.ok(first.some((g) => distance(g, eve) > 0), 'mas não iguais'); assert.equal(w.brine!.tries, 1);
});
test('não nasce mais ninguém do nada enquanto alguém viver, e quando morrem todos vem outro antepassado', () => {
  const w = new World(5); w.spring(); while (w.brine!.left !== 0 || !w.brine!.tries) run(w, 1); const eve = w.brine!.eve!, n = w.creatures.length; assert.ok(n);
  w.creatures.length = 1; w.byId.clear(); w['rafts'] = () => {}; const c = w.creatures[0]!; for (let i = 0; i < 300; i++) { c.energy = c.emax; c.health = 1; c.cooldown = 999; run(w, 1); } assert.equal(w.creatures.length, 1); assert.equal(w.brine!.tries, 1);
  c.health = 0; run(w, 200); assert.equal(w.brine!.tries, 2); assert.ok(distance(w.brine!.eve!, eve) > 1); assert.ok(w.creatures.length);
});
test('cada ponta das patas ajuda em terra e atrapalha um pouco na água, e fora da regra o gene não faz nada', () => {
  assert.equal(treads(0, false), CRAWL); assert.equal(treads(1, false), 1); assert.equal(treads(0, true), 1); for (let v = 0; v < 1; v += 0.1) { assert.ok(treads(v + 0.1, false) > treads(v, false)); assert.ok(treads(v + 0.1, true) < treads(v, true)); }
  // O mesmo bicho, a andar em frente durante um segundo, em terra e no mar.
  const go = (legs: number, land: boolean, rule: boolean, numb = false) => {
    const w = new World(3, false); if (rule) w.spring(); w.legsNumb = numb; w.spontaneous = false; const on = land ? w.terrain.land.find((i) => [0, 1, 2, 3].every((k) => w.terrain.land.includes(i + k)))! : w.terrain.shallow.find((i) => [0, 1, 2, 3].every((k) => w.terrain.shallow.includes(i + k) && w.terrain.elevation[i + k]! <= w.sea))!;
    const c = w.spawn(plain({ legs, size: 0.5 }), ...at(on), null, 80); c.a = 0; const x = c.x; let e = c.energy; for (let i = 0; i < 30; i++) { c.out[0] = 0.8; c.a = 0; w.tick = c.id % 2 ? 2 * i : 2 * i + 1; w['index'](); w['live'](c); } e -= c.energy; return { far: c.x - x, e };
  };
  const odd = (r: { far: number }) => Math.round(r.far * 1000);
  assert.ok(go(0.1, true, true).far > go(0, true, true).far * 1.2); assert.ok(go(1, true, true).e < go(0, true, true).e); assert.ok(go(1, false, true).far < go(0, false, true).far);
  assert.equal(odd(go(1, true, false)), odd(go(0, true, false))); assert.equal(odd(go(1, true, true)), odd(go(0, true, false)), 'com patas inteiras anda como sempre se andou'); assert.equal(odd(go(1, true, true, true)), odd(go(0, true, true)));
});
test('as algas servem aos pequenos, gastam-se onde as rapam e voltam a crescer', () => {
  const w = new World(3, false), i = w.terrain.shallow.filter((k) => w.terrain.elevation[k]! <= w.sea)[200]!; w.spring(); w.spontaneous = false; const b = w.brine!; assert.equal(b.algae[i], 1); assert.ok(w.terrain.land.every((k) => !b.algae[k]));
  const c = w.spawn(plain(), ...at(i), null, 40), had = c.energy, got = w['nibble'](c, b, 0, 1, 0, 0); assert.ok(got > 0); assert.ok(Math.abs(c.energy - had - got) < 1e-9); assert.ok(b.algae[i]! < 1); assert.equal(w['nibble'](c, b, 1, 1, 0, 0), 0, 'a correr não se rapa');
  const pays = (size: number) => { const x = w.spawn(plain({ size }), ...at(i), null, 40); return scrape(x.r, 1, 1) * yields(1, 0) / x.upkeep; }; w.weight = true; assert.ok(pays(0.2) > 1.5); assert.ok(pays(0.2) > pays(1) * 1.15);
  c.health = 0; b.algae[i] = 0.1; run(w, YEAR / 2); assert.ok(b.algae[i]! > 0.4); assert.equal(w.creatures.length, 0);
});
/** Uma ilha só com uma espécie com nome, na terra ou no mar. */
function alone(change: Parameters<typeof plain>[0], land: boolean, w = new World(3, false)): World {
  w.creatures.length = 0; w.species.clear(); w.spontaneous = false; if (!w.brine) w.spring(); const g = plain(change), t = land ? w.terrain.land[900]! : w.terrain.shallow[200]!, c = w.spawn(g, ...at(t), null, 60); for (let i = 1; i < BAND; i++) w.spawn(g, ...at(t), c, 60); w.events.length = 0; return w;
}
const look = (w: World, days: number) => { for (let i = 0; i < days; i++) w['lookAshore'](w.brine!); const all = w.events.map((e) => e.type); w.events.length = 0; return all; };
test('as três notícias saem uma vez cada, e só quando duram', () => {
  const w = alone({ legs: 0.6 }, true); assert.deepEqual(look(w, ASHORE_DAYS - 1), []); for (const c of w.creatures) c.basket = [30, 40]; assert.deepEqual(look(w, 1), ['terra firme']); assert.deepEqual(look(w, ASHORE_DAYS), ['das árvores']); assert.deepEqual(look(w, 50), []);
  const s = [...w.species.values()][0]!; assert.ok(Math.abs(s.landed! - 0.6) < 1e-6);
  // A mesma espécie muda-se para a água: com as mesmas patas não é notícia, com metade é.
  const sea = at(w.terrain.shallow[200]!); for (const c of w.creatures) [c.x, c.y] = sea; assert.deepEqual(look(w, 30), []); for (const c of w.creatures) c.genome[G.legs] = 0.2; assert.deepEqual(look(w, ASHORE_DAYS), ['de volta ao mar']); assert.deepEqual(look(w, 40), []);
  assert.deepEqual(look(alone({ legs: 0 }, false), 60), [], 'quem nunca saiu do mar não voltou'); 
  const far = randomGenome(new Rng(8)), kid = w.spawn(far, ...sea, w.creatures[0]!, 60); assert.notEqual(kid.species, s.id); assert.equal(w.species.get(kid.species)!.landed, s.landed, 'as filhas lembram-se');
});
test('a crónica conta-o, e nenhum texto fica por preencher', () => {
  const says = (type: string, data: WorldEvent['data']) => { const n = narrate({ tick: 9, type, data })!; assert.doesNotMatch(n.title + n.text, /undefined|NaN|null/); return n.text; }, who = { id: 1, nome: 'Musa prima', total: 20, em: 15 };
  assert.match(says('terra firme', { ...who, patas: 50 }), /Já têm patas/); assert.match(says('terra firme', { ...who, patas: 8 }), /cotos/); assert.match(says('terra firme', { ...who, patas: 0 }), /nem patas/); assert.match(says('das árvores', { id: 1, nome: 'Musa prima', comem: 9, total: 12 }), /9 em 12/); assert.match(says('de volta ao mar', { ...who, patas: 10, antes: 60 }), /de 60 para 10/);
  const kind = { ...who, paiNome: null, pai: 0, dieta: 0.1, agua: 0.9, tamanho: 0.2 }; assert.match(says('espécie', kind), /pastam algas/); assert.match(says('espécie', { ...kind, fruta: 1 }), /vivem do que as árvores dão/);
  const start = says('princípio', { origem: 1, berco: 1 }); assert.match(start, /começa no mar/); assert.doesNotMatch(start, /sem saber nadar|para que serve a boca/); assert.match(says('já diferentes', { id: 1, nome: 'Musa', vivos: 20, nada: 0, grande: 1, carne: 0, mar: 1 }), /viviam no mar/);
});
test('quem chega de uma ilha sem a regra traz as patas que aqui fazem falta, se for de terra', () => {
  for (const [aqua, legs] of [[0.2, 1], [0.9, 0]] as const) { const w = new World(9), g = randomGenome(new Rng(2)); g[G.aqua] = aqua; w.spring(); assert.ok(w.apply({ type: 'arrive', species: 'Musa peregrina', from: 'madeira', genome: encodeGenome(g) })); assert.equal(w.creatures.at(-1)!.genome[G.legs], legs); }
});
test('sem a regra não fica rasto', () => {
  const w = new World(6); run(w, 2000); const s = w.save(); assert.ok(!('brine' in s)); assert.ok(s.creatures.every((c) => !('basket' in c))); assert.ok(w.creatures.every((c) => !c.genome[G.legs] && !c.legs)); const g = randomGenome(new Rng(1)); assert.deepEqual(decodeGenome(encodeGenome(g)), g);
});
for (const [name, tide] of [['com o mar a mexer', true], ['com a terra a mudar', false]] as const) test(`com todas as outras regras, ${name}: guardar ou observar a meio não muda o futuro`, () => {
  const w = new World(11, true, 2, tide); w.climate = { force: 0.6, years: 0, told: false, eras: 20 }; w.tropics(); w.rain = RAIN; w.weight = w.slips = w.breath = w.breathMutates = w.wings = w.wingsMutate = w.armour = w.armourMutates = w.attacks = w.attacksMutate = w.minds = w.mindsMutate = true; w.deceive(); w.hive(); if (tide) w.irrigate(); else w.kindle(SEASON + 300); w.acquaint(); w.choose(); w.pasture(); w.band(); w.darken(); w.deepen(); w.leaf(); w.burrow(); w.mark(); w.infest(); w.float(); w.swallow(); w.gale(); w.spring(); w.hoard(); w.thrift(); w.nourish(); w.satiate(); w.crowd(); w.warm(); w.scented(); w.hark(); w.savour(); w.cryOut(); w.sculpt(); w.manure(); w.speak(); w.ignite(); w.taint(); w.dawdle(); w.revel(); w.toughen(); w.raise(); w.blend(); w.swash(); w.tuck();
  assert.equal(w.extras, EXTRA.reduce((m, e, k) => /^ar na água|quem me gerou|morde-me a cria|conhecido/.test(e.name) ? m : m + 2 ** k, 0)); run(w, SEASON + 500); assert.ok(w.creatures.length); const b = World.load(JSON.parse(JSON.stringify(w.save()))); assert.deepEqual(b.save(), w.save());
  for (let i = 0; i < SEASON; i++) { w.step(); b.step(); assert.deepEqual(b.events, w.events); w.events.length = b.events.length = 0; if (i % 50 === 0) for (const c of b.creatures.slice(0, 5)) b.inspect(c.id); }
  assert.deepEqual(b.save(), w.save()); assert.ok(b.tick > DAY);
});
test('onde o antepassado nasce sem cérebro, os primeiros só se dividem, e o cérebro pode aparecer nas crias', () => {
  for (const minds of [false, true]) {
    const w = new World(1601, true, 2); w.minds = w.mindsMutate = minds; w.warm(); w.hoard(); w.spring(true); while (!w.brine!.eve) run(w, 1);
    const eve = w.brine!.eve!, n = NI + moreOf(eve), out = new Float32Array(NO), rng = new Rng(4); assert.ok(moreOf(eve)); assert.equal(grows(eve), minds); assert.deepEqual([...eve.subarray(0, NG)], [...Float32Array.from(SWIMMER)]);
    for (let i = 0; i < 20; i++) { think(eve, Float64Array.from({ length: n }, () => rng.range(-1, 1)), out); assert.deepEqual([...out].map((v, k) => k === 3 ? v > 0.7 : v === 0), Array(NO).fill(true)); }
    const back = World.load(JSON.parse(JSON.stringify(w.save()))); assert.equal(back.brine!.bare, true); assert.deepEqual([...back.brine!.eve!], [...eve]); run(w, 50); run(back, 50); assert.equal(JSON.stringify(back.save()), JSON.stringify(w.save()));
    let g = eve; for (let i = 0; i < 30; i++) g = mutateExtras(mutate(g, rng), rng); const a = new Float32Array(NO), b = new Float32Array(NO); think(g, new Float64Array(n), a); think(g, new Float64Array(n).fill(1), b); assert.ok(a.some((v, k) => Math.abs(v - b[k]!) > 0.01), 'ao fim de umas gerações, o que se sente já conta');
  }
  const w = new World(3); w.spring(); assert.ok(!('bare' in w.save().brine!), 'fora da regra nada se guarda');
});
