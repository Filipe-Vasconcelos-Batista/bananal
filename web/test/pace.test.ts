import assert from 'node:assert/strict';
import { test } from 'node:test';
import { G } from '../../server/src/engine/genome.ts';
import { GENE, GENE_AT, genesOf } from '../src/genes.ts';
import { paces } from '../src/pace.ts';

test('a ficha diz a que ritmo vive, e o gene só aparece onde há a regra', () => {
  assert.match(paces({ tempo: 1, spends: 0.3, waits: 0.29, lives: 1.45 }), /ritmo de sempre\. Parado, gasta num dia 30%.*0,3 dias.*1,[45] anos/); assert.match(paces({ tempo: 0.96, spends: 0.3, waits: 0.3, lives: 1.5 }), /um pouco mais devagar.*96%/); assert.match(paces({ tempo: 0.5, spends: 0.15, waits: 0.6, lives: 2.9 }), /muito mais devagar.*50%/);
  const at = GENE.indexOf('Vive devagar'); assert.equal(GENE_AT[at], G.pace); assert.ok(genesOf({ care: false, breath: false, paced: true }).includes(at)); assert.ok(!genesOf({ care: true, breath: true, poison: true }).includes(at));
});
