import assert from 'node:assert/strict';
import { test } from 'node:test';
import { narrate } from '../src/chronicle.ts';
import { TILE, TW, YEAR } from '../src/engine/config.ts';
import { F, STEP } from '../src/engine/flora.ts';
import { G, GENOME_LEN } from '../src/engine/genome.ts';
import { CREDIT, crowd, drip, FRUIT, jab, SAP, stung, toll } from '../src/engine/guards.ts';
import { BUG, familyOf, HALF, LEAST, STING, swarmUpkeep, ROUND, type BugGenes, type Swarm } from '../src/engine/insects.ts';
import { World } from '../src/engine/world.ts';
import { welcome } from '../src/newcomers.ts';

const print = (w: World): string => JSON.stringify(w.save()), run = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } return w; };
const near = (a: number, b: number, e = 1e-6) => assert.ok(Math.abs(a - b) <= e, `${a} e ${b}`);
/** Uma ilha sem bichos, com uma árvore só e um enxame em cima dela. O vento não traz mais nenhum. */
function acacia(sap: number, sting = 1, numb = false, diet = 0) {
  const w = new World(3, false, 2); w.spontaneous = false; w.seep(numb); w.trees = []; w.nf = 0; w['anyLand'] = () => ({ x: 5, y: 5 }); w['settle'] = () => {};
  const at = w.terrain.land.find((i) => w.terrain.fertility[i]! > 0.6)!, x = (at % TW + 0.5) * TILE, y = (Math.floor(at / TW) + 0.5) * TILE;
  assert.ok(w.sprout(x, y, Array.from({ length: w.ng }, () => 0.5))); const t = w.trees[0]!; t.genes = t.genes!.map((_, i) => i === F.sap ? sap : 0.5); t.dies = 1e9;
  const s: Swarm = { id: 9, x, y, size: 40, honey: 0, born: 0, genes: [diet, sting, 0.5, 0] as BugGenes }; w.insects!.swarms = [s]; w['index'](); w['indexBugs']();
  /** Uma ronda, com ou sem flores abertas. */ const round = (open = false) => { Object.defineProperty(w, 'growth', { value: open ? 1.35 : 0.5, configurable: true }); w['stepBugs'](w.insects!); return w.insects!.swarms[0]; };
  const goat = () => { const g = new Float32Array(GENOME_LEN); g[G.size] = 0.9; const c = w.spawn(g, x, y, null, 1000); w['index'](); return c; };
  return { w, t, s, round, goat };
}

