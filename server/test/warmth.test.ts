import assert from 'node:assert/strict';
import { test } from 'node:test';
import { narrate } from '../src/chronicle.ts';
import { DAY, SEASON, TILE, TW, W, YEAR } from '../src/engine/config.ts';
import { decodeGenome, encodeGenome, extrasOf, fit, G, GENOME_LEN, NG, NH, NI, OUTPUTS, randomGenome } from '../src/engine/genome.ts';
import { Rng } from '../src/engine/rng.ts';
import { CLOSE, DEN, holds, hourly, HUG, huddled, settles, shaded, strain, sun, WATER } from '../src/engine/warmth.ts';
import { World, type Creature } from '../src/engine/world.ts';
import { encodeHeat, HEAT } from '../src/frame.ts';

const go = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } return w; }, print = (w: World) => JSON.stringify(w.save());
const near = (a: number, b: number, e = 1e-9) => assert.ok(Math.abs(a - b) <= e, `${a} e ${b}`), bias = (o: string) => NG + NI * NH + OUTPUTS.indexOf(o as never) * (NH + 1) + NH;
const WINTER = SEASON * 3 + DAY, SUMMER = SEASON + DAY;
/** Uma ilha sem árvores nem comida, no meio do inverno ou do verão à meia-noite, com terra seca o mais a oeste ou a leste que houver. */
function field(at: number, east = false, alone = false) {
  const w = new World(3, false); w.spontaneous = false; w.warm(alone); w.trees = []; w.tick = at;
  const { land } = w.terrain, t = [...land].sort((a, b) => (a % TW - b % TW) * (east ? -1 : 1) || a - b)[20]!, x = (t % TW + 0.5) * TILE, y = (Math.floor(t / TW) + 0.5) * TILE;
  const put = (o: { size?: number; fur?: number; walk?: boolean; dx?: number } = {}): Creature => { const g = new Float32Array(GENOME_LEN); g[G.size] = o.size ?? 0.5; g[G.fur] = o.fur ?? 0; for (const k of ['andar', 'morder', 'reproduzir']) g[bias(k)] = -3; const c = w.spawn(g, x + (o.dx ?? 0), y, null, 1000); c.energy = c.emax; c.out.fill(-1); return c; };
  return { w, put, x, y };
}

