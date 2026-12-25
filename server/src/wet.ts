/**
 * Um norte chuvoso e um sul seco mudam a ilha? Uso: wet [semente] [anos] [chuva | igual]
 *
 * A mesma ilha, com clima e com árvores de seis genes, com e sem a regra da chuva. Nos últimos cinco anos, de meio em meio ano,
 * compara-se o terço norte com o terço sul: árvores, raízes, bichos de terra e quanto os genes deles dependem do lado onde vivem.
 */
import { H, YEAR } from './engine/config.ts';
import { F } from './engine/flora.ts';
import { distance, G, GENES } from './engine/genome.ts';
import { RAIN } from './engine/rain.ts';
import { Rng } from './engine/rng.ts';
import { CLIMATE, World, type Creature } from './engine/world.ts';

const [seed, years, arm] = [Number(process.argv[2] ?? 811), Number(process.argv[3] ?? 20), process.argv[4] ?? 'chuva'], ENOUGH = 8;
const w = new World(seed, true, 2), dice = new Rng(seed ^ 0x1234567); w.climate = { force: CLIMATE, years: 0, told: false }; if (arm === 'chuva') w.rain = RAIN;
const third = <T extends { y: number }>(v: readonly T[]): [T[], T[]] => [v.filter((c) => c.y < H / 3), v.filter((c) => c.y > H * 2 / 3)];
const apart = (p: Creature[], q: Creature[]) => { let s = 0, n = 0; while (n < 1500) { const x = dice.pick(p), y = dice.pick(q); if (x !== y) { s += distance(x.genome, y.genome); n++; } } return s / n; };
const mean = (v: readonly number[]) => v.length ? v.reduce((a, b) => a + b, 0) / v.length : null;
const log: Record<string, number[]> = {}, put = (k: string, v: number | null) => { if (v !== null) (log[k] ??= []).push(v); };
for (let t = 1; t <= years * YEAR; t++) {
  w.step(); w.events.length = 0;
  if (t % (YEAR / 2) === 0 && t > 3 * YEAR) put('habitantes', w.creatures.length);
  if (t % (YEAR / 2) || t <= (years - 5) * YEAR) continue;
  const [tn, ts] = third(w.trees), [n, s] = third(w.creatures.filter((c) => c.genome[G.aqua]! <= 0.6));
  put('arvores_norte', tn.length); put('arvores_sul', ts.length); put('terra_norte', n.length); put('terra_sul', s.length);
  const rn = mean(tn.map((x) => x.genes![F.root]!)), rs = mean(ts.map((x) => x.genes![F.root]!)); if (rn !== null && rs !== null) { put('raiz_norte', rn); put('raiz_sul', rs); put('raiz_sul_menos_norte', rs - rn); }
  if (n.length < ENOUGH || s.length < ENOUGH) continue;
  put('divisao', 1 - (apart(n, n) + apart(s, s)) / 2 / apart(n, s));
  GENES.forEach((g, i) => put(`${g}_sul_menos_norte`, mean(s.map((c) => c.genome[i]!))! - mean(n.map((c) => c.genome[i]!))!));
}
console.log(JSON.stringify({ semente: seed, braco: arm, medidas: log['divisao']?.length ?? 0, ...Object.fromEntries(Object.entries(log).map(([k, v]) => [k, mean(v)])) }));
