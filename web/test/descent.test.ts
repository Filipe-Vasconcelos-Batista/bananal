import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ancestry, changed, descentPath, fate, frame, layout, lived, missing, nearest, origin, spread, step, tally, trace, type DescentData, type Layout, type Twig } from '../src/descent.ts';

const YEAR = 14400, NOW = 100 * YEAR;
const twig = (id: number, mother: number, born: number, died: number | null, heirs = died === null ? 1 : 0, changed: number[] = []): Twig => [id, mother, `E ${id}`, born * YEAR, died === null ? null : died * YEAR, 20 + id, heirs, 1, changed];
const near = 1 / 480 + 1e-9;
/** Nenhuma ligação passa por cima de outra linha, e nenhuma linha está em cima de outra. */
function clean(l: Layout): void {
  for (const n of l.branches) {
    const m = l.by.get(n.mother);
    for (const o of l.branches) {
      if (o.id === n.id) continue;
      assert.ok(Math.abs(o.y - n.y) >= n.half + o.half - 1e-9 || o.a >= n.reach || n.a >= o.reach, `${n.id} em cima de ${o.id}`);
      if (n.joined && m && o.id !== m.id && (o.y - n.y) * (o.y - m.y) < 0) assert.ok(o.a > n.a - near || o.reach < n.a + near, `a ligação de ${n.id} corta ${o.id}`);
    }
  }
}
const data = (d: Partial<DescentData>): DescentData => ({ now: NOW, from: 0, total: 0, living: 0, lost: 0, families: [], twigs: [], hidden: 0, under: 0, ...d });
const named = (id: number, born: number, died: number | null = 50, peak = 40) => ({ id, name: `E ${id}`, born: born * YEAR, died: died === null ? null : died * YEAR, peak });

