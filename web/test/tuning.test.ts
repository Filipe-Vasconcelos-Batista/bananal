import assert from 'node:assert/strict';
import { test } from 'node:test';
import { G } from '../../server/src/engine/genome.ts';
import { GENE, GENE_AT, genesOf, LESS, MORE } from '../src/genes.ts';
import { MEANS } from '../src/glossary.ts';
import { tells } from '../src/tuning.ts';

test('a ficha diz o que ficou por fechar, quanto já mudou e a idade em que fecha', () => {
  assert.match(tells({ open: [], left: 1, changed: 0, shuts: 5 }), /todo fechado/);
  const t = tells({ open: [{ sense: 'comida', gene: 0.1 }, { sense: 'cheiro', gene: 0.4 }], left: 0.5, changed: 0.123, shuts: 7.24 }); assert.match(t, /o que cheira e o que vê da comida/); assert.match(t, /12%/); assert.match(t, /Fecham aos 7,2 dias.*gastam energia/);
  assert.match(tells({ open: [{ sense: 'ouvido', gene: 0.1 }], left: 0, changed: 0.001, shuts: 1 }), /sem quase terem mudado.*Fecharam aos 1 dia/);
});
test('os sete genes só aparecem onde há a regra, e cada um tem o seu nome e a sua explicação', () => {
  const on = genesOf({ care: false, breath: false, tuning: true }).slice(8); assert.deepEqual(on.map((i) => GENE_AT[i]), [G.openBody, G.openFood, G.openOthers, G.openPlace, G.openSmell, G.openSound, G.shut]);
  for (const l of [GENE_AT, MORE, LESS, MEANS]) assert.equal(l.length, GENE.length); assert.ok(!genesOf({ care: true, breath: true, dams: true }).includes(on[0]!));
});
