import { BORN, DUPLICATE, LOSE, SLOTS } from './mind.ts';
import type { Rng } from './rng.ts';
import { MIDDLE } from './stamina.ts';

/** Genes do corpo, todos em [0,1]. A ordem faz parte do formato guardado. */
export const GENES = ['tamanho', 'velocidade', 'visao', 'campo', 'dieta', 'agua', 'investimento', 'mutacao', 'cor', 'padrao', 'cuidado', 'folego', 'asas', 'aprende', 'carapaca', 'dentes', 'aperto', 'veneno', 'pele', 'escorrega', 'antidoto'] as const;
export const G = { size: 0, speed: 1, vision: 2, fov: 3, diet: 4, aqua: 5, invest: 6, mutation: 7, hue: 8, pattern: 9, care: 10, breath: 11, wings: 12, learn: 13, shell: 14, teeth: 15, squeeze: 16, venom: 17, skin: 18, slip: 19, antidote: 20 } as const;
export const NG = GENES.length;
/**
 * Genes que existem desde o princípio. O cuidado, o fôlego, as asas, o aprender, a carapaça, os dentes, os ataques e as resistências vieram depois e ficam à parte: não contam para separar espécies
 * e sorteiam-se com outro dado (ver `inherit`), para que uma ilha sem essas regras viva exatamente a mesma história.
 */
const OLD = 10;
/** Os que vieram depois de já haver ilhas guardadas, do mais antigo para o mais novo, e o valor com que todos nascem. */
const LATER: readonly (readonly [gene: number, born: number])[] = [
  [G.care, 0],
  [G.breath, MIDDLE],
  [G.wings, 0],
  [G.learn, 0],
  [G.shell, 0],
  [G.teeth, 0],
  [G.squeeze, 0], [G.venom, 0], [G.skin, 0], [G.slip, 0], [G.antidote, 0],
];

export const INPUTS = [
  'constante', 'energia', 'saúde', 'luz', 'planta: perto', 'planta: lado', 'planta: frente', 'planta: madura',
  'carne: perto', 'carne: lado', 'carne: frente', 'bicho: perto', 'bicho: lado', 'bicho: frente', 'bicho: maior',
  'bicho: parente', 'bicho: brilho', 'água aqui', 'água à frente', 'memória 1', 'memória 2', 'acaso',
] as const;
export const OUTPUTS = ['andar', 'virar', 'morder', 'reproduzir', 'brilhar', 'memória 1', 'memória 2'] as const;
export const NI = INPUTS.length;
export const NH = 10;
export const NO = OUTPUTS.length;
/** Pesos entrada→oculta, depois oculta→saída com um viés por saída. */
export const NW = NI * NH + (NH + 1) * NO;
export const GENOME_LEN = NG + NW;

/**
 * Genoma: NG genes do corpo seguidos de NW pesos do cérebro. Onde o cérebro cresce tem outro tamanho: NG genes, um viés por saída e, por
 * cada neurónio, o número de origem, o daquele de que foi copiado (0 se de nenhum), os pesos de entrada e os de saída.
 */
export type Genome = Float32Array;

export const HEAD = NG + NO, UNIT = 2 + NI + NO, OUT = 2 + NI;
/** O último número que se escreve sem erro num genoma. */
const LAST = 2 ** 24 - 1;
export const grows = (g: Genome): boolean => g.length !== GENOME_LEN;
export const neuronsOf = (g: Genome): number => grows(g) ? (g.length - HEAD) / UNIT : NH;
/** Onde começa o neurónio com este número, ou −1. */
const find = (g: Genome, origin: number): number => { for (let o = HEAD; o < g.length; o += UNIT) if (g[o] === origin) return o; return -1; };
/** Os números de origem não são pesos: não mudam ao acaso. */
const isMark = (i: number): boolean => i >= HEAD && (i - HEAD) % UNIT < 2;

/** Com `growing`, um cérebro que pode crescer. */
export function randomGenome(rng: Rng, growing = false): Genome {
  const g = new Float32Array(growing ? HEAD + BORN * UNIT : GENOME_LEN);
  for (let i = 0; i < OLD; i++) g[i] = rng.range(0.2, 0.8);
  g[G.diet] = rng.range(0, 0.35);
  g[G.aqua] = rng.range(0, 0.6);
  g[G.hue] = rng.next();
  g[G.breath] = MIDDLE;
  for (let i = NG; i < g.length; i++) g[i] = rng.gauss() * 0.8;
  if (growing) for (let h = 0; h < BORN; h++) { g[HEAD + h * UNIT] = h + 1; g[HEAD + h * UNIT + 1] = 0; }
  return g;
}

