import assert from 'node:assert/strict';
import { test } from 'node:test';
import { footing } from '../src/dung.ts';

test('a ficha diz se o chão é rico ou gasto, e o que o bicho leva', () => {
  assert.match(footing({ here: 2.04, fresh: 0.2, gut: 0.12 }), /rico: tem 2,0 vezes.*fresco.*12%/); assert.match(footing({ here: 0.4, fresh: 0, gut: 0 }), /gasto: resta 40%.*Quase não leva/); assert.match(footing({ here: 1, fresh: 0, gut: 0 }), /do costume/);
});
