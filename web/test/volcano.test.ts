import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Director, type Scene } from '../src/director.ts';
import { extent, puffs, rock } from '../src/volcano.ts';

const GREEN = [79, 145, 72];
test('a rocha é escura, clareia para cima, ganha a cor da terra conforme vai dando, e a praia fica preta', () => {
  const sum = (c: readonly number[]) => c.reduce((a, b) => a + b, 0);
  assert.ok(sum(rock(GREEN, 0.4, 0, false, false)) < 190); assert.ok(sum(rock(GREEN, 0.55, 0, false, false)) > sum(rock(GREEN, 0.4, 0, false, false)));
  assert.deepEqual(rock(GREEN, 0.5, 1, false, false), GREEN); const half = rock(GREEN, 0.45, 0.5, false, false)[1]!; assert.ok(half > 60 && half < 140);
  assert.ok(sum(rock([243, 220, 154], 0.37, 1, true, false)) < 330); assert.ok(sum(rock(GREEN, 0.4, 0, false, true)) > sum(rock(GREEN, 0.4, 0, false, false)));
  assert.ok(extent({ x: 0, y: 0, most: 180, reach: 0, on: false, quiet: -1, name: '', hot: [] }, 20) > 180 * 1.2);
});
test('o fumo sobe da boca, abre e desfaz-se, e no mesmo instante é sempre igual', () => {
  const all = puffs(123456); assert.deepEqual(all, puffs(123456)); assert.ok(all.every((p) => p.a >= 0 && p.a <= 1 && p.r > 0));
  const low = all[0]!, top = all.at(-1)!; assert.ok(Math.hypot(low.x, low.y) < 40); assert.ok(top.r > low.r * 2 && top.y < -200);
});
test('o documentário filma o vulcão quando ele acorda, e na ilha nova só diz o que é verdade', () => {
  const scene = (now: number, on: boolean, name: string) => ({ now, frame: { at: now, tick: 90000 + now / 10, critters: new Map(), food: new Float32Array(0), nf: 0 }, status: { tick: 90000, date: 'Ano 7, verão, dia 2', season: 1, light: 1, weather: 'normal', speed: 1, pop: 0, gen: 0, born: 0, trees: 0, tps: 30, species: [], speciesTotal: 0 }, bicho: null, lost: false, entries: [], trees: [], notables: null, wet: () => false, volcano: { x: 2070, y: 1250, most: 180, reach: 90, on, quiet: on ? -1 : 2, name, hot: [] } }) as Scene;
  for (const [on, name, title, said] of [[true, '', 'O vulcão', /lava|erupção/], [false, 'Brasa', 'Brasa', /ilha|aqui/]] as const) {
    let k = 7; const d = new Director(() => (k = k * 16807 % 2147483647) / 2147483647, () => 0), seen: string[] = [];
    for (let t = 0; t < 400_000; t += 120) { d.step(scene(t, on, name)); if (d.shot!.kind === 'vulcão') { assert.equal(d.shot!.x, 2070); if (d.caption?.title === title && d.caption.text) seen.push(d.caption.text); } }
    assert.ok(seen.length); assert.ok(seen.every((s) => said.test(s)), seen[0]);
  }
});
