import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { narrate } from '../src/chronicle.ts';
import { YEAR } from '../src/engine/config.ts';
import type { WorldEvent } from '../src/engine/world.ts';
import { Store } from '../src/store.ts';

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

test('quando um nome volta a ser usado, o cronista avisa', () => {
  const dir = mkdtempSync(join(tmpdir(), 'nome-')), store = new Store(join(dir, 'x.db'));
  const born = (id: number, tick: number) => store.track({ type: 'espécie', tick, data: { id, pai: 0, nome: 'Nanigale celer', nasceu: tick, genoma: '' } });
  try {
    born(1, 10); assert.equal(store.lastNamed('Nanigale celer', 1), null);
    store.track({ type: 'extinção', tick: 5 * YEAR + 1, data: { id: 1, pico: 30 } });
    assert.equal(store.lastNamed('Nanigale celer', 2), 5 * YEAR + 1); assert.equal(store.lastNamed('Outro nome', 2), null);
    const data = { id: 2, nome: 'Nanigale celer', paiNome: null, tamanho: 0.5, dieta: 0.1, agua: 0.1 };
    assert.match(tell('espécie', { ...data, outra: 5 * YEAR + 1 }, 8), /Não são os mesmos que acabaram no ano 6: só repetem o nome\.$/);
    assert.doesNotMatch(tell('espécie', { ...data, outra: null }, 8), /repetem/);
  } finally { store.close(); rmSync(dir, { recursive: true }); }
});

test('a crónica conta o fim de uma doença pequena sem lhe chamar epidemia', () => {
  const end = { modo: 'nadadores', cor: 'azul', mortos: 1, pico: 4, durou: 2400 }, one = narrate({ type: 'fim-epidemia', tick: 0, data: { ...end, infetados: 1, mortos: 0 } })!, few = narrate({ type: 'fim-epidemia', tick: 0, data: { ...end, infetados: 7 } })!;
  assert.equal(one.title, 'A doença não pegou'); assert.match(one.text, /Só adoeceu um bicho\.$/); assert.match(few.text, /Adoeceram 7 bichos, e 1 morreu de fome antes de sarar\.$/);
  assert.equal(narrate({ type: 'fim-epidemia', tick: 0, data: { ...end, infetados: 40 } })!.title, 'A epidemia acabou');
});
