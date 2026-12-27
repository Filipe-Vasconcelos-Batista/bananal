import assert from 'node:assert/strict';
import { test } from 'node:test';
import { narrate } from '../src/chronicle.ts';
import { DAY, SEASON } from '../src/engine/config.ts';
import { F, yieldOf } from '../src/engine/flora.ts';
import { decodeGenome, encodeGenome, fit, G, GENOME_LEN, NO, blankInputs, think, type Genome } from '../src/engine/genome.ts';
import { costs, HARM, hurts, LINGER, LIVER_KEEP, lot, Poison, SIP, SPARES, verdict } from '../src/engine/poison.ts';
import { World, type Creature } from '../src/engine/world.ts';

const go = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } return w; }, print = (w: World) => JSON.stringify(w.save());
const acts = (g: Genome) => { const inp = blankInputs(g).map((_, i) => Math.sin(i)), out = new Float32Array(NO); think(g, inp, out); return [...out]; };
const put = (w: World, x: number, y: number, more: Partial<Record<keyof typeof G, number>> = {}): Creature => { const g = new Float32Array(GENOME_LEN); g[G.size] = 0.5; for (const [k, v] of Object.entries(more)) g[G[k as keyof typeof G]] = v; return w.spawn(g, x, y, null, 100); };

test('faz mal na medida da dose, menos a um corpo grande e a quem tem fígado', () => {
  assert.equal(hurts(1, 9, 0), HARM); assert.ok(Math.abs(hurts(2, 9, 0) - 2 * HARM) < 1e-12); assert.ok(hurts(1, 14, 0) < hurts(1, 9, 0) / 1.8); assert.ok(Math.abs(hurts(1, 9, 1) - HARM * (1 - SPARES)) < 1e-12);
  const p = new Poison(); p.take(1, 1); let all = 0; for (let i = 0; i < LINGER * 12; i++) all += p.wear(1, 9, 0); assert.ok(Math.abs(all - costs(1, 9, 0)) < 0.01 * all); assert.equal(p.loads.size, 0, 'desfaz-se todo');
});
test('uma dentada leva parte do que o outro tinha, e nada se cria', () => {
  const p = new Poison(); p.take(1, 0.8); const n = p.sip(1, 0.5); p.take(2, n, true, 'X'); assert.ok(Math.abs(n - 0.8 * SIP * 0.5) < 1e-12); assert.ok(Math.abs(p.of(1) + p.of(2) - 0.8) < 1e-12); assert.deepEqual(p.leave(2), [n, n, 'X']); assert.equal(p.sip(2, 1), 0); assert.equal(p.of(2), 0);
});
test('a opinião vai do que alimentou ao mal que fez, e esquece-se', () => {
  assert.equal(verdict(20, 0), 1); assert.equal(verdict(0, 1), -1); assert.equal(verdict(0, 0), 0); assert.ok(verdict(20, 0.1) === 0);
  const p = new Poison(); assert.equal(p.view(1, 2), 0); p.learn(1, 2, -1, 1); const v = p.view(1, 2); assert.ok(v < -0.2); assert.equal(p.view(1, 3), 0); for (let t = 1; t < SEASON; t++) p.forget(t); assert.ok(p.view(1, 2) > v && p.view(1, 2) <= 0);
});
test('os dois genes começam a zero e pagam-se: menos fruta, e mais gasto', () => {
  const g = [0.5, 0.5, 0.5, 0, 0.5, 0.5, 0, 0, 0, 0], bad = g.slice(); bad[F.poison] = 1; assert.ok(yieldOf(bad, false) < yieldOf(g, false) * 0.9);
  const w = new World(3, true, 2); w.taint(); assert.ok(w.trees.every((t) => t.genes!.length === F.poison + 1 && t.genes![F.poison] === 0)); w.creatures = []; const a = put(w, 500, 500), b = put(w, 500, 500, { liver: 1 }); w['derive'](a); w['derive'](b); assert.ok(Math.abs(b.upkeep / a.upkeep - 1 - LIVER_KEEP) < 1e-6);
});
test('sem a regra não fica rasto, e ligá-la não gasta a sorte da ilha', () => {
  const w = go(new World(12, true, 2), 1500); assert.doesNotMatch(print(w), /"poison"|"veneno"/); assert.equal(w.inspect(w.creatures[0]!.id)!.poison, null); assert.throws(() => new World(12).taint(), /clima e época/);
  const a = new World(12, true, 2), b = new World(12, true, 2); b.taint(); assert.deepEqual(a.rng.s, b.rng.s); assert.deepEqual(a['floraRng'].s, b['floraRng'].s);
  const first = (veneno: number) => narrate({ tick: 0, type: 'princípio', data: { veneno } })!.text; assert.match(first(1), /veneno na fruta/); assert.doesNotMatch(first(0), /veneno/);
});
/** Uma ilha com uma só fruta, do veneno e da cor pedidos, e um bicho em cima dela. */
function meal(venom: number, hue = 0.5): { w: World; c: Creature; i: number } {
  const w = new World(3, true, 2); w.spontaneous = false; w.acquaint(); w.taint(); w.creatures = []; w['nf'] = 0; const c = put(w, 500, 500); w['addFood'](1, 500, 500, 1); const i = w['nf'] - 1; w['fg'][i * w.ng + F.poison] = venom; w['fg'][i * w.ng + F.hue] = hue; return { w, c, i };
}
test('comer fruta venenosa deixa o veneno no corpo e uma má opinião da cor; a sã deixa uma boa', () => {
  for (const venom of [0, 1]) { const { w, c, i } = meal(venom), p = w.poison!; w['ingest'](c, p, i, 1, 20); const views = [0, 1, 2, 3, 4, 5].map((k) => p.view(c.id, k)), full = views.filter(Boolean); assert.equal(full.length, 1); assert.ok(venom ? p.of(c.id) > 0 : p.of(c.id) === 0); assert.ok(venom ? full[0]! < 1 : full[0]! > 0); }
});
test('o que tem no corpo passa para a carne quando morre, e de lá para quem a come', () => {
  const { w, c } = meal(0), p = w.poison!; w['nf'] = 0; p.take(c.id, 0.9); c.health = 0; w['die'](c, 'fome'); let sum = 0; for (let i = 0; i < w['nf']; i++) sum += w['fg'][i * w.ng + F.poison]!; assert.ok(Math.abs(sum - 0.9) < 1e-9, `na carne ${sum}`); assert.equal(p.loads.size, 0);
  const o = put(w, 500, 500, { diet: 1 }); w['ingest'](o, p, 0, 1, 10); assert.ok(p.of(o.id) > 0); assert.equal(p.loads.get(o.id)![1], p.of(o.id), 'veio tudo de outro corpo');
});
test('quem morre do veneno morre de veneno, e um caçador que morre do que as presas traziam é notícia uma só vez', () => {
  const { w } = meal(0), p = w.poison!, hunt = (n: number) => { const c = put(w, 500, 500, { diet: 1 }); w['derive'](c); c.kills = 2; p.take(c.id, n, true, 'Bicho manso'); c.health = 1e-6; w.step(); const out = w.events.splice(0); return out; };
  const a = hunt(5); assert.equal(a.filter((e) => e.type === 'veneno guardado').length, 1); assert.equal(w.year.veneno, 1); const told = narrate(a.find((e) => e.type === 'veneno guardado')!)!.text; assert.match(told, /Todo ele veio de outros corpos, e o último que mordeu e o tinha era um Bicho manso/); assert.equal(hunt(5).filter((e) => e.type === 'veneno guardado').length, 0); assert.equal(w.year.veneno, 2);
});
test('no controlo a fruta tem o veneno de outra árvore, sempre a mesma', () => {
  const { w, i } = meal(1); w.poison!.astray = true; const n = w['toxin'](i, 1); assert.equal(w['toxin'](i, 1), n); assert.equal(n, 0, 'as árvores não têm nenhum');
  const seen = new Set(Array.from({ length: 200 }, (_, k) => lot(3, k, 100 + k, 50, 10))); assert.equal(seen.size, 10);
});
test('chega a uma ilha viva sem mudar o que lá se pensa', () => {
  const w = go(new World(11, true, 2), 2 * DAY), had = w.creatures.map((c) => c.genome); w.taint(); assert.ok(had.length > 10); w.creatures.forEach((c, i) => { assert.deepEqual(fit(c.genome, 0), had[i]); assert.deepEqual(acts(c.genome), acts(had[i]!)); assert.equal(c.genome[G.liver], 0); });
});
test('um fígado escreve-se e lê-se, e quem o não tem escreve-se como dantes', () => { const g = new Float32Array(GENOME_LEN); g[G.shut] = 0.5; const plain = encodeGenome(g); g[G.liver] = 0.4; assert.ok(encodeGenome(g).length > plain.length); assert.ok(Math.abs(decodeGenome(encodeGenome(g))[G.liver]! - 0.4) < 1e-6); });
for (const more of [false, true]) test(`guardar ou observar a meio não muda o futuro${more ? ', também com encontros, sabores e despensa' : ''}`, () => {
  const w = new World(11, true, 2); w.irrigate(); if (more) { w.acquaint(); w.savour(); w.hoard(); } go(w, 700); w.taint(); w.trees.forEach((t, i) => { (t.genes as number[])[F.poison] = i % 2; }); go(w, 2337); assert.ok(w.poison!.loads.size > 3); const b = World.load(JSON.parse(print(w))); assert.equal(print(b), print(w));
  for (let i = 0; i < SEASON; i++) { w.step(); b.step(); assert.deepEqual(b.events, w.events); w.events.length = b.events.length = 0; if (i % 50 === 0) for (const c of b.creatures.slice(0, 5)) b.inspect(c.id); } assert.equal(print(b), print(w));
});
