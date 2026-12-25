/**
 * O que faz uma ilha partida ao meio? Uso: divide [semente] [anos antes] [anos depois]
 *
 * A mesma ilha segue dois caminhos a partir do mesmo instante: num fica como está, no outro ergue-se uma parede de norte
 * a sul que ninguém atravessa. No fim compara-se quanto os genes dos dois lados se afastaram.
 */
import { W, YEAR } from './engine/config.ts';
import { distance } from './engine/genome.ts';
import { Rng } from './engine/rng.ts';
import { World, type Creature } from './engine/world.ts';

const [seed, before, after] = [[2, 421], [3, 10], [4, 20]].map(([i, d]) => Number(process.argv[i!] ?? d)) as [number, number, number];
/** Metade da grossura da parede: maior do que o alcance de um toque, para não haver crias de um lado ao outro. */
const THICK = 25;
const side = (c: Creature): 0 | 1 => c.x < W / 2 ? 0 : 1;

function measure(w: World, rng: Rng) {
  const west = w.creatures.filter((c) => side(c) === 0), east = w.creatures.filter((c) => side(c) === 1);
  const apart = (a: Creature[], b: Creature[]) => { let s = 0, n = 0; while (n < 4000) { const x = rng.pick(a), y = rng.pick(b); if (x !== y) { s += distance(x.genome, y.genome); n++; } } return s / n; };
  const count = (v: Creature[], id: number) => v.filter((c) => c.species === id).length;
  const named = [...w.species.values()].filter((s) => s.recognised).map((s) => [count(west, s.id), count(east, s.id)] as const);
  const enough = west.length >= 10 && east.length >= 10;
  const within = enough ? (apart(west, west) + apart(east, east)) / 2 : 0, between = enough ? apart(west, east) : 0;
  return { oeste: west.length, leste: east.length, dentro: within, entre: between, /** parte da diferença total que existe só por se viver em lados opostos */ divisao: enough ? 1 - within / between : null,
    especies: named.length, dos_dois_lados: named.filter(([a, b]) => a >= 3 && b >= 3).length };
}
function live(w: World, years: number, wall: boolean): void {
  const home = new Map<number, 0 | 1>(w.creatures.map((c) => [c.id, side(c)]));
  for (let t = 0; t < years * YEAR; t++) {
    w.step(); w.events.length = 0;
    if (!wall) continue;
    for (const c of w.creatures) {
      let s = home.get(c.id); if (s === undefined) home.set(c.id, s = home.get(c.parent) ?? side(c));
      c.x = s ? Math.max(c.x, W / 2 + THICK) : Math.min(c.x, W / 2 - THICK);
    }
    if (t % 5000 === 0) for (const id of home.keys()) if (!w.byId.has(id)) home.delete(id);
  }
}
const start = new World(seed); live(start, before, false);
const saved = JSON.stringify(start.save()), out: Record<string, unknown> = { semente: seed, antes: measure(start, new Rng(seed)) };
for (const [name, wall] of [['aberta', false], ['parede', true]] as const) { const w = World.load(JSON.parse(saved)); live(w, after, wall); out[name] = measure(w, new Rng(seed)); }
console.log(JSON.stringify(out, (_, v) => typeof v === 'number' ? Math.round(v * 1000) / 1000 : v));
