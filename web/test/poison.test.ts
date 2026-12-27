import assert from 'node:assert/strict';
import { test } from 'node:test';
import { brews, carriesPoison, reckons, spots, TONES } from '../src/poison.ts';
import { FAMILIES } from '../src/swarms.ts';

test('a ficha da árvore diz quanto veneno tem a fruta, e que se paga', () => {
  assert.match(brews(0), /não tem veneno/); assert.match(brews(0.1), /um pouco de veneno \(10 em 100\)/); assert.match(brews(0.9), /muito veneno.*paga-o/); assert.deepEqual([0, 0.1, 0.5, 1].map(spots), [0, 1, 2, 3]);
});
test('a ficha do bicho diz o que leva no corpo e o que o protege', () => {
  const d = { liver: 0, keep: 0, load: 0, day: 0, flesh: 0, views: [] }; assert.match(carriesPoison(d), /Não tem veneno.*Não nasceu com nada/); assert.match(carriesPoison({ ...d, load: 1, day: 0.4, flesh: 0.8 }), /veio de bichos que comeu.*40% da saúde/); assert.match(carriesPoison({ ...d, liver: 0.5, keep: 0.1 }), /gasta mais 10%/);
});
test('o que pensa de cada cor, da opinião mais forte para a mais fraca', () => {
  assert.equal(TONES.length, FAMILIES.length); assert.match(reckons([0, 0, 0, 0, 0, 0]), /Ainda não tem opinião/); assert.match(reckons([0.2, 0, -0.8, 0, 0, 0]), /^Da fruta das árvores de tom verde, aprendeu que faz mal; da fruta das árvores de tom vermelho, desconfia que faz bem\./);
});
