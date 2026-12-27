import assert from 'node:assert/strict';
import { test } from 'node:test';
import { decodeGenome, encodeGenome, G, NG, NH, NI, randomGenome, samePieces, widen, type Genome } from '../src/engine/genome.ts';
import { COPY, follow, handed, passed } from '../src/engine/parents.ts';
import { Rng } from '../src/engine/rng.ts';
import { changed, newTuned, OPENS, packTuned, SENSES, unpackTuned } from '../src/engine/tuning.ts';
import { narrate } from '../src/chronicle.ts';
import { World } from '../src/engine/world.ts';
import { NEWCOMERS, welcome } from '../src/newcomers.ts';

const run = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } return w; }, print = (w: World) => JSON.stringify(w.save());
const open = (g: Genome): Genome => { for (const k of OPENS) g[k] = 0.6; return g; }, copy = (g: Genome): Genome => decodeGenome(encodeGenome(g));
/** Uma ilha onde todos têm as ligações abertas e as crias nascem pequenas. */
function island(more: (w: World) => void = () => {}, rule = true): World { const w = new World(7, true, 2); w.gale(); w.irrigate(); more(w); w.attune(); w.belittle(); if (rule) w.apprentice(); run(w, 600); for (const c of w.creatures) open(c.genome); return w; }