test('um mundo vazio não desenha nada e di-lo', () => {
  const l = layout([], 0, NOW); assert.deepEqual([l.branches.length, l.top, l.bottom], [0, 0, 0]);
  const f = frame(l, 500, 300, false); assert.ok(Number.isFinite(f.unit)); assert.equal(nearest(l, f, 10, 10, 50), 0); assert.equal(step(l, 3, 'mother'), 3);
  assert.equal(origin(data({})), ''); assert.match(tally(data({})), /^Ainda nenhuma/);
});
test('um tronco: cada filha sai da mãe quando nasce, e a linha volta ao princípio', () => {
  const l = layout([twig(1, 0, 0, 40, 2), twig(2, 1, 20, 60), twig(3, 1, 30, null), twig(4, 3, 70, null)], 0, NOW); clean(l);
  assert.deepEqual(l.branches.map((n) => n.joined), [false, true, true, true]); assert.equal(l.by.get(3)!.a, 0.3); assert.equal(l.by.get(4)!.b, 1);
  assert.deepEqual(ancestry(l.by, 4).map((n) => n.id), [4, 3, 1]);
  const f = frame(l, 1000, 200, false); assert.equal((descentPath(f, ancestry(l.by, 4)).match(/M/g) ?? []).length, 3);
  assert.equal(step(l, 1, 'child'), 3); assert.equal(step(l, 3, 'mother'), 1); assert.equal(step(l, 1, 'mother'), 1);
  assert.equal(nearest(l, f, 950, f.off + (l.by.get(4)!.y - f.top) * f.unit, 5), 4);
});
test('dois troncos, e quem chega de jangada: cada um começa por si, sem ligação', () => {
  const l = layout([twig(1, 0, 0, 40, 1), twig(2, 1, 20, null), twig(3, 0, 10, 50, 1), twig(4, 3, 45, null), twig(5, 0, 60, 65)], 0, NOW); clean(l);
  assert.deepEqual(l.branches.filter((n) => !n.joined).map((n) => n.id), [1, 3, 5]); assert.ok(l.by.get(1)!.y !== l.by.get(3)!.y);
  assert.doesNotMatch(trace(frame(l, 1000, 200, false), l.by.get(5)!, undefined), /Q/);
  const d = data({ total: 9, living: 5, lost: 2, families: [{ root: named(1, 0), last: named(2, 20), living: 4 }, { root: named(3, 10), last: named(4, 45), living: 1 }] });
  assert.equal(origin(d), 'As 5 espécies de hoje vêm de dois antepassados sem parentesco conhecido: os E 2, do ano 21, com 4 espécies; e os E 3, do ano 11, com uma só.');
});
test('gémeas nascidas no mesmo instante ficam em linhas diferentes', () => {
  const l = layout([twig(1, 0, 0, 90), twig(2, 1, 20, 40), twig(3, 1, 20, 40), twig(4, 1, 20, 40), twig(5, 0, 0, 3), twig(6, 0, 0, 3)], 0, NOW); clean(l);
  for (const ids of [[2, 3, 4], [1, 5, 6]]) assert.equal(new Set(ids.map((id) => l.by.get(id)!.y)).size, 3);
});
test('uma mãe que acabou antes de a filha nascer estende o traço até ela', () => {
  const l = layout([twig(1, 0, 0, 10, 1), twig(2, 1, 15, null)], 0, NOW); assert.equal(l.by.get(1)!.b, 0.1); assert.equal(l.by.get(1)!.reach, 0.15); clean(l);
});
test('quando só se veem os últimos anos, quem já vinha de trás entra pela beira', () => {
  const l = layout([twig(1, 0, 0, 80, 1), twig(2, 1, 40, null), twig(3, 1, 75, null)], 50 * YEAR, NOW); clean(l);
  assert.deepEqual(l.branches.map((n) => [n.a, n.joined]), [[0, false], [0, false], [0.5, true]]);
});
test('milhares de ramos ao acaso não se cruzam, e uma linha que acabou dá o lugar a outra', () => {
  let s = 7; const rnd = () => (s = s * 48271 % 2147483647) / 2147483647;
  for (const count of [60, 900]) {
    const born = [0, 0], all: Twig[] = [twig(1, 0, 0, 30)];
    for (let id = 2; id <= count; id++) { const b = id / count * 99, m = rnd() < 0.03 ? 0 : Math.max(1, id - 1 - Math.floor(rnd() * 12)); born.push(b); all.push(twig(id, m, b, rnd() < 0.02 ? null : Math.min(99.9, b + 0.3 + rnd() * 6))); }
    const l = layout(all, 0, NOW); clean(l); assert.ok(l.bottom - l.top < count * 0.6);
  }
});
test('os nomes afastam-se sem trocar de ordem nem sair do sítio', () => {
  assert.deepEqual(spread([10, 100], 15, 0, 200), [10, 100]); assert.deepEqual(spread([50, 50, 50], 10, 0, 200), [40, 50, 60]);
  assert.deepEqual(spread([0, 0], 10, 5, 200), [5, 15]); assert.deepEqual(spread([200, 200], 10, 0, 200), [190, 200]); assert.deepEqual(spread([], 10, 0, 200), []);
});
test('as frases dizem quem é o antepassado e quanto se perdeu', () => {
  const one = data({ total: 50, living: 3, lost: 30, families: [{ root: named(1, 0), last: named(1, 0), living: 3 }] });
  assert.equal(origin(one), 'Tudo o que vive hoje descende dos E 1, do ano 1. No auge foram 40 bichos, e hoje são 3 espécies.');
  assert.equal(tally(one), 'Das 50 espécies com nome que já houve, vivem hoje 3. As outras acabaram, e de 30 já não descende ninguém.');
  assert.match(tally(data({ total: 5, living: 2, lost: 3 })), /As outras 3 acabaram sem deixar ninguém\.$/);
  assert.match(origin(data({ total: 5, living: 3, families: [{ root: named(1, 0), last: named(2, 4, null), living: 3 }] })), /ainda cá estão, com 2 espécies que saíram deles\. O tronco vem de mais longe: dos E 1, do ano 1\.$/);
  assert.match(origin(data({ total: 5, living: 1, families: [{ root: named(1, 0), last: named(2, 4, null), living: 1 }] })), /^Só restam os E 2, do ano 5/);
  assert.match(origin(data({ total: 5 })), /nenhum ramo chega a hoje/); assert.match(tally(data({ total: 5, lost: 5 })), /nenhuma vive hoje\.$/);
  assert.equal(missing(data({ hidden: 700, under: 20 })), 'Não couberam 700 espécies extintas. Nenhuma passou de 20 bichos.'); assert.equal(missing(data({})), '');
});
test('a ficha diz o que mudou desde a mãe, só com os genes que contam na ilha', () => {
  assert.equal(changed({ changed: [6, -1, 25] }, 'E 1', [0, 5]), 'Descendem dos E 1. Ao pé deles, nadam melhor e são mais pequenos.');
  assert.equal(changed({ changed: [25] }, 'E 1', [0, 5]), 'Descendem dos E 1. Nasceram muito parecidos com eles.'); assert.equal(changed({ changed: [] }, '', [0]), 'Não se lhes conhece antepassado.');
  assert.equal(lived({ born: 0, died: YEAR / 2, peak: 14 }), 'Nasceram e acabaram no ano 1. No auge eram 14 bichos.');
  assert.equal(fate({ heirs: 0, died: 5, medium: 1 }), 'Ninguém de hoje descende deles.'); assert.equal(fate({ heirs: 2, died: null, medium: 3 }), 'Vivem no mar fundo. Já saiu deles outra espécie que também vive.');
});
