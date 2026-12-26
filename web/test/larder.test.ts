import assert from 'node:assert/strict';
import { test } from 'node:test';
import { encodeMounds, MOUND as SENT } from '../../server/src/frame.ts';
import { keeps, MOUND, readMounds } from '../src/larder.ts';

test('a página lê os montinhos como o servidor os manda', () => {
  assert.equal(MOUND, SENT); const v = encodeMounds({ larder: { all: [{ x: 10.4, y: 20, by: 5 }, { x: 30, y: 40, by: 6 }] } } as never); assert.deepEqual(readMounds(v), [{ x: 10, y: 20, by: 5 }, { x: 30, y: 40, by: 6 }]);
});
test('a ficha diz a partir de quando guarda, e o que tem enterrado', () => {
  assert.match(keeps({ gene: 0.4, n: 3, far: 100, busy: false }), /acima de 80%\. Tem três frutos enterrados, o mais próximo aqui perto\.$/); assert.match(keeps({ gene: 0.4, n: 1, far: 10, busy: false }), /Tem um fruto enterrado, mesmo aqui ao pé\.$/); assert.match(keeps({ gene: 0.4, n: 0, far: null, busy: false }), /nada enterrado/); assert.match(keeps({ gene: 0, n: 0, far: null, busy: false }), /^Não guarda/);
});
