import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { Islands, MAX_ISLANDS, slug } from '../src/islands.ts';

const info = (nome: string) => ({ nome, quando: '', bichos: 0, especies: 0, visto: 1 });
test('nomes de ilha dão ficheiros seguros', () => {
  assert.equal(slug('São Tomé & Príncipe'), 'sao-tome-principe');
  assert.equal(slug('../../etc/passwd'), 'etc-passwd'); assert.equal(slug('***'), ''); assert.ok(slug('a'.repeat(99)).length <= 40);
});
test('lembra a última ilha aberta, mas ILHA manda quando muda', () => {
  const dir = mkdtempSync(join(tmpdir(), 'ilhas-')), a = new Islands(dir, 'natal');
  a.note(info('natal')); a.open('madeira'); a.note(info('madeira'));
  assert.equal(new Islands(dir, 'natal').current, 'madeira'); assert.equal(new Islands(dir, 'acores').current, 'acores');
  assert.equal(new Islands(dir, 'natal').list().length, 2);
  for (let i = 0; i < MAX_ISLANDS; i++) a.note(info(`i${i}`));
  assert.equal(a.canOpen('nova'), false); assert.ok(a.canOpen('madeira')); assert.equal(a.canOpen(''), false);
  writeFileSync(join(dir, 'ilhas.json'), 'lixo'); assert.equal(new Islands(dir, 'natal').current, 'natal');
});
