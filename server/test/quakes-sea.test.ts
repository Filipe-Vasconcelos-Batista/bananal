import assert from 'node:assert/strict';
import { test } from 'node:test';
process.env.MUNDO = '2'; process.env.TERRA = 'mar';
const { World } = await import('../src/engine/world.ts');
test('num mundo que ainda é só mar, um muito grande não rebenta nada', () => {
  const w = new World(3, true, 2); w.shatter(); w.crack(); w.tremble(); w.rise(); for (let i = 0; i < 300; i++) w.step(); assert.equal(w.terrain.land.length, 0); w.events.length = 0;
  const q = w.quakes!; q.strike(w, q.patches.map((_, k): [number, number] => [k, 2])); assert.equal(q.last!.wave, 0); const [n] = w.events; assert.equal(n!.type, 'terramoto'); assert.equal(n!.data.mar, 1); assert.equal(w.events.length, 1); for (let i = 0; i < 1300; i++) w.step(); const s = JSON.stringify(w.save()); assert.equal(JSON.stringify(World.load(JSON.parse(s)).save()), s);
});
