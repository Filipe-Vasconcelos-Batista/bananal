import assert from 'node:assert/strict';
import { test } from 'node:test';
import { arrival, fate } from '../src/engine/atonce.ts';
import { BANANA, DAY, MEAT, TILE, TW } from '../src/engine/config.ts';
import { G, GENOME_LEN, NO } from '../src/engine/genome.ts';
import { narrate } from '../src/chronicle.ts';
import { NEWCOMERS } from '../src/newcomers.ts';
import { World } from '../src/engine/world.ts';
import { ROOM } from '../src/engine/burrows.ts';

const go = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } return w; };
const print = (w: World) => JSON.stringify(w.save());
/** Um mundo com quase todas as regras em que se disputa alguma coisa. */
const rich = (seed: number, rule = true) => {
  const w = new World(seed, true, 2); w.irrigate(); w.acquaint(); w.choose(); w.pasture(); w.band(); w.darken(); w.deepen(); w.leaf(); w.burrow(); w.lurk(); w.mark(); w.infest(); w.hive(); w.gale(); w.hoard(); w.warm(); w.flaunt(); w.overgrow(); w.manure(); w.hark(); w.speak(); w.tuck(); w.teach();
  w.attacks = w.attacksMutate = w.wings = w.wingsMutate = w.care = w.careMutates = w.parasites = true; if (rule) w.unison(); return w;
};
/** Um sítio seco e vazio, com quem lá se puser. Ninguém pensa: fazem o que se lhes disser. */
function table(rule = true) {
  const w = new World(3, false); w.spontaneous = false; w.creatures = []; w.trees = []; w.nf = 0; if (rule) w.unison(); w.sense = () => { /* fica com o que se decidiu */ };
  const e = w.terrain.elevation, at = e.findIndex((_, i) => i % TW > 10 && i % TW < TW - 10 && i > TW * 10 && [-8, -4, 0, 4, 8].every((d) => [-4, 0, 4].every((y) => (e[i + d + y * TW] ?? 0) > w.sea))), x = (at % TW + 0.5) * TILE, y = (Math.floor(at / TW) + 0.5) * TILE;
  const put = (dx: number, o: { walk?: number; turn?: number; bite?: boolean; diet?: number; size?: number; v?: number } = {}) => {
    const g = new Float32Array(GENOME_LEN); g[G.size] = o.size ?? 0.5; g[G.speed] = 0.5; g[G.diet] = o.diet ?? 0.2; const c = w.spawn(g, x + dx, y, null, 60); c.x = x + dx; c.a = o.turn ?? 0; c.v = o.v ?? 0; c.energy = c.emax / 2; c.cooldown = 1e6; c.genome[G.size] = g[G.size]!;
    // O cérebro só tem as constantes: anda e morde sempre da mesma maneira, sinta o que sentir.
    const base = GENOME_LEN - 7 * 11; for (const [k, v] of [[0, o.walk ?? -1], [2, o.bite ? 1 : -1]] as const) { c.genome[base + k * 11 + 10] = v * 3; c.out[k] = Math.tanh(v * 3); } return c;
  };
  return { w, put, x, y, step: () => { w.tick++; w['index'](); if (w.atOnce) w.atOnce.instant(w); else for (const c of [...w.creatures]) if (c.health > 0) w['live'](c); } };
}

test('chega primeiro quem tem menos caminho para a velocidade que leva', () => {
  assert.equal(arrival(-3, 0), 0); assert.equal(arrival(0, 2), 0); assert.ok(arrival(3, 2) < arrival(3, 1)); assert.ok(arrival(1, 1) < arrival(3, 2)); assert.ok(Number.isFinite(arrival(1, 0)));
  const v = Array.from({ length: 4000 }, (_, i) => fate(9, i, 100, 0)); assert.ok(Math.abs(v.reduce((a, b) => a + b, 0) / v.length - 0.5) < 0.02); assert.ok(v.every((x) => x >= 0 && x < 1)); assert.equal(fate(9, 5, 100, 0), v[5]); assert.notEqual(fate(9, 5, 101, 0), v[5]);
});

test('a mesma fruta é de quem lá chega primeiro, venha onde vier na lista', () => {
  for (const slowFirst of [true, false]) {
    const { w, put, x, y, step } = table(), a = put(-16.6, { walk: 1, v: slowFirst ? 0.7 : 1.4 }), b = put(16.6, { walk: 1, turn: Math.PI, v: slowFirst ? 1.4 : 0.7 }), had = [a.energy, b.energy];
    const reach = a.r + 5; a.x = x - reach - 0.3; b.x = x + reach + 0.3; w.addFood(BANANA, x, y, 0, w.tick - 900); step(); assert.equal(w.fk[0], 0); assert.equal(w.atOnce!.met.all, 1); assert.equal(w.atOnce!.met.ties, 0);
    const [quick, slow] = slowFirst ? [b, a] : [a, b]; assert.equal(quick.eaten, 1); assert.equal(slow.eaten, 0); assert.ok(quick.energy > had[0]! && slow.energy < had[1]!);
  }
  // Sem a regra, é sempre do primeiro da lista, por muito devagar que ande.
  const { w, put, x, y, step } = table(false), a = put(0, { walk: 1, v: 0.7 }), b = put(0, { walk: 1, turn: Math.PI, v: 1.4 }); a.x = x - a.r - 5.3; b.x = x + a.r + 5.3; w.addFood(BANANA, x, y, 0, w.tick - 900); step(); assert.deepEqual([a.eaten, b.eaten], [1, 0]);
});

