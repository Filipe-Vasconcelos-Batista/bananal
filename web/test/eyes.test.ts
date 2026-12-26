import assert from 'node:assert/strict';
import { test } from 'node:test';
import { G } from '../../server/src/engine/genome.ts';
import { eye } from '../../server/src/engine/night.ts';
import { sees } from '../src/eyes.ts';
import { GENE_AT, genesOf } from '../src/genes.ts';

test('a ficha diz a que horas vê melhor, e o gene só aparece nas ilhas que o têm', () => {
  const say = (gene: number, more = {}) => sees({ gene, noon: eye(gene, 1), midnight: eye(gene, 0), now: 1, ate: null, went: null, saved: 0, ...more });
  assert.match(say(0), /^Tem olhos de dia: ao meio-dia chega a 100%.*à meia-noite a 45%\.$/); assert.match(say(1), /melhor de noite do que de dia/); assert.match(say(0.5), /quase o mesmo/); assert.match(say(0.2), /melhor de dia/);
  assert.match(say(1, { ate: 0.7, went: 0.6, saved: 0.4 }), /70% foi de noite.*andou, 60%.*descansa: gasta menos 40%/);
  const base = { care: false, breath: false }; assert.deepEqual(genesOf({ ...base, nights: true }).map((i) => GENE_AT[i]).slice(-1), [G.night]); assert.ok(!genesOf(base).some((i) => GENE_AT[i] === G.night));
});
