/**
 * Aprendem a migrar? Uso: migrate [semente] [anos] [certo | falso] [provas] [anos de cada prova] [junto]
 *
 * Com `junto` cada prova faz-se duas vezes: com os bichos largados pela ilha toda e largados na faixa onde há fruta.
 *
 * A fruta amadurece numa faixa que atravessa a ilha de leste para oeste e volta, todos os anos. Cada árvore dá num ano o mesmo que
 * daria. Os bichos recebem dois sentidos novos: a estação (positiva quando a faixa anda para leste) e uma bússola (de que lado fica o leste).
 * Entram no lugar do brilho dos outros e do acaso, que pouco lhes serviam, e assim o cérebro fica do mesmo tamanho. No controlo
 * (`falso`) cada bicho tem a estação e a bússola desacertadas, sempre pelo mesmo tanto: há sinal, e não quer dizer nada.
 * No fim põem-se os bichos vivos contra cópias em que os dois sentidos dão sempre zero, que é a sua média num ano.
 */
import { duel } from './duel.ts';
import { ALGA, ALGA_RATE, BANANA, BANANA_RATE, H, MIN_TREES, SEA, TILE, TW, W, YEAR } from './engine/config.ts';
import { G, NG, NH, NI, NO, think, type Genome } from './engine/genome.ts';
import { World } from './engine/world.ts';

const [seed, years, mode, tries, span] = [Number(process.argv[2] ?? 645), Number(process.argv[3] ?? 15), process.argv[4] ?? 'certo', Number(process.argv[5] ?? 6), Number(process.argv[6] ?? 1)];
const both = process.argv[7] === 'junto';
const TAU = Math.PI * 2, SEASON = 16, COMPASS = 21, WIDE = 330;
const tile = (x: number, y: number) => Math.floor(y / TILE) * TW + Math.floor(x / TILE);
/** Onde está a faixa: a leste no princípio do ano, a oeste a meio. */
const front = (tick: number): number => W * (0.5 + 0.38 * Math.cos(tick / YEAR * TAU));
const heading = (tick: number): number => -Math.sin(tick / YEAR * TAU);
const bell = (x: number, tick: number): number => Math.exp(-(((x - front(tick)) / WIDE) ** 2));
/** A média do ano em cada coluna, para que nenhuma árvore ganhe nem perca com a regra. */
const MEANS = Array.from({ length: TW }, (_, i) => { let s = 0; for (let k = 0; k < 200; k++) s += bell((i + 0.5) * TILE, k / 200 * YEAR); return s / 200; });
const off = (id: number): number => { let n = Math.imul(id ^ 0x9e3779b9, 0x85ebca6b); n = Math.imul(n ^ n >>> 15, 0x2c1b3c6d); return ((n ^ n >>> 13) >>> 0) / 4294967296; };

function rules(w: World): void {
  const sense = w['sense'].bind(w);
  w['sense'] = (c, inp) => {
    sense(c, inp); const o = mode === 'falso' ? off(c.id) : 0;
    inp[SEASON] = heading(w.tick + o * YEAR); inp[COMPASS] = -Math.sin(c.a + (mode === 'falso' ? off(c.id + 7e6) * TAU : 0));
  };
  w['stepPlants'] = () => {
    const { rng, terrain } = w, g = w.growth;
    for (let i = 0; i < w.trees.length; i++) {
      const t = w.trees[i]!;
      if (t.dies < w.tick) { w.trees.splice(i--, 1); w.treesRev++; continue; }
      if (!rng.chance(BANANA_RATE * g * (0.35 + terrain.fertility[tile(t.x, t.y)]!) * bell(t.x, w.tick) / MEANS[Math.floor(t.x / TILE)]!)) continue;
      const a = rng.next() * TAU, d = 10 + 45 * rng.next(), x = t.x + Math.cos(a) * d, y = t.y + Math.sin(a) * d;
      if (x > 0 && y > 0 && x < W && y < H && terrain.elevation[tile(x, y)]! > SEA) w.addFood(BANANA, x, y);
    }
    if (w.trees.length < MIN_TREES && rng.chance(0.01)) w['sproutAnywhere']();
    if (terrain.shallow.length && rng.chance(ALGA_RATE * (0.6 + 0.4 * g))) { const t = rng.pick(terrain.shallow); w.addFood(ALGA, (t % TW + rng.next()) * TILE, (Math.floor(t / TW) + rng.next()) * TILE); }
  };
}

const w = new World(seed); rules(w);
const where: number[][] = [], pops: number[] = [], last = (years - 2) * YEAR; let along = 0, all = 0, ages = 0, dead = 0;
for (let t = 1; t <= years * YEAR; t++) {
  w.step(); w.events.length = 0;
  if (t > 3 * YEAR && t % 600 === 0) pops.push(w.creatures.length);
  if (t <= last || t % 100) continue;
  // Dos que vivem em terra: quanto do que andam é para o lado para onde vai a fruta (1 = todo, 0 = nenhum em especial).
  const land = w.creatures.filter((c) => c.genome[G.aqua]! <= 0.6), s = heading(w.tick);
  for (const c of land) { along += Math.cos(c.a) * c.v * s; all += c.v * Math.abs(s); ages += w.tick - c.born; dead++; }
  if (t % 600 === 0 && land.length) where.push([front(w.tick), land.reduce((a, c) => a + c.x, 0) / land.length]);
}
const mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length;
const [fx, px] = [mean(where.map((p) => p[0]!)), mean(where.map((p) => p[1]!))], follow = mean(where.map((p) => (p[0]! - fx) * (p[1]! - px))) / mean(where.map((p) => (p[0]! - fx) ** 2));

const inp = new Float64Array(NI), out = new Float32Array(NO);
const base = { semente: seed, modo: mode, bichos: Math.round(mean(pops)), fim: w.creatures.length, rumo: +(along / all).toFixed(3), segue: +follow.toFixed(3), idade: Math.round(ages / dead) };
// Ao longo de um ano, a média dos dois sentidos é zero: calá-los é apagar os pesos que os leem.
const whole: Genome[] = w.creatures.map((c) => c.genome.slice()), cut = whole.map((g) => { const o = g.slice(); for (let h = 0; h < NH; h++) o[NG + h * NI + SEASON] = o[NG + h * NI + COMPASS] = 0; return o; });
// Se a resposta à bússola muda com a estação: roda-se cada bicho e pergunta-se-lhe para que lado vira, só com estes dois sentidos a mexer.
let turn = 0; for (const g of whole) { const f = (s: number, e: number) => { inp.fill(0); inp[0] = 1; inp[1] = 0.5; inp[2] = 1; inp[3] = 1; inp[SEASON] = s; inp[COMPASS] = e; think(g, inp, out); return out[1]!; }; turn += (f(1, 1) - f(1, -1) - f(-1, 1) + f(-1, -1)) / 4; }
const trials = (near?: (x: number) => boolean) => { const v: number[] = []; for (let r = 0; r < tries; r++) { const [a, b] = duel(whole, cut, seed, 5000 + r, span, undefined, rules, near); if (a + b) v.push(b / (a + b)); } return v; };
const shares = trials(), close = both ? trials((x) => Math.abs(x - front(0)) < WIDE) : null;
console.log(JSON.stringify({ ...base, vira: +(turn / whole.length).toFixed(4), sem_sentidos: shares.length ? mean(shares) : null, provas: shares.length, ...(close && { sem_sentidos_junto: close.length ? mean(close) : null, provas_junto: close.length }) }));
