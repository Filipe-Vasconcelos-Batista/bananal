import assert from 'node:assert/strict';
import { test } from 'node:test';
import { drawStilts, wades } from '../src/mangrove.ts';
test('a ficha da árvore diz o que ela aguenta, e só fala de raízes no mar a quem lá está', () => {
  assert.equal(wades(0, false), ''); assert.match(wades(0.5, true), /dentro do mar/); assert.equal(new Set([0.1, 0.5, 0.9].map((v) => wades(v, false))).size, 3);
});
test('as raízes desenham-se sempre iguais na mesma árvore', () => {
  const draw = (x: number) => { const log: unknown[] = [], g = new Proxy({}, { get: (_, k) => (...a: unknown[]) => { log.push(k, ...a); }, set: () => true }) as CanvasRenderingContext2D; drawStilts(g, x, 5, 20); return JSON.stringify(log); };
  assert.equal(draw(10), draw(10)); assert.notEqual(draw(10), draw(11));
});
