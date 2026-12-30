import assert from 'node:assert/strict';
import { test } from 'node:test';
import { GENE, GENE_AT, genesOf, LESS, MORE } from '../src/genes.ts';
import { G } from '../../server/src/engine/genome.ts';

test('as asas aparecem na página só nas ilhas que as têm, e no lugar certo do genoma', () => {
  const at = GENE.indexOf('Asas'); assert.equal(GENE_AT[at], G.wings); assert.equal(GENE.length, GENE_AT.length); assert.equal(MORE.length, GENE.length); assert.equal(LESS.length, GENE.length);
  assert.ok(genesOf({ care: false, breath: false, wings: true }).includes(at)); assert.ok(!genesOf({ care: true, breath: true, wings: false }).includes(at)); assert.ok(!genesOf(null).includes(at));
  assert.equal(genesOf({ care: true, breath: true, wings: true, taste: true, armour: true, rivers: true, attacks: true, courtship: true, nights: true, deep: true, leaves: true, burrows: true, brine: true, larder: true, stomach: true, warmth: true, display: true, shape: true, poison: true, paced: true, mills: true, dams: true, tuning: true, raising: true, seaAir: true, lasting: true, fondness: true, giants: true, kinfolk: true, sieve: true, sharing: true, anchors: true, repaying: true, torpor: true, fame: true, defending: true, eggs: true, ward: true, tending: true, moult: true, tunnels: true }).length, GENE.length);
});
