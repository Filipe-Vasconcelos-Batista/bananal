import { test } from 'node:test';
import assert from 'node:assert/strict';
import { AIR, bandOf, bandsOf, between, boxOf, captions, census, DEEP, discs, dotSize, kinOf, LAND, placeOf, placesIn, scatter, tags, TAG_H, tell, TOP, unit, type Kin } from '../src/lives.ts';

const body = (o: object = {}) => ({ id: 1, r: 5, diet: 0.1, aqua: 0.1, wings: 0, dive: 0, ...o });

test('cada bicho cai no seu meio, e só se desenham os meios em que a ilha deixa viver', () => {
  assert.equal(bandOf(body()), LAND); assert.equal(bandOf(body({ aqua: 0.7 })), TOP);
  assert.equal(bandOf(body({ aqua: 0.7, dive: 0.5 })), DEEP); assert.equal(bandOf(body({ aqua: 0.2, dive: 0.5 })), LAND, 'sem nadar bem não se vive no fundo');
  // A mesma asa levanta um corpo pequeno e não levanta um grande.
  assert.equal(bandOf(body({ wings: 0.5 })), AIR); assert.equal(bandOf(body({ wings: 0.5, r: 13 })), LAND);
  assert.deepEqual(bandsOf(null).map((b) => b.id), [LAND, TOP]); assert.deepEqual(bandsOf({ wings: true, deep: true }).map((b) => b.id), [AIR, LAND, TOP, DEEP]);
  assert.equal(placeOf(body()), 0); assert.equal(placeOf(body({ diet: 0.5, r: 9 })), 4); assert.equal(placeOf(body({ diet: 0.9, r: 14 })), 8);
});

test('a frase diz quantos lugares têm gente, o mais cheio e o que está vazio', () => {
  const some = [...Array.from({ length: 20 }, () => body()), body({ aqua: 0.9, diet: 0.9, r: 14 })], bands = bandsOf({ wings: true });
  assert.equal(tell(census(some, bands)), 'Dos 27 lugares deste mapa, 2 têm habitantes, mas só um tem doze ou mais. O mais cheio é o dos pequenos que comem fruta e plantas em terra, com 20 bichos. Por exemplo, não há ninguém no ar, nem ninguém a comer de tudo em terra.');
  assert.equal(tell(census([], bands)), 'Agora não vive cá ninguém.');
  assert.match(tell(new Map([[LAND, Array(9).fill(12)]])), /^Dos 9 lugares deste mapa, todos têm habitantes, e nenhum tem menos de doze\. .*com 12 bichos\.$/);
});

test('os pontos não se tapam, não saem do seu lugar, e quem já lá estava não se mexe', () => {
  const all = Array.from({ length: 300 }, (_, i) => body({ id: i + 1, diet: 0.34 })), d = dotSize(census(all, bandsOf(null)), 600, 300), p = scatter(all, 600, 300, d), dots = [...p.values()], b = boxOf(0, 600, 300);
  assert.equal(p.size, 300); for (const a of dots) assert.ok(a.x > b.x && a.x < b.x + b.w && a.y > b.y && a.y < b.y + b.h);
  assert.ok(dots.every((a, i) => dots.every((o, j) => i === j || Math.hypot(a.x - o.x, a.y - o.y) > d * 0.95)));
  const next = scatter([...all.slice(100), body({ id: 999 })], 600, 300, d, p); assert.equal(next.size, 201); assert.deepEqual(next.get(200), p.get(200));
});

test('os nomes cabem no painel e não se tapam uns aos outros', () => {
  const dots = Array.from({ length: 40 }, (_, i) => ({ x: 20 + i % 8 * 6, y: 20 + Math.floor(i / 8) * 6 })), t = tags([1, 2, 3].map((id) => ({ id, name: 'Musa insularis', dots })), dots, [], 300, 120);
  assert.equal(t.length, 3); for (const a of t) { assert.ok(a.x >= 0 && a.x + a.w <= 300 && a.y >= 0 && a.y + TAG_H <= 120); for (const o of t) assert.ok(a === o || a.x + a.w <= o.x || o.x + o.w <= a.x || a.y + TAG_H <= o.y || o.y + TAG_H <= a.y); }
});

test('a frase de um ano que passou fala no passado', () => {
  const n = placesIn(Array.from({ length: 36 }, (_, i) => i === 9 ? 20 : i === 26 ? 1 : 0), bandsOf(null));
  assert.equal(tell(n, 312), 'No ano 312, dos 18 lugares deste mapa, 2 tinham habitantes, mas só um tinha doze ou mais. O mais cheio era o dos pequenos que comiam fruta e plantas em terra, com 20 bichos. Por exemplo, não havia ninguém a comer de tudo em terra, nem ninguém a comer carne em terra.');
  assert.equal(tell(placesIn(Array(36).fill(0), bandsOf(null)), 3), 'No ano 3 não vivia cá ninguém.');
});

test('entre dois anos as espécies deslizam, e quem chega, parte ou muda de meio aparece e apaga-se', () => {
  const a: Kin[] = [[1, 100, 10, 20, LAND], [2, 30, 50, 50, LAND], [3, 40, 80, 80, TOP]], b: Kin[] = [[1, 200, 30, 40, LAND], [3, 40, 80, 80, DEEP], [4, 12, 0, 0, LAND]];
  assert.deepEqual(between(a, b, 0).map((c) => c.id), [1, 2, 3]);
  const m = between(a, b, 0.25), of = (id: number, band = LAND) => m.find((c) => c.id === id && c.band === band)!;
  assert.deepEqual([of(1).n, of(1).diet, of(1).size, of(1).alpha], [125, 0.15, 0.25, 1]); assert.equal(of(2).alpha, 0.75); assert.equal(of(4).alpha, 0.25);
  assert.equal(of(3, TOP).alpha, 0.75); assert.equal(of(3, DEEP).alpha, 0.25);
  assert.deepEqual(kinOf([{ ...body(), species: 9 }, { ...body({ aqua: 0.9 }), species: 9 }, { ...body({ aqua: 0.9 }), species: 9 }, { ...body(), species: 5 }], (id) => id === 9).map((k) => [k[0], k[1], k[4]]), [[9, 3, TOP]]);
});

test('os círculos cabem no painel, a área diz quantos são e os nomes não se tapam', () => {
  const w = 300, h = 120, u = unit(400, w, h), all = discs(between([[1, 400, 0, 0, LAND], [2, 100, 100, 100, LAND], [3, 100, 5, 5, LAND]], [], 0), w, h, u);
  assert.equal(all[0]!.id, 1); assert.ok(Math.abs(all[0]!.r / all[1]!.r - 2) < 1e-9); for (const c of all) assert.ok(c.x - c.r >= 0 && c.x + c.r <= w && c.y - c.r >= 0 && c.y + c.r <= h);
  const named = all.map((c) => ({ ...c, name: `Musa ${c.id}` })), t = captions(named, [], w, h, []); assert.equal(t.length, 3);
  for (const a of t) for (const o of t) assert.ok(a === o || a.x + a.w <= o.x || o.x + o.w <= a.x || a.y + TAG_H <= o.y || o.y + TAG_H <= a.y);
  assert.deepEqual(captions(named, [], w, h, [], t), t);
  // O nome foge do que está escrito no chão, se tiver para onde.
  const one = captions(named.slice(1, 2), [], w, h, [])[0]!, away = captions(named.slice(1, 2), [], w, h, [{ x: one.x, y: one.y, w: 20, h: 10 }])[0]!; assert.notEqual(away.side, one.side);
});
