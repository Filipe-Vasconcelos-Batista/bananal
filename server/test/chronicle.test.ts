import assert from 'node:assert/strict';
import { test } from 'node:test';
import { narrate } from '../src/chronicle.ts';
import { YEAR } from '../src/engine/config.ts';
import type { WorldEvent } from '../src/engine/world.ts';

const year = { ano: 3, total: 1, nasceram: 40, fome: 30, velhice: 6, predacao: 4, espontaneos: 0, dominante: 'Bananus primus', dominantes: 1, especies: 1, arvores: 12 };
const tell = (type: string, data: Record<string, unknown>, y: number) => narrate({ type, tick: y * YEAR + 1200, data } as unknown as WorldEvent)!.text;

test('o que volta todos os anos nunca sai igual ao do ano anterior', () => {
  for (const [type, data] of [['natal', { id: 1, nome: 'Rita', especie: 'Bananus primus' }], ['ano', year], ['clima', { tipo: 'seca' }], ['clima', { tipo: 'abundância' }], ['clima', { tipo: 'rigor' }]] as const) {
    for (let y = 0; y < 20; y++) assert.notEqual(tell(type, data, y), tell(type, data, y + 1), `${type}, ano ${y}`);
  }
});

test('o balanço aguenta uma ilha vazia, e as percentagens saem das mortes contadas', () => {
  const empty = { ...year, total: 0, nasceram: 0, fome: 0, velhice: 0, predacao: 0, dominante: null, dominantes: 0, especies: 0, arvores: 0 };
  for (let y = 0; y < 3; y++) assert.doesNotMatch(tell('ano', empty, y), /NaN|null|undefined|Infinity/);
  const texts = [0, 1, 2].map((y) => tell('ano', year, y)).join(' ');
  assert.match(texts, /75 foram de fome, 10 de caça e 15 de velhice/);
  assert.match(texts, /40 nascimentos, 40 mortes e 1 habitante\./);
});
