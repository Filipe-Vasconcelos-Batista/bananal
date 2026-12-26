import assert from 'node:assert/strict';
import { test } from 'node:test';
import { HUNT as SENT } from '../../server/src/frame.ts';
import { helped, HUNT, Hunts, readHunts } from '../src/hunts.ts';

test('a página lê as caçadas como o servidor as manda, e a ficha diz quantas presas tiveram ajuda', () => {
  assert.equal(HUNT, SENT); assert.deepEqual(readHunts([7, 100, 200, 9.5, 3, 8, 9]), [{ id: 7, x: 100, y: 200, r: 9.5, n: 3, who: [8, 9] }]); assert.deepEqual(readHunts([]), []);
  assert.deepEqual([helped(3, undefined), helped(0, 0), helped(1, 0), helped(3, 0), helped(1, 1), helped(2, 2), helped(7, 2)], ['', '', ', sem ajuda', ', todas sem ajuda', ', com ajuda', ', todas com ajuda', ', 2 com ajuda']);
});
test('no mapa há poucas marcas de cada vez, e a de uma presa que morreu ainda fica um instante', () => {
  let rings = 0; const g = new Proxy({}, { get: (_, k) => k === 'arc' ? () => { rings++; } : () => {}, set: () => true }) as CanvasRenderingContext2D, h = new Hunts(), all = readHunts([...Array(9)].flatMap((_, i) => [i + 1, i * 200, 0, 9, 2, 50, 51]));
  const draw = (now: number, v = all) => { rings = 0; h.draw(g, v, { now, still: false, zoom: 1, follow: 0, critters: new Map(), seen: () => true, at: () => ({ x: 0, y: 0 }) }); return rings / 2; }, none: typeof all = [];
  assert.equal(draw(0), 4); assert.equal(draw(1000, none), 4); assert.equal(draw(2000, none), 0);
});
