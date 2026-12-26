import { test } from 'node:test';
import assert from 'node:assert/strict';
import { AIR, bandOf, bandsOf, boxOf, census, DEEP, dotSize, LAND, placeOf, scatter, tags, TAG_H, tell, TOP } from '../src/lives.ts';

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
