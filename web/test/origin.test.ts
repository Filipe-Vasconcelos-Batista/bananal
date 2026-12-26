import { test } from 'node:test';
import assert from 'node:assert/strict';
import { origin } from '../src/origin.ts';

test('diz de quantos bichos descendem as espécies vivas, e cala-se quando não há o que dizer', () => {
  const r = (name: string, n: number, born = 0) => ({ name, n, born });
  assert.equal(origin([]), ''); assert.equal(origin([r('Musa solis', 1)]), '');
  assert.match(origin([r('Musa solis', 5)]), /^As 5 espécies vivas descendem todas de um só bicho, o primeiro dos Musa solis, do ano 1\.$/);
  assert.match(origin([r('Musa solis', 4, 14400 * 2), r('Bana parva', 1)]), /^As 5 .* de dois bichos\. A maior família tem 4 .*do ano 3\.$/);
  assert.match(origin([r('Musa solis', 1), r('Bana parva', 1)]), /nenhum antepassado em comum/);
});