test('quem já lá estava ganha a quem vem a correr, e num empate certo reparte-se sem fazer nem perder comida', () => {
  const t = table(), here = t.put(0), runner = t.put(0, { walk: 1, turn: Math.PI, v: 1.4 }); runner.x = t.x + runner.r + 5.1; here.x = t.x - 4; t.w.addFood(BANANA, t.x, t.y, 0, t.w.tick - 900); t.step(); assert.deepEqual([here.eaten, runner.eaten], [1, 0]);
  const gained = (n: number) => { const u = table(), all = Array.from({ length: n }, (_, i) => u.put(i * 3 - 3)), had = all.map((c) => c.energy); u.w.addFood(MEAT, u.x, u.y, 12, u.w.tick); u.step(); const idle = table(), alone = idle.put(0), e = alone.energy; idle.step(); assert.equal(u.w.fk[0], 0); return all.map((c, i) => c.energy - had[i]! + (e - alone.energy)); };
  const one = gained(1)[0]!, three = gained(3); assert.ok(one > 0); for (const v of three) assert.ok(Math.abs(v - one / 3) < 1e-6, `${v} ${one}`);
  // Com barriga, o que não coube a um fica no chão.
  const s = table(); s.w.satiate(); const [a, b] = [s.put(-3), s.put(3)]; a!.belly.room[0] = a!.holds * 0.96; s.w.addFood(MEAT, s.x, s.y, 200, s.w.tick); s.step(); assert.equal(s.w.fk[0], MEAT); assert.ok(s.w.fl[0]! > 0.4 && s.w.fl[0]! < 1); assert.ok(b!.belly.room[2] > a!.belly.room[2]);
});

test('dois que se mordem mordem-se os dois, e podem morrer os dois', () => {
  const duel = (rule: boolean, health: number) => { const t = table(rule), a = t.put(-10, { bite: true, diet: 1 }), b = t.put(10, { bite: true, diet: 1, turn: Math.PI }); a.x = t.x - a.r; b.x = t.x + b.r; a.health = b.health = health; t.step(); return { a, b, w: t.w }; };
  const { a, b } = duel(true, 1); assert.ok(a.health < 1); assert.equal(a.health, b.health); assert.deepEqual([a.attacker, b.attacker], [b.id, a.id]);
  const last = duel(true, 0.001); assert.ok(last.a.health <= 0 && last.b.health <= 0); assert.deepEqual([last.a.kills, last.b.kills], [1, 1]);
  const turns = duel(false, 0.001); assert.ok(turns.a.health > 0 && turns.b.health <= 0);
  // Três na mesma presa: a morte é só de um, e nem sempre do mesmo.
  const who = new Set<number>(); for (let i = 0; i < 40; i++) { const t = table(), prey = t.put(0), pack = [0, 1, 2].map((k) => { const c = t.put(0, { bite: true, diet: 1, turn: k * 2 }); c.x = t.x - Math.cos(k * 2) * (c.r + 5); c.y = t.y - Math.sin(k * 2) * (c.r + 5); return c; }); prey.health = 0.001; t.w.rng.next(); for (let k = 0; k < i; k++) t.w.rng.next(); t.step(); const won = pack.map((c) => c.kills); assert.equal(won.reduce((x, y) => x + y, 0), 1); who.add(won.indexOf(1)); }
  assert.equal(who.size, 3);
});

test('os lugares da toca são de quem chega primeiro, e nunca cabem mais do que os que há', () => {
  const t = table(); t.w.burrow(); const h = { id: 1, at: Math.floor(t.y / TILE) * TW + Math.floor(t.x / TILE), x: t.x, y: t.y, born: 0, used: 0, n: 0 }; t.w.burrows!.holes.push(h); t.w['holeAt'].set(h.at, h);
  const all = Array.from({ length: ROOM + 2 }, () => t.put(1, { size: 0 })); t.step(); assert.equal(h.n, ROOM); assert.equal(all.filter((c) => c.den).length, ROOM); t.step(); assert.equal(h.n, ROOM);
});

