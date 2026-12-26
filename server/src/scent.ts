/**
 * O nariz diz a verdade? Uma linha de JSON por ilha e por ar. Uso: scent [semente] [ares, separados por vírgulas, cada um «lado:rajada:velocidade:duração»]
 * Anos 5 a 9, ou do ano a seguir ao que se disser no fim em diante. A cada meio dia, dos bichos com fome (menos de 0,6 da energia), quantos não veem comida nenhuma mas cheiram a que lhes serve, e se dar
 * um passo de 40 para o lado que cheira mais os deixa mais perto da árvore ou do morto de onde vem a maior parte desse cheiro.
 * Com «regra» no fim, a ilha já nasce com o cheiro novo, e nenhuma árvore tem perfume: é a prova de que o que se mediu de fora vale lá dentro.
 * A origem sabe-se ao certo: volta-se atrás no vento, pedaço a pedaço, até quem o deitou. Estes ares só se medem: nenhum bicho os sente.
 */
import { FRUITY, MEATY } from './engine/breeze.ts';
import { BANANA, DAY, MEAT, YEAR } from './engine/config.ts';
import { F } from './engine/flora.ts';
import { G } from './engine/genome.ts';
import { calm, carry, cols, rows, spot, whiffAt, type Drift } from './engine/perfume.ts';
import { World, type Creature } from './engine/world.ts';

const [seed = '1511', airs = '80:20:2.2:300,40:20:2.2:100,40:20:2.2:50,20:10:2.2:100,20:10:2.2:50,20:10:2.2:25', to = '9', rule = 'sem', start = '4'] = process.argv.slice(2);
/** A partir de quanto cheiro conta como cheirar. */
const FROM = [0.005, 0.01, 0.02, 0.05, 0.1, 0.2, 0.4];
const PACE = 40, HUNGRY = 0.6, START = +start;
const w = new World(+seed, true, 2); w.climate = { force: 0.6, years: 0, told: false }; w.weight = w.slips = w.breath = w.breathMutates = true; w.hive(); w.irrigate(); w.deepen(); w.swallow(); w.gale(); w.level(); w.thrift(); w.alone = true; if (rule === 'regra') w.scented();

