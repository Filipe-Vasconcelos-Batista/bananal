import type { Rng } from './rng.ts';
import { MIDDLE } from './stamina.ts';

/** Genes do corpo, todos em [0,1]. A ordem faz parte do formato guardado. */
export const GENES = ['tamanho', 'velocidade', 'visao', 'campo', 'dieta', 'agua', 'investimento', 'mutacao', 'cor', 'padrao', 'cuidado', 'folego', 'asas', 'aprende', 'carapaca', 'dentes'] as const;
export const G = { size: 0, speed: 1, vision: 2, fov: 3, diet: 4, aqua: 5, invest: 6, mutation: 7, hue: 8, pattern: 9, care: 10, breath: 11, wings: 12, learn: 13, shell: 14, teeth: 15 } as const;
export const NG = GENES.length;
/**
 * Genes que existem desde o princípio. O cuidado, o fôlego, as asas, o aprender, a carapaça e os dentes vieram depois e ficam à parte: não contam para separar espécies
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

/** Genoma: NG genes do corpo seguidos de NW pesos do cérebro. */
export type Genome = Float32Array;

export function randomGenome(rng: Rng): Genome {
  const g = new Float32Array(GENOME_LEN);
  for (let i = 0; i < OLD; i++) g[i] = rng.range(0.2, 0.8);
  g[G.diet] = rng.range(0, 0.35);
  g[G.aqua] = rng.range(0, 0.6);
  g[G.hue] = rng.next();
  g[G.breath] = MIDDLE;
  for (let i = NG; i < GENOME_LEN; i++) g[i] = rng.gauss() * 0.8;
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
  const pw = 0.02 + 0.1 * m, sigma = 0.12 + 0.35 * m;
  for (let i = 0; i < OLD; i++) {
    if (!rng.chance(BODY_CHANCE)) continue;
    const v = g[i]! + rng.gauss() * bodyStep(body);
    g[i] = i === G.hue ? v - Math.floor(v) : Math.max(0, Math.min(1, v));
  }
  for (let i = NG; i < GENOME_LEN; i++) {
    if (!rng.chance(pw)) continue;
    const v = rng.chance(0.03) ? rng.gauss() : g[i]! + rng.gauss() * sigma;
    g[i] = Math.max(-4, Math.min(4, v));
  }
  return g;
}

/** Cruza neurónio a neurónio, para não partir circuitos que funcionam juntos. */
export function crossover(a: Genome, b: Genome, rng: Rng): Genome {
  const g = a.slice();
  for (let i = 0; i < OLD; i++) if (rng.chance(0.5)) g[i] = b[i]!;
  for (let h = 0; h < NH; h++) if (rng.chance(0.5)) {
    const o = NG + h * NI;
    for (let i = 0; i < NI; i++) g[o + i] = b[o + i]!;
    for (let k = 0; k < NO; k++) { const w = NG + NH * NI + k * (NH + 1) + h; g[w] = b[w]!; }
  }
  return g;
}

/** Aceita um genoma vindo de fora: tamanho certo, sem valores impossíveis. */
export function foreignGenome(s: string): Genome | null {
  let g: Genome;
  try { g = decodeGenome(s); } catch { return null; }
  for (let i = 0; i < GENOME_LEN; i++) { const v = g[i]!; if (!Number.isFinite(v) || (i < NG ? v < 0 || v > 1 : Math.abs(v) > 4)) return null; }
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
  let brain = 0;
  for (let i = NG; i < GENOME_LEN; i++) { const d = a[i]! - b[i]!; brain += d * d; }
  return Math.sqrt(body / OLD) * 4 + Math.sqrt(brain / NW) * 1.1;
}

const hidden = new Float64Array(NH);
export function think(g: Genome, inp: Float64Array, out: Float32Array, hiddenOut?: Float32Array): void {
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
 */
export function encodeGenome(g: Genome): string {
  let body = NG; while (body > G.breath && g[body - 1] === LATER[body - 1 - OLD]![1]) body--;
  const v = body < NG ? Float32Array.from([...g.subarray(0, body), ...g.subarray(NG)]) : g;
  return Buffer.from(v.buffer, v.byteOffset, v.byteLength).toString('base64');
}
/** Também lê genomas de antes de um ou mais dos genes que vieram depois: os que faltam entram com o valor com que todos nascem. */
export function decodeGenome(s: string): Genome {
  const b = Buffer.from(s, 'base64'), missing = GENOME_LEN - b.length / 4;
  if (!Number.isInteger(missing) || missing < 0 || missing > LATER.length) throw new Error('genoma com tamanho errado');
  const raw = new Float32Array(new Uint8Array(b).buffer);
  if (!missing) return raw;
  const g = new Float32Array(GENOME_LEN), body = NG - missing;
  for (const [gene, born] of LATER) g[gene] = born;
  g.set(raw.subarray(0, body)); g.set(raw.subarray(body), NG);
  return g;
}
