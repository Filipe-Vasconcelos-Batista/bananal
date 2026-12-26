import assert from 'node:assert/strict';
import { test } from 'node:test';
import { feels, HEAT, readHeat } from '../src/warmth.ts';

test('a ficha diz como está de calor e o que lhe acontece se ficar', () => {
  const at = (temp: number, to: number) => feels({ temp, to, outside: to, fur: 0 });
  assert.match(at(0, 0), /Está bem de temperatura/); assert.match(at(-1.3, -1.5), /gelado.*não aquece/); assert.match(at(-1.3, 0), /há de aquecer/); assert.match(at(1.3, 1.4), /calor a mais.*não arrefece/); assert.match(at(1.3, 0), /há de arrefecer/);
  assert.match(at(0, -1.2), /vai ter frio a mais/); assert.match(at(0, 1.2), /vai ter calor a mais/); assert.match(at(-0.7, -0.7), /algum frio/); assert.match(at(0.7, 0.7), /algum calor/);
});
test('a temperatura e o pelo chegam por bicho', () => { const m = readHeat([7, 50, 0, 9, 10, 30]); assert.equal(HEAT, 3); assert.deepEqual(m.get(7), [0.5, 0]); assert.deepEqual(m.get(9), [0.1, 0.3]); assert.equal(m.size, 2); });
