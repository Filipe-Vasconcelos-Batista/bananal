import assert from 'node:assert/strict';
import { test } from 'node:test';
import { YEAR } from '../src/river.ts';
import { answer, reading, recent, rows, ruler, sentence, settled, share, type Decade, type Side } from '../src/sidebyside.ts';

const world = (age: number, ...pairs: [nomes: number, duraram: number, cedo?: number][]) => ({ agora: age * YEAR, decadas: pairs.map(([nomes, duraram, cedo = 0], i): Decade => ({ de: i * 10, nomes, duraram, cedo, bichos: 855, especies: 29.5 })) });
const side = (nome: string, decadas: Side['decadas']): Side => ({ nome, porta: 1, decadas });
test('só entram nas contas as décadas de que já se sabe tudo', () => {
  assert.deepEqual(settled(world(24, [5, 1], [6, 2], [3, 0, 3])).map((d) => d.de), [0], 'a segunda acabou há 4 anos: o que nasceu no fim dela ainda não teve cinco');
  assert.deepEqual(settled(world(25, [5, 1], [6, 2], [3, 0, 3])).map((d) => d.de), [0, 10]);
  assert.equal(recent(world(12, [5, 1], [1, 0, 1])), null);
});
test('as últimas cinco décadas somam-se, e a proporção não esconde os muito poucos', () => {
  const s = recent(world(75, [100, 90], [10, 1], [20, 2], [30, 0], [40, 1], [50, 1], [9, 0, 2], [1, 0, 1]))!;
  assert.deepEqual(s, { from: 11, to: 60, decades: 5, named: 150, lasted: 5 }); assert.equal(share(s), '3,3');
  assert.equal(share({ named: 5000, lasted: 1 }), '0,1'); assert.equal(share({ named: 9, lasted: 0 }), '0'); assert.equal(share({ named: 0, lasted: 0 }), '–'); assert.equal(share({ named: 18, lasted: 8 }), '44');
});
test('a frase só diz o que está nos números, no singular e no plural', () => {
  assert.equal(sentence(world(35, [160, 25], [4, 25], [10, 6])), 'Do ano 1 ao 30 receberam nome 174 espécies e duraram 56; o máximo numa só década foram 25, pela primeira vez do ano 1 ao 10.');
  assert.equal(sentence(world(15, [1, 1])), 'Do ano 1 ao 10 recebeu nome 1 espécie e durou 1; o máximo numa só década foi 1, do ano 1 ao 10.');
  assert.equal(sentence(world(15, [7, 0])), 'Do ano 1 ao 10 receberam nome 7 espécies e não durou nenhuma; nunca durou nenhuma.');
  assert.match(sentence(world(5, [7, 0, 7])), /ainda não tem/);
});
test('a resposta compara tempos iguais e aguenta um mundo em baixo e empates', () => {
  const five = (n: number, k: number) => world(55, [n, k], [n, k], [n, k], [n, k], [n, k]);
  assert.deepEqual(answer([side('A', five(100, 10)), side('B', five(4, 2)), side('C', five(100, 1)), side('Novo', world(15, [90, 90])), side('Em baixo', null)]), ['Ficaram mais espécies em A (50 em 500), e menos em C (5 em 500).', 'Em proporção, ficaram mais em B (10 em 20), e menos em C (5 em 500).']);
  assert.deepEqual(answer([side('A', five(9, 1)), side('B', five(9, 1))]), []); assert.deepEqual(answer([side('A', five(9, 1))]), []); assert.deepEqual(answer([]), []);
  assert.match(answer([side('A', five(9, 1)), side('B', five(9, 1)), side('C', five(9, 0))])[0]!, /em A \(5 em 45\) e B \(5 em 45\), e menos em C/);
});
test('o mundo mais velho dobra-se pela idade do segundo, e nenhuma década se perde', () => {
  const old = world(975, ...Array.from({ length: 98 }, (): [number, number] => [3, 1])), young = world(265, ...Array.from({ length: 27 }, (): [number, number] => [3, 1]));
  assert.equal(ruler([side('velho', old), side('novo', young), side('em baixo', null)]), 27); assert.equal(ruler([]), 10); assert.equal(ruler([side('só', young)]), 27);
  const r = rows(old.decadas, 27); assert.deepEqual(r.map((x) => x.length), [27, 27, 27, 17]); assert.deepEqual(r.flat(), old.decadas);
});
test('ao tocar numa década lê-se tudo, e o que ainda não se sabe não passa por zero', () => {
  const w = world(24, [181, 3], [10, 1, 4], [8, 0, 8]);
  assert.equal(reading(w.decadas[0]!, w.agora), 'Anos 1 a 10: 181 espécies com nome, 3 duraram 5 anos ou mais. Em média, 855 bichos e 29,5 espécies vivas.');
  assert.match(reading(w.decadas[1]!, w.agora), /10 espécies com nome, 1 durou 5 anos ou mais, 4 ainda por saber\./);
  assert.equal(reading(w.decadas[2]!, w.agora), 'Anos 21 a 30, década a meio: 8 espécies com nome, 8 ainda por saber. Em média, 855 bichos e 29,5 espécies vivas.');
});
