import assert from 'node:assert/strict';
import { test } from 'node:test';
import { GENE, GENE_AT, LESS, MORE } from '../src/genes.ts';
import { carries } from '../src/stomach.ts';

test('a ficha diz quão cheia está a barriga, e com quê', () => {
  assert.equal(carries({ full: 0, of: [0, 0, 0] }), 'Tem a barriga vazia.'); assert.equal(carries({ full: 0.6, of: [1, 0, 0] }), 'Tem a barriga a 60%, só com fruta ou mel.');
  assert.equal(carries({ full: 1, of: [0.1, 0.7, 0.2] }), 'Tem a barriga cheia, sobretudo com verdura.'); assert.equal(carries({ full: 0.3, of: [0.4, 0.3, 0.3] }), 'Tem a barriga a 30%, com um pouco de tudo.');
});
test('cada gene tem nome, lugar e palavras para mais e para menos', () => { assert.equal(GENE_AT[GENE.indexOf('Barriga')], 30); assert.equal(GENE_AT[GENE.indexOf('Pelo')], 31); for (const v of [GENE_AT, MORE, LESS]) assert.equal(v.length, GENE.length); });