/** Com que frequência e em quanto muda cada gene do corpo. */
const BODY_CHANCE = 0.25, bodyStep = (m: number) => 0.02 + 0.05 * m;
/** Os genes à parte herdam-se e mudam como os outros do corpo: metade das vezes vêm do par, se o houver. */
export function inherit(gene: number, child: Genome, mother: Genome, mate: Genome | null, rng: Rng): void {
  let v = mate && rng.chance(0.5) ? mate[gene]! : mother[gene]!;
  if (rng.chance(BODY_CHANCE)) v += rng.gauss() * bodyStep(mother[G.mutation]!);
  child[gene] = Math.max(0, Math.min(1, v));
}
export const inheritCare = (child: Genome, mother: Genome, mate: Genome | null, rng: Rng): void => inherit(G.care, child, mother, mate, rng);

/** `body` e `brain` dizem quanto muda cada parte: os dois são o gene da mutação, a não ser numa experiência que os separe. */
export function mutate(parent: Genome, rng: Rng, body = parent[G.mutation]!, m = parent[G.mutation]!): Genome {
  const g = parent.slice();
  const pw = 0.02 + 0.1 * m, sigma = 0.12 + 0.35 * m, marked = grows(g);
  for (let i = 0; i < OLD; i++) {
    if (!rng.chance(BODY_CHANCE)) continue;
    const v = g[i]! + rng.gauss() * bodyStep(body);
    g[i] = i === G.hue ? v - Math.floor(v) : Math.max(0, Math.min(1, v));
  }
  for (let i = NG; i < g.length; i++) {
    if (marked && isMark(i) || !rng.chance(pw)) continue;
    const v = rng.chance(0.03) ? rng.gauss() : g[i]! + rng.gauss() * sigma;
    g[i] = Math.max(-4, Math.min(4, v));
  }
  return g;
}

/** Cruza neurónio a neurónio, para não partir circuitos que funcionam juntos. */
export function crossover(a: Genome, b: Genome, rng: Rng): Genome {
  const g = a.slice();
  for (let i = 0; i < OLD; i++) if (rng.chance(0.5)) g[i] = b[i]!;
  if (grows(a)) return crossMinds(g, b, rng);
  for (let h = 0; h < NH; h++) if (rng.chance(0.5)) {
    const o = NG + h * NI;
    for (let i = 0; i < NI; i++) g[o + i] = b[o + i]!;
    for (let k = 0; k < NO; k++) { const w = NG + NH * NI + k * (NH + 1) + h; g[w] = b[w]!; }
  }
  return g;
}

