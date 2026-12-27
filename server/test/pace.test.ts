import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BANANA, BIRTH_COOLDOWN, MATURITY, SEASON, YEAR } from '../src/engine/config.ts';
import { decodeGenome, encodeGenome, G, GENOME_LEN, NG, NH, NI, OUTPUTS } from '../src/engine/genome.ts';
import { beats, SLOWEST, tempoOf } from '../src/engine/pace.ts';
import { World, type Creature } from '../src/engine/world.ts';
import { bodyOf } from '../src/glossary.ts';
import { TRAITS } from '../src/inventions.ts';

const go = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } return w; }, print = (w: World) => JSON.stringify(w.save()), near = (a: number, b: number, e = 1e-9) => assert.ok(Math.abs(a - b) <= e, `${a} e ${b}`);
const bias = (o: string) => NG + NI * NH + OUTPUTS.indexOf(o as never) * (NH + 1) + NH;
/** Um bicho sozinho numa ilha vazia, que anda sempre com a mesma força. */
const lone = (pace: number, o: { walk?: number; energy?: number; rules?: (w: World) => void } = {}): { w: World; c: Creature } => {
  const w = new World(3, true, 2); w.spontaneous = false; w.creatures.length = 0; w.byId.clear(); w['nf'] = 0; w.trees.length = 0; o.rules?.(w); w.dawdle();
  const g = new Float32Array(GENOME_LEN); g[G.size] = 0.5; g[G.speed] = 0.5; g[G.breath] = 0.5; g[G.pace] = pace; g[bias('andar')] = Math.atanh(o.walk ?? 0); g[bias('reproduzir')] = -3; const c = w.spawn(g, 1200, 750, null, o.energy ?? 60); return { w, c };
};

