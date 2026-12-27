import assert from 'node:assert/strict';
import { test } from 'node:test';
import { tells } from '../src/tuning.ts';

const card = (handed?: { all: number; lived: number }) => tells({ open: [{ sense: 'comida', gene: 0.4 }], left: 0.5, changed: 0.12, shuts: 7, ...(handed && { handed }) });
test('a ficha separa o que veio dos genes de quem o gerou do que alguém aprendeu a viver', () => {
  assert.doesNotMatch(card(), /quem o gerou/); assert.match(card({ all: 0.001, lived: 0 }), /quem o gerou não lhe veio quase nada/);
  assert.match(card({ all: 0.1, lived: 0.0001 }), /quem o gerou vale 10%: eram coisas dos genes dele/); assert.match(card({ all: 0.1, lived: 0.02 }), /vale 10%: cerca de 20% disso não está nos genes/);
});
