import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DEEP, SEA } from '../src/engine/config.ts';
import { basks, glimmer, HARDY, neighbour, sips, Strains, survives } from '../src/engine/strains.ts';
import { salted } from '../src/engine/salts.ts';
import { World } from '../src/engine/world.ts';

const run = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.step(); w.events.length = 0; } return w; };
const born = () => { const w = new World(5, true); w.spring(); w.brew(); w.pasture(); w.tropics(); w.frost(); return w; };

test('sem gelo ninguém morre, com gelo morre quem não aguenta, e cada gene tem o seu preço', () => {
  assert.equal(survives(0, 0), 1); assert.ok(survives(0.3, 0) < 1); assert.equal(survives(0.3, 1), 1); assert.ok(survives(HARDY + 0.1, 1) < 1);
  assert.equal(glimmer(SEA, SEA), 1); assert.ok(glimmer(DEEP, SEA) < 0.5); assert.equal(basks(1, 0), 1); assert.ok(basks(1, 1) < 1 && basks(0.3, 1) > basks(0.3, 0));
  for (const v of [0.1, 1, 3]) assert.ok(Math.abs(sips(v, 0) - salted(v)) < 1e-9); assert.ok(sips(0.1, 1) > sips(0.1, 0) && sips(1, 1) < 1);
});
test('o vazio é de quem está ao lado, e uma linhagem passa com pequenas mudanças', () => {
  const much = new Float32Array(2000); assert.equal(neighbour(much, 700, 0.5), -1); much[701] = 0.4; assert.equal(neighbour(much, 700, 0.5), 701);
  const s = new Strains(2000); s.hardy[701] = 0.6; s.settle(700, 701, false, () => 0.3); assert.ok(Math.abs(s.hardy[700]! - 0.6) < 0.2); assert.equal(s.dim[700], 0);
});
test('gravar e voltar a abrir não muda nada', () => {
  const a = run(born(), 500), b = World.load(JSON.parse(JSON.stringify(a.save()))); run(a, 200); run(b, 200); assert.equal(JSON.stringify(b.save()), JSON.stringify(a.save())); assert.ok(a.strains!.hardy.some((v) => v > 0)); assert.throws(() => new World(5, false).frost(), /frios/);
});
