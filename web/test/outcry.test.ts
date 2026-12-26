import assert from 'node:assert/strict';
import { test } from 'node:test';
import { brings, cries } from '../src/outcry.ts';

test('a ficha da árvore diz quanto cheiro larga, e que só paga quando o usa', () => {
  assert.match(cries(0), /não larga cheiro nenhum/); assert.match(cries(0.1), /um pouco de cheiro \(10 em 100\)/); assert.match(cries(0.9), /muito cheiro/); assert.match(cries(0.4), /não paga nada/);
});
test('o que o vento traz: folha roída em vez de fruta, só onde há a regra', () => {
  assert.equal(brings({ fruit: 0.5, meat: 0 }), 'O vento traz-lhe cheiro a fruta madura.'); assert.equal(brings({ fruit: 0.5, meat: 0.5 }, null), 'O vento traz-lhe cheiro a fruta madura e a carne.');
  assert.equal(brings({ fruit: 0.5, meat: 0 }, 0), ''); assert.equal(brings({ fruit: 0.5, meat: 0.5 }, 0.4), 'O vento traz-lhe cheiro a folha roída e a carne.');
});
