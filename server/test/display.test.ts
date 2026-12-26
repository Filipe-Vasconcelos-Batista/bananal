import assert from 'node:assert/strict';
import { test } from 'node:test';
import { narrate } from '../src/chronicle.ts';
import { SEASON, TILE, TW } from '../src/engine/config.ts';
import { appears, fledBy, SWELL, swollen, WAIT } from '../src/engine/display.ts';
import { decodeGenome, encodeGenome, G, GENOME_LEN, NG, NH, NI, OUTPUTS, randomGenome, think } from '../src/engine/genome.ts';
import { Rng } from '../src/engine/rng.ts';
import { World, type Creature } from '../src/engine/world.ts';
import { BODY, encodeFrame, MANE_AT } from '../src/frame.ts';

const go = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } return w; }, print = (w: World) => JSON.stringify(w.save());
const out = (o: string) => NG + NI * NH + OUTPUTS.indexOf(o as never) * (NH + 1), SIZE_IN = 14;
/** Um pequeno à frente de um grande, em terra, sem mais ninguém. O grande só sente o tamanho do outro: anda sempre, vira-se para longe dele quando parece maior e para ele quando parece mais pequeno. */
function pair(o: { rule?: boolean; unseen?: boolean; mane?: number; shown?: number; shy?: boolean } = {}) {
  const w = new World(3, false); w.spontaneous = false; w.trees = []; w.nf = 0; if (o.rule ?? true) w.flaunt(o.unseen); const { land } = w.terrain, t = land.find((i) => i % TW > 12 && i % TW < TW - 12 && Array.from({ length: 21 }, (_, k) => i + k - 10).every((i) => land.includes(i)))!, x = (t % TW + 0.5) * TILE, y = (Math.floor(t / TW) + 0.5) * TILE;
  const make = (size: number, dx: number, mane: number): Creature => { const g = new Float32Array(GENOME_LEN); g[G.size] = size; g[G.speed] = 0.5; g[G.vision] = 1; g[G.fov] = 1; g[G.mane] = mane; for (const k of ['morder', 'reproduzir']) g[out(k) + NH] = -3; return w.spawn(g, x + dx, y, null, 60); };
  const big = make(0.6, 0, 0), small = make(0.5, 60, o.mane ?? 1); big.a = 0.9; small.a = 0;
  if (o.shy ?? true) { big.genome[NG + SIZE_IN] = 4; big.genome[out('virar')] = 4; big.genome[out('andar') + NH] = 3; } small.genome[out('brilhar') + NH] = Math.atanh(Math.min(0.999, o.shown ?? 0.999)); small.out[4] = o.shown ?? 1;
  const sees = () => { const inp = new Float64Array(NI + w.extras); w['index'](); w.sense(big, inp); return inp[SIZE_IN]!; };
  return { w, big, small, sees };
}

