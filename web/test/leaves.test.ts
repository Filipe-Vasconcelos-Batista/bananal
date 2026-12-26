import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BARE, EXPOSED, NECK_KEEP } from '../../server/src/engine/leaves.ts';
import { fronds, grownTo, reaches, STEPS, stretch, tree } from '../src/leaves.ts';

test('a copa despe-se por degraus, a árvore cresce no desenho, e o pescoço só aparece quando o há', () => {
  assert.deepEqual([1, 0.7, 0.5, 0.2, 0].map(fronds), [STEPS, 3, 2, 1, 0]); assert.equal(grownTo(0.5), 1); assert.ok(grownTo(1) > grownTo(0)); assert.equal(stretch(0), 0); assert.ok(stretch(1) > stretch(0.5) && stretch(0.5) > stretch(0.1));
});
test('as palavras dizem o que o motor faz', () => {
  assert.match(tree(0.9, 0), new RegExp(`muito alta \\(90 em 100\\), quase sem folhas\\. Por isso dá ${BARE * 100}% da fruta`)); assert.match(tree(0.5, 1), /de altura média.*copa cheia/);
  const b = { neck: 1, share: 0.42, eating: true, reach: [0.9, 0.5, 0.1], upkeep: NECK_KEEP, harm: EXPOSED, here: { tall: 0.5, leaves: 0.5 } }; assert.match(reaches(b), /mais 15% parado.*mais 50% de mal.*a 90% .*a 50% .*a 10% .*42% da energia.*meio comida/); assert.match(reaches({ ...b, neck: 0, share: null, here: null }), /^Não tem pescoço.*Ainda não comeu nada\.$/);
});
