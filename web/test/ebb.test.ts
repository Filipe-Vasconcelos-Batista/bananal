import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as engine from '../../server/src/engine/ebb.ts';
import { moonWord, pull, swell } from '../src/ebb.ts';

test('a maré da página é a do motor, com lua e sem ela', () => { for (let t = 0; t < 14000; t += 37) { assert.equal(swell(t), engine.swell(t)); assert.equal(swell(t, true), engine.swell(t, true)); assert.equal(pull(t), engine.pull(t)); } });
test('só se fala da lua nos dias em que ela se nota', () => { assert.equal(moonWord(0), 'marés vivas'); assert.equal(moonWord(engine.MOON / 4), 'marés mortas'); assert.equal(moonWord(engine.MOON / 8), ''); assert.equal(moonWord(engine.MOON / 2), 'marés vivas'); });
