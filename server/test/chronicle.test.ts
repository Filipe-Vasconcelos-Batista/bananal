import { Rng } from '../src/engine/rng.ts';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { narrate, worldly } from '../src/chronicle.ts';
import { YEAR } from '../src/engine/config.ts';
import { leaderIn } from '../src/gazette.ts';
import { encodeGenome, G, randomGenome } from '../src/engine/genome.ts';
import { World, type WorldEvent } from '../src/engine/world.ts';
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

test('ao fim de cem anos o cronista olha para trás', () => {
  const dir = mkdtempSync(join(tmpdir(), 'seculo-')), store = new Store(join(dir, 'x.db'));
  const born = (id: number, nome: string, tick: number) => store.track({ type: 'espécie', tick, data: { id, pai: 0, nome, nasceu: tick, genoma: '' } }), end = (id: number, tick: number, pico: number) => store.track({ type: 'extinção', tick, data: { id, pico } });
  try {
    born(1, 'Longa vita', 0); end(1, 40 * YEAR, 50); born(2, 'Multa', 5 * YEAR); end(2, 9 * YEAR, 264); born(3, 'Viva', 50 * YEAR);
    const l = store.legends(0, 100 * YEAR); assert.equal(l.longest!.name, 'Longa vita'); assert.equal(l.largest!.name, 'Multa'); assert.equal(l.ended, 2);
    const base = { ano: 100, nasceram: 1234567, geracoes: 480, acabaram: 2, vivas: 6, antiga: 'Longa vita', durou: 40 * YEAR, maior: 'Multa', pico: 264 };
    assert.equal(tell('século', base, 100), 'Já passaram por aqui 1 234 567 bichos, em 480 gerações. Nos últimos cem anos acabaram 2 espécies com nome. A que durou mais foi Longa vita, 40 anos. A mais numerosa foi Multa, com 264. Hoje vivem cá 6.');
    assert.doesNotMatch(tell('século', { ...base, acabaram: 0, antiga: null, durou: 0, maior: null, pico: 0 }, 100), /null|undefined|NaN/);
  } finally { store.close(); rmSync(dir, { recursive: true }); }
});

test('jangadas repetidas contam-se, e só as do mesmo modo de vida', () => {
  const dir = mkdtempSync(join(tmpdir(), 'jangada-')), store = new Store(join(dir, 'x.db'));
  const raft = (modo: string, y: number, vezes = 1) => narrate({ type: 'jangada', tick: y * YEAR, data: { id: 1, modo, especie: 'Bananus primus', vezes } })!;
  try {
    for (const [m, y] of [['terrestres', 1], ['terrestres', 8], ['nadadores', 9], ['terrestres', 10]] as const) store.add(raft(m, y));
    assert.equal(store.told('jangada', 'terrestres', 2 * YEAR), 2); assert.equal(store.told('jangada', 'caçadores', 0), 0);
    assert.match(raft('terrestres', 11, 3).text, /É a 3\.ª vez em dez anos/); assert.doesNotMatch(raft('terrestres', 11).text, /vez em dez/);
    assert.deepEqual([1, 2, 3, 9].map((n) => raft('terrestres', 11, n).weight), [3, 3, 1, 1], 'à terceira já não é novidade');
    assert.match(raft('terrestres', 11).text, /terrestres que não caçam na ilha/); assert.match(raft('caçadores', 11).text, /viam caçadores na ilha/);
    assert.notEqual(raft('terrestres', 11, 3).text, raft('terrestres', 12, 3).text);
  } finally { store.close(); rmSync(dir, { recursive: true }); }
});

test('de quem veio numa jangada, a crónica não diz que nasceu ao acaso', () => {
  const w = new World(3); while (!w.creatures.length) w.step(); w.events.length = 0;
  w.ways = [null, null, { genome: encodeGenome(w.creatures[0]!.genome), seen: -2 * YEAR }]; w.creatures.length = 0; w.byId.clear();
  w['rafts'](); const raft = [...w.species.values()].filter((s) => s.raft); assert.ok(raft.length >= 1);
  const first = w.creatures[0]!; for (let i = 0; i < 12; i++) w.spawn(first.genome.slice(), first.x, first.y, first, 90);
  const e = w.events.find((x) => x.type === 'espécie')!; assert.equal(e.data.mar, 1); assert.match(narrate(e)!.text, /jangada|O mar trouxe/); assert.doesNotMatch(narrate(e)!.text, /acaso|Ninguém sabe/);
});
test('as travessias dizem quem foi, de onde e para onde, e só destacam o que é novo', () => {
  const at = (x: Record<string, number | string>) => narrate({ tick: YEAR, type: 'travessia', data: { id: 1, especie: 'Musanax cursor', conhecida: 1, quantos: 5, todos: 5, de: 'Bruma', para: 'Canela', nova: 1, ...x } })!;
  assert.deepEqual([at({}).text, at({}).weight], ['Uma tempestade apanhou 5 bichos numa praia de Bruma e deixou-os em Canela. Eram todos Musanax cursor, que lá não existiam.', 2]);
  assert.equal(at({ quantos: 1, todos: 1 }).text, 'Uma tempestade apanhou um bicho numa praia de Bruma e deixou-o em Canela. Era um Musanax cursor, e lá não havia nenhum.');
  assert.deepEqual([at({ nova: 0, quantos: 2 }).text, at({ nova: 0 }).weight], ['Uma tempestade apanhou 5 bichos numa praia de Bruma e deixou-os em Canela. Alguns eram Musanax cursor.', 1]);
  assert.doesNotMatch(at({ conhecida: 0 }).text, /Musanax/);
});