interface Gone { at: number; src: number; fruit: number; meat: number }
interface Watch { d: Drift; fruit: Float32Array; meat: Float32Array; past: { angle: number; force: number; gone: Map<number, Gone[]> }[]; keep: number; n: number[]; up: number[]; good: number[]; tops: number; ms: number }
const list: Watch[] = airs.split(',').map((a) => { const [cell, gust, speed, linger] = a.split(':').map(Number) as [number, number, number, number], d = { cell, gust, speed, linger }; return { d, fruit: calm(d), meat: calm(d), past: [], keep: Math.ceil(4 * linger / gust), n: FROM.map(() => 0), up: FROM.map(() => 0), good: FROM.map(() => 0), tops: 0, ms: 0 }; });
/** As origens: o sítio de cada árvore ou morto, por número. */
const src: [number, number][] = [], known = new Map<number, number>(), trees = new Map<string, number>(), dead: number[] = [];
function sourceOf(i: number): number {
  const x = w.fx[i]!, y = w.fy[i]!, key = (x * 4099 + y) * 4 + w.fk[i]!; let s = known.get(key); if (s !== undefined) return s;
  if (w.fk[i] === BANANA) {
    let best = 60 * 60, at = null; for (const t of w.trees) { const d = (t.x - x) ** 2 + (t.y - y) ** 2; if (d < best) { best = d; at = t; } }
    const name = at ? `${at.x} ${at.y}` : `${x} ${y}`; s = trees.get(name); if (s === undefined) { s = src.length; src.push(at ? [at.x, at.y] : [x, y]); trees.set(name, s); }
  } else { s = dead.find((k) => (src[k]![0] - x) ** 2 + (src[k]![1] - y) ** 2 < 40 * 40); if (s === undefined) { s = src.length; src.push([x, y]); dead.push(s); if (dead.length > 400) dead.shift(); } }
  known.set(key, s); return s;
}
let hungry = 0, blind = 0; const asked = new Map<number, boolean>(), inner = w as unknown as { sense(c: Creature, inp: Float64Array): void }, sense = inner.sense;
let looking = false; inner.sense = function (c, inp) { sense.call(this, c, inp); if (looking && c.energy < HUNGRY * c.emax) asked.set(c.id, !inp[4] && !inp[8]); };
/** De quem vem a maior parte do cheiro que chega a este sítio. */
function origin(a: Watch, x: number, y: number, fruit: number, meat: number): number {
  const W = cols(a.d), H = rows(a.d), k = Math.exp(-a.d.gust / a.d.linger), sum = new Map<number, number>(); let at = new Map<number, number>([[spot(a.d, x, y), 1]]);
  for (let n = a.past.length - 1; n >= 0; n--) {
    const { angle, force, gone } = a.past[n]!; for (const [p, v] of at) for (const g of gone.get(p) ?? []) sum.set(g.src, (sum.get(g.src) ?? 0) + v * (g.fruit * fruit + g.meat * meat));
    const far = force * a.d.speed * a.d.gust / a.d.cell, dx = -Math.cos(angle) * far, dy = -Math.sin(angle) * far, i = Math.floor(dx), j = Math.floor(dy), s = dx - i, t = dy - j, next = new Map<number, number>();
    for (const [p, v] of at) { if (v < 1e-5) continue; const px = p % W + i, py = Math.floor(p / W) + j; for (const [ex, ey, q] of [[0, 0, (1 - s) * (1 - t)], [1, 0, s * (1 - t)], [0, 1, (1 - s) * t], [1, 1, s * t]] as const) { const X = px + ex, Y = py + ey; if (X >= 0 && Y >= 0 && X < W && Y < H && q) next.set(Y * W + X, (next.get(Y * W + X) ?? 0) + k * v * q); } }
    at = next; if (!at.size) break;
  }
  let best = -1, top = 0; for (const [s, v] of sum) if (v > top) { top = v; best = s; } return best;
}
const t0 = performance.now();
for (let t = 1; t <= +to * YEAR; t++) {
  looking = t > START * YEAR && (t % (DAY / 2) === 0 || t % (DAY / 2) === 1); w.step(); w.events.length = 0; if (rule === 'regra' && w.tick % 100 === 0) for (const x of w.trees) if (x.genes![F.perfume]) x.genes = [...x.genes!.slice(0, F.perfume), 0]; if (t < START * YEAR - 1300) continue;
  for (const a of list) if (t % a.d.gust === 0) {
    const t1 = performance.now(), wind = w.wind; a.fruit = carry(a.fruit, wind, a.d); a.meat = carry(a.meat, wind, a.d); a.ms += performance.now() - t1; const gone = new Map<number, Gone[]>();
    for (let i = 0; i < w.nf; i++) { const kind = w.fk[i]!; if (kind !== BANANA && kind !== MEAT) continue; const v = a.d.gust * (kind === MEAT ? MEATY : FRUITY * Math.min(1.5, w.ripeness(i)) ** 2); if (!v) continue; const p = spot(a.d, w.fx[i]!, w.fy[i]!), g = { at: p, src: sourceOf(i), fruit: kind === MEAT ? 0 : v, meat: kind === MEAT ? v : 0 }; (kind === MEAT ? a.meat : a.fruit)[p]! += v; const l = gone.get(p); if (l) l.push(g); else gone.set(p, [g]); }
    a.past.push({ ...wind, gone }); if (a.past.length > a.keep) a.past.shift();
  }
  if (t <= START * YEAR || t % (DAY / 2) !== 1) continue;
  for (const [id, none] of asked) {
    const c = w.byId.get(id); if (!c) continue; hungry++; if (!none) continue; blind++; const diet = c.genome[G.diet]!;
    for (const a of list) {
      const at = (x: number, y: number) => (1 - diet) * whiffAt(a.fruit, a.d, x, y) + diet * whiffAt(a.meat, a.d, x, y), here = at(c.x, c.y); if (here < FROM[0]!) continue;
      let top = here, bx = 0, by = 0; for (let k = 0; k < 8; k++) { const dx = Math.cos(k * Math.PI / 4) * PACE, dy = Math.sin(k * Math.PI / 4) * PACE, v = at(c.x + dx, c.y + dy); if (v > top) { top = v; bx = dx; by = dy; } }
      const s = bx || by ? origin(a, c.x, c.y, 1 - diet, diet) : -1, o = src[s], good = !!o && Math.hypot(o[0] - c.x - bx, o[1] - c.y - by) < Math.hypot(o[0] - c.x, o[1] - c.y);
      FROM.forEach((f, k) => { if (here < f) return; a.n[k]!++; if (!o) return; a.up[k]!++; if (good) a.good[k]!++; });
    }
  }
  asked.clear();
}
const r = (v: number) => Math.round(v * 1000) / 1000;
console.log(JSON.stringify({ seed: +seed, segundos: Math.round((performance.now() - t0) / 1000), fome: hungry, naoVeem: r(blind / hungry), habitantes: w.creatures.length }));
for (const a of list) console.log(JSON.stringify({ seed: +seed, ar: Object.values(a.d).join(':'), ms: r(a.ms / (w.tick / a.d.gust)), cheiram: a.n.map((v) => r(v / hungry)), certo: a.good.map((v, k) => r(v / (a.up[k] || 1))), certoContandoPicos: a.good.map((v, k) => r(v / (a.n[k] || 1))) }));
