import assert from 'node:assert/strict';
import { test } from 'node:test';
import { narrate } from '../src/chronicle.ts';
import { World } from '../src/engine/world.ts';
import { asked, NEWCOMERS, welcome } from '../src/newcomers.ts';

const go = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } return w; }, print = (w: World) => JSON.stringify(w.save());
/** Uma ilha já viva. As árvores que crescem, e as que morrem à sombra, e as de inverno só chegam onde já se disputa a luz, a rijeza onde já há erva, as represas onde já há rios, o ar da água onde já há vulcões e vida no mar, e a lua onde já há marés. */
const old = (light = false, grass = false, water = false, sea = false, ebb = false, warm = false) => { const w = new World(11, true, 2); if (water) w.irrigate(); if (sea) { w.crack(); w.spring(); } if (ebb) w.swash(); if (warm) w.tropics(); if (light) w.crowd(); if (grass) w.pasture(); return World.load(JSON.parse(print(go(w, 600)))); };
test('só se junta à ilha que se pediu, e um nome errado dá logo erro', () => {
  assert.deepEqual(asked('grande: sabores, juba', 'grande'), ['sabores', 'juba']); assert.deepEqual(asked('grande:sabores', 'pequena'), []);
  for (const none of [undefined, '', 'sabores', 'grande:']) assert.deepEqual(asked(none, 'grande'), []);
  for (const bad of ['granizo', 'toString']) assert.throws(() => asked(`grande:${bad}`, 'grande'), /desconhecida/);
});
test('sem nada pedido, a ilha vive a mesma história', () => { const a = old(), b = old(); assert.deepEqual(welcome(b, []), []); assert.equal(print(go(a, 400)), print(go(b, 400))); });
test('cada regra chega uma vez, fica gravada, e a ilha continua a viver', () => {
  // A volta só se junta a um processo que arrancou com ela: ver round.test.ts.
  assert.throws(() => welcome(old(false, false, false, false, false, false), ['volta']), /VOLTA=1/);
  for (const r of Object.keys(NEWCOMERS)) {
    if (r === 'volta') continue; const w = old(r === 'crescer' || r === 'sombra' || r === 'inverno', r === 'rijeza' || r === 'mos', r === 'represas', r === 'ar' || r === 'peixe' || r === 'coar' || r === 'engolir' || r === 'sais', r === 'luas', r === 'gelo'); if (r === 'coar' || r === 'engolir') w.school(); if (r === 'engolir') w.sift(); if (r === 'recifes' || r === 'raspar' || r === 'atois') w.moor(); if (r === 'atois') w.cement(); if (r === 'retribuir' || r === 'reconhecer' || r === 'fama' || r === 'defender') w.divvy(); if (r === 'correnteza') { if (!w.rivers) w.irrigate(); if (!w.mangroves) w.silt(); } if (r === 'ovos') w.gestate(); if ((r === 'largas' || r === 'tuneis') && !w.burrows) w.burrow(); if (r === 'vigiar') { w.divvy(); if (!w.larder) w.hoard(); } if (r === 'medrar' || r === 'zelar' || r === 'casal') w.foster(); if (r === 'casal') w.tendTo(); if (r === 'teias' && !w.insects) w.hive(); if (r === 'escaravelhos') { if (!w.insects) w.hive(); if (!w.dung) w.manure(); } if (r === 'hibernar' && !w.sleep) w.tuck(); const alive = w.creatures.length; assert.equal(NEWCOMERS[r]!.has(w), false, r); assert.deepEqual(welcome(w, [r]), [r]); assert.equal(w.creatures.length, alive);
    const e = w.events.filter((x) => x.type === 'regra nova'); assert.equal(e.length, 1); const told = narrate(e[0]!)!; assert.equal(told.title, NEWCOMERS[r]!.title); assert.match(told.text, /Fui eu que o juntei/);
    go(w, 300); const again = World.load(JSON.parse(print(w))); assert.equal(NEWCOMERS[r]!.has(again), true, r); assert.deepEqual(welcome(again, [r]), []); assert.equal(again.events.length, 0); assert.equal(print(go(again, 100)), print(go(w, 100)));
  }
});
