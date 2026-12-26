import assert from 'node:assert/strict';
import { test } from 'node:test';
import { TH, TILE, TW } from '../src/engine/config.ts';
import { FOOT, heatAt } from '../src/engine/eras.ts';
import { World } from '../src/engine/world.ts';

const at = (i: number): [number, number] => [(i % TW + 0.5) * TILE, (Math.floor(i / TW) + 0.5) * TILE];
test('em cima das serras faz mais frio, em baixo faz o mesmo de sempre, e nunca passa do máximo do frio', () => {
  const w = new World(5, true, 2); w.tropics(); w.summits(); const e = w.terrain.elevation, k = w.climate!.equator; let high = 0;
  for (let i = 0; i < TW * TH; i++) {
    const [x, y] = at(i), was = heatAt(x, y, w.drift, k), now = w.heat(x, y); assert.ok(now >= -1);
    if (e[i]! <= FOOT) assert.equal(now, was); else if (was > -1) { high++; assert.ok(now < was); }
  }
  assert.ok(high > 20);
});
test('a regra guarda-se, e a ilha retomada continua igual, também quando a terra muda', () => {
  const w = new World(5, true, 2); w.climate = { force: 0.6, years: 0, told: false }; w.tropics(); w.irrigate(); w.warm(); w.rise(); w.summits();
  for (let i = 0; i < 1500; i++) { w.step(); w.events.length = 0; }
  const b = World.load(JSON.parse(JSON.stringify(w.save()))); assert.equal(b.peaks, true);
  for (const x of [w, b]) x.tick = 3500; const rev = w.landRev;
  for (let i = 0; i < 900; i++) { w.step(); b.step(); assert.deepEqual(b.events, w.events); w.events.length = b.events.length = 0; }
  assert.ok(w.landRev > rev, 'a terra mudou a meio'); assert.equal(JSON.stringify(b.save()), JSON.stringify(w.save()));
});
test('desligada, não se guarda nada', () => { const w = new World(5, true, 2); assert.equal('peaks' in w.save(), false); });
