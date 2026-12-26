import assert from 'node:assert/strict';
import { test } from 'node:test';
import { amendBrush, brush as page, covered, readBrush } from '../../web/src/brush.ts';
import { narrate } from '../src/chronicle.ts';
import { ARM, CLOSED, crushed, heft, moist, nip, OPEN, PLOT, plotAt, plots, ROUND, STEADY, thicken, through, UNDER, wade, watch } from '../src/engine/brush.ts';
import { ALGA, BANANA, MEAT, RIPE_AT, SEASON, TH, TILE, TW, YEAR } from '../src/engine/config.ts';
import { G, GENOME_LEN } from '../src/engine/genome.ts';
import { tileAt } from '../src/engine/terrain.ts';
import { World, type Creature } from '../src/engine/world.ts';
import { Woods } from '../src/frame.ts';

const go = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } return w; }, print = (w: World) => JSON.stringify(w.save());
const wild = (w: World, clear = false) => { w.overgrow(clear); return w; };
/** Um sítio com terra boa à volta, longe das árvores, numa ilha sem mais nada. */
function field(clear = false, size = 0.9): { w: World; c: Creature; x: number; y: number; put: (x: number, y: number, g?: Partial<Record<keyof typeof G, number>>) => Creature; feel: (c?: Creature) => Float64Array } {
  const w = wild(new World(3, false), clear); w.spontaneous = false; w.creatures = []; w.trees = []; w.treesRev++; w.nf = 0; w.brush!.wood.fill(0); const cap = w.brushCaps();
  const at = cap.findIndex((_, i) => i % TW > 9 && i % TW < TW - 9 && [-3, 0, 3].every((dy) => Array.from({ length: 17 }, (_, k) => cap[i + dy * TW + k - 8]!).every((v) => v > 0))); assert.ok(at > 0);
  const x = (at % TW + 0.5) * TILE, y = (Math.floor(at / TW) + 0.5) * TILE;
  const put = (x: number, y: number, more: Partial<Record<keyof typeof G, number>> = {}) => { const g = new Float32Array(GENOME_LEN); g[G.size] = size; g[G.vision] = 0.6; g[G.fov] = 1; for (const [k, v] of Object.entries(more)) g[G[k as keyof typeof G]] = v; const c = w.spawn(g, x, y, null, 100); c.a = 0; c.energy = c.emax / 2; return c; };
  const feel = (o = c) => { w.tick = Math.floor(w.tick / 1200) * 1200 + 600; w['index'](); const inp = new Float64Array(w['inp'].length); w.sense(o, inp); return inp; }, c = put(x, y); return { w, c, x, y, put, feel };
}
/** Um instante de vida, com o que o cérebro decidiu escolhido aqui. */
const live = (w: World, c: Creature, walk: number, bite = -1) => { w['index'](); w.tick += (w.tick + c.id) % 2 ? 2 : 1; c.out.fill(0); c.out[0] = walk; c.out[2] = bite; w['live'](c); };

