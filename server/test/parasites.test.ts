import assert from 'node:assert/strict';
import { test } from 'node:test';
import { H, W } from '../src/engine/config.ts';
import { apart, REACH } from '../src/engine/parasites.ts';
import { wayOf, World } from '../src/engine/world.ts';

const run = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } return w; };
const print = (w: World) => JSON.stringify(w.save());

/** Uma ilha com uma epidemia acabada de rebentar: adoece um bicho e os quinze do mesmo modo de vida mais parecidos com ele na cor. */
function outbreak(seed: number): World {
  const w = run(new World(seed), 5000), hue = w.creatures[0]!.genome[8]!, way = wayOf(w.creatures[0]!.genome);
  w.parasites = true;
  const p = { id: w.nextPlague++, born: w.tick, way, key: hue, infected: 0, dead: 0, active: 0, peak: 0, known: false };
  w.plagues.set(p.id, p);
  const near = [...w.creatures].filter((c) => !c.plague && wayOf(c.genome) === way).sort((a, b) => apart(a.genome[8]!, hue) - apart(b.genome[8]!, hue));
  for (const c of near.slice(0, 16)) w['infect'](c, p, hue);
  return w;
}
test('guardar, recuperar e observar a meio de uma epidemia não altera o futuro', () => {
  const a = run(outbreak(11), 300), b = World.load(JSON.parse(print(a)));
  b.parasites = true;
  assert.equal(print(b), print(a));
  const sick = a.creatures.find((c) => c.plague)!;
  assert.ok(a.inspect(sick.id)!.ill!.left > 0); let healed = false;
  for (let i = 0; i < 4000; i++) { a.inspect(a.creatures[i % a.creatures.length]!.id); a.step(); b.step(); a.events.length = b.events.length = 0; healed ||= a.creatures.some((c) => c.immuneUntil > a.tick); }
  assert.ok(healed, 'alguém devia ter sarado');
  assert.equal(print(a), print(b));
});
test('ilhas guardadas antes dos parasitas continuam a abrir', () => {
  const s = JSON.parse(print(run(new World(11), 2000)));
  delete s.plagues; delete s.nextPlague;
  for (const c of s.creatures) for (const k of ['plague', 'key', 'heals', 'immuneKey', 'immuneUntil']) delete c[k];
  const w = World.load(s);
  w.parasites = true;
  assert.ok(w.creatures.every((c) => c.plague === 0 && c.immuneUntil === 0));
  run(w, 20000);
});
test('os parasitas só pegam a quem tem cor parecida, e os doentes contados são sempre os que há', () => {
  const w = outbreak(11), expose = w['expose'].bind(w), was = w['infect'].bind(w); let from = 0, caught = 0;
  w['expose'] = (a, b) => { from = a.key; expose(a, b); };
  w['infect'] = (c, p, key) => { if (p.infected && p.id === 1) { caught++; assert.ok(apart(from, c.genome[8]!) < REACH && wayOf(c.genome) === p.way); } was(c, p, key); };
  for (let i = 0; i < 15000; i++) {
    w.step(); w.events.length = 0;
    const active = new Map<number, number>();
    for (const c of w.creatures) if (c.plague) { assert.ok(c.heals > w.tick); active.set(c.plague, (active.get(c.plague) ?? 0) + 1); }
    assert.deepEqual(new Map([...w.plagues].map(([id, p]) => [id, p.active])), active);
  }
  assert.ok(caught > 0, 'ninguém pegou a ninguém');
});
test('quem sarou resiste a chaves parecidas, e quem vive de outro modo está a salvo', () => {
  const w = outbreak(11), a = w.creatures.find((c) => c.plague)!, b = w.creatures.find((c) => !c.plague && wayOf(c.genome) === wayOf(a.genome))!, tries = () => { for (let i = 0; i < 3000 && !b.plague; i++) w['expose'](a, b); return b.plague > 0; };
  b.genome[8] = a.key; b.immuneKey = a.key; b.immuneUntil = w.tick + 10;
  assert.equal(tries(), false);
  b.immuneKey = (a.key + 0.4) % 1;
  const { 4: diet, 5: aqua } = b.genome; b.genome[4] = 0; b.genome[5] = wayOf(a.genome) === 1 ? 0 : 1;
  assert.equal(tries(), false);
  b.genome[4] = diet!; b.genome[5] = aqua!;
  assert.equal(tries(), true);
});
test('os parasitas só aparecem onde os ligaram', () => {
  const w = new World(11), on = new World(11); on.parasites = true;
  assert.equal(run(w, 30000).nextPlague, 1);
  assert.ok(run(on, 30000).nextPlague > 1);
});
test('um visitante pode largar uma doença mesmo com os parasitas desligados, e fica a saber como acabou', () => {
  const w = run(new World(11), 30000), c = w.creatures[0]!, before = w.creatures.filter((o) => o.plague).length;
  assert.equal(before, 0); assert.equal(w.apply({ type: 'plague', x: c.x, y: c.y }), true);
  const ill = w.creatures.filter((o) => o.plague); assert.ok(ill.length >= 1 && ill.length <= 5 && c.plague);
  assert.ok(ill.every((o) => wayOf(o.genome) === wayOf(c.genome) && apart(o.genome[8]!, c.genome[8]!) < REACH));
  const twin = World.load(JSON.parse(JSON.stringify(w.save()))), seen: string[] = [];
  for (let i = 0; i < 60000 && w.plagues.size; i++) { w.step(); twin.step(); for (const e of w.events) seen.push(e.type); w.events.length = twin.events.length = 0; }
  assert.equal(JSON.stringify(twin.save()), JSON.stringify(w.save()));
  assert.equal(w.plagues.size, 0); assert.ok(seen.includes('fim-epidemia'));
  for (const o of w.creatures) o.x = o.y = 5;
  assert.equal(w.apply({ type: 'plague', x: W - 5, y: H - 5 }), false);
});
