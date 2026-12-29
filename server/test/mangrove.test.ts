import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DAY, SEA, TILE, TW, YEAR } from '../src/engine/config.ts';
import { F } from '../src/engine/flora.ts';
import { gardeners, GROVE, loadMangroves, mangroves, REACH, saveMangroves, stands } from '../src/engine/mangrove.ts';
import { World } from '../src/engine/world.ts';
import { narrate } from '../src/chronicle.ts';
import { welcome } from '../src/newcomers.ts';

const print = (w: World): string => JSON.stringify(w.save()), run = (w: World, n: number) => { for (let i = 0; i < n; i++) w.step(); return w; };
const spot = (i: number): [number, number] => [(i % TW + 0.5) * TILE, (Math.floor(i / TW) + 0.5) * TILE];
/** Uma ilha sem bichos nem árvores, e uma casa de mar com esta fundura, mais ou menos. */
function shore(from: number, to: number, numb = false) { const w = new World(3, false, 2); w.spontaneous = false; w.silt(numb); w.trees = []; w.treesRev++; w.nf = 0; const at = w.terrain.shallow.find((i) => SEA - w.terrain.elevation[i]! > from && SEA - w.terrain.elevation[i]! < to)!; return { w, at: spot(at) }; }
const with_ = (w: World, mud: number) => Array.from({ length: w.ng }, (_, k) => k === F.mud ? mud : 0.5);

test('sem o gene nenhuma semente pega no mar, com ele pega até à fundura que ele aguenta, e nunca no fundo', () => {
  assert.ok(stands(0, 0) && !stands(0, 0.001) && stands(1, REACH) && !stands(1, REACH + 0.01) && stands(0.5, REACH / 2));
  const near = shore(0.01, 0.03), far = shore(0.1, 0.13); assert.ok(!near.w.sprout(...near.at, with_(near.w, 0))); assert.ok(near.w.sprout(...near.at, with_(near.w, 0.3))); assert.equal(near.w.mangroves!.year[0], 1);
  assert.ok(!far.w.sprout(...far.at, with_(far.w, 0.3))); assert.ok(far.w.sprout(...far.at, with_(far.w, 1))); const deep = far.w.terrain.elevation.findIndex((e) => e < SEA - REACH - 0.02); assert.ok(!far.w.sprout(...spot(deep), with_(far.w, 1)));
  const off = shore(0.01, 0.03, true); assert.ok(!off.w.sprout(...off.at, with_(off.w, 1)), 'com a ligação cortada o gene não serve');
});
test('uma árvore no mar dá fruta, que fica a boiar, e paga o sal', () => {
  const crop = (mud: number) => { const { w, at } = shore(0.01, 0.03); assert.ok(w.sprout(...at, with_(w, 0.5))); const t = w.trees[0]!; t.genes = with_(w, mud); t.dies = 1e9; let n = 0; const old = w['bear'].bind(w); w['bear'] = (...a: Parameters<typeof old>) => { n++; old(...a); }; for (let i = 0; i < 2 * YEAR; i++) { w['stepPlants'](); } return { w, n }; };
  const a = crop(0.4), b = crop(1); assert.ok(a.n > 60 && b.n < a.n, `${a.n} ${b.n}`); assert.ok(a.w.mangroves!.year[1] > 20); assert.ok([...Array(a.w.nf).keys()].some((i) => a.w.fk[i] === 1 && a.w['soaked'](a.w.fx[i]!, a.w.fy[i]!)));
});
test('quem lá passa come a fruta que bóia, e conta-se', () => {
  const w = new World(5, true, 2); w.silt(); run(w, YEAR / 4); let n = 0; for (let i = 0; i < 2 * YEAR && !n; i++) { w.step(); w.events.length = 0; n = w.mangroves!.year[2]; } assert.ok(n > 0);
});
test('desligada não fica rasto, e gravar e retomar a meio dá o mesmo', () => {
  assert.ok(!('mangroves' in run(new World(6, true, 2), 100).save()));
  const a = new World(11, true, 2); a.gale(); a.crowd(); a.raise(); a.silt(); run(a, YEAR / 4 + 137); const b = World.load(JSON.parse(print(a))); assert.equal(print(b), print(a)); assert.equal(print(run(b, 900)), print(run(a, 900)));
});
test('entra num mundo já vivo sem mudar as árvores que lá estão, e a pressa das outras fica a meio', () => {
  const w = run(new World(9, true, 2), 60), n = w.trees.length; assert.deepEqual(welcome(w, ['mangal']), ['mangal']); assert.equal(w.trees.length, n); assert.ok(w.trees.every((t) => t.genes![F.mud] === 0 && t.genes![F.haste] === 0.5)); assert.throws(() => new World(6, true, 1).silt());
});
test('um grupo no mar é notícia uma vez', () => {
  const { w, at } = shore(0.01, 0.03); for (let k = 0; k < GROVE; k++) w.trees.push({ x: at[0], y: at[1], dies: 1e9, genes: with_(w, 1) }); w.treesRev++; const news: string[] = []; for (let i = 0; i < 3 * DAY; i++) { w.step(); for (const e of w.events) if (e.type === 'mangal') news.push(narrate(e)!.text); w.events.length = 0; }
  assert.equal(news.length, 1); assert.match(news[0]!, /8 árvores com as raízes dentro de água/);
});
test('quem mais plantou no mar é notícia uma vez, e outra se passar a ser uma espécie diferente', () => {
  const m = mangroves(), sown = (...k: [number, number][]) => { m.sowers = new Map(k); return m; };
  assert.equal(gardeners(m, 5), null); assert.equal(gardeners(sown([1, 29]), 5), null, 'poucas'); assert.equal(gardeners(sown(...Array.from({ length: 10 }, (_, k): [number, number] => [k, 6])), 5), null, 'ninguém se destaca');
  assert.deepEqual(gardeners(sown([1, 10], [2, 25]), 5), [2, 25, 35]); m.gardener = [2, 5]; assert.equal(gardeners(m, 30), null, 'são os mesmos'); assert.equal(gardeners(sown([1, 40]), 14), null, 'é cedo'); assert.deepEqual(gardeners(m, 15), [1, 40, 40]);
  assert.deepEqual(loadMangroves(JSON.parse(JSON.stringify(saveMangroves(m)))), m);
  const say = (outra?: number) => narrate({ type: 'jardineiros', tick: 0, data: { id: 2, especie: 'Musapes', plantaram: 25, todas: 35, ...(outra && { outra }) } } as never)!; assert.match(say().text, /35 chegaram .* 25 foram plantadas por Musapes.*Nenhum deles sabe/); assert.match(say(1).title, /outros jardineiros/);
});
test('uma semente largada no mar conta para a espécie de quem a trazia', () => {
  const { w, at } = shore(0.01, 0.03), c = { species: 7, x: at[0], y: at[1] }; w['rng'].chance = () => true; w['land']({ by: 1, due: 0, genes: with_(w, 1) } as never, c as never); assert.deepEqual([...w.mangroves!.sowers!], [[7, 1]]);
});
