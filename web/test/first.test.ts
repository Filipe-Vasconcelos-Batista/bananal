import assert from 'node:assert/strict';
import { test } from 'node:test';
import { G } from '../../server/src/engine/genome.ts';
import { FIRST, UNLIKE } from '../../server/src/engine/origin.ts';
import { strays } from '../src/first.ts';

const like = (o: Partial<Record<keyof typeof G, number>> = {}) => { const g = [...FIRST]; for (const [k, v] of Object.entries(o)) g[G[k as keyof typeof G]] = v!; return strays(g, FIRST); };
test('a ficha diz quanto este já se afastou dos primeiros', () => {
  assert.equal(like(), 'Ainda é quase igual aos primeiros bichos da ilha.'); assert.equal(like({ size: 0.25, aqua: 0.2, pattern: 1 }), like());
  assert.equal(like({ size: 0.8, aqua: 0.7 }), 'Já tem 2 vezes o tamanho dos primeiros bichos da ilha e nada bem.');
  assert.equal(like({ aqua: 0.3 }), 'Tem o tamanho dos primeiros bichos da ilha, mas já nada alguma coisa.');
  assert.equal(like({ size: 0, diet: 0.4, vision: 0.6 }), 'É mais pequeno do que os primeiros bichos da ilha, come de tudo um pouco e vê mais longe.');
  assert.match(like({ size: 1, aqua: 1, diet: 1, speed: 1, vision: 1 }), /, nada bem, come sobretudo carne e tem melhores pernas\.$/);
  assert.match(like({ aqua: UNLIKE.swim + 0.01, diet: UNLIKE.meat + 0.01 }), /nada bem e come sobretudo carne/);
});