test('num mundo de várias ilhas a crónica fala do mundo, e as ilhas ficam para as viagens', () => {
  const many = { tick: YEAR, type: 'população', data: { total: 900 } } as const;
  assert.equal(narrate(many)!.text, 'Contam-se 900 bichos na ilha.'); assert.equal(narrate(many, true)!.text, 'Contam-se 900 bichos no mundo.');
  assert.equal(worldly('A ilha perdeu a família. Cada ilha tem uma só ilha, e 100 anos de ilha.'), 'O mundo perdeu a família. Cada ilha tem uma só ilha, e 100 anos de mundo.');
  assert.match(narrate({ tick: YEAR, type: 'chegada', data: { especie: 'Aa bb', ilha: 'x', id: 1 } }, true)!.text, /vindos da ilha x/);
});

test('com uma só espécie com nome não se diz que ninguém é mais numeroso, e a gazeta continua a ler quem vai à frente', () => {
  for (let y = 1; y <= 3; y++) {
    const t = narrate({ tick: y * YEAR, type: 'ano', data: { ano: y, total: 105, nasceram: 9, fome: 5, velhice: 3, predacao: 1, dominante: 'Ilhovagus tenax', dominantes: 104, especies: 1, arvores: 60 } })!.text;
    assert.doesNotMatch(t, /Entre 1|mais numeros|À frente/); assert.deepEqual(leaderIn(t), { name: 'Ilhovagus tenax', count: 104 });
  }
});
test('o balanço não fala de causas de morte que não houve', () => {
  const year = (fome: number, predacao: number, velhice: number) => [0, 1, 2].map((k) => narrate({ tick: (k + 1) * YEAR, type: 'ano', data: { ano: k + 1, nasceram: 9, vivos: 50, especies: 2, fome, predacao, velhice, arvores: 5 } })!.text).join(' ');
  assert.match(year(20, 80, 0), /Em cada cem mortes, 20 foram de fome e 80 de caça\./); assert.match(year(70, 20, 10), /70 foram de fome, 20 de caça e 10 de velhice\./);
  assert.match(year(50, 0, 0), /Quase todas as mortes foram de fome\./); assert.doesNotMatch(year(999, 1, 0), /\b0 de|100 foram/);
});

test('o retrato de uma espécie diz o que ela tem de seu e o que mudou', () => {
  const was = randomGenome(new Rng(3)); for (const g of [G.wings, G.neck, G.night, G.dig, G.dive, G.venom, G.shell, G.squeeze]) was[g] = 0;
  const now = was.slice(); now[G.neck] = 0.9; now[G.night] = 0.6; now[G.size] = 0.2; was[G.size] = 0.6;
  const say = (more: Record<string, string | number>) => narrate({ type: 'espécie', tick: YEAR, data: { id: 2, nome: 'Bb cc', pai: 1, paiNome: 'Aa bb', nasceu: 0, dieta: 0.1, agua: 0, tamanho: 0.2, genoma: encodeGenome(now), ...more } })!.text;
  assert.match(say({ antes: encodeGenome(was), verde: 1 }), /São miúdos e vivem de plantas\. Têm pescoço comprido e olhos de noite\. Comparados com eles, são mais pequenos\.$/);
  assert.match(say({ genoma: encodeGenome(was), antes: encodeGenome(was) }), /São miúdos e vivem de fruta\.$/);
});

test('num mundo de várias ilhas, a do vulcão continua a ser uma ilha', () => {
  const said = (type: string, data: Record<string, string | number>) => narrate({ type, tick: YEAR, data: { ilha: 'Lume', nome: 'Rita', especie: 'Aa bb', ha: YEAR * 2, ...data } } as WorldEvent, true)!.text;
  assert.match(said('primeira cria', { id: 1, mae: 'Eva' }), /na ilha nova/); assert.match(said('primeira planta', { como: 'mar' }), /A ilha tem 2 anos/); assert.match(said('primeiro pé', { id: 1, como: 'nadar', ha: 1 }), /A ilha ainda/);
});
test('de quem nunca saiu do mar não se diz que voltou', () => {
  const say = (berco: object) => narrate({ type: 'mar adentro', tick: 0, data: { id: 1, nome: 'Musa rubra', vivem: 8, total: 10, mergulho: 50, ...berco } })!.title;
  assert.equal(say({}), 'Voltaram ao mar'); assert.doesNotMatch(say({ berco: 1 }), /Voltaram/);
});
