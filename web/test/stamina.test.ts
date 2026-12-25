import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as motor from '../../server/src/engine/stamina.ts';
import { breathe, paceOf, spentOnMap } from '../src/stamina.ts';

test('a página faz as mesmas contas do fôlego que o motor', () => {
  for (const gene of [0, 0.3, 0.5, 1]) for (const wind of [0, 0.4, 1]) for (const force of [0, 0.3, 0.5, 0.8, 1]) {
    const g = motor.gaitOf(gene); assert.equal(paceOf(g, wind), motor.paceOf(g, wind)); assert.ok(Math.abs(breathe(wind, force, g.lasts) - motor.breathe(wind, force, g.lasts)) < 1e-12);
    assert.equal(spentOnMap(gene, wind), motor.paceOf(g, wind) < g.fast * 0.75);
  }
});
test('só fica esfalfado quem perde muito: o de arranque sem fôlego, e não o do meio nem o de resistência', () => {
  assert.ok(spentOnMap(0, 0)); assert.ok(!spentOnMap(0, 1)); assert.ok(!spentOnMap(0.5, 0)); assert.ok(!spentOnMap(1, 0));
});
