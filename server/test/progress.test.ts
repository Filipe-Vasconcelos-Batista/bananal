import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ours, swaps, yearText, type Step as Shown } from '../../web/src/steps.ts';
import { YEAR } from '../src/engine/config.ts';
import { World } from '../src/engine/world.ts';
import { progress, STEPS } from '../src/progress.ts';
import { Store } from '../src/store.ts';

const nova = () => { const w = new World(5, true, 2); w.irrigate(); w.spring(); w.well(); return w; };
const say = (s: Store, tick: number, type: string, text = 'x') => s.add({ tick, type, title: type, text, weight: 3, ref: null });

test('a lista está pela ordem da Terra', () => { const a = STEPS.map((s) => s.ago); assert.deepEqual(a, [...a].sort((x, y) => y - x)); assert.equal(new Set(STEPS.map((s) => s.key)).size, a.length); });
test('onde a vida não começou no mar não há nada para comparar', () => { assert.deepEqual(progress(new Store(':memory:'), new World(5)).steps, []); });
test('conta a primeira vez de cada coisa, e o que falta fica por dizer', () => {
  const s = new Store(':memory:'), w = nova(); say(s, 3 * YEAR, 'terra firme', 'saíram'); say(s, 9 * YEAR, 'terra firme', 'outros'); say(s, 5 * YEAR, 'só uma linha');
  const { steps } = progress(s, w), at = (k: string) => steps.find((x) => x.key === k)!;
  assert.deepEqual([at('vida').state, at('vida').tick], ['dado', 0]); assert.deepEqual([at('terra').state, at('terra').tick, at('terra').note], ['feito', 3 * YEAR, 'saíram']); assert.equal(at('volta').state, 'falta');
  // Sem terra nua não se fala de verde nem de plantas, porque já lá estavam.
  assert.equal(at('planta'), undefined); assert.equal(at('voar'), undefined);
  assert.deepEqual(ours(steps).slice(0, 3).map((x) => x.key), ['vida', 'terra', 'uma-linha']); assert.deepEqual(swaps(steps).map((p) => p.map((x) => x.key)), [['terra', 'uma-linha']]);
  assert.equal(yearText(at('terra') as Shown, YEAR), 'ano 4'); assert.equal(yearText(at('volta') as Shown, YEAR), 'ainda não');
});
test('perguntar não muda o futuro', () => { const a = nova(), b = nova(), s = new Store(':memory:'); for (let i = 0; i < 300; i++) { a.step(); b.step(); if (i % 50 === 0) progress(s, b); } assert.equal(JSON.stringify(a.save()), JSON.stringify(b.save())); });
