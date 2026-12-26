import assert from 'node:assert/strict';
import { test } from 'node:test';
import { narrate } from '../src/chronicle.ts';
import { COVER, SURPRISE, TOLL } from '../src/engine/ambush.ts';
import { FITS, middle, type Hole } from '../src/engine/burrows.ts';
import { BANANA, SEASON, TW } from '../src/engine/config.ts';
import { G, GENOME_LEN, NG, NH, NI, OUTPUTS } from '../src/engine/genome.ts';
import { World, type Creature } from '../src/engine/world.ts';
import { encodeFrame, encodeLunges } from '../src/frame.ts';

const print = (w: World) => JSON.stringify(w.save()), near = (a: number, b: number, e = 1e-6) => assert.ok(Math.abs(a - b) <= e, `${a} e ${b}`);
const bias = (o: string) => NG + NI * NH + OUTPUTS.indexOf(o as never) * (NH + 1) + NH;
type Body = { size?: number; diet?: number; bite?: boolean; hue?: number };
/** Um caçador pequeno parado no meio de uma toca, virado para leste, e quem se lhe puser à porta. `rule` é «não», a regra, ou a regra sem fazer mal. */
function lair(rule: 'sem' | 'morde' | 'inofensiva' = 'morde', o: Body = {}) {
  const w = new World(3, false); w.burrow(); if (rule !== 'sem') w.lurk(rule === 'inofensiva'); w.spontaneous = false; w.trees = []; w.nf = 0;
  const { roots } = w.burrows!, at = roots.findIndex((_, i) => [-2, -1, 0, 1, 2].every((dy) => [-2, -1, 0, 1, 2].every((dx) => roots[i + dy * TW + dx]! > 0.4))), { x, y } = middle(at);
  const h: Hole = { id: w.burrows!.next++, at, x, y, born: 0, used: 0, n: 0 }; w.burrows!.holes.push(h); w['holeAt'].set(at, h);
  const put = (b: Body, dx = 0, a = 0): Creature => { const g = new Float32Array(GENOME_LEN); g[G.size] = b.size ?? 0.3; g[G.diet] = b.diet ?? 0; g[G.hue] = b.hue ?? 0; g[G.vision] = g[G.fov] = 1; g[bias('andar')] = -3; g[bias('morder')] = b.bite ? 3 : -3; g[bias('reproduzir')] = -3; const c = w.spawn(g, x + dx, y, null, 1000); c.a = a; c.out[0] = -1; c.out[2] = b.bite ? 1 : -1; return c; };
  /** Um instante só para este bicho: não pensa, para a boca ficar como se quer. */
  const live = (c: Creature) => { w.tick += (w.tick + c.id) % 2 ? 2 : 1; w['index'](); w['live'](c); }, wait = (n: number) => { w.tick += n; };
  const c = put({ diet: 1, bite: false, ...o }); live(c); assert.equal(c.den, h.id); c.genome[bias('morder')] = 3; c.out[2] = 1;
  return { w, h, c, put, live, wait };
}
/** A dentada que `c` dava a `o` cá fora, sem regra nenhuma. */
const plain = (c: Creature, o: Creature) => 0.06 * (c.r / o.r) ** 1.5;
/** Um passante grande encostado à toca, que não cabe nela. */
const BIG = { size: 0.6 }, DOOR = 16;

