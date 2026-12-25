/**
 * Junta as ilhas da experiência dos tipos e faz as contas, semente a semente. Uso: sorts-table [ficheiros...]
 * Cada ficheiro é o que o sorts escreveu, com «arvores», para uma semente e uma regra.
 */
import { readFileSync } from 'node:fs';
import { F, HUE_STEP } from './engine/flora.ts';
import { Rng } from './engine/rng.ts';

interface Row { y: number; west: number; east: number; n: number; hue: number; epoch: number }
interface Isle { seed: number; rule: 'sente' | 'neutro'; pop: number; all: number; trees: number; fruit: number; season: number[]; rows: Row[]; kin: number[][]; alive: number[][]; tipos: { y: number; gene: number; nomeA: string; nomeB: string }[]; noise: { ilhas: number; round: number; line: number; hue: number } }
const isles = process.argv.slice(2).map((f) => JSON.parse(readFileSync(f, 'utf8')) as Isle), seeds = [...new Set(isles.map((d) => d.seed))].sort((a, b) => a - b);
const get = (seed: number, rule: string) => isles.find((d) => d.seed === seed && d.rule === rule)!;
const mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length, se = (v: number[]) => { const m = mean(v); return Math.sqrt(v.reduce((s, x) => s + (x - m) ** 2, 0) / (v.length - 1) / v.length); };
const last = (d: Isle, f: (r: Row) => number) => mean(d.rows.slice(-5).map(f)), n3 = (v: number) => v.toFixed(3);
/** Distância média entre duas árvores, em 200 genes de sombra passados de mãe para filha pelo registo da ilha: o que o acaso deixaria. */
function shade(d: Isle): number {
  const K = 200, rng = new Rng(d.seed ^ 0x11d7), g: number[][] = [];
  for (const [m] of d.kin) { const p = g[m!]; g.push(Array.from({ length: K }, (_, i) => { if (!p) return rng.next(); if (!rng.chance(0.5)) return p[i]!; const v = p[i]! + rng.gauss() * HUE_STEP; return v - Math.floor(v); })); }
  return mean(d.alive.slice(-5).map((ids) => { let s = 0, n = 0; for (let i = 0; i < ids.length; i++) for (let j = 0; j < i; j++) for (let k = 0; k < K; k++) { const x = Math.abs(g[ids[i]!]![k]! - g[ids[j]!]![k]!); s += Math.min(x, 1 - x); n++; } return s / n; }));
}
/** Uma linha com os dois valores de cada ilha e a diferença emparelhada. */
function compare(what: string, a: (s: number) => number, b: (s: number) => number): void {
  const x = seeds.map(a), y = seeds.map(b), d = x.map((v, i) => v - y[i]!);
  console.log(`${what}: ${n3(mean(x))} e ${n3(mean(y))}; diferença ${n3(mean(d))} (erro-padrão ${n3(se(d))}), ${(mean(d) / se(d)).toFixed(2)} erros-padrão, positiva em ${d.filter((v) => v > 0).length} de ${d.length} [${d.map(n3).join(' ')}]`);
}
const across = (d: Isle) => last(d, (r) => r.east - r.west), both = (f: (d: Isle) => number) => [(s: number) => f(get(s, 'sente')), (s: number) => f(get(s, 'neutro'))] as const;
compare('1. Clima, leste menos oeste (sente e neutro)', ...both(across));
compare('   oeste', ...both((d) => last(d, (r) => r.west))); compare('   leste', ...both((d) => last(d, (r) => r.east)));
for (const rule of ['sente', 'neutro']) {
  compare(`2. Espalhamento em ${rule} (época e cor)`, (s) => last(get(s, rule), (r) => r.epoch), (s) => last(get(s, rule), (r) => r.hue));
  const dark = new Map(seeds.map((s) => [s, shade(get(s, rule))])); compare(`   época e sombras, ${rule}`, (s) => last(get(s, rule), (r) => r.epoch), (s) => dark.get(s)!); compare(`   cor e sombras, ${rule}`, (s) => last(get(s, rule), (r) => r.hue), (s) => dark.get(s)!);
}
compare('Fruta por árvore e por ano (sente e neutro)', ...both((d) => d.fruit / d.trees)); compare('Árvores', ...both((d) => d.trees)); compare('Habitantes', ...both((d) => d.pop)); compare('Convivência', ...both((d) => d.all));
for (const d of isles) {
  // Altura do ano em que as árvores vivas no fim dão mais fruta: contadas por estação.
  const at = [0, 0, 0, 0]; for (const i of d.alive.at(-1)!) at[Math.floor(d.kin[i]![3 + F.epoch]! * 4) % 4]!++;
  console.log(`${d.seed} ${d.rule}: notícias ${d.tipos.map((t) => `ano ${t.y} ${t.nomeA}/${t.nomeB}`).join(', ') || 'nenhuma'}; acaso daria ${(d.noise.round / d.noise.ilhas * 100).toFixed(1)}% (dá a volta) e ${(d.noise.line / d.noise.ilhas * 100).toFixed(1)}% (não dá); cor ${d.noise.hue}; árvores por época no fim ${at.join(' ')}`);
}
