import assert from 'node:assert/strict';
import { test } from 'node:test';
import { GENE, GENE_AT, genesOf, LESS, MORE } from '../src/genes.ts';
import { G } from '../../server/src/engine/genome.ts';
import { BODY } from '../../server/src/frame.ts';
import { readFileSync } from 'node:fs';

test('a carapaça e os dentes aparecem na página só nas ilhas que os têm, e no lugar certo do genoma', () => {
  assert.equal(MORE.length, GENE.length); assert.equal(LESS.length, GENE.length);
  for (const [name, gene] of [['Carapaça', G.shell], ['Dentes', G.teeth]] as const) {
    const at = GENE.indexOf(name); assert.equal(GENE_AT[at], gene);
    assert.ok(genesOf({ care: false, breath: false, armour: true }).includes(at)); assert.ok(!genesOf({ care: true, breath: true, wings: true }).includes(at)); assert.ok(!genesOf(null).includes(at));
  }
});
test('a página lê cada bicho com o tamanho que o servidor lhe dá', () => {
  const net = readFileSync(new URL('../src/net.ts', import.meta.url), 'utf8'); assert.equal(Number(/i\+\+, o \+= (\d+)\) \{\n\s+const f = v/.exec(net)![1]), BODY);
});
