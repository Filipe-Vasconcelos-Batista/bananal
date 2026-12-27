import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ages, boundaries, christen, dig, farewell, MEASURES, timeline, unlike, yearly } from '../src/ages.ts';
import { YEAR } from '../src/engine/config.ts';
import { Rng } from '../src/engine/rng.ts';
import { Store, type StatRow } from '../src/store.ts';

const noise = (rng: Rng) => Math.sqrt(-2 * Math.log(rng.next() + 1e-12)) * Math.cos(6.2832 * rng.next());
/** Anos de um mundo que muda devagar, com um salto de muitas medidas no ano `turn`, se houver. */
function world(years: number, turn = 0, seed = 3): StatRow[] {
  const rng = new Rng(seed), keys = ['species', 'polpa', 'casca', 'raiz', 'mel', 'ferrao', 'modos', 'fundo'] as const, x = keys.map(() => 0), out: StatRow[] = [];
  for (let y = 0; y < years; y++) { keys.forEach((_, k) => { x[k] = 0.7 * x[k]! + noise(rng); }); out.push({ tick: (y + 1) * YEAR, pop: 500 + 20 * noise(rng), carn: 100 + 5 * noise(rng), swim: 90 + 5 * noise(rng), trees: 300 + 10 * noise(rng), ...Object.fromEntries(keys.map((key, k) => [key, 50 + x[k]! + (turn && y >= turn ? 14 : 0)])) } as never); }
  return out;
}
test('onde muita coisa muda de uma vez há uma fronteira, e é nesse ano', () => {
  const { series } = yearly(world(120, 60)), b = boundaries(series.map((s) => s.v)); assert.equal(b.length, 1); assert.ok(Math.abs(b[0]! - 60) <= 2, String(b));
});
test('num mundo que só anda ao sabor do acaso quase nunca há fronteiras', () => {
  let n = 0; for (let s = 1; s <= 12; s++) n += +(boundaries(yearly(world(100, 0, s)).series.map((x) => x.v), s).length > 0); assert.ok(n <= 3, String(n));
});
test('a era de agora não tem nome, a que acabou tem, e o princípio chama-se princípio', () => {
  const a = ages(world(120, 60), [], [{ tick: 58 * YEAR, title: 'Uma regra' }, { tick: 90 * YEAR, title: 'Outra' }], 120 * YEAR); assert.equal(a.length, 2); assert.equal(a[0]!.name, 'O Princípio'); assert.equal(a[1]!.name, ''); assert.equal(a[1]!.to, 120);
  assert.deepEqual(a[1]!.mine.map((m) => m.title), ['Uma regra']); assert.ok(a[1]!.traits.length);
  assert.equal(ages(world(68, 60), [], [], 68 * YEAR).length, 1, 'ainda é cedo para o dizer');
});
test('cada nome só se usa outra vez se não houver mais nada a dizer', () => {
  const { series } = yearly(world(120, 60)), r = unlike(series, 60, 120), first = christen(r, []); assert.match(first, /^Era d/); assert.notEqual(christen(r, [first]), first);
  const only = r.slice(0, 1); assert.equal(christen(only, [first]), `Segunda ${first}`); assert.equal(christen(only, [first, `Segunda ${first}`]), `Terceira ${first}`); assert.equal(new Set(MEASURES.flatMap((m) => [m.more[0], m.less[0]])).size, 2 * MEASURES.length);
});
test('o que está escrito não muda, e num mundo já velho não se dá como novidade', () => {
  const s = new Store(':memory:'); for (const r of world(120, 60)) s.stat({ food: 0, gen: 0, skill: null, muta: null, neuronios: null, ...(r as object) } as never);
  const news = dig(s, 120 * YEAR); assert.equal(news.length, 1); assert.equal(news[0]!.type, 'idade'); const kept = s.ages(); assert.equal(kept.length, 1);
  assert.deepEqual(dig(s, 120 * YEAR), []); assert.deepEqual(s.ages(), kept); assert.equal(timeline(s, 120 * YEAR).length, 2); s.close();
  const text = farewell({ from: 8, to: 22, name: 'Era do Mel', traits: ['a', 'b'], people: 1, kinds: 1, stars: [], mine: [] }, 1).text; assert.match(text, /Foi do ano 9 ao ano 22, e durou 14 anos\./); assert.match(text, /a e b\./);
});