test('sem flores, a seiva alimenta o enxame, e a árvore fica a dever a mesma energia em fruta', () => {
  const dry = acacia(0), wet = acacia(1); dry.round(); wet.round(); assert.equal(dry.t.owes, undefined); assert.equal(dry.t.crew, undefined); assert.ok(wet.s.size > dry.s.size);
  const drunk = SAP * (0.35 + wet.w.terrain.fertility[Math.floor(wet.t.y / TILE) * TW + Math.floor(wet.t.x / TILE)]!) * 40 / (40 + HALF); near(wet.t.owes! * FRUIT, drunk); near(wet.w.guards!.year[0], drunk); near(wet.s.size, 40 + drunk - swarmUpkeep({ ...wet.s, size: 40 }) * ROUND);
  // A primeira gota já conta, e a conta é uma reta. Quem deve muito seca, e sem ninguém a beber não se paga nada.
  near(drip(0.1, 0, 0.5, 40) * 10, drip(1, 0, 0.5, 40)); assert.equal(drip(1, CREDIT, 0.5, 40), 0); const alone = acacia(1); alone.w.insects!.swarms = []; alone.round(); assert.ok(!alone.t.owes);
  const scraps = acacia(1, 1, false, 1); scraps.round(); assert.ok(!scraps.t.owes && !scraps.t.crew, 'quem vive de restos não a bebe');
});
test('a fruta que falta é a que se deve', () => {
  const crop = (owes: number) => { const { w, t } = acacia(0); let n = 0; w['bear'] = () => { n++; }; t.owes = owes; for (let i = 0; i < 60000; i++) { w.trees.length = 1; w['stepPlants'](); } return n; }; assert.equal(crop(0) - crop(5), 5);
});
test('as operárias estão onde comem, e nunca são mais do que as que há', () => {
  const few = acacia(0.1), many = acacia(1); few.round(); many.round(); assert.ok(crowd(few.t) > 0 && crowd(few.t) < crowd(many.t) && crowd(many.t) <= many.s.size + 0.01); const flower = acacia(0); flower.round(true); assert.ok(crowd(flower.t) > 0, 'na flor também andam');
  assert.equal(stung(0), 0); assert.ok(stung(5) > 0 && stung(5) < stung(40) && stung(40) < 1);
});
test('quem rói pode ser picado, na medida do ferrão, e fica a pensar pior daquela cor; o enxame também paga', () => {
  const gnaw = (sting: number, numb = false) => { const k = acacia(1, sting, numb); k.round(); const c = k.goat(), size = k.s.size; let hurt = 0, n = 0; k.w.pricked = (_c, _t, _s, h) => { hurt += h; n++; }; const e = c.energy; for (let i = 0; i < 50; i++) { k.w.tick++; k.w['disturb'](c, k.t, k.w.guards!); } return { ...k, c, hurt, n, lost: e - c.energy, spent: size - k.s.size }; };
  const a = gnaw(0.5); assert.ok(a.n > 10 && a.n < 50); near(a.lost, a.n * STING * 0.5, 1e-3); near(a.lost, a.n * jab(a.s), 1e-3); near(a.spent, a.n * toll(a.s)); assert.ok(a.c.hunch[familyOf(0.5)]! < 0); assert.equal(a.s.hit!.id, a.c.id);
  const cheat = gnaw(0); assert.equal(cheat.n, 0); assert.equal(cheat.lost, 0); assert.equal(cheat.spent, 0); assert.ok(cheat.t.owes! > 0, 'bebe na mesma');
  const cut = gnaw(0.5, true); assert.equal(cut.n, a.n); assert.equal(cut.lost, 0); near(cut.spent, a.spent); assert.ok(cut.c.hunch.every((v) => v === 0));
});
test('a roer a sério chama-se a conta uma vez por instante, e a primeira picada numa árvore de seiva é notícia uma vez', () => {
  const { w, round, goat } = acacia(1); round(); const c = goat(); let n = 0; const news: string[] = [];
  for (let i = 0; i < 80; i++) { w.tick++; c.energy = c.emax / 2; c.out.fill(0); c.out[2] = -1; w['live'](c); for (const e of w.events) if (e.type === 'seiva') news.push(narrate(e)!.text); w.events.length = 0; n = w.guards!.year[1]; } assert.ok(n > 10 && n <= 80, `${n}`); assert.equal(news.length, 1); assert.match(news[0]!, /seiva doce/);
});
test('desligada não fica rasto; ligar não gasta a sorte da ilha; gravar e retomar a meio de uma ronda dá o mesmo', () => {
  const plain = new World(6, true, 2); plain.hive(); plain.leaf(); run(plain, 300); assert.doesNotMatch(print(plain), /"guards"|"crew"/);
  const a = new World(11, true, 2); a.gale(); a.hive(); a.leaf(); const dice = a.rng.s.join(); a.seep(); assert.equal(a.rng.s.join(), dice); for (const t of a.trees) t.genes = t.genes!.map((v, i) => i === F.sap ? 0.8 : v);
  run(a, YEAR / 4 + 137); assert.ok(a.guards!.year.every((v) => v > 0), `${a.guards!.year}`); const b = World.load(JSON.parse(print(a))); assert.equal(print(b), print(a)); assert.equal(print(run(b, 900)), print(run(a, 900)));
});
test('entra num mundo já vivo com o gene a zero em todas, e as filhas podem mudar', () => {
  const w = run(new World(9, true, 2), 60); assert.deepEqual(welcome(w, ['guardas']), ['guardas']); assert.ok(w.insects && w.leaves); assert.ok(w.trees.every((t) => t.genes![F.sap] === 0 && t.genes![F.haste] === 0.5 && t.genes![F.mud] === 0)); assert.throws(() => new World(6, true, 1).seep());
  const kids: number[][] = []; for (let i = 0; i < 4000 && kids.length < 30; i++) { const at = w.terrain.land[i * 7 % w.terrain.land.length]!, n = w.trees.length; if (w.sprout((at % TW + 0.5) * TILE, (Math.floor(at / TW) + 0.5) * TILE, w.trees[0]!.genes)) kids.push([...w.trees[n]!.genes!]); w.trees.length = n; }
  assert.ok(kids.some((g) => g[F.sap]! > 0 && g[F.sap]! < STEP * 5)); assert.ok(kids.every((g) => g[F.mud] === 0));
  assert.ok(LEAST < 40 && BUG.sting === 1);
});
