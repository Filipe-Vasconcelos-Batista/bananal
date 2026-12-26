import assert from 'node:assert/strict';
import { test } from 'node:test';
import { amendLawn, lawn as page, readLawn } from '../../web/src/lawn.ts';
import { narrate } from '../src/chronicle.ts';
import { DAY, SEA, SEASON, TH, TILE, TW, YEAR } from '../src/engine/config.ts';
import { G, GENOME_LEN, NG, NH, NI, OUTPUTS } from '../src/engine/genome.ts';
import { digest, grazer, GROW, HERD, HERD_DAYS, pluck, regrow, SAND, SWEEP } from '../src/engine/grass.ts';
import { RAIN } from '../src/engine/rain.ts';
import { World } from '../src/engine/world.ts';
import { encodeFrame, grassStats, grazing, Lawn } from '../src/frame.ts';

const run = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } return w; };
const print = (w: World) => JSON.stringify(w.save());
const green = (w: World) => { w.pasture(); return w; };
const near = (a: number, b: number, e = 1e-6) => assert.ok(Math.abs(a - b) <= e, `${a} e ${b}`);
/** O viés de uma saída, que vem depois dos pesos dos neurónios para ela. */
const bias = (o: string) => NG + NI * NH + OUTPUTS.indexOf(o as never) * (NH + 1) + NH;
/** Um bicho sozinho e parado no meio do prado, numa ilha sem árvores nem fruta. */
function cow(size: number, diet = 0): { w: World; c: World['creatures'][number]; at: number; live: (walk?: number, bite?: number) => number } {
  const w = green(new World(3, false)); w.spontaneous = false; const at = w.lawnCaps().reduce((k, v, i, all) => v > all[k]! ? i : k, 0), g = new Float32Array(GENOME_LEN); g[G.size] = size; g[G.diet] = diet; g[bias('reproduzir')] = -3;
  const c = w.spawn(g, (at % TW + 0.5) * TILE, (Math.floor(at / TW) + 0.5) * TILE, null, 1000); w['index']();
  return { w, c, at, live: (walk = 0, bite = -1) => { c.energy = c.emax / 2; w.tick += (w.tick + c.id) % 2 ? 2 : 1; c.out.fill(0); c.out[0] = walk; c.out[2] = bite; const e = c.energy; w['live'](c); return c.energy - e; } };
}

