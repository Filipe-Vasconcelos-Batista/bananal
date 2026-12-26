import assert from 'node:assert/strict';
import { test } from 'node:test';
import { narrate } from '../src/chronicle.ts';
import { DAY, H, TILE, TW, W, YEAR } from '../src/engine/config.ts';
import { bandAt, heatAt, latitude, stretch, zoneOf } from '../src/engine/eras.ts';
import { G } from '../src/engine/genome.ts';
import { drought, RAIN, rainAt } from '../src/engine/rain.ts';
import { basin } from '../src/engine/thirst.ts';
import { CLIMATE, World } from '../src/engine/world.ts';
import { belt } from '../src/sides.ts';

const near = (a: number, b: number, e = 1e-9) => assert.ok(Math.abs(a - b) <= e, `${a} e ${b}`), mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length;
const run = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } return w; }, print = (w: World) => JSON.stringify(w.save());
const born = (seed: number, eras?: number) => { const w = new World(seed, true, 2); w.climate = { force: CLIMATE, years: 0, told: false, ...(eras && { eras }) }; w.tropics(); return w; };

test('é quente a meio e frio nas pontas, igual a norte e a sul, seja onde for de oeste para leste', () => {
  for (const s of [0.7, 1]) { near(heatAt(5, H / 2, 0, s), 1); near(heatAt(5, 0, 0, s), -1); near(heatAt(5, H, 0, s), -1); near(heatAt(0, H * 0.3, 0, s), heatAt(W, H * 0.7, 0, s)); }
  let last = 2; for (let k = 0; k <= 20; k++) { const v = heatAt(0, H / 2 * (1 + k / 20), 0, 0.7); assert.ok(v <= last); last = v; }
  assert.equal(latitude(H / 2), 0); assert.equal(latitude(0), 1); assert.equal(latitude(H), 1);
});
test('uma era quente alarga a faixa quente e uma gelada aperta-a, sem passar dos extremos', () => {
  const s = 0.7; for (const h of [-0.5, 0, 0.4]) { assert.ok(bandAt(h, 0.5, s) > bandAt(h, 0, s) && bandAt(h, 0, s) > bandAt(h, -0.4, s)); near(heatAt(0, H / 2 * (1 + bandAt(h, 0.2, s)), 0.2, s), h); }
  assert.equal(bandAt(0, 1, 0.7), 0.7); assert.equal(bandAt(-0.1, 1, 0.7), 1); assert.equal(bandAt(0.5, -1, 0.7), 0);
  for (const y of [0, H / 4, H / 2]) for (const d of [-1, 1]) assert.ok(Math.abs(heatAt(0, y, d, s)) <= 1);
  assert.deepEqual([-1, -0.2, 0.2, 0.9].map(zoneOf), [0, 1, 1, 2]);
});
test('a terra tem em média o mesmo calor que de oeste para leste', () => {
  for (const seed of [3, 7, 1631, 1642]) { const w = born(seed), e = w.climate!.equator!, at = (t: number) => [(t % TW + 0.5) * TILE, (Math.floor(t / TW) + 0.5) * TILE] as const; assert.ok(e > 0.4 && e <= 1);
    near(mean(w.terrain.land.map((t) => heatAt(...at(t), 0, e))), mean(w.terrain.land.map((t) => heatAt(...at(t), 0))), 0.01); assert.equal(stretch(w.terrain.land), e); }
});
test('o motor inteiro usa a mesma conta: o corpo, a sede, a árvore e o prado', () => {
  const w = born(4); w.warm(); const c = w.spawn(new Float32Array(w.creatures[0]?.genome ?? new Float32Array(G.fur + 2000)), W / 2, H / 2, null, 50); w.tick = DAY / 2;
  const at = (x: number, y: number) => { c.x = x; c.y = y; return w.outside(c, false, true); };
  assert.ok(at(W / 2, H / 2) > at(W / 2, 30)); near(at(100, H * 0.4), at(W - 100, H * 0.6), 1e-6); near(at(W / 2, H / 2) - at(W / 2, 10), 2); assert.equal(w.heat(9, H / 2), 1);
  for (const t of w.trees) t.genes = [0.5, 0.5, 0.5, 0.5, 1, 0.5]; const place = w['place'](false), hot = { ...w.trees[0]!, x: 50, y: H / 2 }, cold = { ...hot, x: W - 50, y: 20 }; assert.ok(place(hot) > 5 * place(cold));
});
test('com chuva, chove muito no equador e nas pontas e pouco entre eles, e em média o mesmo', () => {
  assert.equal(drought(H / 2, 1), 0); near(drought(0, 1), 0); near(drought(H / 4, 1), 1); near(drought(H * 0.75, 1), 1); assert.equal(drought(H * 0.25), 0.25);
  let s = 0; for (let i = 0; i < 100; i++) for (const d of [0, 1, 2]) s += rainAt(RAIN, (i + 0.5) / 100 * H, d * DAY, 0.5, 1) / 300; near(s, 1);
  const w = born(5); w.rain = RAIN; w.irrigate(); assert.deepEqual(w.waters, basin(w.terrain.elevation, w.sea, RAIN, w.climate!.equator)); assert.notDeepEqual(w.waters!.flow, basin(w.terrain.elevation, w.sea, RAIN).flow);
});
test('guardar a meio não muda o futuro, e sem equador não fica rasto', () => {
  assert.doesNotMatch(print(run(new World(4), 500)), /equator|equador/);
  const a = born(4, 4); a.warm(); a.crowd(); run(a, YEAR + 700); const b = World.load(JSON.parse(print(a))); assert.equal(b.climate!.equator, a.climate!.equator); assert.equal(print(b), print(a));
  assert.equal(print(run(b, 4000)), print(run(a, 4000)));
});
test('os lados são o meio e as pontas, e a crónica diz equador e nunca oeste', () => {
  const side = belt(0.7); assert.equal(side({ x: 0, y: H / 2 }), 1); assert.equal(side({ x: W, y: 10 }), 0); assert.equal(side({ x: 0, y: H - 10 }), 0);
  const told = (type: string, data: Record<string, number | string>) => narrate({ tick: 3 * YEAR, type, data })!.text;
  for (const eras of [0, 1]) { const t = told('princípio', { clima: 1, equador: 1, chuva: 1, eras }); assert.match(t, /equador/); assert.doesNotMatch(t, /oeste|leste|A norte chove/); assert.match(told('princípio', { clima: 1, eras }), /oeste/); }
  for (let k = 0; k < 9; k++) for (const tipo of ['quente', 'gelada']) assert.doesNotMatch(narrate({ tick: k * 3600, type: 'era', data: { tipo, equador: 1 } })!.text, /oeste|leste/);
  assert.match(told('adaptação', { frio: 60, quente: 30, equador: 1 }), /pontas geladas/); assert.match(told('adaptação', { frio: 60, quente: 30 }), /oeste gelado/);
});
