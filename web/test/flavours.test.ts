import assert from 'node:assert/strict';
import { test } from 'node:test';
import { flavourName as real, NAMES } from '../../server/src/engine/flavours.ts';
import { fancies, flavourColor, FLAVOURS, flavourName, tasting } from '../src/flavours.ts';

test('os nomes são os do motor, e as cores dão a volta', () => {
  assert.deepEqual([...FLAVOURS], [...NAMES]); for (let v = 0; v <= 1; v += 0.01) assert.equal(flavourName(v), real(v)); assert.equal(flavourColor(0), flavourColor(1)); assert.notEqual(flavourColor(0), flavourColor(0.5));
});
test('a ficha diz o paladar e quantas árvores lhe servem', () => {
  assert.match(tasting(0.5), /amargo/); const f = (good: number, trees = 100) => fancies({ palate: 0, name: 'doce', good, trees });
  assert.match(f(30), /Paladar para o doce\. A fruta de 30 das 100 árvores/); assert.match(f(0), /Nenhuma das 100/); assert.match(f(100), /todas as 100 árvores da ilha rende-lhe mais do que o normal\.$/); assert.match(f(0, 0), /não há árvores/);
});