test('sem a regra não há nada dela, e ligá-la não gasta a sorte da ilha', () => {
  const w = run(new World(12), 3000); assert.doesNotMatch(print(w), /"grass"|"menu"/); assert.deepEqual(grazing(w), []); assert.deepEqual(grassStats(w), { pasto: null, erva: null }); assert.equal(w.inspect(w.creatures[0]!.id)!.grass, null);
  const a = new World(12), b = green(new World(12)); assert.deepEqual(a.rng.s, b.rng.s); assert.deepEqual(a.save().food, b.save().food);
});
test('a erva cresce até ao limite de cada casa, demora a voltar, e não há nenhuma na água, na areia nem nos rios', () => {
  const w = new World(5); w.irrigate(); green(w); const { lawn } = w.grass!, cap = w.lawnCaps(), e = w.terrain.elevation; assert.deepEqual(lawn, cap);
  e.forEach((v, i) => assert.equal(cap[i]! > 0, v > SAND && !w.now!.fresh[i])); assert.ok(cap.some((v) => v > 0.9) && cap.every((v) => v <= 1));
  let v = 0, rounds = 0; while (v < 0.9) { const next = regrow(v, 1, GROW); assert.ok(next > v && next <= 1); v = next; rounds++; } assert.ok(rounds * SWEEP > SEASON && rounds * SWEEP < YEAR, `${rounds * SWEEP} instantes`);
  assert.ok(regrow(1, 0.05, GROW) >= 0); assert.ok(regrow(0.5, 0.4, GROW) < 0.5);
  // Uma casa que passa a ser água perde-a logo, mesmo que alguém tenha espreitado antes.
  w.spontaneous = false; const at = cap.findIndex((c, i) => c > 0.5 && !w.trees.some((t) => Math.hypot(t.x - (i % TW + 0.5) * TILE, t.y - (Math.floor(i / TW) + 0.5) * TILE) < 80)); e[at] = SEA - 0.05; w.landRev++; w.lawnCaps(); assert.ok(lawn[at]! > 0); run(w, 1); assert.equal(lawn[at], 0);
});
test('um corpo pequeno passa fome num prado cheio, um grande ganha, e pelo meio a conta sobe sempre', () => {
  const sizes = Array.from({ length: 11 }, (_, i) => i / 10), net = sizes.map((s) => cow(s).live()); net.forEach((v, i) => assert.ok(!i || v > net[i - 1]!, `tamanho ${sizes[i]}: ${v}`)); assert.ok(net[0]! < -0.01 && net[10]! > 0.03);
  const diets = sizes.map((d) => digest(9, d)); diets.forEach((v, i) => assert.ok(!i || v < diets[i - 1]!)); assert.equal(digest(9, 1), 0);
  // Mesmo ao maior, uma banana madura vale mais do que cem instantes a pastar.
  assert.ok(pluck(14, 1, 1) * digest(14, 0) * 100 < 42);
});
test('pasta quem anda devagar de boca fechada: a erva desce onde ele está, e fica escrito de que viveu', () => {
  const { w, c, at, live } = cow(0.9), { lawn } = w.grass!, full = lawn[at]!, still = live(); near(lawn[at]!, full - pluck(c.r, full, 1)); assert.ok(c.menu[0] > 0 && c.menu[0] === c.menu[1] && w.grass!.year[0] === c.menu[0]); assert.equal(c.grazed, w.tick);
  const had = c.menu[0]; assert.ok(live(0, 1) < 0); assert.equal(c.menu[0], had); assert.ok(live(0.5) < still); const some = c.menu[0]; live(1); assert.equal(c.menu[0], some);
  assert.ok(!grazer([30, 80]) && !grazer([5, 5]) && grazer([50, 80])); lawn.fill(0); c.energy = c.emax / 2; assert.ok(live() < 0);
});
for (const [name, more] of [['sozinha', () => {}], ['com todas as outras', (w: World) => { w.climate = { force: 0.6, years: 0, told: false, eras: 20 }; w.tropics(); w.rain = RAIN; w.warm(); w.scented(); w.blend(); w.swash(); w.tuck(); w.weight = w.slips = w.breath = w.breathMutates = w.wings = w.wingsMutate = w.armour = w.armourMutates = w.attacks = w.attacksMutate = w.minds = w.mindsMutate = true; w.deceive(); w.hive(); w.acquaint(); w.mould(); }]] as const) test(`guardar ou observar a meio não muda o futuro: ${name}`, () => {
  const first = new World(11, true, name === 'sozinha' ? false : 2); more(first); const a = run(green(first), SEASON - 431), b = World.load(JSON.parse(print(a))), l = new Lawn(b); assert.equal(print(b), print(a)); assert.ok(a.creatures.some((c) => c.menu[0] > 0) && a.extras === b.extras);
  const told: string[][] = [[], []];
  for (let i = 0; i < SEASON + 900; i++) { [a, b].forEach((w, k) => { w.step(); for (const e of w.events) told[k]!.push(JSON.stringify(e)); w.events.length = 0; }); if (i % 50 === 0) { l.look(b); grassStats(b); grazing(b); encodeFrame(b); for (const c of b.creatures.slice(0, 3)) b.inspect(c.id); } }
  assert.equal(print(b), print(a)); assert.deepEqual(told[1], told[0]);
});
test('uma página que só recebe as diferenças fica com o mesmo prado, e uma parada não recebe nada', () => {
  const w = green(new World(12)), l = new Lawn(w); readLawn(l.pack()); let seen = l.rev; assert.equal(page.tall.length, TW * TH); assert.deepEqual(l.look(w).since(seen), []);
  for (let k = 0; k < 6; k++) { run(w, 400); w.grass!.lawn.fill(0.1, 3000 + k * 200, 3100 + k * 200); l.look(w); if (k === 3) continue; amendLawn(l.since(seen)); seen = l.rev; }
  assert.equal(l.pack(), Buffer.from(page.tall.map((v, i) => (v << 3 | page.worn[i]!) + 48)).toString('latin1'));
});
test('a primeira manada é notícia uma só vez, e só ao fim de um ano', () => {
  const w = green(new World(3, false)), g = new Float32Array(GENOME_LEN); g[G.size] = 0.9; const first = w.spawn(g, 1200, 700, null, 100); for (let i = 1; i < HERD; i++) w.spawn(g, 1200, 700, first, 100); w.events.length = 0;
  for (const c of w.creatures) c.menu = [30, 40]; const news = () => w.events.filter((e) => e.type === 'manada');
  for (let d = 1; d < HERD_DAYS; d++) w['lookForHerd'](w.grass!); assert.equal(news().length, 0); w['lookForHerd'](w.grass!); assert.equal(news().length, 1); assert.ok(w.grass!.told); assert.equal(HERD_DAYS * DAY, YEAR);
  assert.match(narrate(news()[0]!)!.text, /vive sobretudo de erva: 12 em 12/);
});
