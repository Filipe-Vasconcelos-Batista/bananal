import assert from 'node:assert/strict';
import { test } from 'node:test';
import { think as thinkWeb } from '../../web/src/brain.ts';
import { narrate } from '../src/chronicle.ts';
import { duel } from '../src/duel.ts';
import { BODY, courses, encodeFrame } from '../src/frame.ts';
import { DAY, SEA, SEASON, TILE, TW, YEAR } from '../src/engine/config.ts';
import { EXTRA } from '../src/engine/extra.ts';
import { blankInputs, crossover, decodeGenome, distance, encodeGenome, extrasOf, fit, foreignGenome, G, GENOME_LEN, grows, HEAD, layered, moreOf, mutate, mutateExtras, narrow, neuronsOf, NG, NH, NI, NO, randomGenome, renumber, rewire, think, UNIT, widen, type Genome } from '../src/engine/genome.ts';
import { BORN, SLOTS } from '../src/engine/mind.ts';
import { RAIN } from '../src/engine/rain.ts';
import { SPRING } from '../src/engine/rivers.ts';
import { Rng } from '../src/engine/rng.ts';
import { driedUp, DRINK, flowing, FORD, LOSS, PARCH, RUN, STORE } from '../src/engine/thirst.ts';
import { World, type Creature } from '../src/engine/world.ts';
import { skill } from '../src/skill.ts';

const run = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } return w; };
const print = (w: World) => JSON.stringify(w.save()), near = (a: number, b: number, e = 1e-6) => assert.ok(Math.abs(a - b) <= e, `${a} e ${b}`);
const wet = (w: World) => { w.irrigate(); return w; }, ALL = 2 ** EXTRA.length - 1;
/** Os sentidos que os rios trazem, só esses. */
const WET = EXTRA.reduce((m, e, k) => e.on({ rivers: true } as World) ? m | 1 << k : m, 0), WETS = WET.toString(2).replaceAll('0', '').length;
const loaded = (luck: number, which: number) => ({ next: () => luck, int: () => which }) as unknown as Rng;
const acts = (g: Genome, inp: Float64Array) => { const out = new Float32Array(NO); think(g, inp, out); return out; };
const senses = (g: Genome, rng: Rng) => blankInputs(g).map(() => rng.range(-1, 1));
/** Pensa o mesmo? Ao que não tem os sentidos a mais dão-se só as entradas de sempre. */
const same = (a: Genome, b: Genome, seed = 3) => { const rng = new Rng(seed), long = moreOf(a) > moreOf(b) ? a : b; for (let n = 0; n < 30; n++) { const inp = senses(long, rng), x = acts(a, inp), y = acts(b, inp); for (let k = 0; k < NO; k++) near(x[k]!, y[k]!); } };
const kinds = [['de sempre', false], ['que cresce', true]] as const;