test('aproxima-se do que o adulto tem hoje, sem trocar de sinal nem passar do dobro, e só no que está aberto', () => {
  for (const big of [false, true]) {
    const g = randomGenome(new Rng(5)); g[G.openFood] = 1; const kid = big ? widen(g) : g, his = randomGenome(new Rng(6)), from = big ? widen(his) : his, t = newTuned(kid, [], 1);
    const gap = () => { let d = 0; for (let i = NG; i < kid.length; i++) d += Math.abs(t.mind[i]! - from[i]!); return d; }, was = gap(); for (let i = 0; i < 400; i++) follow(t, kid, { mind: from, genome: from, tuned: null }, 1);
    assert.ok(gap() < was); let moved = 0; for (let i = 0; i < kid.length; i++) if (t.mind[i] !== kid[i]) { moved++; assert.ok(t.mind[i]! * kid[i]! >= 0); assert.ok(Math.abs(t.mind[i]!) <= 2 * Math.abs(kid[i]!) + 1e-6); }
    assert.ok(moved > 0 && moved <= 7 * NH); const h = handed(t, kid); assert.ok(h.all > 0.1); assert.ok(h.lived < 1e-9, 'este adulto não aprendeu nada a viver'); assert.ok(Math.abs(h.all - changed(t, kid)) < 1e-6);
  }
});
test('o que se aprendeu a viver passa para a cria e para a cria dela, cada vez menos, e nenhuma o tem nos genes', () => {
  const g = open(randomGenome(new Rng(3))), wise = newTuned(g, [], 1); for (let i = NG; i < NG + NI * NH; i++) if ((i - NG) % NI !== 0) wise.mind[i] = g[i]! * 1.2;
  let from = { mind: wise.mind, genome: g, tuned: wise }; const got: number[] = []; for (let k = 0; k < 2; k++) { const t = newTuned(g, [], 1); for (let i = 0; i < 20; i++) follow(t, g, from, 1); const h = handed(t, g); got.push(h.lived); assert.ok(Math.abs(h.all - h.lived) < 1e-5, 'os genes são os mesmos: só passou o que se aprendeu'); from = { mind: t.mind, genome: g, tuned: t }; }
  const kept = 1 - (1 - COPY * 0.6) ** 20; assert.ok(got[0]! > 0.02 && got[1]! > 0.005); assert.ok(Math.abs(got[1]! / got[0]! - kept) < 0.02, `${got} ${kept}`);
});
test('o que a própria cria viveu não conta como vindo de outro', () => {
  const g = open(randomGenome(new Rng(3))), t = newTuned(g, [], 1), same = { mind: g, genome: g, tuned: null }; follow(t, g, same, 1); for (let i = 0; i < t.at.length; i += 4) for (let h = 0; h < NH; h++) t.mind[t.at[i + 2]! + h * t.at[i + 3]!]! *= 1.1;
  assert.ok(changed(t, g) > 0.05); assert.ok(handed(t, g).lived < 1e-6); assert.ok(handed(t, g).all < 1e-6);
  const back = unpackTuned(packTuned(t, g), g, []); assert.deepEqual(back, t);
});
test('uma peça copiada há pouco aprende com o original', () => {
  const g = widen(randomGenome(new Rng(4))), other = g.slice(); assert.deepEqual(samePieces(g, other), Array.from({ length: NH }, (_, h) => h)); g[NG + 7] = 99; g[NG + 8] = 3; assert.equal(samePieces(g, other)[0], 2); g[NG + 8] = 0; assert.equal(samePieces(g, other)[0], -1);
});
test('desligada não deixa rasto, ligá-la não gasta a sorte da ilha, e sem ligações abertas não muda nada', () => {
  const off = island(() => {}, false); assert.doesNotMatch(print(off), /upbringing/); assert.equal(off.inspect(off.creatures[0]!.id)!.tuning!.handed, undefined);
  const plain = (on: boolean) => { const w = new World(12, true, 2), spawn = w.spawn.bind(w); w.spawn = (g, ...rest) => { const v = g.slice(); for (const k of OPENS) v[k] = 0; return spawn(v, ...rest); }; w.irrigate(); w.attune(); w.belittle(); run(w, 1500); if (on) assert.deepEqual(welcome(w, ['pais']), ['pais']); w.events.length = 0; return print(run(w, 800)).replace('"upbringing":{"told":false},', ''); };
  assert.equal(plain(true), plain(false));
  const w = new World(12, true, 2); assert.equal(NEWCOMERS.pais!.has(w), false); w.apprentice(); assert.ok(w.tuning && w.raising && w.upbringing);
});
test('numa ilha as crias aprendem mesmo com quem as gerou, e só com ele por perto', () => {
  const w = island(); let near = 0; for (let i = 0; i < 1500 && !near; i++) { w.step(); w.events.length = 0; near = w.creatures.filter((c) => handed(c.tuned, c.genome).all > 0.002).length; } assert.ok(near > 0);
  const c = w.creatures.find((x) => handed(x.tuned, x.genome).all > 0.002)!; assert.ok(w.inspect(c.id)!.tuning!.handed!.all > 0.002); const kid = w.spawn(copy(c.genome), c.x, c.y, c, 50); assert.equal(kid.tuned, null); assert.deepEqual(kid.mind, c.genome);
});
test('guarda-se e volta igual a meio do que se está a aprender, e olhar não muda nada', () => {
  for (const more of [() => {}, (w: World) => w.unison(), (w: World) => { w.minds = w.mindsMutate = true; }]) {
    const w = island(more); run(w, 900); assert.ok(w.creatures.some((c) => c.tuned?.taught)); const b = World.load(JSON.parse(print(w))); assert.equal(print(b), print(w));
    for (let i = 0; i < 600; i++) { w.step(); b.step(); w.events.length = b.events.length = 0; if (i % 50 === 0) for (const c of b.creatures.slice(0, 5)) b.inspect(c.id); } assert.equal(print(b), print(w));
  }
});
test('é notícia o hábito que passou por três, e só esse', () => {
  const g = open(randomGenome(new Rng(3))), wise = newTuned(g, [], 1), pupil = newTuned(g, [], 1), last = newTuned(g, [], 1); for (let i = 0; i < wise.at.length; i += 4) for (let h = 0; h < NH; h++) { const p = wise.at[i + 2]! + h * wise.at[i + 3]!; wise.mind[p] = g[p]! * 1.6; }
  for (let i = 0; i < 40; i++) follow(pupil, g, { mind: wise.mind, genome: g, tuned: wise }, 1); assert.equal(passed(pupil, g), null, 'só passou por dois'); assert.ok(handed(pupil, g).lived > 0.3);
  for (let i = 0; i < 40; i++) follow(last, g, { mind: pupil.mind, genome: g, tuned: pupil }, 1); const h = passed(last, g)!; assert.ok(h.by > 0.1); assert.ok(SENSES[h.sense]);
  const undone = { ...last, mind: g }; assert.equal(passed(undone, g), null, 'o que viveu desfê-lo');
  const w = island(), c = w.creatures.find((x) => !w.suckles(x) || !x.parent)!; c.born = -9999; delete c.made; w['derive'](c); c.genome = g; c.tuned = last; w['lookForHabit'](w.upbringing!); const e = w.events.filter((x) => x.type === 'hábito'); assert.equal(e.length, 1); assert.match(narrate(e[0]!)!.text, /genes de nenhum dos três.*mais forte do que os genes mandavam/);
  assert.equal(World.load(JSON.parse(print(w))).upbringing!.told, true);
});
