/**
 * Aparecem tipos de árvores? Uma linha de JSON por ilha, com um lado frio e outro quente. Uso: sorts [semente] [anos] [regra] [arvores]
 *   regra: «sente» (o gene do clima conta) ou «neutro» (muda da mesma maneira, mas não faz nada)
 *   arvores: junta o registo de todas as árvores e de quem descendem
 * Para saber o que o acaso faz sozinho, cada árvore leva ainda 200 genes de sombra que dão a volta e 200 que não dão. Passam de mãe para
 * filha como os outros, com um dado à parte, e a ilha não sabe deles. A regra dos tipos aplica-se a todos: tudo o que lá vir é ruído.
 */
import { BANANA, DAY, W, YEAR } from './engine/config.ts';
import { F, HUE_STEP, meanFlora, pulpOf, splitOf, STEP, watchSort, type Flora, type Sort } from './engine/flora.ts';
import { G } from './engine/genome.ts';
import { Rng } from './engine/rng.ts';
import { CLIMATE, World, type Tree } from './engine/world.ts';

const [seed = '621', years = '30', rule = 'sente', full] = process.argv.slice(2);
if (!['sente', 'neutro'].includes(rule)) throw new Error(`regra desconhecida: ${rule}`);
const w = new World(Number(seed), true, 2), end = Number(years) * YEAR, round = (v: number) => Math.round(v * 1000) / 1000;
w.climate = { force: CLIMATE, years: 0, told: false }; w.numbTrees = rule === 'neutro';

// ---------- sombras ----------
const K = 200, dice = new Rng(Number(seed) ^ 0x7a3b), shadows = new Map<string, Float64Array>(), of = (t: Tree) => shadows.get(t.genes!.join())!;
const wild = () => Float64Array.from({ length: 2 * K }, () => dice.next());
const heir = (m: Float64Array) => m.map((v, i) => { if (!dice.chance(0.5)) return v; const n = v + dice.gauss() * (i < K ? HUE_STEP : STEP); return i < K ? n - Math.floor(n) : Math.max(0, Math.min(1, n)); });
for (const t of w.trees) shadows.set(t.genes!.join(), wild());
/** O registo de todas as árvores: mãe (-1 se não tem), sítio, passo em que nasce e os seis genes. As vivas de cada ano vão à parte. */
const kin: number[][] = w.trees.map((t) => [-1, Math.round(t.x), 0, ...t.genes!]), number = new Map(w.trees.map((t, i) => [t.genes!.join(), i])), alive: number[][] = [];
let drawn: Flora = [], orphans = 0;
const anyTree = w['anyTree'].bind(w), sprout = w.sprout.bind(w), addFood = w.addFood.bind(w);
w['anyTree'] = () => drawn = anyTree();
w.sprout = (x, y, mother) => {
  if (!sprout(x, y, mother)) return false;
  const m = shadows.get((mother ?? drawn).join()); if (!m) orphans++;
  const t = w.trees.at(-1)!, me = t.genes!.join(); shadows.set(me, m ? heir(m) : wild());
  kin.push([number.get((mother ?? drawn).join()) ?? -1, Math.round(t.x), w.tick, ...t.genes!]); number.set(me, kin.length - 1); return true;
};
/** Fruta caída das árvores, em bananas normais. */
let fruit = 0; w.addFood = (kind, x, y, value, born, genes) => { if (kind === BANANA && genes) fruit += pulpOf(genes[F.pulp]!); addFood(kind, x, y, value, born, genes); };
const watch: Sort[] = Array.from({ length: 2 * K + 1 }, () => ({ years: 0, told: false })), news = { round: 0, line: 0, hue: 0 }, seen = { round: 0, line: 0 };

// ---------- medidas ----------
/** Distância média entre duas árvores ao acaso, num gene que dá a volta: 0 se são todas iguais, 0,25 se há de tudo. */
function spread(k: number): number {
  const v = w.trees.map((t) => t.genes![k]!); let s = 0;
  for (let i = 0; i < v.length; i++) for (let j = 0; j < i; j++) { const d = Math.abs(v[i]! - v[j]!); s += Math.min(d, 1 - d); }
  return s / (v.length * (v.length - 1) / 2 || 1);
}
const side = (from: number, to: number) => { const v = w.trees.filter((t) => t.x >= from && t.x < to).map((t) => t.genes![F.clime]!); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : NaN; };
const show = (k: number, turns: boolean) => { const s = splitOf(w.trees.map((t) => t.genes![k]!), turns); return s && [s.a, s.b].map((g) => `${g.n}@${g.at.toFixed(2)}`).join(' '); };
const rows: unknown[] = [], tipos: unknown[] = [];
let days = 0, pop = 0, all = 0, trees = 0, season = [0, 0, 0, 0], last = 0;
const note = (y: number) => {
  alive.push(w.trees.map((t) => number.get(t.genes!.join())!));
  rows.push({ y, west: round(side(0, W / 3)), east: round(side(W * 2 / 3, W)), n: w.trees.length, hue: round(spread(F.hue)), epoch: round(spread(F.epoch)), mean: meanFlora(w.trees).map(round), sorts: { clime: show(F.clime, false), epoch: show(F.epoch, true), hue: show(F.hue, true) } });
  if (!y) return;
  const v = w.trees.map(of);
  for (let k = 0; k < 2 * K; k++) { const s = splitOf(v.map((x) => x[k]!), k < K); if (s) seen[k < K ? 'round' : 'line']++; if (watchSort(watch[k]!, s)) news[k < K ? 'round' : 'line']++; }
  if (watchSort(watch[2 * K]!, splitOf(w.trees.map((t) => t.genes![F.hue]!), true))) news.hue++;
};
note(0);
for (let t = 1; t <= end; t++) {
  w.step(); for (const e of w.events) if (e.type === 'tipos') tipos.push({ y: t / YEAR, ...e.data }); w.events.length = 0;
  season[w.season]! += fruit - last; last = fruit;
  if (t % YEAR === 0) note(t / YEAR);
  if (t < 3 * YEAR || t % DAY) continue;
  const h = w.creatures.filter((c) => c.genome[G.diet]! > 0.45).length, s = w.creatures.filter((c) => c.genome[G.aqua]! > 0.6).length;
  days++; pop += w.creatures.length; trees += w.trees.length; if (h >= 5 && s >= 15 && w.creatures.length - s >= 15) all++;
}
const per = (v: number) => round(v / (days || 1));
console.log(JSON.stringify({ seed: +seed, rule, years: +years, pop: per(pop), all: per(all), trees: per(trees), fruit: Math.round(fruit / +years), season: season.map((v) => round(v / fruit)), orphans, tipos,
  noise: { ilhas: K, round: news.round, line: news.line, hue: news.hue, anosRound: round(seen.round / K / +years), anosLine: round(seen.line / K / +years) }, rows, ...(full && { kin, alive }) }));
