import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FRUIT, learned, opinion, TINTS } from '../src/taste.ts';
import { TINTS as ENGINE } from '../../server/src/engine/taste.ts';

test('a opinião diz-se por palavras, e perto de zero não se inventa nenhuma', () => {
  assert.match(opinion(0), /não tem/); assert.match(opinion(-0.05), /não tem/); assert.match(opinion(0.3), /desconfia.*bem/); assert.match(opinion(-0.9), /aprendeu.*mal/);
  assert.equal(learned([0.9, -0.9]), 'Da fruta amarela, aprendeu que faz bem; da fruta vermelha, aprendeu que faz mal.');
});
test('as cores têm os mesmos nomes no motor e na página, e nenhuma se repete', () => {
  assert.deepEqual([...TINTS], [...ENGINE]); assert.equal(new Set(FRUIT.flat()).size, 6);
});
