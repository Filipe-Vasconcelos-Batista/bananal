import assert from 'node:assert/strict';
import { test } from 'node:test';
import { builds } from '../src/quality.ts';

test('a ficha diz se já há matéria para uma cria, e nunca diz 100% quando ainda falta', () => {
  assert.match(builds({ full: 0.5, next: 0.4 }), /^Já juntou/); assert.match(builds({ full: 0, next: 0.4 }), /nenhuma/);
  assert.match(builds({ full: 0.1, next: 0.4 }), /^Tem 25% /); assert.match(builds({ full: 0.3999, next: 0.4 }), /^Tem 99% /);
});
