import assert from 'node:assert/strict';
import { test } from 'node:test';
import { G, GENES } from '../../server/src/engine/genome.ts';
import { GENE_AT, genesOf } from '../src/genes.ts';
import { courts } from '../src/glances.ts';

test('a ficha diz de que cor gosta e quanto escolhe, e o gosto não aparece como uma barra', () => {
  assert.match(courts({ choosy: 0.4, fancy: 1 / 3, patience: 240, waited: 0 }), /gosta de verdes, e é exigente: recusa 40 em cada 100.*até 5 horas/); assert.match(courts({ choosy: 0, fancy: 0.99, patience: 0, waited: 0 }), /vermelhos, mas aceita quem calhar/);
  const on = genesOf({ care: false, breath: false, courtship: true }).map((i) => GENE_AT[i]), off = genesOf({ care: false, breath: false }).map((i) => GENE_AT[i]); assert.deepEqual(on, [...off, G.choosy]); assert.ok(!GENE_AT.includes(G.fancy)); assert.equal(GENES[G.fancy], 'gosto');
});
