/**
 * Arena: os descendentes são melhores do que os antepassados, ou só diferentes?
 * Evolui uma ilha, recolhe genomas em duas épocas e larga os dois grupos, em número igual,
 * numa ilha nova sem geração espontânea. Uso: arena [semente] [anoAntigo] [anoRecente] [repetições] [anosDeProva]
 */
import { duel } from './duel.ts';
import { YEAR } from './engine/config.ts';
import type { Genome } from './engine/genome.ts';
import { World } from './engine/world.ts';

const [seed, early, late, reps, years] = ['1', '1', '8', '4', '1'].map((d, i) => Number(process.argv[i + 2] ?? d)) as [number, number, number, number, number];
const w = new World(seed), sample = () => w.creatures.map((c) => c.genome.slice());
// Sem epidemias na evolução, tal como no duelo: aqui mede-se o jeito para viver, não a sorte com os parasitas.
w.parasites = false;
let old: Genome[] = [];
for (let t = 1; t <= late * YEAR; t++) { w.step(); w.events.length = 0; if (t === Math.round(early * YEAR)) old = sample(); }
const recent = sample();
for (let r = 0; r < reps; r++) {
  const n = duel(old, recent, 9000 + seed * 100 + r, seed * 77 + r, years);
  console.log(`semente ${seed} ilha ${r + 1}: antepassados(ano ${early})=${n[0]} descendentes(ano ${late})=${n[1]} -> ${n[1] + n[0] ? Math.round(n[1] / (n[0] + n[1]) * 100) : 0}% descendentes`);
}
