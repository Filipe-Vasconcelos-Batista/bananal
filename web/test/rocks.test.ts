import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CORAL, drawRocks } from '../src/rocks.ts';

const count = (rocks: number[], zoom: number, seen = () => true) => { let n = 0; drawRocks(new Proxy({}, { get: (_, k) => () => { if (k === 'ellipse') n++; }, set: () => true }) as CanvasRenderingContext2D, rocks, 10, 20, zoom, seen); return n; };
test('as rochas desenham-se só onde se vê, e com menos pormenor ao longe', () => { assert.equal(count([], 1), 0); assert.equal(count([3, 14], 1), 12); assert.equal(count([3, 14], 0.2), 4); assert.equal(count([3], 1, () => false), 0); });
test('a pedra de conchas tem cor própria', () => { const inks: string[] = []; drawRocks(new Proxy({}, { get: () => () => {}, set: (_, k, v) => { if (k === 'fillStyle') inks.push(v); return true; } }) as CanvasRenderingContext2D, [3], 10, 20, 1, () => true, CORAL); assert.deepEqual(inks, CORAL.map((p) => p[0])); });