test('o corpo todo abranda na mesma medida, e a vida estica-se outro tanto', () => {
  const { c: a } = lone(0), { c: b } = lone(1), { c: m } = lone(0.05); assert.equal(a.tempo, 1); assert.equal(b.tempo, 1 - SLOWEST);
  for (const k of ['upkeep', 'vmax'] as const) near(b[k], a[k] * b.tempo); near(b.life, a.life / b.tempo); assert.equal(a.cooldown, MATURITY); assert.equal(b.cooldown, MATURITY / b.tempo);
  for (const k of ['emax', 'r', 'range'] as const) assert.equal(b[k], a[k]); assert.ok(m.tempo < 1 && m.tempo > 0.97, 'o primeiro passo é pequeno');
  let n = 0; for (let t = 1; t <= 1000; t++) if (beats(0.6, t)) n++; assert.equal(n, 600); assert.ok(beats(1, 7));
});
test('cada passo custa o mesmo, e a mesma energia dá para ir ao mesmo sítio, só que mais tarde', () => {
  const trip = (pace: number, n: number) => { const { w, c } = lone(pace, { walk: 0.8 }); c.v = 0; let far = 0; const had = c.energy; for (let i = 0; i < n; i++) { c.x = 1200; c.y = 750; c.a = 0; w.step(); far += c.v; } return { far, spent: had - c.energy }; };
  const a = trip(0, 400), b = trip(1, 800); assert.ok(a.far > 100 && a.spent > 1); near(b.far / a.far, 1, 0.02); near(b.spent / a.spent, 1, 0.02);
});
test('digere e pasta mais devagar, e a boca só apanha fruta nos instantes que lhe cabem', () => {
  const juice = (pace: number) => { const { w, c } = lone(pace, { rules: (x) => x.satiate() }); c.energy = 1; c.belly.room[0] = c.belly.food[0] = 20; w.digest(c); return c.energy - 1; }; near(juice(1), juice(0) / 2);
  const crop = (pace: number) => { const { w, c } = lone(pace, { rules: (x) => x.pasture() }); w.grass!.lawn.fill(1); c.energy = 1; w['graze'](c, w.grass!, 0, 0, 0); return c.menu[0]; }; assert.ok(crop(0) > 0); near(crop(1), crop(0) / 2);
  const bites = (pace: number) => { const { w, c } = lone(pace); w.flora = false; for (let i = 0; i < 40; i++) { c.energy = 1; w['nf'] = 0; w['addFood'](BANANA, c.x, c.y, 0, w.tick - 900); w.step(); } return c.eaten; }; const plain = bites(0); assert.equal(plain, 40); assert.ok(Math.abs(bites(1) - plain / 2) <= 1);
});
test('espera mais entre crias, e o que vem de fora custa-lhe o mesmo por instante', () => {
  const wait = (pace: number) => { const { w, c } = lone(pace); c.cooldown = 0; c.energy = c.emax; c.genome[bias('reproduzir')] = 3; c.out[3] = 1; go(w, 2); assert.equal(c.kids, 1); return c.cooldown; }; assert.ok(Math.abs(wait(0) - BIRTH_COOLDOWN) <= 2); assert.ok(Math.abs(wait(1) - 2 * BIRTH_COOLDOWN) <= 2);
  const sick = (pace: number) => { const cost = (ill: boolean) => { const { w, c } = lone(pace); if (ill) { c.plague = 1; c.heals = 1e9; w.plagues.set(1, { id: 1, born: 0, way: 0, key: 0, infected: 1, dead: 0, active: 1, peak: 1, known: true }); } const had = c.energy; w.move(c, w['going']); return had - c.energy; }; return cost(true) - cost(false); }; assert.ok(sick(0) > 0); near(sick(1), sick(0));
});
test('o gene começa a zero e só muda com a regra; com a ligação cortada muda e não faz nada', () => {
  const g = new Float32Array(GENOME_LEN); g[G.shut] = 0.5; const plain = encodeGenome(g); g[G.pace] = 0.4; assert.ok(encodeGenome(g).length > plain.length); near(decodeGenome(encodeGenome(g))[G.pace]!, 0.4, 1e-6); near(tempoOf(g), 0.8, 1e-6);
  const off = go(new World(12, true, 2), 3000); assert.doesNotMatch(print(off), /"paced"|"tempo"/); assert.ok(off.creatures.every((c) => c.genome[G.pace] === 0 && c.tempo === 1)); assert.equal(off.inspect(off.creatures[0]!.id)!.pace, null); assert.ok(!TRAITS.find((t) => t.key === 'devagar')!.on(off));
  const was = print(off), s = [...off.rng.s], n = bodyOf(off, off.creatures[0]!.genome).length; off.dawdle(); assert.deepEqual(off.rng.s, s); assert.equal(print(off).replace('"paced":true,', ''), was); assert.equal(bodyOf(off, off.creatures[0]!.genome).length, n + 1);
  go(off, 3000); assert.ok(off.creatures.some((c) => c.genome[G.pace]! > 0 && c.tempo < 1)); const numb = go(new World(12, true, 2), 1000); numb.dawdle(true); go(numb, 5000); assert.ok(numb.creatures.some((c) => c.genome[G.pace]! > 0)); assert.ok(numb.creatures.every((c) => c.tempo === 1));
});
for (const more of [false, true]) test(`guardar ou observar a meio não muda o futuro${more ? ', também com erva, barriga, infância e todos a decidir ao mesmo tempo' : ''}`, () => {
  const w = new World(11, true, 2); if (more) { w.rear(); w.irrigate(); w.pasture(); w.satiate(); w.warm(); w.unison(); } go(w, 900); w.dawdle(); w.creatures.forEach((c, i) => { c.genome[G.pace] = i % 5 / 4; w['derive'](c); }); go(w, 1337);
  const b = World.load(JSON.parse(print(w))); assert.ok(b.paced && b.paceMutates); assert.equal(print(b), print(w)); assert.deepEqual(b.creatures.map((c) => [c.tempo, c.life, c.upkeep]), w.creatures.map((c) => [c.tempo, c.life, c.upkeep])); assert.ok(w.creatures.some((c) => c.tempo < 1));
  for (let i = 0; i < SEASON / 2; i++) { w.step(); b.step(); assert.deepEqual(b.events, w.events); w.events.length = b.events.length = 0; if (i % 50 === 0) for (const c of b.creatures.slice(0, 5)) { const p = b.inspect(c.id)!.pace!; assert.equal(p.tempo, c.tempo); near(p.lives, c.life / YEAR); } } assert.equal(print(b), print(w));
});