test('o leite reparte-se pelas crias, e tanto faz qual nasceu primeiro', () => {
  const t = table(); t.w.care = true; const m = t.put(0); m.genome[G.care] = 1; m.energy = m.emax * 0.5; const kids = [0, 1, 2].map(() => { const k = t.put(5); k.parent = m.id; k.energy = k.emax * 0.5 - 0.001; return k; }); t.step(); assert.equal(kids[0]!.got, t.w.tick); assert.ok(kids.every((k) => k.energy === kids[0]!.energy)); assert.ok(m.energy > 0);
});

/** O que cada um tem de seu depois de um instante. */
const state = (w: World) => new Map(w.creatures.map((c) => [c.id, [c.x, c.y, c.a, c.v, c.energy, c.health, c.water, c.temp, c.mites, c.eaten, c.kills, c.den, c.busy, c.dose, c.held, c.attacker, c.tired, c.lung, ...c.out, ...c.memory.views, ...c.hunch, ...c.haul, ...c.tubers, ...c.menu, ...c.fodder]]));
/** O maior desvio entre viver com a lista direita e com ela ao contrário, num só instante. */
function upside(w: World): number {
  const s = print(w), [a, b] = [World.load(JSON.parse(s)), World.load(JSON.parse(s))]; for (const x of [a, b]) { x.care = x.parasites = x.flora = true; x.spontaneous = false; for (const c of x.creatures) c.cooldown = 1e6; } b.creatures.reverse(); a.step(); b.step();
  const p = state(a), q = state(b); let worst = 0; assert.equal(p.size, q.size); for (const [id, v] of p) v.forEach((x, i) => { worst = Math.max(worst, Math.abs(x - q.get(id)![i]!)); }); return worst;
}
test('com a regra, a ordem da lista não conta para nada, com quase todas as regras ligadas', () => {
  const w = rich(21); let bites = 0; for (let k = 0; k < 60; k++) { go(w, 61); assert.ok(upside(w) < 1e-6, `instante ${w.tick}: ${upside(w)}`); bites += w.creatures.filter((c) => c.attacker).length; }
  assert.ok(w.atOnce!.met.all > 5, `${w.atOnce!.met.all} disputas`); assert.ok(bites > 0); const old = rich(21, false); let moved = 0; for (let k = 0; k < 20; k++) { go(old, 61); if (upside(old) > 1e-3) moved++; } assert.ok(moved > 5, `${moved}`);
});

test('a primeira fase só escreve no que é de cada um, não gasta a sorte da ilha, e tanto faz a ordem', () => {
  const was = print(go(rich(22), 2 * DAY)), look = (back: boolean) => {
    const w = World.load(JSON.parse(was)); w.care = w.parasites = w.flora = true; w.tick++; const all = w.creatures, n = all.length; if (back) all.reverse(); w['index'](); while (w.atOnce!['outs'].length < n) w.atOnce!['outs'].push(new Float32Array(NO));
    // O que se aprende, a memória das cores e o cheiro que se lembra são de cada um, e ninguém os vê.
    const shared = () => { const s = w.save(); return JSON.stringify({ ...s, creatures: s.creatures.map(({ lore: _l, memory: _m, aroma: _a, ...c }) => c) }); }, had = shared(); w.atOnce!.decide(w, n); assert.equal(shared(), had);
    return new Map(all.flatMap((c, i) => c.health > 0 && !c.asleep && w.thinks(c) ? [[c.id, [...w.atOnce!['outs'][i]!]] as const] : []));
  }, a = look(false), b = look(true); assert.ok(a.size > 20); assert.equal(a.size, b.size); for (const [id, v] of a) v.forEach((x, k) => assert.ok(Math.abs(x - b.get(id)![k]!) < 1e-6));
});

test('o que se tira a mais por quererem todos ao mesmo tempo é quase nada', () => { const w = go(rich(23), 3 * DAY); assert.ok(w.atOnce!.met.over < 0.5, `${w.atOnce!.met.over}`); });

test('gravar e retomar a meio dá o mesmo que seguir, olhar não muda nada, e sem a regra nada se grava', () => {
  const w = go(rich(24), 1337), b = World.load(JSON.parse(print(w))); assert.ok(b.atOnce); for (const x of [w, b]) x.care = x.careMutates = x.parasites = x.flora = true; assert.equal(print(b), print(w));
  for (let i = 0; i < DAY; i++) { w.step(); b.step(); assert.deepEqual(b.events, w.events); w.events.length = b.events.length = 0; if (i % 50 === 0) { b.swayed(); b.portrait(b.creatures[0]?.species ?? 0); for (const c of b.creatures.slice(0, 5)) b.inspect(c.id); } } assert.equal(print(b), print(w));
  assert.doesNotMatch(print(go(new World(12), 300)), /atOnce/); assert.ok(!Object.hasOwn(NEWCOMERS, 'juntos'));
  const told = (juntos: number) => narrate({ tick: 0, type: 'princípio', data: { juntos } })!.text; assert.match(told(1), /ao mesmo tempo/); assert.doesNotMatch(told(0), /ao mesmo tempo/);
});
