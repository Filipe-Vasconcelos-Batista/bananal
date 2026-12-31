import assert from 'node:assert/strict';
import { test } from 'node:test';
import { narrate } from '../src/chronicle.ts';
import { G } from '../src/engine/genome.ts';
import { FACES, note, trusts, type Debt } from '../src/engine/repay.ts';
import { World, type Creature } from '../src/engine/world.ts';
import { welcome } from '../src/newcomers.ts';
import { shares } from '../../web/src/share.ts';

const run = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } return w; }, print = (w: World) => JSON.stringify(w.save());
/** Dois bichos encostados, um cheio e outro quase vazio. */
function pair(share: number, own: number, twins = true): { w: World; a: Creature; b: Creature } {
  const w = run(new World(5), 300); w.divvy(); w.reckonUp(); const [a, b] = w.creatures as [Creature, Creature]; w.creatures.length = 2; w.byId.clear(); w.byId.set(a.id, a); w.byId.set(b.id, b);
  if (twins) b.genome.set(a.genome); else for (let i = 0; i < 6; i++) b.genome[i] = 1 - a.genome[i]!; a.genome[G.share] = share; a.genome[G.own] = own; b.x = a.x + 1; b.y = a.y; a.energy = a.emax; b.energy = b.emax * 0.1; w.events.length = 0; w['index'](); return { w, a, b };
}
test('a um desconhecido dá tudo, a quem devolve também, e a quem só leva cada vez menos', () => {
  assert.equal(trusts(1, undefined, 100), 1); assert.equal(trusts(1, [7, 50, 50], 100), 1); assert.equal(trusts(1, [7, 5, 0], 100), 0.5); assert.equal(trusts(1, [7, 50, 0], 100), 0); assert.equal(trusts(0.5, [7, 50, 0], 100), 0.5); assert.equal(trusts(0, [7, 50, 0], 100), 1);
  const all: Debt[] = []; for (let i = 0; i <= FACES; i++) note(all, i, 1, 0); assert.equal(all.length, FACES); assert.equal(all[0]![0], 1); note(all, 1, 0, 2); assert.deepEqual(all.at(-1), [1, 1, 2]);
});
test('quem se lembra acaba por fechar a mão a quem nunca devolve', () => {
  const given = (gene: number) => { const { w, a, b } = pair(1, 0); a.genome[G.repay] = gene; let n = 0; for (let i = 0; i < 200; i++) { a.energy = a.emax; b.energy = b.emax * 0.1; w['passAround'](w.sharing!); n += a.emax - a.energy; } return n / a.emax; }; assert.ok(given(1) < 0.12, `${given(1)}`); assert.ok(given(0) > given(1) * 5);
});
test('é notícia o primeiro par que se ajuda um ao outro, e a ficha di-lo', () => {
  const { w, a, b } = pair(1, 0); b.genome[G.share] = 1; a.genome[G.repay] = b.genome[G.repay] = 1; a.parent = b.parent = 0; for (let i = 0; i < 80; i++) { const [x, y] = i % 2 ? [a, b] : [b, a]; x.energy = x.emax; y.energy = y.emax * 0.1; w['passAround'](w.sharing!); }
  const e = w.events.filter((x) => x.type === 'retribuir'); assert.equal(e.length, 1); assert.doesNotMatch(narrate(e[0]!)!.text, /undefined|NaN/); assert.match(shares({ gene: 0.5, own: 0, gave: 0.3, got: 0.2, repay: 0.5, knows: 3, both: 1 }), /Lembra-se de 3 .* com um foi para os dois lados/);
});
test('liga-se num mundo vivo sem mudar nada, herda-se e guarda-se', () => {
  const w = run(new World(5), 600); w.divvy(); const plain = World.load(JSON.parse(print(w))); assert.deepEqual(welcome(w, ['retribuir']), ['retribuir']); w.events.length = 0; run(w, 1); run(plain, 1); assert.deepEqual(w.creatures.map((c) => [c.x, c.energy]), plain.creatures.map((c) => [c.x, c.energy]));
  for (const c of w.creatures) c.genome[G.share] = c.genome[G.repay] = 0.7; run(w, 200); assert.ok(w.creatures.some((c) => c.debts?.length)); const copy = World.load(JSON.parse(print(w))); assert.equal(print(copy), print(w)); assert.equal(print(run(copy, 150)), print(run(w, 150)));
});
test('reconhecer: sente o mais próximo de quem se lembra, e só ele, sem que isso mude nada a quem ainda não tem a ligação', () => {
  const w = run(new World(5), 600); w.divvy(); assert.deepEqual(welcome(w, ['retribuir']), ['retribuir']); const plain = World.load(JSON.parse(print(w))); assert.deepEqual(welcome(w, ['reconhecer']), ['reconhecer']); w.events.length = 0; assert.equal(w['extra'].length, plain['extra'].length + 3);
  run(w, 1); run(plain, 1); assert.deepEqual(w.creatures.map((c) => [c.x, c.y]), plain.creatures.map((c) => [c.x, c.y]));
  const [a, b, d] = w.creatures as [Creature, Creature, Creature], f = w.faces!; a.genome[G.repay] = 0.8; a.debts = [[b.id, 1, 0], [d.id, 1, 0]]; a.a = 0; for (const o of [b, d]) { o.hid = a.hid; o.under = a.under; o.health = 1; } b.x = a.x + 50; d.x = a.x + 120; b.y = d.y = a.y;
  f.feel(w, a); const [near, side, ahead] = f.felt; assert.ok(near > 0 && ahead > 0 && Math.abs(side) < 1e-9); a.debts = [[d.id, 1, 0]]; f.feel(w, a); assert.ok(f.felt[0] > 0 && f.felt[0] < near);
  b.x = a.x - 50; a.debts = [[b.id, 0, 1]]; f.feel(w, a); assert.ok(f.felt[2] < 0); a.genome[G.repay] = 0; f.feel(w, a); assert.deepEqual([...f.felt], [0, 0, 0]); a.genome[G.repay] = 0.8; b.health = 0; f.feel(w, a); assert.deepEqual([...f.felt], [0, 0, 0]); b.health = 1;
  run(w, 200); const copy = World.load(JSON.parse(print(w))); assert.ok(copy.faces); assert.equal(print(copy), print(w)); assert.equal(print(run(copy, 150)), print(run(w, 150)));
});