/** Cada família de peças vem toda de um dos pais (ver mind.ts). Um lugar em `b` escreve-se com sinal menos. */
function crossMinds(a: Genome, b: Genome, rng: Rng): Genome {
  const next = (p: number): number => {
    const s = Math.sign(p), i = p * s, own = s > 0 ? a : b, other = s > 0 ? b : a, same = find(other, own[i]!); if (same >= 0) return s > 0 ? p : same;
    const from = own[i + 1]!; if (!from) return p;
    const here = find(own, from); if (here >= 0) return s * here;
    const there = find(other, from); return there >= 0 ? -s * there : p;
  };
  const theirs = new Map<number, boolean>(), kept: Genome[] = [];
  for (const [g, s] of [[a, 1], [b, -1]] as const) for (let o = HEAD; o < g.length; o += UNIT) {
    let root = s * o; for (let n = next(root); n !== root; n = next(root)) root = n;
    if (!theirs.has(root)) theirs.set(root, rng.chance(0.5));
    if (theirs.get(root) === s < 0 && kept.length < SLOTS) kept.push(g.subarray(o, o + UNIT));
  }
  if (!kept.length) return a;
  const g = new Float32Array(HEAD + kept.length * UNIT); g.set(a.subarray(0, HEAD)); kept.forEach((k, h) => g.set(k, HEAD + h * UNIT));
  return g;
}
/** De longe a longe, um neurónio a mais ou a menos. `mint` dá um número por estrear. Só numa experiência a cópia não divide a força com o original. */
export function rewire(g: Genome, rng: Rng, mint: () => number, share = true): Genome {
  const n = neuronsOf(g), luck = rng.next(), o = HEAD + rng.int(n) * UNIT;
  if (luck < DUPLICATE && n < SLOTS) {
    const c = new Float32Array(g.length + UNIT), at = g.length; c.set(g); c.set(g.subarray(o, o + UNIT), at); c[at] = mint(); c[at + 1] = g[o]!;
    if (share) for (let k = OUT; k < UNIT; k++) { c[o + k]! /= 2; c[at + k]! /= 2; }
    return c;
  }
  if (luck < 1 - LOSE || n < 2) return g;
  const c = new Float32Array(g.length - UNIT); c.set(g.subarray(0, o)); c.set(g.subarray(o + UNIT), o); return c;
}
/** Um cérebro de sempre passa a poder crescer, e pensa o mesmo. */
export function widen(g: Genome): Genome {
  const v = new Float32Array(HEAD + NH * UNIT); v.set(g.subarray(0, NG));
  for (let h = 0; h < NH; h++) { const o = HEAD + h * UNIT; v[o] = h + 1; v.set(g.subarray(NG + h * NI, NG + (h + 1) * NI), o + 2); for (let k = 0; k < NO; k++) v[o + OUT + k] = g[NG + NI * NH + k * (NH + 1) + h]!; }
  for (let k = 0; k < NO; k++) v[NG + k] = g[NG + NI * NH + k * (NH + 1) + NH]!;
  return v;
}
/** Os pesos pela ordem dos cérebros de sempre, para `n` neurónios: é assim que a página os lê. Os que faltarem ficam a zero. */
export function layered(g: Genome, n = neuronsOf(g)): Float32Array {
  if (!grows(g)) return g.subarray(NG);
  const v = new Float32Array(n * NI + (n + 1) * NO);
  for (let h = 0; h < neuronsOf(g); h++) { const o = HEAD + h * UNIT; v.set(g.subarray(o + 2, o + OUT), h * NI); for (let k = 0; k < NO; k++) v[n * NI + k * (n + 1) + h] = g[o + OUT + k]!; }
  for (let k = 0; k < NO; k++) v[n * NI + k * (n + 1) + n] = g[NG + k]!;
  return v;
}
/** O contrário de `widen`: cabe se não tiver neurónios a mais. */
export function narrow(g: Genome): Genome | null {
  if (neuronsOf(g) > NH) return null;
  const v = new Float32Array(GENOME_LEN); v.set(g.subarray(0, NG)); v.set(layered(g, NH), NG); return v;
}
/** O maior número de origem que tem. */
export function lastPiece(g: Genome): number { let n = 0; for (let o = HEAD; o < g.length; o += UNIT) n = Math.max(n, g[o]!); return n; }
/** Quem vem de outra ilha traz números que aqui podem ser de outra peça: troca-os todos, menos os dos primeiros bichos. */
export function renumber(g: Genome, mint: () => number): Genome {
  const v = g.slice(), fresh = new Map<number, number>(), marks: number[] = []; for (let o = HEAD; o < g.length; o += UNIT) marks.push(g[o]!);
  for (const m of marks.sort((x, y) => x - y)) fresh.set(m, m <= BORN ? m : mint());
  for (let o = HEAD; o < g.length; o += UNIT) { v[o] = fresh.get(g[o]!)!; v[o + 1] = fresh.get(g[o + 1]!) ?? 0; }
  return v;
}

/** Aceita um genoma vindo de fora: tamanho certo, sem valores impossíveis. */
export function foreignGenome(s: string): Genome | null {
  let g: Genome;
  try { g = decodeGenome(s); } catch { return null; }
  const marked = grows(g), seen = new Set<number>();
  for (let i = 0; i < g.length; i++) { const v = g[i]!; if (!Number.isFinite(v) || !(marked && isMark(i)) && (i < NG ? v < 0 || v > 1 : Math.abs(v) > 4)) return null; }
  // Cada número só aparece uma vez, e uma cópia é sempre mais nova do que o original.
  if (marked) for (let o = HEAD; o < g.length; o += UNIT) { const n = g[o]!, from = g[o + 1]!; if (!Number.isInteger(n) || !Number.isInteger(from) || n < 1 || n > LAST || from < 0 || from >= n || seen.has(n)) return null; seen.add(n); }
  return g;
}

/** Distância genética: 1 corresponde aproximadamente ao limiar de espécie. */
export function distance(a: Genome, b: Genome): number {
  let body = 0;
  for (let i = 0; i < OLD; i++) {
    let d = Math.abs(a[i]! - b[i]!);
    if (i === G.hue) d = Math.min(d, 1 - d) * 0.5;
    body += d * d;
  }
  if (grows(a)) return Math.sqrt(body / OLD) * 4 + mindGap(a, b) * 1.1;
  let brain = 0;
  for (let i = NG; i < GENOME_LEN; i++) { const d = a[i]! - b[i]!; brain += d * d; }
  return Math.sqrt(body / OLD) * 4 + Math.sqrt(brain / NW) * 1.1;
}

