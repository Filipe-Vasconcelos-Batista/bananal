import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DAY, TILE, TW, YEAR } from '../src/engine/config.ts';
import { ROOTS, SWEEP } from '../src/engine/grass.ts';
import { altered, donor, feeds, hurry, taken, torn, toughness } from '../src/engine/tussock.ts';
import { World } from '../src/engine/world.ts';
import { narrate } from '../src/chronicle.ts';
import { welcome } from '../src/newcomers.ts';
import { Tufts } from '../src/frame.ts';

const print = (w: World): string => JSON.stringify(w.save()), run = (w: World, n: number) => { for (let i = 0; i < n; i++) w.step(); return w; };
/** Uma ilha com erva e sem bichos nem árvores, e uma casa do meio de um prado. */
function field(seed = 3) { const w = new World(seed, false, 2); w.spontaneous = false; w.pasture(); w.trees = []; w.treesRev++; w.nf = 0; w.bristle(); const cap = w.lawnCaps(), at = w.terrain.land.find((i) => [-TW - 1, -TW, -TW + 1, -1, 0, 1, TW - 1, TW, TW + 1].every((d) => cap[i + d]! > 0.5))!; return { w, at, cap }; }

test('a erva de fora fica com a casa tantas vezes quanto pesa ao pé da que lá estava, e vem das vizinhas que mais têm', () => {
  assert.equal(taken(0, 0.03), 1); assert.equal(taken(0.5, 0), 0); assert.ok(taken(0.03, 0.03) > 15 * taken(0.9, 0.03)); assert.ok(Math.abs(taken(0.04, 0.1) - 0.1 * ROOTS / (0.04 + 0.1 * ROOTS)) < 1e-12);
  const lawn = new Float32Array(TW * 3), tough = new Float32Array(TW * 3), i = TW + 5; assert.equal(donor(lawn, tough, i, 0.5), -1); lawn[i] = 1; assert.equal(donor(lawn, tough, i, 0.5), -1, 'de si própria não');
  lawn[i - 1] = 0.75; lawn[i + 1] = 0.25; const from = (n: number) => { let k = 0; for (let q = 0; q < 1000; q++) if (donor(lawn, tough, i, q / 1000) === n) k++; return k; }; assert.equal(from(i - 1), 750); tough[i - 1] = 1; assert.ok(from(i - 1) < 750, 'a rija cresce mais devagar e chega menos longe');
  lawn[TW * 2 - 1] = 1; assert.equal(donor(lawn, tough, TW, 0.5), -1, 'não dá a volta ao mapa'); lawn[1] = lawn[TW + 1] = 0.5; assert.ok([1, TW + 1].includes(donor(lawn, tough, 0, 0.99)), 'nem sai por cima');
  for (const g of [0, 0.5, 1]) for (let k = 0; k < 50; k++) { const v = altered(g, k / 50, (k * 7 % 50) / 50); assert.ok(v >= 0 && v <= 1 && Math.abs(v - g) < 0.4); }
});
test('rija, volta a crescer mais devagar, e no fim fica tão alta como a outra', () => {
  const grown = (g: number, days: number) => { const { w, at } = field(); w.tussock!.tough.fill(g); w['seedIn'] = () => {}; w.grass!.lawn[at] = 0.05; run(w, days * DAY); return w.grass!.lawn[at]! / w.lawnCaps()[at]!; };
  assert.ok(grown(1, 2) < grown(0, 2) * 0.95); assert.ok(grown(1, 24) > 0.9); assert.equal(torn(0), 1); assert.equal(feeds(0), 1); assert.equal(hurry(0), 1);
});
test('quem pasta erva rija arranca menos e ganha ainda menos, e com a ligação cortada tira o mesmo de sempre', () => {
  const { w, at } = field(), v = w.grass!.lawn[at]!, eat = (g: number, numb = false) => { w.tussockNumb = numb; w.tussock!.tough.fill(g); w.grass!.lawn[at] = v; const c = { r: 14, x: (at % TW + 0.5) * TILE, y: (Math.floor(at / TW) + 0.5) * TILE, energy: 0, emax: 1e9, teeth: 0, menu: [0, 0], stage: 99, tempo: 1, id: 1 } as never; w['graze'](c, w.grass!, 0, 0, 0); return [v - w.grass!.lawn[at]!, (c as { energy: number }).energy] as const; };
  const soft = eat(0), hard = eat(1), cut = eat(1, true); assert.ok(soft[0] > 0); assert.ok(Math.abs(hard[0] / soft[0] - torn(1)) < 1e-3); assert.ok(Math.abs(hard[1] / soft[1] - torn(1) * feeds(1)) < 1e-3); assert.deepEqual(cut, soft);
});
test('desligada não deixa rasto, ligá-la não gasta a sorte da ilha, e gravar e retomar dá o mesmo', () => {
  const plain = new World(6, true, 2); plain.pasture(); run(plain, 200); assert.ok(!('tussock' in plain.save())); const dice = [...plain.rng.s]; plain.bristle(); assert.deepEqual([...plain.rng.s], dice);
  const a = new World(11, true, 2); a.gale(); a.pasture(); a.bristle(); run(a, YEAR / 4 + 137); assert.ok(toughness(a.grass!.lawn, a.tussock!.tough) > 0, 'já mudou'); const b = World.load(JSON.parse(print(a))); assert.equal(print(b), print(a)); assert.equal(print(run(b, 900)), print(run(a, 900)));
});
test('com a rijeza a zero e sem mudanças a ilha é a mesma, bicho a bicho', () => {
  const make = (on: boolean) => { const w = new World(12, true, 2); w.pasture(); if (on) { w.bristle(); w['seedIn'] = () => {}; } run(w, YEAR / 4); const { tussock: _t, ...rest } = w.save(); return JSON.stringify(rest); }; assert.equal(make(true), make(false));
});
test('entra numa ilha viva que tenha erva, e pede-a às outras', () => {
  const w = new World(9, true, 2); w.pasture(); run(w, 60); assert.deepEqual(welcome(w, ['rijeza']), ['rijeza']); assert.deepEqual(welcome(w, ['rijeza']), []); assert.throws(() => new World(9, true, 2).bristle(), /erva/);
});
test('um pedaço de erva rija é notícia uma vez, e o mapa recebe só o que mudou', () => {
  const { w, at } = field(), look = new Tufts(w); assert.match(look.pack(), /^0+$/); w.tussock!.tough.fill(0.8); const r = look.rev; look.look(w); assert.ok(look.since(r).length > 200); assert.equal(look.pack()[at], '3'); assert.deepEqual(look.look(w).since(look.rev - 1), []);
  const news: string[] = []; for (let i = 0; i < 2 * YEAR + SWEEP; i++) { w.step(); for (const e of w.events) if (e.type === 'rijeza') news.push(narrate(e)!.text); w.events.length = 0; } assert.equal(news.length, 1); assert.match(news[0]!, /em média 0,\d\d/);
});
