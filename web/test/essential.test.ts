import assert from 'node:assert/strict';
import { test } from 'node:test';
import { matters } from '../src/essential.ts';

test('à primeira vista a crónica mostra o que não é de todos os dias', () => {
  assert.ok(matters({ type: 'erupção', weight: 3 })); assert.ok(matters({ type: 'ano', weight: 2 })); assert.ok(matters({ type: 'extinção', weight: 3 }));
  assert.ok(!matters({ type: 'espécie', weight: 2 })); assert.ok(!matters({ type: 'travessia', weight: 2 })); assert.ok(!matters({ type: 'extinção', weight: 1 }));
});
