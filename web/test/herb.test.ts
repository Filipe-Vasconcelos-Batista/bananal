import assert from 'node:assert/strict';
import { test } from 'node:test';
import { creeping, CREEPS, herbText, patch } from '../src/herb.ts';
import { grownTo } from '../src/leaves.ts';

test('só é rasteira nas ilhas com a regra, e só enquanto não tem tronco', () => { assert.ok(creeping(0, true)); assert.ok(!creeping(0, false)); assert.ok(!creeping(0, undefined)); assert.ok(!creeping(CREEPS, true)); assert.ok(!creeping(null, true)); });
test('cresce com a altura e nunca passa a copa em que se vai tornar', () => { assert.ok(patch(0, 1) < patch(0.29, 1)); assert.ok(patch(CREEPS, 1) < 54 * grownTo(CREEPS)); });
test('as palavras dizem o que ela é', () => { assert.match(herbText(0, 1, 1, 0), /rasteira.*Nada lhe tapa.*Não dá fruta/); assert.match(herbText(0.2, 0.5, 0.4, 0.3), /50% da luz.*alguma fruta.*comer-lhe/); });