test('nunca se confunde um cérebro de sempre com um que cresce, tenha os sentidos que tiver', () => {
  for (let x = 1; x <= 23; x++) for (let n = 1; n <= SLOTS; n++) assert.notEqual(HEAD + n * (UNIT + x) + 1, GENOME_LEN + x * NH + 1);
});
for (const [name, big] of kinds) test(`sentidos a mais, num cérebro ${name}: entram sem mudar o que se pensa, e tudo o resto os leva`, () => {
  const rng = new Rng(5), plain = randomGenome(rng, big), quiet = fit(plain, ALL), a = fit(plain, ALL, rng), b = fit(randomGenome(rng, big), ALL, rng), n = neuronsOf(plain);
  assert.equal(extrasOf(quiet), ALL); assert.equal(grows(quiet), big); assert.equal(neuronsOf(a), n); assert.equal(a.length, plain.length + n * EXTRA.length + 2); same(plain, quiet); assert.deepEqual(fit(a, 0), plain); assert.equal(fit(a, ALL), a);
  // Tirar um sentido tira só esse.
  const inp = senses(a, rng), less = fit(a, ALL - 1), short = blankInputs(less); short.set(inp.subarray(0, NI)); short.set(inp.subarray(NI + 1), NI); inp[NI] = 0; acts(a, inp).forEach((v, k) => near(v, acts(less, short)[k]!));
  assert.ok(acts(a, senses(a, new Rng(1))).some((v, k) => Math.abs(v - acts(plain, senses(a, new Rng(1)))[k]!) > 0.01));
  // Escrever e ler, e recusar o que não se conhece.
  assert.deepEqual(decodeGenome(encodeGenome(a)), a); assert.deepEqual(foreignGenome(encodeGenome(a)), a);
  const spoil = (f: (v: Genome) => void) => { const v = a.slice(); f(v); return encodeGenome(v); }, last = a.length - 1;
  for (const bad of [spoil((v) => { v[last]! *= 2; }), spoil((v) => { v[last - 1] = less.at(-2)!; }), spoil((v) => { v[last] = NaN; }), spoil((v) => { v[last - 1] = 5; }), spoil((v) => { v[last - 2] = 5; })]) assert.equal(foreignGenome(bad), null);
  // Cruzar: cada neurónio traz os seus sentidos, de um pai só.
  const at = (g: Genome, h: number) => big ? HEAD + h * (UNIT + EXTRA.length) + UNIT : GENOME_LEN + h * EXTRA.length, first = (h: number) => big ? HEAD + h * (UNIT + EXTRA.length) + 2 : NG + h * NI; let mine = 0;
  for (let k = 0; k < 200; k++) { const c = crossover(a, b, rng); assert.equal(c.length, a.length); assert.equal(extrasOf(c), ALL); for (let h = 0; h < n; h++) { const o = big ? c[first(h) - 2]! - 1 : h, from = c[first(h)] === a[first(o)] ? a : b; if (from === a) mine++; assert.deepEqual(c.slice(at(c, h), at(c, h) + EXTRA.length), from.slice(at(from, o), at(from, o) + EXTRA.length)); } }
  near(mine / 200 / n, 0.5, 0.1);
  // Mudar: os de sempre mudam com o dado de sempre, e os sentidos a mais só com o deles.
  const one = mutate(plain, new Rng(9)), two = mutate(a, new Rng(9)); assert.deepEqual(fit(two, 0), one); assert.equal(distance(fit(one, ALL), fit(one, ALL)), 0);
  let moved = 0; for (let k = 0; k < 50; k++) { const c = mutateExtras(a.slice(), rng); assert.deepEqual(fit(c, 0), plain); assert.equal(extrasOf(c), ALL); if (c.some((v, i) => v !== a[i])) moved++; } assert.ok(moved > 25);
  assert.ok(distance(a, quiet) > 0); near(distance(a, b), distance(b, a)); assert.ok(distance(quiet, fit(b, ALL)) > 0);
  // A página recebe os pesos por outra ordem, e pensa igual.
  for (let k = 0; k < 20; k++) { const inp = senses(a, rng), hid = new Float64Array(n), out = new Float32Array(NO), mid = new Float32Array(n), did = new Float32Array(NO); think(a, inp, did, mid); thinkWeb(layered(a), inp, hid, out); assert.deepEqual(out, did); assert.deepEqual(Float32Array.from(hid), mid); }
});
test('sentidos a mais em cérebros que crescem: copiar, perder, mudar de número e de formato', () => {
  const rng = new Rng(6), g = fit(randomGenome(rng, true), ALL, rng), more = rewire(g, loaded(0, 1), () => 50), back = rewire(more, loaded(0.9999, BORN), () => 0);
  assert.equal(neuronsOf(more), BORN + 1); same(g, more); assert.deepEqual(rewire(rewire(g, loaded(0, 1), () => 50, false), loaded(0.9999, BORN), () => 0), g); assert.equal(extrasOf(back), ALL); same(more, renumber(more, () => 99));
  for (let k = 0; k < 50; k++) { same(g, crossover(more, g, rng), k); same(g, crossover(g, more, rng), k); } assert.ok(distance(g, more) < 0.35);
  const old = fit(randomGenome(rng), ALL, rng); same(old, widen(old)); assert.deepEqual(narrow(widen(old)), old); same(g, narrow(g)!);
});
test('sem a regra não há nada dela, e um genoma escreve-se como dantes', () => {
  const w = run(new World(12), 6000), s = print(w); assert.doesNotMatch(s, /"rivers"|"water"|"flask"|"sede"/); assert.ok(w.creatures.every((c) => c.genome.length === GENOME_LEN && c.water === 1)); assert.equal(w.inspect(w.creatures[0]!.id)!.water, null); assert.deepEqual(courses(w), []);
  assert.ok(encodeGenome(randomGenome(new Rng(1), true)).startsWith(`n1.${G.flask}:`));
  const told = (sede: number) => narrate({ tick: 0, type: 'princípio', data: { clima: 0, flora: 0, sede } })!.text; assert.match(told(1), /todos têm sede/); assert.doesNotMatch(told(0), /sede/);
});

