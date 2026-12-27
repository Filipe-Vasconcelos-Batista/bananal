import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { SWELL as ENGINE } from '../../server/src/engine/display.ts';
import { G } from '../../server/src/engine/genome.ts';
import { MANE_AT } from '../../server/src/frame.ts';
import { drawMane, shows, SWELL, tips } from '../src/display.ts';
import { GENE, GENE_AT, genesOf } from '../src/genes.ts';
import { hides } from '../src/guise.ts';

test('a página e o motor contam a juba da mesma maneira', () => {
  assert.equal(SWELL, ENGINE); assert.equal(GENE_AT[GENE.indexOf('Juba')], G.mane); const net = readFileSync(new URL('../src/net.ts', import.meta.url), 'utf8'); assert.ok(net.includes(`mane: state.hello.shout ? (v.getUint8(o + ${MANE_AT}) >> 4) / 15 : v.getUint8(o + ${MANE_AT})`));
  const no = { care: false, breath: false }; assert.ok(!genesOf(no).includes(GENE.indexOf('Juba'))); assert.ok(genesOf({ ...no, display: true }).includes(GENE.indexOf('Juba')));
});
test('eriçada vê-se bem maior do que deitada, e tanto maior quanto o gene', () => {
  assert.ok(tips(1, 1) > tips(1, 0) + 0.4); assert.ok(tips(1, 1) > tips(0.4, 1)); assert.equal(tips(0.5, -1), tips(0.5, 0)); assert.ok(tips(1, 1) >= 1 + SWELL);
  let far = 0; const g = new Proxy({} as Record<string, unknown>, { get: (_, k) => k === 'quadraticCurveTo' ? (_a: number, _b: number, x: number, y: number) => { far = Math.max(far, Math.hypot(x, y)); } : () => {}, set: () => true }) as unknown as CanvasRenderingContext2D; drawMane(g, 1, 1, 10, '#fff', '#000', false); assert.ok(Math.abs(far - 10 * tips(1, 1)) < 1e-9);
});
test('a ficha diz o que os outros veem, e que a força é a mesma', () => {
  const of = (mane: number, shown: number) => shows({ mane, now: SWELL * mane * shown, most: SWELL * mane, upkeep: 0.04 * mane });
  assert.match(of(0, 1), /tamanho verdadeiro/); assert.match(of(0.5, 1), /eriçada.*30% maior.*vale o mesmo.*2%/); assert.match(of(0.5, 0), /Se a eriçar toda parece 30% maior/); assert.match(hides({ seen: 1, shown: 1 }), /40% maior/); assert.doesNotMatch(hides({ seen: 1, shown: 1 }, true), /maior/);
});
