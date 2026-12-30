import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ailing, drawWilt } from '../src/blight.ts';
test('só de uma árvore doente se diz que tem o fungo', () => { assert.match(ailing('1'), /fungo/); assert.equal(ailing('0'), ''); assert.equal(ailing(undefined), ''); });
test('a copa murcha desenha-se e deixa a tela como estava', () => {
  let depth = 0, fills = 0; const g = new Proxy({}, { get: (_, k) => k === 'save' ? () => { depth++; } : k === 'restore' ? () => { depth--; } : k === 'fill' ? () => { fills++; } : () => {}, set: () => true }) as CanvasRenderingContext2D;
  drawWilt(g, 10, 10, 30); assert.equal(depth, 0); assert.ok(fills > 4);
});
