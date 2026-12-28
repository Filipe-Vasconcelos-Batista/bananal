import assert from 'node:assert/strict';
import { test } from 'node:test';
import { narrate } from '../src/chronicle.ts';
import { CARE_KEPT, CARE_RATE } from '../src/engine/care.ts';
import { STAGES } from '../src/engine/childhood.ts';
import { DAY, MEAT, SEASON } from '../src/engine/config.ts';
import { whole } from '../src/engine/flesh.ts';
import { decodeGenome, encodeGenome, G, NG, NI, randomGenome } from '../src/engine/genome.ts';
import { ALARM, AMPLE, BARE, BUILT, FEWEST, grows, HEED, NEARBY, partBorn, SMALL } from '../src/engine/raising.ts';
import { Rng } from '../src/engine/rng.ts';
import { World, type Creature } from '../src/engine/world.ts';
import { bodyOf } from '../src/glossary.ts';
import { welcome } from '../src/newcomers.ts';

const run = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } return w; }, print = (w: World) => JSON.stringify(w.save());
const near = (a: number, b: number, by = 1e-4) => assert.ok(Math.abs(a - b) < by, `${a} e ${b}`);
/** Uma mãe pronta a ter uma cria, parada e sozinha em terra, que só pensa em reproduzir-se. As crias saem com estes genes. */
function nest(undone: number, stay = 0, more: (w: World) => void = () => {}): { w: World; mother: Creature; bear: () => Creature } {
  const w = new World(3, false), g = randomGenome(new Rng(2)); w.spontaneous = false; w.foster(); more(w); g.fill(0, NG); g[G.size] = g[G.invest] = 0.5; g[G.undone] = undone; g[G.stay] = stay;
  const at = w.terrain.land[500]!, mother = w.spawn(g, (at % 120 + 0.5) * 20, (Math.floor(at / 120) + 0.5) * 20, null, 1000); mother.cooldown = 0; w['child'] = () => mother.genome.slice();
  return { w, mother, bear: () => { mother.energy = mother.emax; mother.cooldown = 0; mother.out[3] = 1; w.breed(mother, { near: null, mate: null } as never); return w.creatures.at(-1)!; } };
}
const body = (c: Creature) => [c.r, c.size, c.emax, c.vmax, c.upkeep, c.stage, c.range, c.life];