test('sem a regra não fica rasto, e ligá-la não gasta a sorte da ilha', () => {
  const w = go(new World(12), 2000); assert.doesNotMatch(print(w), /"brush"/); assert.equal(w.inspect(w.creatures[0]!.id)!.brush, null); assert.equal(w.brushCover(), null); assert.equal(new Woods(w).pack(), '');
  const a = new World(12, true, 2), b = wild(new World(12, true, 2)); assert.deepEqual(a.rng.s, b.rng.s); assert.deepEqual(a.save().food, b.save().food); assert.ok(b.brushCover()! <= 1, 'começa quase a zero');
  const told = (mato: number) => narrate({ tick: 0, type: 'princípio', data: { mato } })!.text; assert.match(told(1), /pé de mato/); assert.doesNotMatch(told(0), /mato/);
});
test('sem ninguém fecha ao longo de vários anos, só em terra, e quase nada debaixo das copas', () => {
  const w = wild(new World(5, true, 2)); w.irrigate(); w.spontaneous = false; w.creatures = []; const b = () => w.brush!.wood, year: number[] = []; for (let n = 0; n < 12; n++) { for (let i = 0; i < YEAR; i += ROUND) { w.tick += ROUND; w['thickenAll'](w.brush!); } year.push(w.brushCover()!); }
  year.forEach((v, i) => assert.ok(!i || v >= year[i - 1]!)); assert.ok(year[0]! < 10 && year[11]! > 40, year.join(' ')); const cap = w.brushCaps(); b().forEach((v, i) => assert.ok(v <= cap[i]! + 1e-6));
  const over = w['canopy'](), mean = (f: (i: number) => boolean) => { const v = w.terrain.land.filter((i) => cap[i]! > 0 && f(i)).map((i) => b()[i]!); return v.reduce((s, x) => s + x, 0) / v.length; }; assert.ok(mean((i) => !!over[i]) < mean((i) => !over[i]) / 4);
  const at = cap.findIndex((v, i) => v > 0.5 && b()[i]! > 0.3); w.terrain.elevation[at] = 0.1; w.landRev++; w['thickenAll'](w.brush!); assert.equal(b()[at], 0, 'o mar leva-o');
});
test('cresce mais ao lado de mato e em terra molhada, e uma copa nova fá-lo mirrar aos poucos', () => {
  assert.ok(thicken(0.1, 0.8, 1, 0.05) > thicken(0.1, 0, 1, 0.05)); assert.ok(thicken(0, 0, 1, 0.05) > 0); assert.ok(thicken(0.8, 1, 0.1, 0.05) < 0.8 && thicken(0.8, 1, 0.1, 0.05) > 0.7); assert.equal(thicken(0.1001, 1, 0.1, 0.05), 0.1);
  assert.ok(moist(1, 1, false) > moist(0, 1, false) && moist(1, 1, false) > moist(1, 0.2, false) && moist(1, 1, true) < moist(0.5, 0.5, false)); assert.ok(moist(1, 1, false) <= 1 && moist(0, 0, true) >= 0);
});
test('tapa a comida, a carne e os bichos, a quem está dentro e a quem está fora, e no controlo não tapa nada', () => {
  for (const clear of [false, true]) for (const [kind, k] of [[BANANA, 4], [ALGA, 4], [MEAT, 8]] as const) {
    const { w, x, y, feel } = field(clear); w.addFood(kind, x + 90, y, 10, w.tick - RIPE_AT); const free = feel(); assert.ok(free[k]! > 0);
    w.brush!.wood[tileAt(x + 90, y)] = 1; assert.equal(feel()[k]! > 0, clear, 'mato em cima dela'); w.brush!.wood.fill(0); w.brush!.wood[tileAt(x, y)] = 1; assert.equal(feel()[k]! > 0, clear, 'mato em cima dele'); w.brush!.wood.fill(0); assert.deepEqual([...feel()].slice(4, 14), [...free].slice(4, 14));
  }
  const { w, c, x, y, put, feel } = field(), o = put(x + 90, y); assert.ok(feel()[11]! > 0); w.brush!.wood[tileAt(x, y)] = 1; assert.equal(feel()[11], 0); o.a = Math.PI; assert.equal(feel(o)[11], 0, 'quem está fora também não vê para dentro');
  c.x = o.x - ARM + 5; assert.ok(feel()[11]! > 0, 'ao alcance do corpo vê-se sempre'); assert.equal(through(100, 0), 100); assert.ok(through(100, 1) < 30.1 && through(20, 1) === 20);
});
test('os cheiros, a água e os gritos passam pelo mato', () => {
  const { w, c } = field(); w.irrigate(); w.tick = 600; const near = w.now!.near.findIndex((t, i) => { const far = t < 0 ? 0 : Math.hypot((t % TW - i % TW) * TILE, (Math.floor(t / TW) - Math.floor(i / TW)) * TILE); return far > 80 && far < 120 && w.brushCaps()[i]! > 0; }); assert.ok(near > 0);
  c.x = (near % TW + 0.5) * TILE; c.y = (Math.floor(near / TW) + 0.5) * TILE; w['smell'](c, w.senses(c), 1, 0); const was = [...w.scent]; assert.ok(was[0]! > 0); w.brush!.wood.fill(1); w['index'](); w.sense(c, w['inp']); const back = [...w.scent]; assert.ok(Math.abs(back[0]! - was[0]!) < 1e-6); assert.ok(w.sees(c) < w.senses(c));
});
test('um corpo grande parte o mato ao passar e atrasa-se, um pequeno passa por baixo', () => {
  assert.equal(heft(UNDER), 0); assert.equal(crushed(UNDER, 1, 20), 0); assert.equal(wade(UNDER, 1), 1); assert.ok(crushed(14, 1, 20) > crushed(10, 1, 20)); assert.ok(wade(14, 1) < wade(14, 0.3) && wade(14, 1) > 0.5); assert.ok(crushed(14, 1, 1e4) <= 1);
  const walk = (size: number, wood: number) => { const { w, c, x, y } = field(false, size); w.brush!.wood.fill(wood); const all = () => w.brush!.wood.reduce((s, v) => s + v, 0), had = all(); c.x = x - 100; c.y = y; for (let i = 0; i < 40; i++) { c.energy = c.emax / 2; live(w, c, 1); } return { far: c.x - x + 100, gone: had - all(), year: w.brush!.year }; };
  const big = walk(1, 0.9), open = walk(1, 0), small = walk(0.2, 0.9), clear = walk(0.2, 0); assert.ok(big.gone > 0.3 && big.year[1] > 0.3 && Math.abs(big.year[1] + big.year[0] - big.gone) < 0.01); assert.ok(big.far < open.far); assert.equal(small.year[1], 0); assert.equal(small.far, clear.far);
});
test('quem anda de cabeça baixa tira rebentos, que alimentam pouco; quem morde ou corre não', () => {
  assert.ok(nip(14, 1, 1) > nip(6, 1, 1)); assert.ok(nip(9, 0.01, 1) <= 0.01); const bite = (walk: number, jaw: number, wood = 0.8) => { const { w, c } = field(); w.brush!.wood.fill(wood); const e = c.energy; live(w, c, walk, jaw); return { took: w.brush!.year[0], e: c.energy - e }; };
  const eats = bite(0, -1); assert.ok(eats.took > 0); assert.equal(bite(0, 1).took, 0); assert.equal(bite(1, -1).took, 0); const none = bite(0, -1, 0); assert.ok(eats.e > none.e, 'rende alguma coisa'); assert.ok(eats.e < 0, 'não chega para viver dele');
});
test('só é notícia o que esteve anos de um lado e passou para o outro, uma vez, e diz os anos que se viram', () => {
  let s = 0, turned: string | null = null; const see = (v: number) => { ({ seen: s, turned } = watch(s, v)); return turned; }; for (let i = 0; i < STEADY; i++) assert.equal(see(CLOSED), null); assert.equal(see(0.35), null); assert.equal(s, STEADY); assert.equal(see(OPEN), 'abriu'); assert.equal(see(CLOSED), null, 'um ano aberto não chega'); assert.equal(see(-1), null); assert.equal(s, 0);
  const w = wild(new World(3, false)), b = w.brush!, cap = w.brushCaps(), p = plots(cap, cap).findIndex((v) => v > 0.6), fill = (v: number) => cap.forEach((c, i) => { b.wood[i] = plotAt(i) === p ? v * Math.min(1, c / 0.6) : c * 0.35 ; }); assert.ok(p >= 0);
  fill(0.7); for (let y = 1; y <= 5; y++) { w.tick = y * YEAR; w.events.length = 0; w['lookAtBrush'](b); assert.equal(w.events.length, 0); } fill(0); w.tick += YEAR; w['lookAtBrush'](b); w['lookAtBrush'](b);
  assert.equal(w.events.length, 1); const e = w.events[0]!; assert.deepEqual([e.data.lado, e.data.anos, e.data.agora], ['abriu', 5, 0]); assert.match(narrate(e)!.text, /5 fins de ano fechado/); assert.match(narrate({ ...e, data: { ...e.data, lado: 'fechou', agora: 60 } })!.text, /5 fins de ano aberto/);
  assert.equal(plotAt(0), 0); assert.equal(plotAt(PLOT), 1); assert.equal(plotAt(PLOT * TW), Math.ceil(TW / PLOT));
});
for (const alive of [false, true]) test(`guardar ou observar a meio não muda o futuro${alive ? ', também se o mato chegou a uma ilha já viva' : ''}`, () => {
  const w = new World(11, true, 2); w.pasture(); if (alive) go(w, SEASON); wild(w); if (alive) assert.ok(w.creatures.length > 10); w.brush!.wood = w.brushCaps().map((v) => v * 0.8); go(w, 1337); const b = World.load(JSON.parse(print(w))), l = new Woods(b); assert.equal(print(b), print(w)); assert.deepEqual(b.brush, w.brush);
  for (let i = 0; i < SEASON; i++) { w.step(); b.step(); assert.deepEqual(b.events, w.events); w.events.length = b.events.length = 0; if (i % 100 === 0) { l.look(b); b.brushCover(); b.brushDamp(4000); for (const c of b.creatures.slice(0, 4)) { const v = b.inspect(c.id)!.brush!; assert.doesNotMatch(covered(v), /NaN|undefined/); } } } assert.equal(print(b), print(w)); assert.ok(w.brush!.year[0] > 0 && w.brush!.year[1] > 0);
});
test('uma página que só recebe as diferenças fica com o mesmo mato', () => {
  const w = wild(new World(12)), l = new Woods(w); readBrush(l.pack()); let seen = l.rev; assert.equal(page.thick.length, TW * TH); assert.deepEqual(l.look(w).since(seen), []);
  for (let k = 0; k < 5; k++) { w.brush!.wood.fill(k / 5, 3000 + k * 200, 3400 + k * 200); l.look(w); if (k === 2) continue; amendBrush(l.since(seen)); seen = l.rev; } assert.equal(l.pack(), Buffer.from(page.thick.map((v) => v + 48)).toString('latin1')); assert.ok(page.stale.size);
});
