/**
 * Joga-se melhor em casa? Uso: home [semente] [anos juntos] [anos separados] [provas] [clima] [parede: 1 ou 0]
 *
 * Uma parede separa a ilha em duas durante anos. Depois, numa ilha acabada de nascer com o mesmo terreno e a mesma parede,
 * põem-se em cada lado tantos bichos do oeste como do leste. Um ano mais tarde conta-se quem lá vive. Se cada grupo se
 * adaptou ao seu sítio, os do oeste valem mais no oeste do que no leste. Se só os afastou o acaso, valem o mesmo nos dois.
 *
 * Com `clima` acima de zero, o oeste é frio e o leste quente, cada vez mais até às pontas: no frio um corpo pequeno gasta
 * mais e um grande menos, no calor ao contrário. Um corpo médio gasta sempre o mesmo. Ninguém lhes diz para mudarem de tamanho.
 */
import { TILE, TW, W, YEAR } from './engine/config.ts';
import { G, type Genome } from './engine/genome.ts';
import { Rng } from './engine/rng.ts';
import { World, type Creature } from './engine/world.ts';

const [seed, before, after, trials, climate, wall] = [[2, 481], [3, 10], [4, 20], [5, 8], [6, 0], [7, 1]].map(([i, d]) => Number(process.argv[i!] ?? d)) as [number, number, number, number, number, number];
const THICK = 25, TEAM = 40;
const side = (c: Creature): 0 | 1 => c.x < W / 2 ? 0 : 1;

/** Vive `years` anos com a parede; `each` recebe os recém-nascidos de cada instante. */
function walled(w: World, years: number, each?: (c: Creature) => void): void {
  const home = new Map<number, 0 | 1>(w.creatures.map((c) => [c.id, side(c)])); let seen = w.nextId;
  for (let t = 0; t < years * YEAR; t++) {
    w.step(); w.events.length = 0;
    for (const c of w.creatures) {
      if (c.id >= seen) { home.set(c.id, home.get(c.parent) ?? side(c)); each?.(c); }
      if (wall) c.x = home.get(c.id) ? Math.max(c.x, W / 2 + THICK) : Math.min(c.x, W / 2 - THICK);
      if (climate) c.energy = Math.min(c.emax, c.energy - c.upkeep * climate * (c.x / W * 2 - 1) * (c.genome[G.size]! * 2 - 1));
    }
    seen = w.nextId;
    if (t % 5000 === 0) for (const id of home.keys()) if (!w.byId.has(id)) home.delete(id);
  }
}
const w = new World(seed); for (let t = 0; t < before * YEAR; t++) { w.step(); w.events.length = 0; }
walled(w, after);
const people: [Genome[], Genome[]] = [[], []]; for (const c of w.creatures) people[side(c)].push(c.genome.slice());

const west: number[] = [], east: number[] = [];
if (people[0].length >= 10 && people[1].length >= 10) for (let k = 0; k < trials; k++) {
  const w = new World(seed), rng = new Rng(seed * 1000 + k), team = new Map<number, 0 | 1>();
  // O mesmo terreno, outra sorte.
  w.rng = new Rng(seed * 7919 + k); w.spontaneous = w.parasites = false;
  const ground = [0, 1].map((s) => w.terrain.land.filter((t) => { const x = (t % TW + 0.5) * TILE; return s ? x > W / 2 + THICK : x < W / 2 - THICK; }));
  for (let i = 0; i < TEAM; i++) for (const where of [0, 1] as const) for (const from of [0, 1] as const) {
    const t = rng.pick(ground[where]!); team.set(w.spawn(rng.pick(people[from]).slice(), (t % TW + 0.5) * TILE, (Math.floor(t / TW) + 0.5) * TILE, null, 80).id, from);
  }
  walled(w, 1, (c) => { if (!team.has(c.id)) team.set(c.id, team.get(c.parent)!); });
  const part = (s: 0 | 1) => { const here = w.creatures.filter((c) => side(c) === s); return here.length >= 5 ? here.filter((c) => team.get(c.id) === 0).length / here.length : NaN; };
  const [a, b] = [part(0), part(1)]; if (!Number.isNaN(a + b)) { west.push(a); east.push(b); }
}
const size = (v: Genome[]) => v.length ? round(mean(v.map((g) => g[G.size]!))) : null;
const mean = (v: number[]) => v.reduce((s, x) => s + x, 0) / v.length, round = (v: number) => Math.round(v * 1000) / 1000;
console.log(JSON.stringify({ semente: seed, clima: climate, parede: wall, tamanho_oeste: size(people[0]), tamanho_leste: size(people[1]), oeste: people[0].length, leste: people[1].length, provas: west.length,
  do_oeste_no_oeste: west.length ? round(mean(west)) : null, do_oeste_no_leste: west.length ? round(mean(east)) : null, vantagem_em_casa: west.length ? round(mean(west) - mean(east)) : null }));
