import assert from 'node:assert/strict';
import { test } from 'node:test';
import { G } from '../../server/src/engine/genome.ts';
import { builds, readDams, siteOf } from '../src/dams.ts';
import { GENE, GENE_AT, genesOf } from '../src/genes.ts';
import { middle } from '../src/water.ts';

test('uma represa lê-se do que o servidor manda, e fica à saída da casa, tanto maior quanto mais paus', () => {
  const [a, b] = readDams([130, 131, 200, 20, 1, 400, 520, 110, 100, 9]); assert.deepEqual(b, { at: 400, down: 520, flow: 110, sticks: 100, pond: 9 });
  const s = siteOf(a!, 120, 20), [x, y] = middle(130, 120, 20), [u, v] = middle(131, 120, 20); assert.equal(s.x, (x + u) / 2); assert.equal(s.y, (y + v) / 2); assert.ok(siteOf({ ...a!, sticks: 100 }, 120, 20).half > s.half);
});
test('a ficha diz o que faz quem tem o gene, e o gene só aparece onde há a regra', () => {
  assert.equal(builds({ gene: 0, laying: false, pond: 0 }), 'Não faz represas.'); assert.match(builds({ gene: 0.5, laying: false, pond: 0 }), /muito jeito.*custa-lhe energia/); assert.match(builds({ gene: 0.1, laying: true, pond: 7 }), /a pôr paus.*7 casas/); assert.match(builds({ gene: 0, laying: false, pond: 1 }), /uma casa/);
  const at = GENE.indexOf('Faz represas'); assert.equal(GENE_AT[at], G.dam); assert.ok(genesOf({ care: false, breath: false, dams: true }).includes(at)); assert.ok(!genesOf({ care: true, breath: true, mills: true }).includes(at));
});
