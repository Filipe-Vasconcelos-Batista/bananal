import assert from 'node:assert/strict';
import { test } from 'node:test';
import { narrate } from '../src/chronicle.ts';
import { G, NG, NH, NI } from '../src/engine/genome.ts';
import { TOLD_AT } from '../src/engine/kinfolk.ts';
import { handed, teachKids } from '../src/engine/parents.ts';
import { NEARBY } from '../src/engine/raising.ts';
import { newTuned, OPENS } from '../src/engine/tuning.ts';
import { World, type Creature } from '../src/engine/world.ts';
import { welcome } from '../src/newcomers.ts';
import { minds } from '../../web/src/kinfolk.ts';
import { tells } from '../../web/src/tuning.ts';

const run = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } return w; }, print = (w: World) => JSON.stringify(w.save());
const OLD = -9999, place = (c: Creature, x: number) => { c.x = x; c.y = 700; };
/** Uma avó, a mãe, uma tia, um irmão adulto, uma cria e um estranho da mesma espécie. Todos os adultos aprenderam o mesmo a viver. Só a mãe está ao pé da cria, no 1000. */
function family(gene = 1): { w: World; granny: Creature; mother: Creature; aunt: Creature; brother: Creature; kid: Creature; stranger: Creature } {
  const w = new World(7, true, 2); w.adopt(); run(w, 100); const root = w.creatures[0]!, g = root.genome.slice(); for (const k of OPENS) g[k] = 1; g[G.shut] = 1; g[G.clan] = gene; w.creatures.length = 0; w.byId.clear(); w.events.length = 0;
  const born = (p: Creature | null) => w.spawn(g.slice(), 1000, 700, p, 60), granny = born(null), mother = born(granny), aunt = born(granny), brother = born(mother), kid = born(mother), stranger = born(null);
  for (const c of [granny, mother, aunt, brother, stranger]) { c.born = OLD; delete c.made; w['derive'](c); c.tuned = newTuned(c.genome, [], 1); for (let i = NG; i < NG + NI * NH; i++) c.tuned.mind[i] = c.genome[i]! * 1.5; c.mind = c.tuned.mind; place(c, 2000); } place(mother, 1000); place(kid, 1000); kid.tuned = newTuned(kid.genome, [], 1); kid.mind = kid.tuned.mind;
  return { w, granny, mother, aunt, brother, kid, stranger };
}
const kill = (w: World, c: Creature) => { w.creatures.splice(w.creatures.indexOf(c), 1); w['die'](c, 'fome'); }, lesson = (w: World) => teachKids(w, w.upbringing!), got = (c: Creature) => handed(c.tuned, c.genome).lived;

test('uma órfã aprende com a avó, um irmão adulto ou uma tia que tenha perto, com o mais próximo, e nunca com um estranho', () => {
  for (const who of ['granny', 'aunt', 'brother'] as const) {
    const f = family(), { w, mother, kid, stranger } = f; kill(w, mother); place(stranger, 1000); lesson(w); assert.equal(got(kid), 0); assert.equal(kid.lessons, undefined);
    place(f[who], 1060); lesson(w); assert.ok(got(kid) > 0); assert.ok(Math.abs(kid.lessons! - got(kid)) < 1e-9); assert.equal(w.inspect(kid.id)!.kinfolk!.from!.tie, { granny: 'avó', aunt: 'tia', brother: 'irmão' }[who]);
  }
  const { w, mother, kid, aunt, brother } = family(); kill(w, mother); place(aunt, 1100); place(brother, 1050); assert.equal(w.inspect(kid.id)!.kinfolk!.from!.tie, 'irmão'); brother.born = w.tick; assert.equal(w.inspect(kid.id)!.kinfolk!.from!.tie, 'tia', 'outra cria não ensina');
});
test('quem a gerou está primeiro; longe dela vale a família, e o gene diz quanto', () => {
  const { w, mother, kid, aunt } = family(); place(aunt, 1000); lesson(w); assert.equal(kid.lessons, undefined); assert.equal(w.inspect(kid.id)!.kinfolk!.from, null); const own = got(kid); assert.ok(own > 0);
  place(mother, 1000 + NEARBY + 1); lesson(w); assert.ok(kid.lessons! > 0); assert.equal(w.inspect(kid.id)!.kinfolk!.orphan, false);
  const take = (gene: number) => { const f = family(gene); kill(f.w, f.mother); place(f.aunt, 1000); const luck = [...f.w.rng.s]; lesson(f.w); assert.deepEqual([...f.w.rng.s], luck); return got(f.kid); };
  assert.equal(take(0), 0); assert.ok(Math.abs(take(0.5) / take(1) - 0.5) < 1e-3); assert.ok(Math.abs(take(1) - own) < 1e-6, 'com o gene no máximo é a mesma lição');
});
test('é notícia uma vez, e a ficha diz que é órfã e com quem aprende', () => {
  const { w, mother, kid, aunt } = family(); assert.equal(minds(w.inspect(kid.id)!.kinfolk!), ''); kill(w, mother); assert.match(minds(w.inspect(kid.id)!.kinfolk!), /órfã.*não aprende com ninguém/); place(aunt, 1000); w.events.length = 0;
  for (let i = 0; i < 60; i++) lesson(w); assert.ok(kid.lessons! >= TOLD_AT); const e = w.events.filter((x) => x.type === 'família'); assert.equal(e.length, 1); assert.match(narrate(e[0]!)!.text, /ficou órfã.*de uma tia/);
  const before = print(w), card = w.inspect(kid.id)!; assert.equal(print(w), before); assert.match(minds(card.kinfolk!), /órfã.*com uma tia.*veio-lhe \d+%/); assert.match(tells(card.tuning!), /do resto da família/); assert.equal(World.load(JSON.parse(before)).kinfolk!.told, true);
});
test('ligá-la não gasta a sorte nem muda nada com o gene a zero; herda-se, e guarda-se a meio', () => {
  const plain = (on: boolean) => { const w = new World(12, true, 2); w.apprentice(); run(w, 400); if (on) { const luck = [...w.rng.s]; assert.deepEqual(welcome(w, ['familia']), ['familia']); assert.deepEqual([...w.rng.s], luck); w['child'] = ((c) => (...a: Parameters<typeof c>) => { const g = c.apply(w, a); g[G.clan] = 0; return g; })(w['child']); } w.events.length = 0; return print(run(w, 500)).replace('"kinfolk":{"told":false},', '').replace(/"granny":\d+,?/g, '').replace(/,}/g, '}'); };
  assert.equal(plain(true), plain(false));
  const w = new World(12, true, 2); w.adopt(); assert.ok(w.upbringing && w.tuning && w.raising); run(w, 400); for (const c of w.creatures) { for (const k of OPENS) c.genome[k] = 0.6; c.genome[G.clan] = 0.5; } let moved = 0; for (let i = 0; i < 60; i++) { w.nextId++; if (w['child'](w.creatures[0]!.genome, null)[G.clan] !== 0.5) moved++; } assert.ok(moved > 0 && moved < 60);
  for (let i = 0; i < 30 && !w.creatures.some((c) => c.granny); i++) run(w, 100); assert.ok(w.creatures.some((c) => c.granny)); const b = World.load(JSON.parse(print(w))); assert.equal(print(b), print(w)); assert.equal(print(run(b, 200)), print(run(w, 200)));
});
