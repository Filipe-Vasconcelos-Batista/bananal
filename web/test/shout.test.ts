import assert from 'node:assert/strict';
import { test } from 'node:test';
import { voiced } from '../src/shout.ts';

test('a ficha diz se grita, e o que ouve gritar', () => {
  assert.equal(voiced({ voice: 0, hears: 0, side: 0, kin: 0 }), 'Está calado. Não ouve gritar ninguém.'); assert.match(voiced({ voice: 0.9, hears: 0.6, side: -0.5, kin: 0.6 }), /toda a força.*à sua esquerda, quase tudo vozes da sua cor/);
  assert.match(voiced({ voice: 0.5, hears: 0.6, side: 0, kin: 0 }), /Está a gritar\. Ouve gritar, e nenhuma/); assert.match(voiced({ voice: 0.1, hears: 0.6, side: 0.4, kin: 0.3 }), /baixinho.*direita, de várias cores/);
});
