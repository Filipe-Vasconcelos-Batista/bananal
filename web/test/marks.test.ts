import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PATCH as SIDE, felt, FULL, PW, TRACE as FAINT } from '../../server/src/engine/marks.ts';
import { TILE, TW, W } from '../../server/src/engine/config.ts';
import { borders, kinAt, PATCH, readMarks, smells, spread, TRACE, type Nose } from '../src/marks.ts';

test('o cheiro chega como o servidor o manda, e a fronteira fica onde duas cores cheiram ao mesmo', () => {
  assert.equal(PATCH * TILE, SIDE); assert.ok(Math.abs(TRACE - felt(FAINT)) < 0.005); assert.equal(readMarks('', TW, 1).across, PW); assert.equal(W / TILE, TW); assert.equal(felt(FULL), 0.5);
  // Três pedaços em linha: vermelhos, azuis com a mesma força, e água.
  const m = readMarks(`o00000${'0000o0'}      `, 3 * PATCH, PATCH); assert.equal(m.v[0], 1); assert.ok(m.v[12]! < 0);
  const { w, h, at } = spread(m, 10), kin = Int8Array.from({ length: w * h }, (_, i) => kinAt(at, i)); assert.deepEqual([w, h], [30, 10]); assert.equal(kin[0], 0); assert.equal(kin[15], 4); assert.ok(Math.abs(at[29 * 6 + 4]! - 1) < 1e-6);
  const cut = borders(at, kin, w, h); assert.equal(cut.length, (h - 1) * 4); for (let i = 0; i < cut.length; i += 2) assert.ok(Math.abs(cut[i]! - 9.5) < 1e-4);
  assert.deepEqual(borders(at, new Int8Array(w * h).fill(-1), w, h), []);
});
test('a ficha diz a que cheira o sítio', () => {
  const o: Nose = { wet: false, mine: 0, own: 0.7, top: 0, share: 0.7 }; assert.equal(smells(o), 'Aqui cheira sobretudo aos seus, os vermelhos.'); assert.match(smells({ ...o, share: 0.95 }), /só cheira aos seus/); assert.match(smells({ ...o, share: 0.4 }), /misturam-se.*dos seus/);
  assert.equal(smells({ ...o, top: 4, own: 0.05 }), 'Aqui cheira sobretudo aos azuis.'); assert.match(smells({ ...o, top: 4, own: 0.2 }), /azuis\. Também/); assert.match(smells({ ...o, wet: true }), /água/); assert.match(smells({ ...o, top: null }), /ninguém/);
});
