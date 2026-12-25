/**
 * O brilho quer dizer alguma coisa? Uso: signal [semente] [anos de evolução] [provas] [anos de prova]
 *
 * Duas equipas com os mesmos genes vivem na mesma ilha nova. Numa delas, um dos sentidos é baralhado: cada bicho recebe
 * o valor que outro bicho sentiu há pouco. Os valores continuam a ser os habituais, mas nada dizem sobre o que está à
 * frente. Se esse sentido servia para alguma coisa, a equipa baralhada deixa menos descendentes.
 */
import { DAY, TILE, TW, YEAR } from './engine/config.ts';
import { INPUTS, type Genome } from './engine/genome.ts';
import { Rng } from './engine/rng.ts';
import { World } from './engine/world.ts';
import { TEAM } from './duel.ts';

const [seed, years, trials, length] = [[2, 401], [3, 10], [4, 4], [5, 1]].map(([i, d]) => Number(process.argv[i!] ?? d)) as [number, number, number, number];
/** nada: controlo do acaso. planta: lado — controlo de que a prova consegue apanhar um sentido que serve. */
const SENSES = { nada: -1, brilho: INPUTS.indexOf('bicho: brilho'), parente: INPUTS.indexOf('bicho: parente'), comida: INPUTS.indexOf('planta: lado') };
const SEES_CRITTER = INPUTS.indexOf('bicho: perto'), SEES_PLANT = INPUTS.indexOf('planta: perto');

const w = new World(seed), glow: number[] = [], pairs: [string, number, number][] = [];
for (let t = 1; t <= years * YEAR; t++) {
  w.step(); w.events.length = 0;
  // No último ano, regista em que situações brilham.
  if (t > (years - 1) * YEAR && t % (DAY / 8) === 0) {
    w['index'](); const inp = new Float64Array(INPUTS.length), rng = [...w.rng.s] as typeof w.rng.s;
    for (const c of w.creatures) {
      w.sense(c, inp); const g = Math.max(0, c.out[4]!); glow.push(g);
      for (const k of ['luz', 'energia', 'saúde', 'planta: perto', 'carne: perto', 'bicho: perto', 'bicho: parente'] as const) pairs.push([k, inp[INPUTS.indexOf(k)]!, g]);
    }
    w.rng.s = rng;
  }
}
const people = w.creatures.map((c) => c.genome.slice());

function trial(sense: number, island: number, draw: number): number {
  const w = new World(island), rng = new Rng(draw), team = new Map<number, 0 | 1>(), recent: number[] = [];
  w.spontaneous = w.parasites = false;
  const see = w.sense.bind(w), present = sense === SENSES.comida ? SEES_PLANT : SEES_CRITTER;
  w.sense = (c, inp) => {
    see(c, inp);
    if (sense < 0 || !inp[present]) return;
    const real = inp[sense]!;
    if (team.get(c.id) && recent.length > 100) inp[sense] = recent[Math.floor(rng.next() * recent.length)]!;
    if (recent.length < 400) recent.push(real); else recent[Math.floor(rng.next() * 400)] = real;
  };
  for (let i = 0; i < TEAM; i++) {
    // Aos pares: o mesmo genoma nas duas equipas.
    const g: Genome = rng.pick(people);
    for (const side of [0, 1] as const) { const t = rng.pick(w.terrain.land); team.set(w.spawn(g.slice(), (t % TW + 0.5) * TILE, (Math.floor(t / TW) + 0.5) * TILE, null, 80).id, side); }
  }
  let seen = w.nextId;
  for (let t = 1; t <= length * YEAR; t++) {
    w.step(); w.events.length = 0;
    if (w.nextId > seen) { for (const c of w.creatures) if (c.id >= seen) team.set(c.id, team.get(c.parent)!); seen = w.nextId; }
  }
  const whole = w.creatures.filter((c) => team.get(c.id) === 0).length;
  return w.creatures.length ? whole / w.creatures.length : 0.5;
}

const share: Record<string, number[]> = {};
for (const [name, k] of Object.entries(SENSES)) share[name] = Array.from({ length: trials }, (_, i) => trial(k, seed * 1000 + i, seed * 77 + i));
const mean = (v: number[]) => v.reduce((s, x) => s + x, 0) / (v.length || 1);
function correlation(k: string): number {
  const p = pairs.filter((x) => x[0] === k), a = mean(p.map((x) => x[1])), b = mean(p.map((x) => x[2]));
  let ab = 0, aa = 0, bb = 0; for (const [, x, y] of p) { ab += (x - a) * (y - b); aa += (x - a) ** 2; bb += (y - b) ** 2; }
  return aa && bb ? ab / Math.sqrt(aa * bb) : 0;
}
const round = (v: number) => Math.round(v * 1000) / 1000;
console.log(JSON.stringify({ semente: seed, bichos: people.length, luz_media: round(mean(glow)), acesos: round(glow.filter((g) => g > 0.2).length / (glow.length || 1)),
  ...Object.fromEntries(Object.entries(share).map(([k, v]) => [k, round(mean(v))])), correlacao: Object.fromEntries([...new Set(pairs.map((p) => p[0]))].map((k) => [k, round(correlation(k))])) }));
