import assert from 'node:assert/strict';
import { test } from 'node:test';
import { NECTAR_REACH } from '../../server/src/engine/insects.ts';
import { beads, drawSap, oozes, REACH, within } from '../src/guards.ts';
test('a ficha da árvore diz quanta seiva dá e se há enxames ao pé, com a distância do motor', () => {
  assert.equal(REACH, NECTAR_REACH); assert.equal(oozes(0, 3), 'Não dá seiva doce.'); assert.equal(new Set([0.1, 0.4, 0.9].map((v) => oozes(v, 0))).size, 3); assert.match(oozes(0.4, 0), /nenhum enxame/); assert.match(oozes(0.4, 2), /Há 2 enxames/);
  assert.equal(within([{ x: 0, y: 0, diet: 0.1 }, { x: 0, y: 0, diet: 0.9 }, { x: 500, y: 0, diet: 0 }], 50, 0), 1);
});
test('as gotas crescem com o gene, e sem ele não se desenha nada', () => {
  assert.deepEqual([0, 0.1, 0.5, 1].map(beads), [0, 1, 4, 6]);
  const draw = (gene: number) => { let n = 0; const g = new Proxy({}, { get: () => () => { n++; }, set: () => true }) as CanvasRenderingContext2D; drawSap(g, gene, 10, 20, 90); return n; }; assert.equal(draw(0), 0); assert.ok(draw(1) > draw(0.2));
});