test('de dentro de uma toca morde-se quem passa, e sem a regra não', () => {
  for (const [rule, hurt] of [['sem', false], ['morde', true], ['inofensiva', false]] as const) { const { c, put, live, wait } = lair(rule), o = put(BIG, DOOR); assert.ok(o.r > FITS); wait(COVER); live(c); assert.equal(o.health < 1, hurt, rule); assert.equal(o.attacker === c.id, rule !== 'sem', rule); assert.equal(c.bared > 0, rule !== 'sem', rule); }
  // De boca fechada, longe, ou de costas, não acontece nada.
  const shut = lair(), a = shut.put(BIG, DOOR); shut.c.out[2] = -1; shut.wait(COVER); shut.live(shut.c); assert.equal(a.health, 1); assert.equal(shut.c.bared, 0);
  const far = lair(), b = far.put(BIG, 30); far.wait(COVER); far.live(far.c); assert.equal(b.health, 1); const back = lair(), d = back.put(BIG, -DOOR); back.wait(COVER); back.live(back.c); assert.equal(d.health, 1);
});
test('só a primeira dentada surpreende, e só quem não sabia que ele lá estava', () => {
  const { c, put, live, wait } = lair(), o = put(BIG, DOOR), bite = () => { const had = o.health; live(c); const lost = had - o.health; o.health = 1; return lost / plain(c, o); };
  // Acabou de entrar: ainda não surpreende ninguém.
  near(bite(), 1, 1e-3); near(bite(), 1, 1e-3); wait(COVER); near(bite(), SURPRISE, 1e-3); near(bite(), 1, 1e-3); wait(COVER - 10); near(bite(), 1, 1e-3); wait(COVER); near(bite(), SURPRISE, 1e-3);
  // Quem acabou de sair da toca sabe quem lá ficou.
  const l = lair(), p = l.put({}, 0); l.live(p); assert.equal(p.den, l.h.id); l.wait(COVER); p.x = l.h.x + 23; l.live(p); assert.equal(p.den, 0); p.x = l.c.x + l.c.r + p.r; l.w['index'](); const had = p.health; l.w['live'](l.c); near((had - p.health) / plain(l.c, p), 1, 1e-3);
});
test('quem ataca fica à vista e ao alcance de todos durante dois segundos, e depois volta a esconder-se', () => {
  const { w, c, put, live, wait } = lair(), o = put({ ...BIG, diet: 1, bite: true }, DOOR, Math.PI), sees = () => w.inspect(o.id)!.inputs[11]! > 0;
  wait(COVER); assert.ok(!sees()); live(o); assert.equal(c.health, 1); assert.deepEqual(encodeLunges(w), []); live(c); assert.ok(sees()); assert.ok(w.inspect(c.id)!.burrow!.bared); assert.deepEqual(encodeLunges(w), [c.id]); live(o); assert.ok(c.health < 1);
  c.out[2] = -1; const left = c.health; wait(COVER + 1); assert.ok(!sees()); live(o); assert.equal(c.health, left); assert.deepEqual(encodeLunges(w), []); assert.ok(!w.inspect(c.id)!.burrow!.bared);
});
test('esperar paga-se, e da toca não se come nem se tem crias com quem está fora', () => {
  const { w, h, c, put, live, wait } = lair(); wait(COVER); const e = c.energy; live(c); const open = e - c.energy; c.out[2] = -1; c.genome[bias('morder')] = -3; const f = c.energy; live(c); assert.ok(open > f - c.energy && f - c.energy > 0);
  c.energy = c.emax / 2; w.addFood(BANANA, h.x, h.y, 0, w.tick - 900); live(c); assert.equal(c.eaten, 0);
  const o = put(BIG, DOOR); o.species = c.species; c.out[2] = 1; c.genome[bias('morder')] = 3; let met: unknown = 0; w.wed = (_, m) => { met = m; }; c.energy = c.emax; c.cooldown = 0; c.out[3] = 1; c.genome[bias('reproduzir')] = 3; live(c); assert.equal(met, null); assert.ok(o.health < 1);
  // Uma doença também não passa a boca da toca.
  const l = lair(), p = l.put(BIG, DOOR); l.c.plague = 1; l.c.heals = 1e9; let exposed = 0; l.w['expose'] = () => { exposed++; }; l.wait(COVER); l.live(l.c); assert.ok(p.health < 1); assert.equal(exposed, 0);
});
test('a primeira emboscada que matou é notícia, e só se foi mesmo ela', () => {
  const kill = (l: ReturnType<typeof lair>, o: Creature, n = 200) => { for (let i = 0; i < n && o.health > 0; i++) l.live(l.c); return l.w.events.filter((e) => e.type === 'emboscada'); };
  const one = lair(), o = one.put(BIG, DOOR); one.wait(COVER); const [e, ...more] = kill(one, o); assert.ok(e); assert.equal(more.length, 0); assert.equal(e.data.id, one.c.id); assert.ok(one.w.ambush!.told); assert.equal(one.c.kills, 1); assert.match(narrate(e)!.text, /escondido numa toca.*maior do que ele.*até o matar/);
  const next = one.put(BIG, DOOR); one.w.creatures.splice(one.w.creatures.indexOf(o), 1); one.wait(COVER); assert.equal(kill(one, next).length, 1); assert.ok(next.health <= 0);
  // Não conta: quem já vinha a morrer, quem não foi apanhado de surpresa, e uma cria sua.
  const hurt = lair(), a = hurt.put(BIG, DOOR); a.health = TOLL / 2; hurt.wait(COVER); assert.equal(kill(hurt, a).length, 0); assert.ok(a.health <= 0 && !hurt.w.ambush!.told);
  const seen = lair(), b = seen.put(BIG, DOOR); assert.equal(kill(seen, b).length, 0); assert.ok(b.health <= 0);
  const kin = lair(), d = kin.put(BIG, DOOR); d.parent = kin.c.id; kin.wait(COVER); assert.equal(kill(kin, d).length, 0); assert.ok(d.health <= 0);
});
test('sem a regra não fica rasto, e ligá-la não gasta a sorte da ilha', () => {
  const w = new World(12); w.burrow(); for (let i = 0; i < 3000; i++) { w.step(); w.events.length = 0; } assert.doesNotMatch(print(w), /"ambush"|"bared"|"ready"|"toll"/); assert.ok(w.creatures.every((c) => !c.bared && !c.ready && !c.toll[0])); assert.deepEqual(encodeLunges(w), []);
  const a = new World(12), b = new World(12); a.burrow(); b.lurk(); assert.ok(b.burrows); assert.deepEqual(a.rng.s, b.rng.s); assert.equal(a.extras, b.extras);
  const told = (emboscada: number) => narrate({ tick: 0, type: 'princípio', data: { emboscada } })!.text; assert.match(told(1), /morder quem passar à porta/); assert.doesNotMatch(told(0), /porta/);
});
test('guardar ou observar a meio não muda o futuro, nem a meio de uma emboscada', () => {
  const w = new World(8, true, 2); w.weight = true; w.attacks = w.attacksMutate = true; w.acquaint(); w.band(); w.burrow(); w.lurk();
  // Todos nascem com garras e pequenos, para haver tocas e quem lá caiba.
  const spawn = w.spawn.bind(w); w.spawn = (g, x, y, p, ...r) => { if (!p) { g = g.slice(); g[G.dig] = 1; g[G.size] = 0.15; g[G.diet] = 0.7; } return spawn(g, x, y, p, ...r); };
  const go = (n: number) => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } }; go(SEASON); for (let i = 0; i < 3 * SEASON && !encodeLunges(w).length; i++) go(1); assert.ok(encodeLunges(w).length, 'alguém ataca de uma toca'); w.ambush!.told = false;
  const b = World.load(JSON.parse(print(w))); w.spawn = spawn; assert.deepEqual(b.ambush, w.ambush); assert.equal(print(b), print(w)); let struck = 0;
  for (let i = 0; i < 2500; i++) { w.step(); b.step(); assert.deepEqual(b.events, w.events); w.events.length = b.events.length = 0; struck += encodeLunges(w).length; if (i % 100 === 0) { for (const c of b.creatures.slice(0, 4)) b.inspect(c.id); encodeFrame(b); encodeLunges(b); } }
  assert.equal(print(b), print(w)); assert.ok(struck > 0);
});
