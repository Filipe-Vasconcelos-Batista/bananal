import assert from 'node:assert/strict';
import { test } from 'node:test';
import { YEAR } from '../src/engine/config.ts';
import { Store } from '../src/store.ts';
import { look, trades, working, type Year } from '../src/trades.ts';

/** Anos seguidos com estes caçadores, e sempre cem bichos de plantas. */
const run = (hunters: number[]): Year[] => hunters.map((n, k) => ({ tick: (k + 1) * YEAR, census: { places: [], kin: [[1, 100, 20, 30, 2], [3, 9, 50, 30, 2], ...(n ? [[2, n, 80, 30, 3] as [number, number, number, number, number]] : [])] } })), name = () => 'Venator novus';
test('conta quem vive de cada ofício, e quem come de tudo não é de nenhum', () => { const c = run([40])[0]!.census; assert.equal(working(c, 'caça'), 40); assert.equal(working(c, 'plantas'), 100); });
test('diz que um ofício ficou vago uma vez, e que voltou uma vez', () => {
  assert.deepEqual(look(run([40, 30, 0, 0]), [], name), [], 'dois anos podem ser azar'); assert.deepEqual(look(run([0, 0, 0, 0]), [], name), [], 'nunca houve'); assert.deepEqual(look([], [], name), []);
  const gone = look(run([40, 5, 0, 0, 0]), [], name); assert.equal(gone.length, 1); assert.match(gone[0]!.text, /No ano 2 ainda havia quem vivesse da caça: 5\. Há 3 anos/); assert.match(look(run([40, 5, 0, 0, 0, 0, 0]), [], name)[0]!.text, /Há 5 anos que/); const told = [gone[0]!]; assert.deepEqual(look(run([40, 5, 0, 0, 0, 0]), told, name), []);
  assert.deepEqual(look(run([0, 0, 0, 20]), told, name), [], 'um ano só pode ser de passagem'); const back = look(run([5, 0, 0, 0, 0, 20, 30]), told, name); assert.equal(back.length, 1); assert.match(back[0]!.text, /vago uns 5 anos\. Hoje são 30 .* Venator novus/);
  assert.deepEqual(look(run([5, 0, 0, 0, 0, 20, 30, 30]), [...told, back[0]!], name), []);
});
test('lê os censos guardados, e só os últimos', () => {
  const s = new Store(':memory:'); for (const y of run([40, 0, 0, 0])) s.remember(y.tick, y.census); assert.equal(s.censuses(2)[0]!.tick, 3 * YEAR); const [e] = trades(s); assert.equal(e!.type, 'ofício vago'); s.add(e!); assert.deepEqual(trades(s), []);
});
