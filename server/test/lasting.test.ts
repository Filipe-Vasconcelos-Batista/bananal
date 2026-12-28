import assert from 'node:assert/strict';
import { test } from 'node:test';
import { narrate } from '../src/chronicle.ts';
import { DAY, SEASON, YEAR } from '../src/engine/config.ts';
import { decodeGenome, encodeGenome, G, inherit } from '../src/engine/genome.ts';
import { DAYS, keepOf, lastsOf, LONGEST, MANY, REPAIR } from '../src/engine/lasting.ts';
import { World, type Creature } from '../src/engine/world.ts';
import { bodyOf } from '../src/glossary.ts';
import { welcome } from '../src/newcomers.ts';
import { endures } from '../../web/src/lasting.ts';

const run = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } return w; }, print = (w: World) => JSON.stringify(w.save());
const near = (a: number, b: number, by = 1e-9) => assert.ok(Math.abs(a - b) < by, `${a} e ${b}`);
const body = (c: Creature) => [c.r, c.size, c.emax, c.vmax, c.upkeep, c.stage, c.range, c.life, c.tempo];

test('a zero é a vida de hoje sem custo, e o que se paga é um quinto do que a vida cresceu', () => {
  assert.equal(lastsOf(0), 1); assert.equal(keepOf(0), 1); assert.equal(lastsOf(1), LONGEST); near(keepOf(1), 1 + REPAIR);
  for (const g of [0.1, 0.5, 0.9]) { near(lastsOf(g + 0.1) / lastsOf(g), lastsOf(0.1)); near(keepOf(g) - 1, REPAIR * (lastsOf(g) - 1)); }
});
test('o outro lado é a troca ao contrário: metade da vida e menos um décimo do gasto; o gene desce abaixo de zero sozinho, e a ficha di-lo', () => {
  assert.equal(lastsOf(-1), 1 / LONGEST); near(keepOf(-1), 1 - REPAIR / 2); assert.match(endures({ gene: -1, lives: 0.7, usual: 1.4, costs: -0.1 }), /0,7 anos, em vez de 1,4\. Em troca, gasta menos 10%/);
  const w = new World(5); w.outlast(); run(w, 300); const m = w.creatures[0]!.genome.slice(); let low = 0; for (let i = 0; i < 200; i++) { inherit(G.last, m, m, null, w.rng); low = Math.min(low, m[G.last]!); assert.ok(m[G.last]! >= -1 && m[G.last]! <= 1); } assert.ok(low < 0); m[G.last] = -0.5; assert.equal(decodeGenome(encodeGenome(m))[G.last], -0.5);
});
test('muda a vida e o gasto parado, e mais nada do corpo; com o ritmo, as duas contas multiplicam-se', () => {
  const w = new World(5); w.dawdle(); w.outlast(); run(w, 300); const c = w.creatures[0]!;
  const with_ = (last: number, pace: number) => { c.genome[G.last] = last; c.genome[G.pace] = pace; w['derive'](c); return body(c); }, plain = with_(0, 0), long = with_(1, 0), slow = with_(0, 1), both = with_(1, 1);
  near(long[7]!, 2 * plain[7]!); near(long[4]!, 1.2 * plain[4]!); [0, 1, 2, 3, 5, 6, 8].forEach((i) => assert.equal(long[i], plain[i])); near(slow[7]! * slow[4]!, plain[7]! * plain[4]!); near(both[7]!, 4 * plain[7]!); near(both[4]!, 0.6 * plain[4]!);
});
test('quem se repara mais morre de velho mais tarde', () => {
  const w = new World(5); w.outlast(); run(w, 300); const [a, b] = w.creatures as [Creature, Creature]; b.genome[G.last] = 1; b.genome[G.size] = a.genome[G.size]!; w['derive'](a); w['derive'](b);
  for (const c of [a, b]) { c.born = w.tick - Math.ceil(a.life) - 1; c.health = 1; c.energy = 20; } w['bury'](); assert.ok(!w.creatures.includes(a)); assert.ok(w.creatures.includes(b));
});
test('desligada não deixa rasto; ligá-la não gasta a sorte nem mexe em quem já vive', () => {
  const w = new World(12, true, 2); w.irrigate(); run(w, 2000); assert.doesNotMatch(print(w), /"lasting"/); assert.equal(w.inspect(w.creatures[0]!.id)!.lasting, null);
  const luck = [...w.rng.s], bodies = w.creatures.map(body), dna = w.creatures.map((c) => encodeGenome(c.genome)), extras = w.extras, n = bodyOf(w, w.creatures[0]!.genome).length;
  assert.deepEqual(welcome(w, ['durar']), ['durar']); w.events.length = 0; assert.deepEqual([...w.rng.s], luck); assert.equal(w.extras, extras); assert.equal(bodyOf(w, w.creatures[0]!.genome).length, n + 1); assert.deepEqual(welcome(w, ['durar']), []);
  const b = World.load(JSON.parse(print(w))); for (const x of [w, b]) { x.creatures.forEach((c) => x['derive'](c)); assert.deepEqual(x.creatures.map(body), bodies); assert.deepEqual(x.creatures.map((c) => encodeGenome(c.genome)), dna); }
  const g = w.creatures[0]!.genome.slice(); g[G.last] = 0.25; assert.deepEqual(decodeGenome(encodeGenome(g)), g);
});
test('com o gene parado a zero a ilha vive a mesma história, instante a instante', () => {
  const a = new World(9, true, 2), b = new World(9, true, 2); b.outlast(); const child = b['child'].bind(b); b['child'] = (m, f) => { const g = child(m, f); g[G.last] = 0; return g; };
  run(a, 3 * DAY); run(b, 3 * DAY); const { lasting, ...rest } = JSON.parse(print(b)); assert.deepEqual(lasting, { told: false, days: 0 }); assert.deepEqual(rest, JSON.parse(print(a))); assert.ok(a.creatures.length > 10);
});
test('o gene herda-se e muda; guarda-se e volta igual a meio, e olhar não muda nada', () => {
  for (const more of [(w: World) => { w.belittle(); }, (w: World) => { w.unison(); w.dawdle(); w.attune(); w.minds = w.mindsMutate = true; }]) {
    const w = new World(7, true, 2); w.gale(); w.irrigate(); more(w); w.outlast(); run(w, 600); w.creatures.forEach((c, i) => { c.genome[G.last] = i % 3 / 2; w['derive'](c); }); const first = w['nextId']; run(w, DAY + 7);
    assert.ok(w.creatures.some((c) => c.id >= first && c.genome[G.last]! > 0)); w.lasting!.days = 5; const b = World.load(JSON.parse(print(w))); assert.equal(print(b), print(w)); assert.deepEqual(b.creatures.map(body), w.creatures.map(body));
    for (let i = 0; i < SEASON / 2; i++) { w.step(); b.step(); assert.deepEqual(b.events, w.events); w.events.length = b.events.length = 0; if (i % 50 === 0) { for (const c of b.creatures.slice(0, 5)) b.inspect(c.id); b.lasting!.longest(b); } } assert.equal(print(b), print(w));
  }
});
test('com a ligação cortada, a vida e o gasto são os de outro, e sempre os mesmos', () => {
  const w = new World(7, true); w.outlast(true); run(w, 600); w.creatures.forEach((c, i) => { c.genome[G.last] = i % 2; }); const first = w['nextId']; run(w, 2 * DAY); const kids = w.creatures.filter((c) => c.id >= first && c.parent); assert.ok(kids.length > 10);
  const lent = kids.map((c) => w.lasting!.of(w, c)); assert.ok(kids.some((c, i) => Math.abs(c.genome[G.last]! - lent[i]!) > 0.5)); run(w, 10); kids.forEach((c, i) => { w['derive'](c); assert.equal(w.lasting!.of(w, c), lent[i]); near(c.life, YEAR * (1.1 + 0.7 * c.genome[G.size]!) * lastsOf(lent[i]!), 1e-6); });
});
/** Duas espécies com nome do mesmo tamanho: a primeira com este gene, a segunda sem ele. */
function two(gene: number): { w: World; kin: Creature[] } {
  const w = new World(12, true, 2); w.outlast(); run(w, 3 * DAY); const all = w.creatures, [a, b] = [...w.species.values()] as [never, never] as unknown as { id: number; recognised: boolean }[]; assert.ok(all.length >= 2 * MANY); a!.recognised = b!.recognised = true;
  all.forEach((c, i) => { c.species = (i % 2 ? b! : a!).id; c.genome[G.size] = 0.5; c.genome[G.last] = i % 2 ? 0 : gene; w['derive'](c); }); return { w, kin: all.filter((c) => c.species === a!.id) };
}
test('é notícia uma vez, só quando quase toda a espécie dura bem mais do que as outras do seu tamanho, e só se se mantiver', () => {
  const { w, kin } = two(0.5), l = w.lasting!; for (let i = 1; i < DAYS; i++) w['lookForLasting'](l); assert.equal(w.events.length, 0); w['lookForLasting'](l); assert.equal(w.events.length, 1); assert.ok(l.told);
  const e = narrate(w.events[0]!)!; assert.match(e.text, new RegExp(`Todos os ${kin.length} .* 2,1 anos, .* 1,5\\.`)); assert.equal(two(0.2).w.lasting!.longest(two(0.2).w), null);
  // Se dois em cada dez não durarem mais, não é a espécie inteira; e quem é de outro tamanho não serve de comparação.
  kin.forEach((c, i) => { if (i % 5 === 0) { c.genome[G.last] = 0; w['derive'](c); } }); assert.equal(l.longest(w), null);
  const o = two(0.5); assert.ok(o.w.lasting!.longest(o.w)); o.w.creatures.forEach((c) => { if (!o.kin.includes(c)) c.genome[G.size] = 0.9; }); assert.equal(o.w.lasting!.longest(o.w), null);
  // Quem dura mais só por viver devagar não é notícia aqui.
  const s = two(0); s.w.dawdle(); s.kin.forEach((c) => { c.genome[G.pace] = 1; c.genome[G.last] = 0.01; s.w['derive'](c); }); assert.equal(s.w.lasting!.longest(s.w), null);
});
test('a ficha diz quanto pode viver e o que paga por isso', () => {
  const { w, kin } = two(1); assert.match(endures(w.inspect(kin[0]!.id)!.lasting!), /2,9 anos, em vez de 1,[45]\..* mais 20%/); assert.match(endures(w.inspect(w.creatures.find((c) => !kin.includes(c))!.id)!.lasting!), /^Se nada o matar antes/);
});