test('sem a regra não fica rasto, e ligá-la não gasta a sorte da ilha', () => {
  const w = go(new World(12), 3000); assert.doesNotMatch(print(w), /"warmth"|"temp"|"frio"|"calor"/); assert.equal(w.inspect(w.creatures[0]!.id)!.warmth, null); assert.deepEqual(encodeHeat(w), []);
  const a = new World(12), b = new World(12); b.warm(); assert.deepEqual(a.rng.s, b.rng.s); assert.ok(b.climate, 'traz o clima');
  const g = randomGenome(new Rng(2)); assert.equal(g[G.fur], 0); g[G.fur] = 0.3; assert.deepEqual(decodeGenome(encodeGenome(g)), g);
});
test('a noite é mais fria do que o dia e o inverno do que o verão; o sol só aquece de dia', () => {
  assert.ok(hourly(WINTER) < hourly(WINTER + DAY / 2)); assert.ok(hourly(WINTER) < hourly(SUMMER)); near(hourly(SUMMER) + hourly(WINTER + DAY / 2), 0, 0.03);
  assert.equal(sun(0), 0); assert.equal(sun(DAY / 5), 0); near(sun(DAY / 2), 1); assert.equal(sun(DAY * 0.8), 0);
});
test('ser grande e ter pelo protege do frio e pesa no calor, e correr aquece mais quem guarda mais', () => {
  for (const out of [-1.5, 1.5]) { assert.ok(settles(out, holds(12, 0), 0) > settles(out, holds(6, 0), 0)); assert.ok(settles(out, holds(9, 1), 0) > settles(out, holds(9, 0), 0)); }
  near(settles(-1.5, holds(9, 0), 0), -1.5); const run = (h: number) => settles(0, h, 1) - settles(0, h, 0); assert.ok(run(holds(9, 1)) > run(holds(9, 0)) && run(1) > 0);
  assert.equal(strain(-0.99), 0); assert.equal(strain(1), 0); near(strain(-1.5), -0.5); near(strain(1.25), 0.25);
});
test('os vizinhos só aquecem no frio, e nunca passam do ameno; a sombra só tira calor, e menos sem folhas', () => {
  near(huddled(-1, 3), -1 + 3 * HUG); assert.equal(huddled(-0.1, 9), 0); assert.equal(huddled(0.7, 9), 0.7);
  assert.equal(shaded(-1, 1, 1), -1); assert.equal(shaded(1, 1, 0), 1); assert.ok(shaded(1, 1, 1) < shaded(1, 0.2, 1) && shaded(1, 0.2, 1) < 1); assert.equal(shaded(1, 0, 1), 1);
});
test('a toca, a água e a copa mudam o que está lá fora', () => {
  const { w, put, x, y } = field(SUMMER + DAY / 2, true), c = put(), hot = w.outside(c, false, false); assert.ok(hot > 1); near(w.outside(c, true, false), hot * (1 - WATER));
  c.den = 1; near(w.outside(c, false, false), hot * (1 - DEN)); c.den = 0;
  w.trees = [{ x, y, dies: 1e9 }]; w.treesRev++; const cool = w.outside(c, false, false); assert.ok(cool < hot); near(w.outside(c, false, true), hot);
  const night = w.tick; w.tick = night - DAY / 2; const dark = w.outside(c, false, false); w.trees = []; w.treesRev++; w.tick--; w.tick++; near(w.outside(c, false, false), dark);
});
/** Quantos instantes aguenta quem lá fica, e de que morre, sem nunca ter fome nem envelhecer. */
function lasts(at: number, east: boolean, o: Parameters<ReturnType<typeof field>['put']>[0], alone = false, friends = 0): [ticks: number, year: World['year']] {
  const { w, put, x, y } = field(at, east, alone), all = [put(o), ...Array.from({ length: friends }, (_, k) => put({ ...o, dx: (k % 2 ? -1 : 1) * 12 * Math.ceil((k + 1) / 2) }))], c = all[0]!, home = all.map((v) => v.x); let n = 0;
  // A hora não anda, para medir só o corpo.
  for (; n < 5000 && w.byId.has(c.id); n++) { all.forEach((v, i) => { v.energy = v.emax; v.x = home[i]!; v.y = y; v.born = w.tick; v.out.fill(-1); if (v !== c) v.health = 1; }); w.nf = 0; w.step(); w.tick = at; } void x; return [n, w.year];
}
test('de barriga cheia, uma noite de inverno mata quem é pequeno, e o verão mata quem tem pelo; a morte diz de quê', () => {
  const [bare, year] = lasts(WINTER, false, { size: 0.2 }), [furry] = lasts(WINTER, false, { size: 0.2, fur: 1 }); assert.ok(bare < 5000, `${bare}`); assert.equal(year.frio, 1); assert.equal(year['predação'], 0); assert.ok(furry > bare, `${furry} ${bare}`);
  const [coat, hot] = lasts(SUMMER + DAY / 2, true, { fur: 1 }), [skin] = lasts(SUMMER + DAY / 2, true, { fur: 0 }); assert.ok(coat < 5000); assert.equal(hot.calor, 1); assert.ok(skin > coat);
});
test('com vizinhos chegados aguenta-se mais o frio, e no controlo não', () => {
  const o = { size: 0.2 }, [one] = lasts(WINTER, false, o), [four] = lasts(WINTER, false, o, false, 4), [control] = lasts(WINTER, false, o, true, 4); assert.ok(four > one, `${four} ${one}`); assert.equal(control, one); assert.ok(24 < CLOSE);
});
test('quem nasce traz o calor da mãe, e o que se perde com a temperatura já não se paga em energia', () => {
  const { w, put } = field(WINTER), c = put(); c.temp = -0.7; assert.equal(w.spawn(c.genome, c.x, c.y, c, 30).temp, -0.7);
  // Muda-se só o peso do clima: com a regra não faz diferença nenhuma ao que se gasta.
  const spent = (force: number, rule: boolean) => { const f = field(WINTER), v = f.put({ size: 0.1 }); f.w.warmth = rule; f.w.climate!.force = force; f.w.nf = 0; f.w['index'](); f.w['live'](v); return v.emax - v.energy; };
  assert.equal(spent(0, true), spent(0.6, true)); assert.notEqual(spent(0, false), spent(0.6, false));
});
test('a regra guarda-se, e guardar ou observar a meio não muda o futuro', () => {
  const w = new World(7); w.warm(); w.leaf(); go(w, SEASON + 137); assert.ok(w.creatures.some((c) => c.temp !== 0)); assert.equal(encodeHeat(w).length, w.creatures.length * HEAT);
  const b = World.load(JSON.parse(print(w))); assert.equal(b.warmth, true); assert.equal(b.furMutates, true); assert.equal(print(b), print(w));
  go(w, SEASON); for (let i = 0; i < SEASON; i++) { b.step(); b.events.length = 0; if (i % 97 === 0) { b.inspect(b.creatures[0]?.id ?? 0); encodeHeat(b); } } assert.equal(print(b), print(w)); assert.ok(W > 0);
});
test('a crónica diz quem morreu de frio e de calor', () => {
  const year = (ano: number, frio: number, calor: number) => narrate({ tick: YEAR * ano, type: 'ano', data: { ano, total: 5, nasceram: 3, fome: 1, velhice: 0, predacao: 0, frio, calor, espontaneos: 0, dominante: null, dominantes: 0, especies: 1, arvores: 50 } })!.text;
  for (const a of [1, 2, 3]) { assert.match(year(a, 4, 2), /Morreram 4 de frio e 2 de calor\./); assert.match(year(a, 0, 1), /Morreu 1 de calor\./); assert.match(year(a, 0, 0), /Ninguém morreu de frio nem de calor/); }
  assert.match([1, 2, 3].map((a) => year(a, 9, 0)).join(' '), /foi o frio, com 9/);
  const died = (causa: string) => narrate({ tick: 9, type: 'morte', data: { id: 1, nome: 'Ana', especie: 'x', causa, idade: 900, filhos: 0 } })!.text; assert.match(died('frio'), /Foi o frio/); assert.match(died('calor'), /Foi o calor/);
  const told = (calor: number) => narrate({ tick: 0, type: 'princípio', data: { calor } })!.text; assert.match(told(1), /morrer-se de frio/); assert.doesNotMatch(told(0), /temperatura/);
});

