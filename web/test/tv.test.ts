import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Director, pace, type Focus, type Scene } from '../src/director.ts';
import { readFights } from '../src/fights.ts';
import type { Critter, Entry } from '../src/net.ts';
import { ANGLES, changed, SCENES } from '../src/tv.ts';

const critter = (id: number, x: number, species = 1, more: Partial<Critter> = {}) => ({ id, x, y: 100, a: 0, r: 8, species, diet: 0.2, aqua: 0.2, energy: 0.8, glow: 0, ...more }) as Critter;
const scene = (now: number, more: Partial<Scene> = {}): Scene => ({
  now, frame: { at: 0, tick: 100, critters: new Map([critter(1, 100), critter(2, 110, 2, { r: 5 }), critter(3, 5000, 3)].map((c) => [c.id, c])), food: new Float32Array(0), nf: 0 }, entries: [], trees: [100, 100], notables: null, bicho: null, lost: false, wet: () => false, w: 7200, h: 4500,
  status: { tick: 100, date: 'Ano 1, 1.º dia da primavera', season: 0, light: 1, weather: '', speed: 1, pop: 3, gen: 1, born: 3, trees: 1, tps: 30, species: [], speciesTotal: 0 }, nameOf: (id) => id === 2 ? 'Moramys ferox' : undefined, ...more,
});
const director = (f: Focus) => { const d = new Director(() => 0.5, () => 1000); d.look(f); return d; };

test('conta a velocidade a que o mundo anda, e não a que se pediu', () => {
  assert.deepEqual([[64, 31], [64, 100], [64, 1500], [4, 2000], [0, 30], [16, 0]].map(([speed, tps]) => pace({ speed: speed!, tps: tps! })), [1, 4, 64, 4, 0, 16]);
});
test('dá por quem sai do mar, mas não por quem só molhou os pés', () => {
  const run = (sea: number) => { const d = director('ilha'); let wet = true; for (let t = 0; t <= sea + 3000; t += 500) { wet = t < sea; d.step(scene(t, { wet: (x) => x === 100 ? wet : false })); } d.next(); const kinds = new Set<string>(); for (let i = 0; i < 6; i++) { d.next(); d.step(scene(sea + 3100 + i * 100)); kinds.add(d.shot!.kind); } return kinds.has('desembarque'); };
  assert.equal(run(14_000), true); assert.equal(run(4000), false);
});
test('mostrar um bicho vai ter com ele, e o realizador volta quando lho pedem', () => {
  const d = director('tudo'); d.step(scene(0)); d.show(3); d.step(scene(100)); assert.equal(d.shot!.id, 3); d.look('tudo'); d.step(scene(200)); assert.equal(d.focus, 'tudo'); assert.notEqual(d.shot!.id, 3);
});
test('quem pede lutas vê a luta que houver, e a legenda diz o que se passou', () => {
  const d = director('lutas'); d.step(scene(0, { fights: readFights([1, 2, 1]) })); assert.equal(d.shot!.kind, 'luta'); assert.deepEqual([d.shot!.id, d.shot!.prey, d.shot!.waiting], [1, 2, false]);
  assert.equal(d.shot!.why, 'Mordeu e foi mordido por um Moramys ferox, mais pequeno.');
});
test('sem lutas mostra outra coisa, diz que está à espera, e muda quando há uma', () => {
  const d = director('lutas'); d.step(scene(0)); assert.notEqual(d.shot!.kind, 'luta'); assert.equal(d.shot!.waiting, true);
  d.step(scene(3000, { fights: readFights([1, 2, 0]) })); assert.notEqual(d.shot!.kind, 'luta'); d.step(scene(5500, { fights: readFights([1, 2, 0]) })); assert.equal(d.shot!.kind, 'luta');
});
test('a evolução mostra uma espécie nova que ainda tenha gente, com o que a crónica disse', () => {
  const e = { id: 9, tick: 1, date: 'Ano 1', type: 'espécie', title: 'Moramys ferox', text: 'Afastaram-se.', weight: 2, ref: 2 } as Entry, d = director('evolução'); d.step(scene(0, { entries: [{ ...e, id: 10, ref: 77 }, e] }));
  assert.equal(d.shot!.kind, 'linhagem'); assert.deepEqual([d.shot!.id, d.shot!.species], [2, 2]);
});
test('um encontro diz quem se desviou de quem', () => {
  const d = director('encontros'); d.step(scene(0, { glances: [{ id: 1, other: 2, kind: 1 }] })); assert.deepEqual([d.shot!.kind, d.shot!.id, d.shot!.prey], ['encontro', 1, 2]);
});
test('seguir fica com o mesmo bicho', () => {
  const d = director('seguir'); d.step(scene(0)); const { id } = d.shot!; assert.ok(id); d.step(scene(2000, { bicho: null })); assert.equal(d.shot!.id, id); assert.ok(d.shot!.hold > 1e8);
});
test('num mundo grande não se filma só um canto', () => {
  let n = 7; const d = new Director(() => (n = n * 16807 % 2147483647) / 2147483647, () => 10), xs: number[] = []; d.look('ilha');
  for (let i = 0; i < 40; i++) { d.next(); d.step(scene(i * 100)); xs.push(d.shot!.x); } assert.ok(xs.some((x) => x > 2400));
});
test('diz o que mudou de uma espécie para outra, do maior para o menor', () => {
  const a = { hue: 0, size: 0.3, diet: 0.2, aqua: 0.5, pattern: 0 }; assert.deepEqual(changed(a, { ...a, size: 0.5, diet: 0.9, aqua: 0.48 }), ['comem mais carne', 'maiores']); assert.deepEqual(changed(a, a), []);
});
test('cada ângulo e cada cena têm nome e explicação', () => { assert.equal(new Set(ANGLES.map((a) => a[1])).size, 6); for (const [n, t] of Object.values(SCENES)) assert.ok(n && t.endsWith('.')); });
test('uma cria que anda atrás de quem a gerou dá uma cena, e só enquanto andar', () => {
  const d = director('encontros'), pairs = (n: number) => [{ kid: 2, parent: 1 }].slice(0, n); let x = 100;
  const at = (now: number, n = 1): Scene => { const s = scene(now, { brood: pairs(n) }); s.frame.critters = new Map([critter(1, x += 10), critter(2, x - 40, 1, { r: 5, stage: 0.65 }), critter(3, 5000, 3)].map((c) => [c.id, c])); return s; };
  for (let i = 0; i < 12; i++) d.step(at(i * 200)); d.next(); d.step(at(2600)); assert.deepEqual([d.shot!.kind, d.shot!.id, d.shot!.prey], ['cria', 2, 1]);
  d.next(); d.step(at(2800, 0)); assert.notEqual(d.shot!.kind, 'cria');
});
