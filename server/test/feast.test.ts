import assert from 'node:assert/strict';
import { test } from 'node:test';
import { narrate } from '../src/chronicle.ts';
import { SEASON } from '../src/engine/config.ts';
import { Feast, HOLD, LOSS } from '../src/engine/feast.ts';
import { F } from '../src/engine/flora.ts';
import { Rng } from '../src/engine/rng.ts';
import { World, type Tree } from '../src/engine/world.ts';
import { welcome } from '../src/newcomers.ts';

const print = (w: World): string => JSON.stringify(w.save());
function island(seed = 7, gene = 0.9, astray = false): World { const w = new World(seed, true, 2); w.revel(astray); for (const t of w.trees) t.genes = t.genes!.map((v, k) => k === F.feast ? gene : v); return w; }
/** Uma estação inteira, com o tempo que se quiser. */
function season(w: World, weather: World['weather']): void { w.weather = weather; do w.step(); while (w.tick % SEASON); }

test('quem não tem o gene não guarda, quem o tem guarda até ao limite e perde uma parte', () => {
  const f = new Feast(), rng = new Rng(1), t = { x: 1, y: 1, dies: 9 } as Tree; assert.ok(!f.keeps(t, 0, 0, rng)); for (let i = 0; i < 500; i++) f.keeps(t, 1, 0, rng); assert.ok(t.saved! >= HOLD && t.saved! < HOLD + 1); assert.equal(f.year[1], Math.ceil(HOLD / (1 - LOSS)));
});
test('só sai depois de um tempo mau, e nunca mais do que se guardou', () => {
  const f = new Feast(), rng = new Rng(2), t = { x: 1, y: 1, dies: 9, saved: 40.5 } as Tree; f.turn(5, false); for (let k = 0; k < SEASON; k++) assert.ok(!f.opens(t, 5 * SEASON + k, rng));
  f.turn(6, true); let n = 0; for (let k = 0; k < SEASON; k++) if (f.opens(t, 6 * SEASON + k, rng)) n++; assert.ok(n > 35 && n <= 40); assert.ok(t.saved! >= 0); f.turn(7, false); assert.ok(!f.on(t, 7 * SEASON));
});
test('no controlo cada árvore larga noutra altura, com a mesma duração', () => {
  const f = new Feast(true); f.turn(20, true); const at = new Set<number>(); for (let i = 0; i < 40; i++) { const t = { x: i * 13.7, y: i * 5.1, dies: 9 } as Tree, on = Array.from({ length: 14 }, (_, k) => k).filter((k) => f.on(t, (20 + k) * SEASON)); assert.equal(on.length, 1); at.add(on[0]!); } assert.ok(at.size > 5 && !at.has(0));
});
test('numa ilha, a fruta guardada sai na estação a seguir à seca', () => {
  const w = island(); season(w, 'normal'); season(w, 'seca'); const held = w.trees.reduce((s, t) => s + (t.saved ?? 0), 0); assert.ok(held > w.trees.length * 3); assert.ok(w.feast!.given < held * 0.02); for (let k = 0; k < SEASON / 2; k++) w.step(); assert.ok(w.feast!.given > held * 0.4);
});
test('guardar e retomar a meio de uma festa dá o mesmo', () => {
  const w = island(11); season(w, 'normal'); season(w, 'rigor'); for (let k = 0; k < 200; k++) w.step(); const v = World.load(JSON.parse(print(w))); for (let k = 0; k < 600; k++) { w.step(); v.step(); } assert.equal(print(v), print(w));
});
test('sem a regra não fica rasto, e pode chegar a uma ilha já viva', () => {
  const w = new World(9, true, 2); for (let k = 0; k < 60; k++) w.step(); assert.ok(!('feast' in w.save())); assert.deepEqual(welcome(w, ['festa']), ['festa']); assert.ok(w.trees.every((t) => t.genes![F.feast] === 0)); for (let k = 0; k < 60; k++) w.step(); assert.ok(World.load(JSON.parse(print(w))).feast);
});
test('a crónica conta uma festa', () => { const e = narrate({ tick: 1, type: 'festa', data: { frutos: 900, arvores: 80, guardam: 42 } })!; assert.match(e.text, /900 frutos/); assert.match(e.text, /42%/); });