test('com o gene a zero nasce-se feito, e a carne com que se nasce desce a direito com o gene', () => {
  assert.equal(partBorn(0), 1); near(partBorn(1), FEWEST, 1e-9); near(partBorn(0.5), (1 + FEWEST) / 2, 1e-9); const { bear } = nest(0), kid = bear(); assert.equal(kid.made, undefined); assert.equal(kid.stage, STAGES);
  for (const u of [0.01, 0.3, 0.7, 1]) { const { bear } = nest(u), kid = bear(); near(kid.made!, partBorn(u) * whole(0.5)); assert.ok(kid.stage < STAGES && kid.r > 1 && kid.vmax > 0 && kid.energy <= kid.emax); }
});
test('a mãe gasta menos na mesma medida em que o corpo é menor, e a cria recebe menos também', () => {
  const spent = (u: number, more?: (w: World) => void) => { const { mother, bear } = nest(u, 0, more), kid = bear(); return [mother.emax - mother.energy, kid.energy] as const; }, full = spent(0);
  for (const u of [0.1, 0.5, 1]) { const [cost, got] = spent(u); near(cost, full[0] * partBorn(u)); near(got, full[1] * partBorn(u)); }
});
test('o que falta ao corpo sai do que come, até estar igual a quem nasceu feito, e nada se cria pelo caminho', () => {
  for (const flesh of [false, true]) {
    const a = nest(0.6, 0, (w) => { if (flesh) w.thrift(); }), kid = a.bear(), full = nest(0, 0, (w) => { if (flesh) w.thrift(); }).bear(); let last = kid.stage; assert.ok(kid.r < full.r && kid.upkeep < full.upkeep && kid.vmax < full.vmax);
    for (let i = 0; i < 100 && kid.made !== undefined; i++) { const had = kid.energy + kid.made, was = kid.made; kid.energy += 2; a.w['fed'](kid, 2, 0); near(kid.energy + (kid.made ?? whole(0.5)), had + 2); assert.ok((kid.made ?? whole(0.5)) - was <= 2 * BUILT + 1e-9); assert.ok(kid.stage >= last); last = kid.stage; }
    assert.equal(kid.made, undefined); assert.deepEqual(body(kid), body(full)); assert.ok(!('made' in kid));
  }
});
test('onde com fome não se cresce, o que uma cria faminta come fica nas reservas, e guarda-se', () => {
  assert.equal(grows(false, 0), BUILT); assert.equal(grows(true, BARE), 0); assert.equal(grows(true, AMPLE), BUILT); const a = nest(0.6, 0), kid = a.bear(); a.w.thrive(); assert.equal(World.load(JSON.parse(JSON.stringify(a.w.save()))).raising!.thrives, true);
  kid.energy = kid.emax * 0.05; const was = kid.made!, had = kid.energy; kid.energy += 0.5; a.w['fed'](kid, 0.5, 0); assert.equal(kid.made, was); near(kid.energy, had + 0.5); kid.energy = kid.emax * 0.9; a.w['fed'](kid, 0.5, 0); near(kid.made!, was + 0.5 * BUILT);
});
test('quem morre por acabar só deixa a carne que já tinha', () => {
  const left = (u: number) => { const { w, bear } = nest(u), kid = bear(); w.nf = 0; const e = kid.energy; w['die'](kid, 'fome'); let v = 0; for (let i = 0; i < w.nf; i++) if (w.fk[i] === MEAT) v += w.fv[i]!; return v - e / 2; };
  near(left(0), whole(0.5), 4.1); assert.ok(left(0.6) <= partBorn(0.6) * whole(0.5) + 1e-3);
});
test('só tem crias quem tem o corpo feito', () => {
  const { w, bear } = nest(0.5), kid = bear(), n = w.creatures.length, tryIt = () => { kid.energy = kid.emax; kid.cooldown = 0; kid.out[3] = 1; w.breed(kid, { near: null, mate: null } as never); return w.creatures.length - n; };
  assert.equal(tryIt(), 0); kid.energy = 0; for (let i = 0; i < 20; i++) { kid.energy += 20; w['fed'](kid, 20, 0); } assert.equal(tryIt(), 1);
});
test('quem fica dá de comer à cria, e metade do que ela recebe vira corpo enquanto não estiver feita', () => {
  const { w, mother, bear } = nest(0.5, 0.4), kid = bear(); mother.energy = mother.emax; const e = [mother.energy, kid.energy, kid.made!]; w.nurse(kid); const give = CARE_RATE * mother.genome[G.stay]!;
  near(mother.energy, e[0]! - give); near(kid.energy - e[1]!, give * CARE_KEPT * (1 - BUILT)); near(kid.made! - e[2]!, give * CARE_KEPT * BUILT);
  const none = nest(0.5, 0), k = none.bear(); none.mother.energy = none.mother.emax; none.w.nurse(k); assert.equal(none.mother.energy, none.mother.emax);
  near(nest(0, 1).mother.upkeep / nest(0, 0).mother.upkeep, 1 + HEED);
});
test('quem fica sente quem lhe morde a cria, quem não tem o gene não, e o alarme passa', () => {
  const scene = (stay: number, far = 0) => { const { w, mother, bear } = nest(0, stay), kid = bear(); const foe = w.spawn(mother.genome, 0, 0, null, 50); mother.a = 0; kid.x = mother.x + 40 + far; kid.y = mother.y; foe.x = kid.x; foe.y = mother.y + 30; w.wound(foe, kid, 0.01, 0.01, false, false, 1); return { w, mother, kid, foe, feel: () => { w.raising!.feel(w, mother); return [...w.raising!.threat]; } }; };
  const a = scene(0.5), [close, side, ahead] = a.feel(); near(close!, 0.5 * (1 - 40 / NEARBY)); assert.ok(side! > 0 && ahead! > 0); assert.ok(scene(1).feel()[0]! > close!); assert.deepEqual(scene(0).feel(), [0, 0, 0]); assert.deepEqual(scene(1, NEARBY).feel(), [0, 0, 0]);
  a.w.tick += ALARM; assert.ok(a.feel()[0]! > 0); a.w.tick++; assert.deepEqual(a.feel(), [0, 0, 0]);
  // A própria mãe não se avisa a si, e uma cria já crescida não avisa ninguém.
  const b = scene(1); b.w.tick += ALARM + 1; b.w.wound(b.mother, b.kid, 0.01, 0.01, false, false, 1); assert.deepEqual(b.feel(), [0, 0, 0]); b.kid.born = -DAY; b.w.wound(b.foe, b.kid, 0.01, 0.01, false, false, 1); assert.deepEqual(b.feel(), [0, 0, 0]);
});
test('a cria sente de que lado está quem a gerou, enquanto for cria, ele viver e estiver perto', () => {
  const { w, mother, bear } = nest(0), kid = bear(), feel = () => { w.raising!.feel(w, kid); return [...w.raising!.parent]; }; kid.a = 0; kid.x = mother.x + 60; kid.y = mother.y; const v = feel(); near(v[0]!, 1 - 60 / NEARBY); near(v[1]!, 0); near(v[2]!, -1);
  kid.x = mother.x + NEARBY + 1; assert.deepEqual(feel(), [0, 0, 0]); kid.x = mother.x + 60; mother.health = 0; assert.deepEqual(feel(), [0, 0, 0]); mother.health = 1; kid.born = -DAY; assert.deepEqual(feel(), [0, 0, 0]);
});
test('desligada não deixa rasto, ligá-la não gasta a sorte da ilha, e os sentidos novos entram sem ligação', () => {
  const w = new World(12, true, 2); w.irrigate(); run(w, 2000); assert.doesNotMatch(print(w), /"raising"|"made"/); assert.ok(w.creatures.every((c) => c.genome[G.undone] === 0 && c.genome[G.stay] === 0)); assert.equal(w.inspect(w.creatures[0]!.id)!.raising, null);
  const luck = [...w.rng.s], x = w['extra'].length, n = bodyOf(w, w.creatures[0]!.genome).length; assert.deepEqual(welcome(w, ['criar']), ['criar']); w.events.length = 0; assert.deepEqual([...w.rng.s], luck); assert.equal(w['extra'].length, x + 6); assert.equal(bodyOf(w, w.creatures[0]!.genome).length, n + 2); assert.deepEqual(welcome(w, ['criar']), []);
  for (const c of w.creatures) { const g = c.genome, end = g.length; for (let h = 0; h < 10; h++) for (let j = x; j < x + 6; j++) assert.equal(g[NG + NI * 10 + 77 + h * (x + 6) + j], 0); assert.ok(end > 0); assert.equal(c.stage, STAGES); }
  const g = w.creatures[0]!.genome.slice(); g[G.undone] = 0.25; g[G.stay] = 0.75; assert.deepEqual(decodeGenome(encodeGenome(g)), g);
  const small = new World(3, false); small.rear(); assert.throws(() => small.foster()); assert.throws(() => w.rear());
});
/** Uma ilha com muita gente de todos os feitios. */
function island(more: (w: World) => void = () => {}): World { const w = new World(7, true, 2); w.gale(); w.irrigate(); more(w); w.foster(); run(w, 600); w.creatures.forEach((c, i) => { c.genome[G.undone] = i % 3 / 2; c.genome[G.stay] = i % 2 * 0.8; w['derive'](c); }); return w; }
test('guarda-se e volta igual a meio do crescimento, e olhar não muda nada', () => {
  for (const more of [() => {}, (w: World) => { w.unison(); w.thrift(); w.satiate(); }, (w: World) => { w.minds = w.mindsMutate = true; w.attune(); w.nourish(); }]) {
    const w = island(more); for (let i = 0; i < 4 * DAY && !(w.creatures.some((c) => c.made !== undefined) && w.save().raising!.alarms.length); i++) run(w, 1); assert.ok(w.creatures.some((c) => c.made !== undefined)); assert.ok(w.save().raising!.alarms.length);
    const b = World.load(JSON.parse(print(w))); assert.equal(print(b), print(w)); assert.deepEqual(b.creatures.map(body), w.creatures.map(body));
    for (let i = 0; i < SEASON / 2; i++) { w.step(); b.step(); w.events.length = b.events.length = 0; if (i % 50 === 0) for (const c of b.creatures.slice(0, 5)) b.inspect(c.id); } assert.equal(print(b), print(w));
  }
});
test('com a ligação cortada o gene herda-se igual, mas o corpo é o que manda o gene de outro', () => {
  const w = new World(7, true); w.foster(true); run(w, 600); w.creatures.forEach((c, i) => { c.genome[G.undone] = i % 2; }); const spawn = w.spawn.bind(w), seen: [number, number][] = []; w.spawn = (g, x, y, p, e, kin, part) => { if (p) seen.push([g[G.undone]!, part!]); return spawn(g, x, y, p, e, kin, part); };
  run(w, 2 * DAY); assert.ok(seen.length > 20); assert.ok(seen.some(([g, p]) => g > 0.8 && p > 0.9) && seen.some(([g, p]) => g < 0.2 && p < 0.2));
});
test('as notícias saem uma vez cada, quando mais de metade de uma espécie é assim, e dizem o que se mediu', () => {
  const w = new World(12, true, 2); w.foster(); run(w, 3 * DAY); const all = w.creatures, r = w.raising!; assert.ok(all.length >= 12); const s = w.species.get(all[0]!.species)!; for (const c of all) { c.species = s.id; c.genome[G.undone] = c.genome[G.stay] = 0; } s.recognised = true; s.count = all.length; r.days = [50, 50];
  w['lookForBrood'](r); assert.equal(w.events.length, 0); all.forEach((c, i) => { if (i % 3) c.genome[G.undone] = 0.5; if (i % 4) c.genome[G.stay] = 0.5; }); r.days = [50, 50]; w['lookForBrood'](r); w['lookForBrood'](r);
  const [a, b] = w.events.map((e) => narrate(e)!); assert.equal(w.events.length, 2); assert.match(a!.text, new RegExp(`Dos ${all.length} .* ${all.filter((_, i) => i % 3).length} têm .* 5[23]%`)); assert.match(b!.text, new RegExp(` ${all.filter((_, i) => i % 4).length} têm`)); assert.deepEqual(r.told, [true, true]);
});
test('onde todos nascem pequenos, o gene a zero dá três décimos da carne, e no máximo dá o vigésimo de sempre', () => {
  const small = (w: World) => w.belittle();
  for (const [u, part] of [[0, SMALL], [0.5, (SMALL + FEWEST) / 2], [1, FEWEST]] as const) { const { mother, bear } = nest(u, 0, small), kid = bear(); near(kid.made!, part * whole(0.5)); near(mother.emax - mother.energy, (() => { const o = nest(0); o.bear(); return o.mother.emax - o.mother.energy; })() * part); }
  const { bear } = nest(0, 0, small), kid = bear(), full = nest(0).bear(); assert.ok(kid.r / full.r > 0.6 && kid.r / full.r < 0.7 && kid.vmax < full.vmax && kid.emax < full.emax && kid.stage < STAGES);
});
test('os pequenos ligam-se a uma ilha viva sem mexer em quem lá está nem na sorte, e guardam-se com ela', () => {
  for (const had of [false, true]) {
    const w = new World(5); if (had) w.foster(); run(w, 2400); const grown = w.creatures.map((c) => [c.id, c.stage, c.r]), luck = [...w.rng.s];
    assert.deepEqual(welcome(w, ['pequenos']), ['pequenos']); w.events.length = 0; assert.deepEqual(welcome(w, ['criar', 'pequenos']), []); assert.deepEqual([...w.rng.s], luck); assert.deepEqual(w.creatures.map((c) => [c.id, c.stage, c.r]), grown);
    const first = w['nextId'], b = World.load(JSON.parse(print(w))); assert.ok(b.raising!.small); run(w, 1200); run(b, 1200); assert.equal(print(w), print(b));
    const kids = w.creatures.filter((c) => c.id >= first && c.parent); assert.ok(kids.length > 3); for (const k of kids) assert.ok(k.stage < STAGES || w.tick - k.born > 20, 'só fica feito depois de comer');
  }
  const w = new World(5); w.rear(); assert.throws(() => w.belittle()); const plain = new World(5); plain.foster(); assert.ok(!('small' in plain.save().raising!));
});
