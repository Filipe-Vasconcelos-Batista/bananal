import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fights, mainOf, parts } from '../src/attacks.ts';
import { GENE_AT, genesOf } from '../src/genes.ts';
import { KIT, kitOf } from '../../server/src/engine/attacks.ts';
import { NG } from '../../server/src/engine/genome.ts';

test('a página reparte os genes como o servidor, e só os mostra nas ilhas que os têm', () => {
  for (const kit of [[0, 0, 0, 0, 0], [0.3, 0.2, 0.5, 0, 0.1], [1, 0.6, 0.9, 1, 0.4]]) { const g = new Float32Array(NG); KIT.forEach((k, i) => { g[k] = kit[i]!; }); const a = parts(KIT.map((k) => g[k]!)), b = kitOf(g); assert.deepEqual([a.mouth, a.body], [b.mouth, b.body]); }
  const all = { care: true, breath: true, wings: true, taste: true, armour: true }, shown = (h: object) => genesOf(h as never).map((i) => GENE_AT[i]!);
  assert.deepEqual(shown({ ...all, attacks: true }).slice(-KIT.length), [...KIT]); assert.ok(!shown(all).some((k) => (KIT as readonly number[]).includes(k)));
});
test('a ficha diz como morde e a que resiste', () => {
  assert.equal(mainOf([0.4, 0.4, 0.2]), 0); assert.equal(mainOf([0.2, 0.3, 0.5]), 2); const base = { genes: [], upkeep: 0, poisoned: 0, held: 0 };
  assert.equal(fights({ ...base, mouth: [1, 0, 0], lets: [1, 1, 1] }), 'Morde só a agarrar. Não resiste a nenhum ataque.');
  assert.match(fights({ ...base, mouth: [0.5, 0, 0.5], lets: [1, 1, 0.6], upkeep: 0.1, poisoned: 0.5 }), /50% a agarrar e 50% no veneno.*antídoto trava 40% do veneno.*mais 10% parado.*Tem veneno/);
});
