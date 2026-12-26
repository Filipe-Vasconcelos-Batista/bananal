import assert from 'node:assert/strict';
import { test } from 'node:test';
import { grows } from '../src/growth.ts';
import { bandOf, LAND, placeOf, sizeOf } from '../src/lives.ts';

test('a ficha diz o que falta para ser adulto, e nunca que falta zero a quem ainda cresce', () => {
  assert.equal(grows({ length: 1, fed: 1 }), 'Já é adulto: tem o corpo inteiro e pode ter crias.');
  assert.match(grows({ length: 0.5, fed: 0.14 }), /^Ainda é uma cria: tem 50% .* já recebeu 14%/); assert.match(grows({ length: 0.7, fed: 0.4 }), /^Ainda está a crescer/);
  assert.match(grows({ length: 0.95, fed: 0.998 }), /^Está quase adulto.*já recebeu 99%/); assert.match(grows({ length: 0.35, fed: 0 }), /já recebeu 1%/);
});
test('no painel Vidas, uma cria conta com o corpo que terá em adulta', () => {
  const adult = { r: 12, diet: 0.1, aqua: 0.1, wings: 0.5 }, young = { ...adult, r: 6, stage: 0.5 }; assert.equal(placeOf(young), placeOf(adult)); assert.equal(sizeOf(young), 0.8);
  assert.equal(bandOf(young), LAND); assert.equal(bandOf({ ...young, stage: undefined }), bandOf({ ...adult, r: 6 }));
});