test('com todas as regras juntas, a ilha guarda-se a meio e segue igual', () => {
  const w = new World(17, true, 2); w.climate = { force: 0.6, years: 0, told: false, eras: 20 }; w.tropics(); w.weight = w.slips = w.breath = w.breathMutates = w.wings = w.wingsMutate = w.armour = w.armourMutates = w.attacks = w.attacksMutate = w.minds = w.mindsMutate = true;
  w.hive(); w.irrigate(); w.acquaint(); w.choose(); w.pasture(); w.band(); w.darken(); w.deepen(); w.leaf(); w.burrow(); w.mark(); w.infest(); w.swallow(); w.gale(); w.teach(); w.level(); w.thrift(); w.hoard(); w.rear(); w.skim(); w.nourish(); w.satiate(); w.crowd(); w.warm(); w.scented(); w.hark(); w.speak(); w.ignite(); w.taint(); w.dawdle(); w.blend(); w.swash(); w.tuck(); w.flaunt(); w.savour(); w.overgrow(); w.lurk();
  for (let t = 0; t < 1500; t++) { w.step(); w.events.length = 0; }
  const again = World.load(JSON.parse(JSON.stringify(w.save()))); for (let t = 0; t < 1500; t++) { w.step(); again.step(); w.events.length = again.events.length = 0; }
  assert.deepEqual(JSON.parse(JSON.stringify(again.save())), JSON.parse(JSON.stringify(w.save())));
});

test('um genoma diz sem erro que sentidos a mais tem, sejam quais forem dos 31', () => {
  const g = randomGenome(new Rng(3)), all = 2 ** 31 - 1; let e = 1;
  const tries = [1, 2 ** 22, 2 ** 23 - 1, 2 ** 23, 2 ** 24 - 1, 2 ** 29 - 1, 2 ** 30 - 1, 2 ** 30, all, all - 1, ...Array.from({ length: 31 }, (_, k) => 2 ** k), ...Array.from({ length: 256 }, (_, up) => up * 2 ** 23 + 1), ...Array.from({ length: 3000 }, () => e = (e * 1103515245 + 12345) % 2 ** 31)];
  for (const x of tries) if (x) assert.equal(extrasOf(fit(g, x)), x);
});
