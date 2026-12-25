/**
 * Arena: os descendentes são melhores do que os antepassados, ou só diferentes?
 * Evolui uma ilha, recolhe genomas em duas épocas e larga os dois grupos, em número igual,
 * numa ilha nova sem geração espontânea. Uso: arena [semente] [anoAntigo] [anoRecente] [repetições] [anosDeProva]
 */
import { TILE, TW, YEAR } from './engine/config.ts';
import type { Genome } from './engine/genome.ts';
import { Rng } from './engine/rng.ts';
import { World } from './engine/world.ts';

const [seed, early, late, reps, years] = ['1', '1', '8', '4', '1'].map((d, i) => Number(process.argv[i + 2] ?? d)) as [number, number, number, number, number];
const w = new World(seed), sample = () => w.creatures.map((c) => c.genome.slice());
let old: Genome[] = [];
for (let t = 1; t <= late * YEAR; t++) { w.step(); w.events.length = 0; if (t === Math.round(early * YEAR)) old = sample(); }
const recent = sample(), TEAM = 60;
for (let r = 0; r < reps; r++) {
  const a = new World(9000 + seed * 100 + r), rng = new Rng(seed * 77 + r), team = new Map<number, 0 | 1>();
  a.spontaneous = false;
  for (let i = 0; i < TEAM * 2; i++) {
    const side = (i % 2) as 0 | 1, t = rng.pick(a.terrain.land);
    team.set(a.spawn(rng.pick(side ? recent : old).slice(), (t % TW + 0.5) * TILE, (Math.floor(t / TW) + 0.5) * TILE, null, 80).id, side);
  }
  let seen = a.nextId;
  for (let t = 0; t < years * YEAR; t++) {
    a.step(); a.events.length = 0;
    if (a.nextId > seen) { for (const c of a.creatures) if (c.id >= seen) team.set(c.id, team.get(c.parent)!); seen = a.nextId; }
  }
  const n = [0, 0]; for (const c of a.creatures) n[team.get(c.id)!]!++;
  console.log(`semente ${seed} ilha ${r + 1}: antepassados(ano ${early})=${n[0]} descendentes(ano ${late})=${n[1]} -> ${n[1]! + n[0]! ? Math.round(n[1]! / (n[0]! + n[1]!) * 100) : 0}% descendentes`);
}
