import assert from 'node:assert/strict';
import { test } from 'node:test';
import { narrate } from '../src/chronicle.ts';
import { LEAST, nectarOf, type Swarm } from '../src/engine/insects.ts';
import { KEEPS, noWebs, snare, SNARED } from '../src/engine/webs.ts';
import { World } from '../src/engine/world.ts';
import { welcome } from '../src/newcomers.ts';

const run = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } return w; }, print = (w: World) => JSON.stringify(w.save());
const swarm = (id: number, x: number, web: number, sting = 0): Swarm => ({ id, x, y: 500, size: 40, honey: 0, genes: [0, sting, 0, 0], web, born: 0 });
test('o que a teia ganha foi tirado a outro, o ferrão ajuda, e duas teias não tiram o dobro', () => {
  const v = noWebs(), all = [swarm(1, 500, 1), swarm(2, 540, 0), swarm(3, 560, 0, 1), swarm(4, 900, 0)], got = snare(v, all), a = 40 - all[1]!.size, b = 40 - all[2]!.size;
  assert.ok(a > b && b > 0); assert.equal(all[3]!.size, 40); assert.equal(all[0]!.size, 40, 'na própria teia não cai'); assert.ok(Math.abs(got[0]! - (a + b) * KEEPS) < 1e-9); assert.ok(Math.abs(v.caught - a - b) < 1e-9);
  const two = [swarm(1, 500, 1), swarm(2, 520, 1), swarm(3, 510, 0)]; snare(v, two); assert.ok(40 - two[2]!.size <= SNARED * (40 - LEAST) + 1e-9); assert.ok(two[0]!.size < 40 && two[1]!.size < 40, 'uma aranha também cai na teia de outra'); assert.equal(nectarOf(swarm(1, 0, 1)), 0);
});
test('começa a zero, liga-se num mundo vivo sem mudar nada, herda-se, é notícia e guarda-se', () => {
  const w = run((() => { const n = new World(5); n.hive(); return n; })(), 600), plain = World.load(JSON.parse(print(w))), at = (v: World) => [v.creatures.map((c) => [c.x, c.energy]), v.insects!.swarms.map((s) => s.size)]; assert.deepEqual(welcome(w, ['teias']), ['teias']); w.events.length = 0; assert.deepEqual(at(run(w, 1)), at(run(plain, 1)));
  assert.ok(w.insects!.swarms.every((s) => !s.web)); w.insects!.swarms.forEach((s, i) => { s.size = 59; if (i % 3) return; s.web = 0.8; const o = w.insects!.swarms[i + 1]; if (o) { o.x = s.x; o.y = s.y; } }); run(w, 100); assert.ok(w.webs!.caught > 0); assert.ok(w.insects!.swarms.some((s) => s.born > 600 && s.web && s.web !== 0.8));
  for (const s of w.insects!.swarms) s.web = 0.8; w['lookForWebs'](w.webs!); assert.doesNotMatch(narrate(w.events.find((x) => x.type === 'teias')!)!.text, /undefined|NaN/);
  const copy = World.load(JSON.parse(print(w))); assert.ok(print(copy) === print(w)); assert.ok(print(run(copy, 200)) === print(run(w, 200)));
});
