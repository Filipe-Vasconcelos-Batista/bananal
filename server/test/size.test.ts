import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

/** O tamanho decide-se ao arrancar, por isso cada mundo corre no seu processo. */
const run = (code: string, env: Record<string, string>) => JSON.parse(execFileSync(process.execPath, ['--input-type=module', '-e', `
  const { World } = await import('./src/engine/world.ts'), { SEA, W, H } = await import('./src/engine/config.ts'), { pieces } = await import('./src/engine/tide.ts'), { encodeFrame, GRAIN } = await import('./src/frame.ts');
  ${code}`], { cwd: new URL('..', import.meta.url).pathname, env: { ...process.env, ...env }, encoding: 'utf8' }));
const big = (w: string) => `pieces(${w}.terrain.elevation, SEA).filter((p) => p.length > 1500).length`;

test('um mundo de lado 2 tem quatro ilhas, ou um só continente', () => {
  const code = `const w = new World(801, true); console.log(JSON.stringify({ W, H, n: ${big('w')}, trees: w.trees.length }));`;
  const isles = run(code, { MUNDO: '2', TERRA: 'ilhas' }), one = run(code, { MUNDO: '2', TERRA: 'continente' });
  assert.deepEqual([isles.W, isles.H, isles.n, one.n], [4800, 3000, 4, 1]); assert.ok(isles.trees > 380);
});
test('num mundo grande guarda-se a meio sem mudar o futuro, e as posições cabem no fotograma', () => {
  const r = run(`const go = (w, n) => { for (let t = 0; t < n; t++) { w.step(); w.events.length = 0; } return JSON.stringify(w.save()); };
    const a = new World(7), s = go(a, 1500), b = World.load(JSON.parse(s)), same = go(a, 800) === go(b, 800); a.creatures[0].x = W - 2; a.creatures[0].y = H - 2; const f = encodeFrame(a);
    console.log(JSON.stringify({ same, x: f.readUInt16LE(16) / GRAIN, y: f.readUInt16LE(18) / GRAIN, W, H }));`, { MUNDO: '3' });
  assert.equal(r.same, true); assert.ok(Math.abs(r.x - r.W + 2) < 0.2 && Math.abs(r.y - r.H + 2) < 0.2);
});
test('nas travessias mudam de ilha os mesmos bichos, e ninguém aparece do nada', () => {
  const r = run(`const { isleAt } = await import('./src/engine/isles.ts'), w = new World(11); for (let t = 0; t < 3000; t++) { w.step(); w.events.length = 0; }
    let moved = 0, carried = 0, stormy = 0, same = true; for (let k = 0; k < 30; k++) { const was = new Map(w.creatures.map((c) => [c.id, isleAt(w.isles, c.x, c.y)])), n = w.nextId; w.storm(); const e = w.events.pop(); if (!e) continue; stormy++;
      const m = w.creatures.filter((c) => isleAt(w.isles, c.x, c.y) !== was.get(c.id)); if (w.nextId !== n || w.creatures.length !== was.size || m.length > e.data.todos) same = false; carried += e.data.todos; moved += m.length; }
    console.log(JSON.stringify({ stormy, moved, carried, same, names: new Set(w.isles.map((i) => i.name)).size }));`, { MUNDO: '2' });
  assert.ok(r.stormy > 10, `só ${r.stormy} tempestades em 30 apanharam alguém`); assert.ok(r.moved > 0.9 * r.carried, `mudaram ${r.moved} de ${r.carried}`); assert.equal(r.same, true); assert.equal(r.names, 4);
  assert.deepEqual(run('console.log(JSON.stringify(new World(11).isles));', {}), []);
});
test('um mundo não se abre com outro tamanho, nem com outra terra', () => {
  const file = join(mkdtempSync(join(tmpdir(), 'mundo-')), 'm.json'), fs = `const { readFileSync, writeFileSync } = await import('node:fs');`;
  run(`${fs} writeFileSync(${JSON.stringify(file)}, JSON.stringify(new World(3).save())); console.log('1');`, { MUNDO: '2' });
  const open = `${fs} let e = ''; try { World.load(JSON.parse(readFileSync(${JSON.stringify(file)}, 'utf8'))); } catch (x) { e = x.message; } console.log(JSON.stringify(e));`;
  assert.match(run(open, {}), /tamanho 2/); assert.match(run(open, { MUNDO: '2', TERRA: 'continente' }), /ilhas/); assert.equal(run(open, { MUNDO: '2' }), '');
});
