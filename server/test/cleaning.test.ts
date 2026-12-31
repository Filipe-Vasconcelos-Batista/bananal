import assert from 'node:assert/strict';
import { test } from 'node:test';
import { narrate } from '../src/chronicle.ts';
import { AJAR, BLOOD, cleaningStats, CLEANERS, ITCH, noCleaning, skin } from '../src/engine/cleaning.ts';
import { DAY, SEA, SEASON, TW, YEAR } from '../src/engine/config.ts';
import { EXTRA } from '../src/engine/extra.ts';
import { G, GENOME_LEN, NG, NH, NI, OUTPUTS } from '../src/engine/genome.ts';
import { RAIN } from '../src/engine/rain.ts';
import { World, type Creature } from '../src/engine/world.ts';
import { BODY, encodeFrame, MITES_AT } from '../src/frame.ts';

const run = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } return w; };
const print = (w: World) => JSON.stringify(w.save()), near = (a: number, b: number, e = 1e-6) => assert.ok(Math.abs(a - b) <= e, `${a} e ${b}`);
const bias = (o: string) => NG + NI * NH + OUTPUTS.indexOf(o as never) * (NH + 1) + NH;
/** Uma ilha vazia com carraças, e quem lá se puser, parado em terra. `mouth` é a força da boca: −3 fechada, 0 entreaberta, 3 a morder. */
function field(numb = false): { w: World; put: (size: number, mouth?: number, dx?: number, a?: number) => Creature } {
  const w = new World(3, false); w.infest(numb); w.spontaneous = false; w.trees = []; const e = w.terrain.elevation, i = e.findIndex((_, k) => k > TW * 5 && [-2, -1, 0, 1, 2].every((dy) => [-2, -1, 0, 1, 2, 3].every((dx) => e[k + dy * TW + dx]! > SEA + 0.03)));
  return { w, put: (size, mouth = -3, dx = 0, a = 0) => { const g = new Float32Array(GENOME_LEN); g[G.size] = size; g[bias('andar')] = g[bias('reproduzir')] = -3; g[bias('morder')] = mouth; const c = w.spawn(g, (i % TW + 0.5) * 20 + dx, (Math.floor(i / TW) + 0.5) * 20, null, 1000); c.a = a; return c; } };
}

