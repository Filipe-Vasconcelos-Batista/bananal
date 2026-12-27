import assert from 'node:assert/strict';
import { test } from 'node:test';
import { shrunk, timber, young } from '../src/sapling.ts';

test('uma árvore nova desenha-se pequena, e grande fica como as outras', () => { assert.equal(shrunk(1), 1); assert.ok(shrunk(0.05) < 0.3); assert.ok(shrunk(0.5) > shrunk(0.2)); });
test('as palavras dizem se cresce ou se espera', () => {
  assert.match(young(0.3, 0.6, 0.4), /30% do tamanho.*60% da luz.*40% para crescer/); assert.match(young(0.1, 0.2, 0), /reservas/); assert.match(young(0.1, 1, 0.5), /Nenhuma vizinha/);
  assert.match(timber(0.9), /leve/); assert.match(timber(0.1), /densa/); assert.match(timber(0.5), /nem densa/);
});
