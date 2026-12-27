import assert from 'node:assert/strict';
import { test } from 'node:test';
import { narrate } from '../src/chronicle.ts';
import { DAY } from '../src/engine/config.ts';
import { DOTES, FOND_DAYS, SWEET } from '../src/engine/fondness.ts';
import { G } from '../src/engine/genome.ts';
import { NEARBY } from '../src/engine/raising.ts';
import { HOPING, OPENS } from '../src/engine/tuning.ts';
import { World, type Creature } from '../src/engine/world.ts';
import { welcome } from '../src/newcomers.ts';
import { dotes } from '../../web/src/fondness.ts';

const run = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } return w; }, print = (w: World) => JSON.stringify(w.save());
const near = (a: number, b: number, by = 1e-6) => assert.ok(Math.abs(a - b) < by, `${a} e ${b}`);
/** Um adulto com esta dose do gene, uma cria sua a 60 e outra de alguém a 30. */
function family(fond: number, astray = false): { w: World; mother: Creature; kid: Creature; other: Creature } {
  const w = new World(5); w.cherish(astray); run(w, 300); const [mother, stranger] = w.creatures as [Creature, Creature], g = mother.genome.slice(); mother.genome[G.fond] = fond; w['derive'](mother);
  w.creatures.forEach((c) => { c.born = -DAY; }); const kid = w.spawn(g, 0, 0, mother, 40), other = w.spawn(g, 0, 0, stranger, 40); mother.kids = stranger.kids = 1; mother.x = mother.y = 1000; kid.x = 1060; other.x = 1030; kid.y = other.y = 1000; return { w, mother, kid, other };
}
test('sabe bem ter perto a sua cria enquanto ela cresce, e a dos outros não conta', () => {
  const { w, mother, kid } = family(0.5), f = w.fondness!, sweet = () => { w.tick++; return f.sweet(w, mother); }; near(sweet(), SWEET * 0.5 * (1 - 60 / NEARBY)); mother.genome[G.fond] = 0; assert.equal(sweet(), 0); mother.genome[G.fond] = 0.5;
  kid.x = 1000 + NEARBY + 1; assert.equal(sweet(), 0); kid.x = 1060; kid.born = -DAY; assert.equal(sweet(), 0);
  const o = family(0.5, true); near(o.w.fondness!.sweet(o.w, o.mother), SWEET * 0.5 * (1 - 30 / NEARBY));
});
test('é mais um sinal no que se aprende, habitua-se a ele, e custa um centésimo do gasto parado', () => {
  const { w, mother } = family(1); for (const k of OPENS) mother.genome[k] = 0.5; mother.genome[G.shut] = 1; mother.born = w.tick; mother.tuned = null; const hope: number[] = [];
  const f = w.fondness!, felt = SWEET * f.near(w, mother); w['hidden'].fill(0); for (let i = 0; i < 1500; i++) { w['hone'](mother, w.tuning!); hope.push(mother.tuned!.hope); } near(hope[0]!, HOPING * felt); near(hope.at(-1)!, felt);
  mother.genome[G.fond] = 0; w['derive'](mother); const bare = mother.upkeep; mother.genome[G.fond] = 1; w['derive'](mother); near(mother.upkeep / bare, 1 + DOTES);
});
test('desligada não deixa rasto; ligá-la traz as outras duas e não mexe na sorte nem nos corpos de quem já vive', () => {
  const w = run(new World(12, true, 2), 600), luck = [...w.rng.s], bodies = w.creatures.map((c) => [c.r, c.upkeep, c.life]); assert.doesNotMatch(print(w), /"fondness"/); assert.equal(w.inspect(w.creatures[0]!.id)!.fondness, null);
  welcome(w, ['gostar']); assert.ok(w.tuning && w.raising && w.fondness); assert.deepEqual([...w.rng.s], luck); w.creatures.forEach((c) => w['derive'](c)); assert.deepEqual(w.creatures.map((c) => [c.r, c.upkeep, c.life]), bodies);
});
test('guarda-se e volta igual a meio, e olhar não muda nada', () => {
  const w = new World(7, true, 2); w.cherish(); run(w, 600); w.creatures.forEach((c, i) => { for (const k of OPENS) c.genome[k] = 0.5; c.genome[G.shut] = 1; c.genome[G.fond] = i % 3 / 2; w['derive'](c); }); let felt = 0;
  for (let i = 0; i < DAY && !felt; i++) { run(w, 1); for (const c of w.creatures) felt = Math.max(felt, w.fondness!.sweet(w, c)); } assert.ok(felt > 0); const b = World.load(JSON.parse(print(w))); assert.equal(print(b), print(w));
  for (let i = 0; i < DAY; i++) { w.step(); b.step(); w.events.length = b.events.length = 0; if (i % 50 === 0) for (const c of b.creatures.slice(0, 5)) b.inspect(c.id); } assert.equal(print(b), print(w));
});
test('a notícia sai uma vez, quando mais de metade de uma espécie é assim, e a ficha só fala de quem tem o gene', () => {
  const w = run(new World(12, true, 2), DAY); w.cherish(); const all = w.creatures, s = w.species.get(all[0]!.species)!, f = w.fondness!; for (const c of all) c.species = s.id; s.recognised = true; s.count = all.length; f.days = FOND_DAYS;
  w['lookForFond'](f); assert.equal(w.events.length, 0); all.forEach((c, i) => { if (i % 3) c.genome[G.fond] = 0.5; }); f.days = FOND_DAYS; w['lookForFond'](f); assert.equal(w.events.length, 1); assert.ok(f.told); assert.match(narrate(w.events[0]!)!.text, new RegExp(`A ${all.filter((_, i) => i % 3).length} dos ${all.length} .*não muda nada`));
  assert.equal(dotes(w.inspect(all[0]!.id)!.fondness!), ''); assert.match(dotes(w.inspect(all[1]!.id)!.fondness!), /^Sabe-lhe bem .* não lhe serve de nada/);
});