test('só cresce à vista quem tem juba e a eriça', () => {
  assert.equal(swollen(1, 1), SWELL); assert.equal(swollen(0, 1), 0); assert.equal(swollen(1, -1), 0); assert.equal(appears(10, 0.5, 1), 10 * (1 + SWELL / 2));
  assert.ok(pair().sees() > 0); for (const o of [{ rule: false }, { unseen: true }, { mane: 0 }, { shown: 0 }]) assert.ok(pair(o).sees() < 0, JSON.stringify(o)); assert.equal(pair({ unseen: true }).sees(), pair({ rule: false }).sees());
});
test('onde também há disfarces, é a juba que conta, e não a crista de todos', () => {
  const crest = pair({ rule: false, mane: 0 }), both = pair({ mane: 0 }); crest.w.blend(); both.w.blend(); assert.ok(crest.sees() > both.sees()); assert.equal(both.sees(), pair({ rule: false }).sees());
});
test('ter juba e eriçá-la custa, vista ou não, e sem a regra é de graça', () => {
  const spent = (o: Parameters<typeof pair>[0]) => { const { w, small } = pair(o); w['index'](); w.tick = small.id % 2 ? 2 : 1; small.energy = small.emax / 2; const had = small.energy; w['live'](small); return had - small.energy; };
  const keep = (o: Parameters<typeof pair>[0]) => pair(o).small.upkeep; assert.ok(keep({}) > keep({ mane: 0 })); assert.equal(keep({}), keep({ unseen: true })); assert.equal(keep({ rule: false }), keep({ mane: 0 }));
  assert.ok(spent({}) - spent({ shown: 0 }) > spent({ mane: 0 }) - spent({ mane: 0, shown: 0 })); assert.equal(spent({}), spent({ unseen: true })); assert.equal(spent({ rule: false }), spent({ mane: 0 }));
});
test('a dentada conta com o corpo verdadeiro', () => {
  const bite = (o: Parameters<typeof pair>[0]) => { const { w, big, small } = pair(o); small.x = big.x + big.r + small.r; small.y = big.y; small.a = Math.PI; small.out[2] = 1; small.genome[out('morder') + NH] = 3; w.tick = small.id % 2 ? 2 : 1; w['index'](); w['live'](small); return big.health; };
  assert.ok(bite({}) < 1); assert.equal(bite({}), bite({ mane: 0 })); assert.equal(bite({}), bite({ rule: false }));
});
test('a primeira vez que resulta é notícia, e só quando foi mesmo por causa da juba', () => {
  const news = (o: Parameters<typeof pair>[0]) => { const { w, big, small } = pair(o), all = []; for (let i = 0; i < WAIT * 3; i++) { w.step(); all.push(...w.events.filter((e) => e.type === 'pareceu maior')); w.events.length = 0; } return { w, big, small, all }; };
  const { all, w, small } = news({}); assert.equal(all.length, 1); assert.ok(w.display!.told); assert.equal(all[0]!.data.id, small.id); assert.ok(+all[0]!.data.cresceu! > 50); assert.match(narrate(all[0]!)!.text, /eriçou a juba/);
  for (const o of [{ unseen: true }, { mane: 0 }, { shown: 0 }, { shy: false }]) assert.equal(news(o).all.length, 0, JSON.stringify(o));
  // Quem foge de toda a gente não foi enganado.
  const { w: v, big } = pair(); big.genome[NG + SIZE_IN] = 0; big.genome[NG + 11] = 4; for (let i = 0; i < 90; i++) v.step(); assert.ok(!v.events.some((e) => e.type === 'pareceu maior'));
  const t = { by: 1, from: 2, at: 0, x: 0, y: 0, ox: 10, oy: 0, swell: 0.3 }; assert.ok(fledBy(t, -9, 5, 8)); assert.ok(!fledBy(t, 9, 0, 8)); assert.ok(!fledBy(t, -3, 40, 8));
});
test('pensar outra vez para a notícia não muda o que o bicho faz', () => {
  const { w, big } = pair(), inp = new Float64Array(NI); w['index'](); w.sense(big, inp); think(big.mind, inp, big.out); const was = [...big.out], s = inp.slice(), rng = [...w.rng.s]; w['lookForBluff'](big, w.display!, inp); assert.ok(w.display!.tried); assert.deepEqual([[...big.out], inp, [...w.rng.s]], [was, s, rng]);
});
test('o gene herda-se, escreve-se e lê-se, e o mapa e a ficha sabem dele', () => {
  const g = randomGenome(new Rng(2)); assert.equal(g[G.mane], 0); g[G.mane] = 0.3; assert.deepEqual(decodeGenome(encodeGenome(g)), g);
  const { w, small } = pair({ mane: 0.5 }), i = w.creatures.indexOf(small), f = encodeFrame(w); assert.equal(f[12 + i * BODY + MANE_AT], 128); assert.equal(f.length, 12 + 2 * BODY); assert.equal(MANE_AT, BODY - 1);
  const d = w.inspect(small.id)!.display!; assert.equal(d.most, SWELL / 2); assert.equal(d.now, SWELL / 2); const off = pair({ rule: false }); assert.equal(off.w.inspect(off.small.id)!.display, null); assert.equal(encodeFrame(off.w)[12 + BODY + MANE_AT], 0);
});
test('sem a regra não fica rasto, e ligá-la não gasta a sorte da ilha', () => {
  const w = go(new World(12), 3000); assert.doesNotMatch(print(w), /"display"|"mane"/); assert.ok(w.creatures.every((c) => c.genome[G.mane] === 0)); const a = new World(12), b = new World(12); b.flaunt(); assert.deepEqual(a.rng.s, b.rng.s);
  const told = (mostrar: number) => narrate({ tick: 0, type: 'princípio', data: { mostrar } })!.text; assert.match(told(1), /juba/); assert.doesNotMatch(told(0), /juba/);
});
test('guardar ou observar a meio não muda o futuro, nem com uma notícia por confirmar', () => {
  const w = new World(8, true, 2); w.weight = true; w.acquaint(); w.blend(); w.tuck(); w.flaunt(); go(w, SEASON + 137); for (const c of w.creatures) c.genome[G.mane] = 0.6; for (const c of w.creatures) w['derive'](c);
  w.display!.told = false; for (let i = 0; i < 2 * SEASON && !w.display!.tried; i++) go(w, 1); assert.ok(w.display!.tried, 'há uma por confirmar');
  const b = World.load(JSON.parse(print(w))); assert.deepEqual(b.display, w.display); assert.ok(b.maneMutates); assert.equal(print(b), print(w)); const told: string[][] = [[], []];
  for (let i = 0; i < 2000; i++) { w.step(); b.step(); told[0]!.push(...w.events.map((e) => JSON.stringify(e))); told[1]!.push(...b.events.map((e) => JSON.stringify(e))); w.events.length = b.events.length = 0; if (i % 100 === 0) { for (const c of b.creatures.slice(0, 4)) b.inspect(c.id); encodeFrame(b); b.swayed(); } }
  assert.equal(print(b), print(w)); assert.deepEqual(told[1], told[0]); assert.ok(new Set(w.creatures.map((c) => c.genome[G.mane])).size > 2, 'o gene muda');
});
