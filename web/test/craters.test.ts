import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chillAt, veilAt } from '../../server/src/engine/craters.ts';
import { mouthOf, onStage, worn, type Vent, type Vents } from '../src/craters.ts';
import { chillAt as pageChill, veilAt as pageVeil } from '../src/tide.ts';
import type { Fire } from '../src/volcano.ts';

const fire = (on: boolean): Fire => ({ x: 10, y: 20, most: 200, reach: 100, on, quiet: 3, name: 'Faísca', hot: [] }), vent = (id: number, label: string, on = false, dead = -1): Vent => ({ ...fire(on), x: id * 100, name: '', id, label, pit: 0, dead, dry: true });
const vents: Vents = { all: [vent(1, 'Tição'), vent(2, 'Tição II', true), vent(3, 'Breu', false, 90)], skies: [] };

test('a câmara filma o vulcão antigo se estiver acordado, senão um dos outros que esteja, e diz-lhe o nome', () => {
  assert.equal(onStage(fire(true), vents)!.name, 'Faísca'); assert.deepEqual([onStage(fire(false), vents)!.x, onStage(fire(false), vents)!.name], [200, 'Tição II']);
  assert.equal(onStage(fire(false), null)!.name, 'Faísca'); assert.equal(onStage(null, null), null); assert.equal(onStage(null, { all: [vent(1, 'Breu')], skies: [] }), null);
});
test('cada notícia leva ao vulcão de que fala', () => {
  const at = (type: string, title: string, text = '') => mouthOf({ type, title, text }, fire(false), vents)?.x; assert.equal(at('vulcão calado', 'O vulcão antigo calou-se'), 10); assert.equal(at('vulcão acorda', 'Tição acordou'), 100); assert.equal(at('vulcão acorda', 'Tição II acordou'), 200); assert.equal(at('grande cinza', 'A cinza tapou o sol', 'Breu, em Tamareira, rebentou.'), 300); assert.equal(at('vulcão morre', 'Corisco apagou-se'), undefined);
});
test('o monte de um vulcão vivo vê-se inteiro, e o de um apagado cada vez menos', () => { assert.equal(worn({ dead: -1 }), 1); assert.ok(worn({ dead: 50 }) > worn({ dead: 300 }) && worn({ dead: 300 }) > 0); });
test('a página faz as mesmas contas que o motor ao céu com cinza e ao frio que ela traz', () => {
  const skies = [{ at: 40_075, much: 0.7 }, { at: 47_275, much: 0.9 }], mine = skies.map((s) => [s.at, s.much] as const); let dark = 0, cold = 0;
  for (let t = 38_000; t < 120_000; t += 350) { const v = veilAt(skies, t), c = chillAt(skies, t); assert.equal(pageVeil(mine, t), v); assert.equal(pageChill(mine, t), c); dark = Math.max(dark, v); cold = Math.max(cold, c); } assert.ok(dark > 0.5 && cold > 0.2); assert.equal(pageVeil(undefined, 5), 0);
});
