/**
 * Uma catástrofe abre espaço a algo novo? Uso: disaster [semente] [anos antes] [anos depois]
 *
 * A mesma ilha segue três caminhos a partir do mesmo instante: nada acontece; morrem nove em cada dez, ao acaso; ou
 * desaparece só a espécie mais numerosa. Mede-se quem lá vive um, cinco e vinte anos depois.
 */
import { YEAR } from './engine/config.ts';
import { distance } from './engine/genome.ts';
import { Rng } from './engine/rng.ts';
import { wayOf, World } from './engine/world.ts';

const [seed, before, after] = [[2, 441], [3, 10], [4, 20]].map(([i, d]) => Number(process.argv[i!] ?? d)) as [number, number, number];
const run = (w: World, ticks: number) => { for (let t = 0; t < ticks; t++) { w.step(); w.events.length = 0; } };

function measure(w: World, cut: number) {
  const rng = new Rng(seed), all = w.creatures, n = all.length || 1, size = new Map<number, number>(), ways = [0, 0, 0];
  for (const c of all) { size.set(c.species, (size.get(c.species) ?? 0) + 1); ways[wayOf(c.genome)]!++; }
  let far = 0; for (let i = 0; i < 4000 && all.length > 1; i++) far += distance(rng.pick(all).genome, rng.pick(all).genome) / 4000;
  // Número efetivo: 1 se forem todos da mesma, cresce com quantas há e com a igualdade entre elas.
  const effective = Math.exp(-[...size.values()].reduce((s, k) => s + k / n * Math.log(k / n), 0));
  return { bichos: all.length, especies: [...size].filter(([id, k]) => k >= 3 && w.species.get(id)!.recognised).length, efetivas: effective, distancia: far,
    /** parte dos vivos cuja espécie nasceu depois do instante em que os caminhos se separam */ novos: all.filter((c) => w.species.get(c.species)!.born > cut).length / n, modos: ways.filter((k) => k >= 5).length };
}
const start = new World(seed); run(start, before * YEAR);
const saved = JSON.stringify(start.save()), cut = start.tick, out: Record<string, unknown> = { semente: seed, antes: measure(start, cut) };
for (const fate of ['nada', 'acaso', 'dominante'] as const) {
  const w = World.load(JSON.parse(saved)), rng = new Rng(seed + 9);
  const top = [...w.species.values()].reduce((a, b) => b.count > a.count ? b : a).id;
  for (const c of w.creatures) if (fate === 'acaso' ? rng.chance(0.9) : fate === 'dominante' && c.species === top) c.health = 0;
  let done = 0; const seen: Record<string, unknown> = {};
  w.step(); w.events.length = 0; seen.logo = w.creatures.length;
  for (const y of [1, 5, 20]) if (y <= after) { run(w, (y - done) * YEAR); done = y; seen[`ano${y}`] = measure(w, cut); }
  out[fate] = seen;
}
console.log(JSON.stringify(out, (_, v) => typeof v === 'number' ? Math.round(v * 1000) / 1000 : v));