/** Compara peças com o mesmo número. A que só um tem compara-se com aquela de que foi copiada, se o outro a tiver, e senão com nada: uma cópia acabada de fazer quase não conta. */
function mindGap(a: Genome, b: Genome): number {
  let sum = 0, n = NO;
  const match = (g: Genome, o: number, other: Genome): number => { for (let m = g[o]!; m;) { const j = find(other, m); if (j >= 0) return j; const k = find(g, m); m = k < 0 ? 0 : g[k + 1]!; } return -1; };
  const add = (g: Genome, o: number, other: Genome) => { const j = match(g, o, other); for (let k = 2; k < UNIT; k++) { const d = g[o + k]! - (j < 0 ? 0 : other[j + k]!); sum += d * d; } n += NI + NO; };
  for (let k = NG; k < HEAD; k++) { const d = a[k]! - b[k]!; sum += d * d; }
  for (let o = HEAD; o < a.length; o += UNIT) add(a, o, b);
  for (let o = HEAD; o < b.length; o += UNIT) if (find(a, b[o]!) < 0) add(b, o, a);
  return Math.sqrt(sum / n);
}

const hidden = new Float64Array(NH), many = new Float64Array(SLOTS), sums = new Float64Array(NO);
function thinkGrown(g: Genome, inp: Float64Array, out: Float32Array, hiddenOut?: Float32Array): void {
  sums.fill(0);
  for (let o = HEAD, h = 0; o < g.length; o += UNIT, h++) {
    let s = 0;
    for (let i = 0; i < NI; i++) s += g[o + 2 + i]! * inp[i]!;
    many[h] = s = Math.tanh(s);
    for (let k = 0; k < NO; k++) sums[k]! += g[o + OUT + k]! * s;
  }
  for (let k = 0; k < NO; k++) out[k] = Math.tanh(sums[k]! + g[NG + k]!);
  if (hiddenOut) hiddenOut.set(many.subarray(0, neuronsOf(g)));
}
export function think(g: Genome, inp: Float64Array, out: Float32Array, hiddenOut?: Float32Array): void {
  if (grows(g)) return thinkGrown(g, inp, out, hiddenOut);
  let w = NG;
  for (let h = 0; h < NH; h++) {
    let s = 0;
    for (let i = 0; i < NI; i++) s += g[w++]! * inp[i]!;
    hidden[h] = Math.tanh(s);
  }
  for (let k = 0; k < NO; k++) {
    let s = 0;
    for (let h = 0; h < NH; h++) s += g[w++]! * hidden[h]!;
    out[k] = Math.tanh(s + g[w++]!);
  }
  if (hiddenOut) hiddenOut.set(hidden);
}

/**
 * Os últimos genes que estão no valor com que todos nascem não se escrevem, como antes de existirem: sem essas regras, o que se
 * guarda é igual, letra a letra. O cuidado escreve-se sempre, porque já se escrevia.
 * Um cérebro que cresce escreve-se de outra maneira, que diz a versão e quantos genes do corpo tem: `n1.` com o número de genes do corpo e os números todos.
 * Também aí se calam os últimos, mas só os que vieram depois dos dentes: os outros já se escreviam.
 */
export function encodeGenome(g: Genome): string {
  const least = grows(g) ? G.teeth + 1 : G.breath; let body = NG; while (body > least && g[body - 1] === LATER[body - 1 - OLD]![1]) body--;
  const v = body < NG ? Float32Array.from([...g.subarray(0, body), ...g.subarray(NG)]) : g;
  return `${grows(g) ? `n1.${body}:` : ''}${Buffer.from(v.buffer, v.byteOffset, v.byteLength).toString('base64')}`;
}
/** Também lê genomas de antes de um ou mais dos genes que vieram depois: os que faltam entram com o valor com que todos nascem. */
export function decodeGenome(s: string): Genome {
  const grown = /^n1\.(\d+):/.exec(s); if (grown) return decodeGrown(s.slice(grown[0].length), +grown[1]!);
  const b = Buffer.from(s, 'base64'), missing = GENOME_LEN - b.length / 4;
  if (!Number.isInteger(missing) || missing < 0 || missing > LATER.length) throw new Error('genoma com tamanho errado');
  const raw = new Float32Array(new Uint8Array(b).buffer);
  if (!missing) return raw;
  const g = new Float32Array(GENOME_LEN), body = NG - missing;
  for (const [gene, born] of LATER) g[gene] = born;
  g.set(raw.subarray(0, body)); g.set(raw.subarray(body), NG);
  return g;
}
function decodeGrown(s: string, body: number): Genome {
  const b = Buffer.from(s, 'base64'), n = (b.length / 4 - body - NO) / UNIT;
  if (!Number.isInteger(n) || n < 1 || n > SLOTS || body > NG || body < NG - LATER.length) throw new Error('genoma com tamanho errado');
  const raw = new Float32Array(new Uint8Array(b).buffer), g = new Float32Array(HEAD + n * UNIT);
  for (const [gene, born] of LATER) g[gene] = born;
  g.set(raw.subarray(0, body)); g.set(raw.subarray(body), NG);
  return g;
}
