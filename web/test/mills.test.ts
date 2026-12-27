import assert from 'node:assert/strict';
import { test } from 'node:test';
import { G } from '../../server/src/engine/genome.ts';
import { GENE, GENE_AT, genesOf } from '../src/genes.ts';
import { grinds } from '../src/mills.ts';

test('a ficha diz o que as mós fazem e custam, e o gene só aparece onde há a regra', () => {
  assert.match(grinds({ gene: 0, feels: 1, upkeep: 0, bite: 1 }), /Não tem mós/); assert.match(grinds({ gene: 0.1, feels: 0.794, upkeep: 0.01, bite: 0.95 }), /mós pequenas.*79%.*1,0%.*95%/); assert.match(grinds({ gene: 0.5, feels: 0.316, upkeep: 0.05, bite: 0.75 }), /mós grandes.*32%.*5,0%.*75%/);
  const at = GENE.indexOf('Mós'); assert.equal(GENE_AT[at], G.mill); assert.ok(genesOf({ care: false, breath: false, mills: true }).includes(at)); assert.ok(!genesOf({ care: true, breath: true, paced: true }).includes(at));
});
