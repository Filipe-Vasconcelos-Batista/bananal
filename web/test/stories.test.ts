import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FIRST, MAP, STORIES } from '../src/stories.ts';

test('cada história diz de onde vem e o que não se sabe, e os desenhos têm o que mostrar', () => {
  assert.equal(new Set(STORIES.map((s) => s.key)).size, STORIES.length);
  for (const s of STORIES) {
    assert.ok(s.where && s.unknown && s.body.length, s.key); assert.ok(s.figures.length, s.key);
    for (const f of s.figures) {
      if (f.kind === 'linhas') for (const l of f.series) { assert.ok(l.points.length > 3); l.points.forEach(([y, v], i) => { assert.ok(v >= 0 && v <= f.top, `${s.key} ${l.name} ${v}`); assert.ok(!i || y >= l.points[i - 1]![0], `${s.key} ${l.name} ${y}`); }); }
      if (f.kind === 'formas') for (const [who, g] of f.shapes) { assert.equal(g.length, 5, who); assert.ok(g.every((v) => Math.abs(v) <= 1), who); }
      if (f.kind === 'mapas') for (const [y, land, , reef] of f.maps) { if (reef) assert.equal(reef.length, land.length); assert.match(land, /^[0-9a-f]+$/); assert.equal(land.length * 4 % MAP, 0, `${s.key} ${y}`); assert.equal(land.length, f.maps[0]![1].length); }
      if (f.kind === 'tentativas') for (const [what, n, alive] of f.rows) assert.ok(alive <= n, what);
    }
  }
});

test('a lista de por onde começar só aponta para histórias que existem', () => { for (const k of FIRST) assert.ok(STORIES.some((s) => s.key === k), k); });