test('sem a regra não há nada dela, e ligá-la não gasta a sorte da ilha', () => {
  const w = run(new World(12), 2000); assert.doesNotMatch(print(w), /"cleaning"|"mites"|"gleaned"/); assert.equal(w.inspect(w.creatures[0]!.id)!.cleaning, null); assert.equal(encodeFrame(w)[12 + MITES_AT], 0); assert.deepEqual(cleaningStats(null), { entreCores: null, limpeza: null });
  const a = new World(12), b = new World(12); b.infest(); assert.deepEqual(a.rng.s, b.rng.s); assert.deepEqual(a.save().food, b.save().food); assert.equal(b.extras, 3 * 2 ** EXTRA.findIndex((e) => e.name === 'carraças: minhas'));
});
test('as carraças juntam-se aos poucos, mais a quem tem companhia, e quem as leva paga por elas', () => {
  const alone = field(), c = alone.put(0.5); run(alone.w, DAY); assert.ok(c.mites > 0.1 && c.mites < 0.7, `${c.mites}`);
  const pair = field(), d = pair.put(0.5); pair.put(0.5, -3, 15); run(pair.w, DAY); assert.ok(d.mites > c.mites * 1.2);
  const big = field().put(0.9), cost = (load: number) => { const { w, put } = field(), x = put(0.9); x.mites = load; x.energy = 100; run(w, 1); return 100 - x.energy; }; const more = cost(1) - cost(0); assert.ok(more > ITCH * big.upkeep / 2 && more < ITCH * big.upkeep);
  const all = field(), e = all.put(0.5); e.mites = 1; run(all.w, 1); assert.ok(e.mites < 1);
});
test('quem é bem mais pequeno, encostado e de boca entreaberta, limpa; de boca aberta morde, e de boca fechada nada', () => {
  const meet = (mouth: number, size = 0.1, a = 0, numb = false) => { const { w, put } = field(numb), c = put(size, mouth, 0, a), o = put(0.9, -3, 14); c.energy = c.emax / 2; o.mites = 0.8; const was = c.energy; run(w, 3); return { w, c, o, ate: c.gleaned[0], gained: c.energy - was }; };
  const ok = meet(0); assert.ok(ok.ate > 0 && ok.gained > 0 && ok.o.mites < 0.8 && ok.o.health === 1); assert.equal(ok.o.groomed![0], ok.c.id); assert.ok(ok.w.inspect(ok.c.id)!.cleaning!.picking); assert.equal(ok.w.inspect(ok.o.id)!.cleaning!.by!.id, ok.c.id); assert.ok(encodeFrame(ok.w)[12 + MITES_AT]! > 127); assert.ok(encodeFrame(ok.w)[12 + BODY + MITES_AT]! < 128);
  const lost = 0.8 - ok.o.mites, given = ok.ate / (BLOOD * skin(ok.o.r)); near(lost, given, 0.003); assert.ok(given > 0.01, 'o que um ganha é o que o outro larga');
  const bite = meet(3); assert.equal(bite.ate, 0); assert.equal(bite.o.attacker, bite.c.id); assert.equal(meet(-3).ate, 0); assert.ok(Math.tanh(-3) < AJAR); assert.equal(meet(0, 0.85).ate, 0, 'quase do mesmo tamanho'); assert.equal(meet(0, 0.1, Math.PI).ate, 0, 'de costas');
  const numb = meet(0, 0.1, 0, true); assert.ok(numb.ate > 0 && numb.o.mites < 0.8); assert.ok(numb.w.itch(numb.o) > 0.79, 'no controlo, as que comeram continuam a pesar'); const { w, put } = field(), alone = put(0.1, 0); alone.mites = 1; alone.energy = 30; run(w, 5); assert.equal(alone.gleaned[0], 0, 'ninguém se limpa a si próprio');
});
test('a energia das carraças saiu toda dos corpos', () => {
  const w = new World(21); w.infest(); let paid = 0, eaten = 0; const pay = w['infested'].bind(w); w['infested'] = (...a: Parameters<typeof pay>) => { const e = a[0].energy; pay(...a); paid += e - a[0].energy; }; w.tidied = (_c, _o, gain) => { eaten += gain; }; run(w, YEAR);
  const left = w.creatures.reduce((s, c) => s + c.mites * BLOOD * skin(c.r), 0); assert.ok(eaten > 0, 'ninguém limpou'); assert.ok(eaten + left < paid, `${eaten} + ${left} e ${paid}`); near(w.cleaning!.last![1], eaten, 1e-6); assert.ok(w.cleaning!.last![0] <= w.cleaning!.last![1] && w.cleaning!.last![1] <= w.cleaning!.last![2]);
});
for (const [name, tide] of [['com todas as outras e o mar a mexer', true], ['com todas as outras e a terra a mudar', false]] as const) test(`guardar ou observar a meio não muda o futuro: ${name}`, () => {
  const w = new World(11, true, 2, tide); w.climate = { force: 0.6, years: 0, told: false, eras: 20 }; w.tropics(); w.rain = RAIN; w.weight = w.slips = w.breath = w.breathMutates = w.wings = w.wingsMutate = w.armour = w.armourMutates = w.attacks = w.attacksMutate = w.minds = w.mindsMutate = true; w.float(); w.deceive(); w.hive(); if (tide) w.irrigate(); else w.kindle(SEASON + 300); w.acquaint(); w.choose(); w.pasture(); w.band(); w.darken(); w.deepen(); w.leaf(); w.burrow(); w.mark(); w.infest(); w.swallow(); w.gale(); w.teach(); w.spring(); w.hoard(); w.level(); w.thrift(); w.nourish(); w.satiate(); w.crowd(); w.warm(); w.scented(); w.hark(); w.speak(); w.ignite(); w.taint(); w.dawdle(); w.blend(); w.swash(); w.tuck(); w.skim(); w.rear();
  // Com o mar a mexer não há vulcões, e sem eles não há ar na água.
  if (!tide) { w.crack(); w.aerate(); } assert.equal(w.extras, tide ? EXTRA.reduce((m, e, k) => /^ar na água|quem me gerou|morde-me a cria|conhecido/.test(e.name) ? m : m + 2 ** k, 0) : EXTRA.reduce((m, e, k) => /quem me gerou|morde-me a cria|conhecido/.test(e.name) ? m : m + 2 ** k, 0)); const a = run(w, SEASON - 507), b = World.load(JSON.parse(print(a))); assert.equal(print(b), print(a)); assert.ok(a.creatures.some((c) => c.mites > 0));
  for (let i = 0; i < SEASON; i++) { a.step(); b.step(); assert.deepEqual(b.events, a.events); a.events.length = b.events.length = 0; if (i % 50 === 0) { encodeFrame(b); for (const c of b.creatures.slice(0, 5)) b.inspect(c.id); } }
  assert.equal(print(b), print(a));
});
test('sozinha também se guarda a meio, e a primeira espécie que vive de limpar é notícia uma só vez', () => {
  const a = new World(11); a.infest(); run(a, YEAR - 300); const b = World.load(JSON.parse(print(a))); for (let i = 0; i < 2000; i++) { a.step(); b.step(); a.events.length = b.events.length = 0; } assert.equal(print(b), print(a)); assert.ok(a.cleaning!.last);
  const { w, put } = field(), all = Array.from({ length: CLEANERS }, () => put(0.2)), s = w.species.get(all[0]!.species)!; for (const c of all) c.species = s.id; s.count = CLEANERS; s.recognised = true; const news: string[] = [];
  for (let i = 0; i < 14 * DAY; i++) { for (const c of w.creatures) { c.energy = c.emax; c.born = w.tick; c.gleaned = [40, 100]; } w.step(); for (const e of w.events) if (e.type === 'limpadores') news.push(narrate(e)!.text); w.events.length = 0; }
  assert.equal(news.length, 1); assert.match(news[0]!, /40%/); assert.deepEqual(cleaningStats({ ...noCleaning(), last: [30, 60, 600] }), { entreCores: 50, limpeza: 10 });
});
