/**
 * Que sentido faz menos falta? Uso: senses [semente] [anos] [provas] [anos de cada prova]
 *
 * Numa ilha de sempre, já evoluída, cala-se um sentido de cada vez: em vez do que se sente, o cérebro recebe sempre o valor médio
 * desse sentido. Largam-se esses bichos contra os mesmos bichos intactos, e conta-se que parte dos descendentes lhes cabe.
 * Serviu para escolher o sentido que dá lugar a outro nas ilhas em que a fruta engana.
 */
import { duel } from './duel.ts';
import { DAY, YEAR } from './engine/config.ts';
import { INPUTS, NG, NH, NI, type Genome } from './engine/genome.ts';
import { World } from './engine/world.ts';

const [seed, years, tries, span] = [[2, 831], [3, 10], [4, 6], [5, 0.5]].map(([i, d]) => Number(process.argv[i!] ?? d)) as [number, number, number, number];
const CANDIDATES = ['acaso', 'bicho: brilho', 'bicho: parente', 'planta: madura', 'saúde', 'luz'] as const;
const w = new World(seed), sum = new Float64Array(NI), inp = new Float64Array(NI); let n = 0;
for (let t = 1; t <= years * YEAR; t++) {
  w.step(); w.events.length = 0;
  if (t <= (years - 1) * YEAR || t % (DAY / 8)) continue;
  const dice = [...w.rng.s] as typeof w.rng.s; w['index']();
  for (const c of w.creatures) { w.sense(c, inp); n++; for (let i = 0; i < NI; i++) sum[i]! += inp[i]!; }
  w.rng.s = dice;
}
const whole = w.creatures.map((c) => c.genome.slice());
/** O valor médio passa para o peso da entrada constante, e a ligação ao sentido fica a zero. */
const mute = (g: Genome, k: number): Genome => { const o = g.slice(); for (let h = 0; k >= 0 && h < NH; h++) { const at = NG + h * NI; o[at]! += o[at + k]! * sum[k]! / n; o[at + k] = 0; } return o; };
const share = (k: number): number | null => {
  const cut = whole.map((g) => mute(g, k)), v: number[] = [];
  for (let r = 0; whole.length && r < tries; r++) { const [a, b] = duel(whole, cut, seed, 5000 + r, span); if (a + b) v.push(b / (a + b)); }
  return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null;
};
console.log(JSON.stringify({ semente: seed, bichos: whole.length, nenhum: share(-1), ...Object.fromEntries(CANDIDATES.map((k) => [k, share(INPUTS.indexOf(k))])) }));
