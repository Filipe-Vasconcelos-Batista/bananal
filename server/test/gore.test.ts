import assert from 'node:assert/strict';
import { test } from 'node:test';
import { narrate } from '../src/chronicle.ts';
import { airAt, GUST } from '../src/engine/breeze.ts';
import { DAY, YEAR } from '../src/engine/config.ts';
import { bleeds, CLOSES, closes, DEEP } from '../src/engine/gore.ts';
import { World, type Creature } from '../src/engine/world.ts';

const run = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } return w; }, print = (w: World) => JSON.stringify(w.save());
const old = () => World.load(JSON.parse(print(run(new World(11, true, 2), 600))));
const bite = (w: World, c: Creature, o: Creature, harm: number) => w.wound(c, o, harm, harm, false, true, 1);
/** Quanta carne cheira onde ele está, tudo o resto parado. */
const smell = (w: World, o: Creature) => { const a = w.air!; a.meat.fill(0); w['reekOfBlood'](a); return a.meat[airAt(o.x, o.y)]!; };

test('sem a regra, uma dentada não deixa ferida nenhuma', () => { const w = old(), [a, b] = w.creatures as [Creature, Creature]; bite(w, a, b, 0.3); assert.equal(b.gash, undefined); });
test('uma dentada abre uma ferida, que cheira a carne até fechar', () => {
  const w = old(); w.bleed(); assert.ok(w.air); const [a, b] = w.creatures as [Creature, Creature]; assert.equal(smell(w, b), 0); bite(w, a, b, 0.4); const deep = b.gash!; assert.ok(deep > 0);
  assert.ok(smell(w, b) > 0); assert.ok(b.gash! < deep); let n = 0; while (b.gash) { smell(w, b); assert.ok(++n < 100); } assert.equal(smell(w, b), 0); assert.ok(1 / CLOSES < DAY / 2);
});
test('cheira mais quem é maior e quem está mais ferido, e um risco não cheira', () => { assert.ok(bleeds(0.5, 12) > bleeds(0.5, 6)); assert.ok(bleeds(0.8, 9) > bleeds(0.3, 9)); assert.equal(bleeds(0.005, 9), 0); assert.equal(closes(CLOSES * GUST, 1), 0); });
test('frio, fome e sede não abrem feridas', () => { const w = old(); w.bleed(); const c = w.creatures[0]!; c.health = 0.3; run(w, GUST); assert.equal(c.gash, undefined); });
test('é notícia uma vez, quando um acaba o que outro começou', () => {
  const w = old(); w.bleed(); w.tick = 2 * YEAR; const [a] = w.creatures as [Creature], c = w.creatures.find((x) => x.species !== a.species), o = w.creatures.find((x) => x !== a && x !== c)!; if (!c) return assert.fail('só há uma espécie'); w.events.length = 0;
  for (let k = 0; k < 2; k++) { o.health = 1; bite(w, a, o, DEEP * 2); o.gash = 0.5; o.health = 0.01; bite(w, c, o, 0.9); }
  const e = w.events.filter((x) => x.type === 'sangue'); assert.equal(e.length, 1); assert.match(narrate(e[0]!)!.text, /por acaso/);
});
test('gravar e voltar a abrir não muda nada', () => { const w = old(); w.bleed(); bite(w, w.creatures[0]!, w.creatures[1]!, 0.3); const b = World.load(JSON.parse(print(w))); assert.equal(print(run(b, 300)), print(run(w, 300))); });