/** Uma ilha com um só bicho parado, que não pensa, numa casa escolhida. */
const alone = (at: (w: World, i: number) => boolean, set: (g: Genome) => void = () => {}): { w: World; c: Creature } => {
  const w = wet(new World(3)); w.spontaneous = false; const i = w.terrain.land.find((t) => at(w, t))!, g = new Float32Array(GENOME_LEN); g[G.size] = 0.5; set(g);
  return { w, c: w.spawn(g, (i % TW + 0.5) * TILE, (Math.floor(i / TW) + 0.5) * TILE, null, 1000) };
};
const dry = (w: World, i: number) => !w.now!.bank[i], bank = (w: World, i: number) => !!w.now!.bank[i] && !w.now!.fresh[i];
test('as contas da água: gasta-se parado, mais a correr, menos com cantil, e só se bebe à beira de água doce', () => {
  const spent = (set?: (g: Genome) => void) => { const { w, c } = alone(dry, set); run(w, 10); return (1 - c.water) / 10; };
  near(spent(), LOSS); near(spent((g) => { g[G.flask] = 1; }), LOSS / (1 + STORE));
  // Com força no máximo gasta-se mais. O viés da saída `andar` é o último peso dela.
  near(spent((g) => { g[NG + NI * NH + NH] = 4; }), LOSS * (1 + RUN * Math.tanh(4) ** 2), LOSS / 5);
  const { w, c } = alone(bank); c.water = 0.5; run(w, 10); near(c.water, 0.5 + 10 * DRINK); run(w, 200); assert.equal(c.water, 1);
  // Quem nasce tem tanta sede como a mãe.
  c.water = 0.3; assert.equal(w.spawn(c.genome, c.x, c.y, c, 50).water, 0.3);
});
test('sem água perde-se saúde até morrer, e a morte é de sede', () => {
  const { w, c } = alone(dry); c.water = 0; run(w, 10); near(c.health, 1 - 10 * PARCH); w.year = { ...w.year }; run(w, Math.ceil(1 / PARCH)); assert.ok(!w.byId.has(c.id)); assert.equal(w.year.sede, 1); assert.equal(w.year['predação'], 0);
  const { w: v, c: d } = alone(dry); v.thirstNumb = true; run(v, 50); assert.equal(d.water, 1);
});
test('o rio atrasa quem não nada, menos do que o mar, e quem nada anda ali como no mar', () => {
  const pace = (where: (w: World, i: number) => boolean, aqua: number) => { const { w, c } = alone(where, (g) => { g[G.aqua] = aqua; g[G.speed] = 0; g[NG + NI * NH + NH] = 4; }); run(w, 6); return c.v; };
  const river = (w: World, i: number) => w.now!.fresh[i] === 2 && [1, -1, TW, -TW].every((d) => w.now!.fresh[i + d] === 2); near(pace(river, 0) / pace(dry, 0), FORD, 1e-3); assert.ok(pace(river, 1) > pace(dry, 1));
});
test('a água doce sente-se à distância da vista, e a sede cresce com a falta dela', () => {
  const { w, c } = alone((w, i) => bank(w, i), (g) => { g[G.vision] = 1; }); c.water = 0.25; const b = w.inspect(c.id)!, [thirst, close, side, ahead] = b.inputs.slice(NI, NI + 4) as [number, number, number, number]; near(thirst, 0.75); assert.ok(close > 0.4 && close < 1); near(side * side + ahead * ahead, 1);
  assert.equal(b.inputs.length, NI + WETS); assert.equal(b.weights.length, (NI + WETS) * NH + (NH + 1) * NO); assert.deepEqual(decodeGenome(b.code!), c.genome); assert.ok(skill(w.creatures) >= 0);
});
test('no verão os rios levam menos, os lagos ficam, e com a chuva o sul seca primeiro', () => {
  const w = wet(new World(6)), spring = w.now!, count = (f: Uint8Array, k: number) => f.reduce((n, v) => n + (v === k ? 1 : 0), 0); assert.ok(w.trees.every((t) => !spring.fresh[Math.floor(t.y / TILE) * TW + Math.floor(t.x / TILE)]));
  w.spontaneous = false; while (w.season !== 1) run(w, SEASON); assert.ok(count(w.now!.fresh, 1) < count(spring.fresh, 1)); assert.equal(count(w.now!.fresh, 2), count(spring.fresh, 2)); assert.ok(driedUp(w.waters!, w.now!).dry > 0);
  for (const [k, f] of [[flowing(w.season, w.weather), w.now!.fresh]] as const) f.forEach((v, i) => { if (v === 1) assert.ok(w.waters!.flow[i]! * k >= SPRING); });
  const list = courses(w); assert.equal(list.length % 4, 0); assert.equal(list.filter((v, i) => i % 4 === 3 && v === 2).length, count(w.now!.fresh, 2));
  const south = (r: number) => { const v = new World(6); v.rain = r; v.irrigate(); let n = 0; v.now!.fresh.forEach((f, i) => { if (f === 1 && Math.floor(i / TW) > 40) n++; }); return n; }; assert.ok(south(RAIN) < south(0));
  assert.match(narrate({ tick: 0, type: 'rios secos', data: { parte: 62 } })!.text, /62%/); assert.match(narrate({ tick: YEAR, type: 'ano', data: { ano: 1, total: 5, nasceram: 3, fome: 1, velhice: 0, predacao: 0, sede: 4, espontaneos: 0, dominante: null, dominantes: 0, especies: 1, arvores: 50 } })!.text, /De sede morreram 4/);
});
for (const [name, more] of [['sozinha', () => {}], ['com todas as outras', (w: World) => { w.climate = { force: 0.6, years: 0, told: false, eras: 20 }; w.tropics(); w.rain = RAIN; w.warm(); w.scented(); w.hark(); w.speak(); w.ignite(); w.taint(); w.dawdle(); w.blend(); w.swash(); w.tuck(); w.weight = w.breath = w.breathMutates = w.wings = w.wingsMutate = w.armour = w.armourMutates = w.minds = w.mindsMutate = true; w.deceive(); }]] as const) test(`a regra guarda-se, e guardar ou observar a meio não muda o futuro: ${name}`, () => {
  const other = name !== 'sozinha', first = new World(11, true, other ? 2 : false, other); more(first); const a = run(wet(first), 5 * SEASON + DAY), b = World.load(JSON.parse(print(a))); assert.ok(b.rivers && b.flaskMutates); assert.equal(b.extras, other ? a.extras : WET); assert.equal(b.extras & WET, WET); assert.ok(a.creatures.length > 20);
  assert.deepEqual(b.now, a.now); assert.ok(a.creatures.some((c) => c.water < 1)); const told: string[][] = [[], []];
  for (let i = 0; i < SEASON + 2 * DAY; i++) { a.step(); b.step(); [a, b].forEach((w, k) => { for (const e of w.events) told[k]!.push(JSON.stringify(e)); w.events.length = 0; }); if (i % 50 === 0) { for (const c of b.creatures.slice(0, 5)) b.inspect(c.id); encodeFrame(b); courses(b); skill(b.creatures); } }
  assert.equal(print(b), print(a)); assert.deepEqual(told[1], told[0]); assert.ok(a.creatures.some((c) => c.genome[G.flask]! > 0)); assert.equal(encodeFrame(a).length, 12 + a.creatures.length * BODY + a.nf * 6);
});
test('passaportes e duelos: cada ilha recebe os sentidos que tem', () => {
  const w = run(wet(new World(9)), 300), g = w.creatures[0]!.genome, send = (v: World, x: Genome) => v.apply({ type: 'arrive', species: 'Musa peregrina', from: 'madeira', genome: encodeGenome(x) });
  const plain = run(new World(9), 300); assert.ok(send(plain, g)); assert.deepEqual(plain.creatures.at(-1)!.genome, fit(g, 0)); run(plain, 50);
  for (const x of [g, randomGenome(new Rng(2)), widen(g)]) { assert.ok(send(w, x)); assert.equal(extrasOf(w.creatures.at(-1)!.genome), WET); same(grows(x) ? narrow(x)! : x, w.creatures.at(-1)!.genome); } run(w, 50);
  const go = () => duel([g], [randomGenome(new Rng(3))], 77, 5, 0.1, undefined, (v) => { v.irrigate(); }); assert.deepEqual(go(), go());
});
test('no mar gasta menos água quem está feito para ele', () => {
  const spent = (aqua: number, salt: number) => { const w = new World(3, false); w.spontaneous = false; w.irrigate(); w.spawn(randomGenome(new Rng(2)), 600, 600, null, 100); const c = w.creatures[0]!; w.now!.bank.fill(0); c.water = 0.5; w['drink'](c, 0, false, salt * aqua); return 0.5 - c.water; };
  assert.ok(spent(1, 0) > 0); assert.equal(spent(1, 1), 0); assert.ok(Math.abs(spent(0.5, 1) - spent(0.5, 0) / 2) < 1e-9);
});
test('a lista de sentidos lê-se como se escreveu, também quando são mais do que cabia na soma de antes', () => {
  const plain = randomGenome(new Rng(5), true); for (const m of [1, 5, 2 ** 22, 2 ** 23 - 1, 2 ** 23, 2 ** 23 + 1, 2 ** 24 - 1, 2 ** 24, 2 ** 26 + 12345, 2 ** 29 - 1]) { const g = fit(plain, m); assert.equal(extrasOf(g), m); assert.equal(neuronsOf(g), neuronsOf(plain)); same(fit(g, 0), plain); }
  assert.equal(fit(plain, 5).at(-1), 2 ** 23 + 5);
});
test('onde se bebe do mar, quem está feito para ele enche a reserva, quem nada a meio não bebe nada, e isso guarda-se com a ilha', () => {
  const at = (aqua: number, salty: boolean) => { const w = wet(new World(3)); w.spontaneous = false; w.salty = salty; const i = w.terrain.shallow.find((t) => !w.now!.bank[t] && w.terrain.elevation[t]! < SEA - 0.02)!, g = new Float32Array(GENOME_LEN); g[G.size] = 0.5; g[G.aqua] = aqua; const c = w.spawn(g, (i % TW + 0.5) * TILE, (Math.floor(i / TW) + 0.5) * TILE, null, 1000); c.water = 0.1; run(w, 200); return { w, water: c.water }; };
  assert.ok(at(1, false).water <= 0.1); assert.equal(at(1, true).water, 1); assert.ok(Math.abs(at(0.75, true).water - 0.5) < 0.01); assert.ok(at(0.5, true).water < 0.1); assert.equal(at(0.5, true).water, at(0.5, false).water);
  const { w } = at(1, true); assert.equal(World.load(JSON.parse(JSON.stringify(w.save()))).salty, true); assert.ok(!('salty' in at(1, false).w.save()));
});
