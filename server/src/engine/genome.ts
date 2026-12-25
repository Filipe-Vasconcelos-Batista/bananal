import type { Rng } from './rng.ts';

/** Genes do corpo, todos em [0,1]. A ordem faz parte do formato guardado. */
export const GENES = ['tamanho', 'velocidade', 'visao', 'campo', 'dieta', 'agua', 'investimento', 'mutacao', 'cor', 'padrao', 'cuidado'] as const;
export const G = { size: 0, speed: 1, vision: 2, fov: 3, diet: 4, aqua: 5, invest: 6, mutation: 7, hue: 8, pattern: 9, care: 10 } as const;
export const NG = GENES.length;
/**
 * Genes que existem desde o princípio. O cuidado veio depois e fica à parte: não conta para separar espécies e
 * sorteia-se com outro dado (ver `inheritCare`), para que uma ilha onde ninguém cuida viva exatamente a mesma história.
 */
const OLD = 10;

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
  for (let i = NG; i < GENOME_LEN; i++) g[i] = rng.gauss() * 0.8;
  return g;
}

/** Com que frequência e em quanto muda cada gene do corpo. */
const BODY_CHANCE = 0.25, bodyStep = (m: number) => 0.02 + 0.05 * m;
/** O cuidado herda-se e muda como os outros genes do corpo: metade das vezes vem do par, se o houver. */
export function inheritCare(child: Genome, mother: Genome, mate: Genome | null, rng: Rng): void {
  let v = mate && rng.chance(0.5) ? mate[G.care]! : mother[G.care]!;
  if (rng.chance(BODY_CHANCE)) v += rng.gauss() * bodyStep(mother[G.mutation]!);
  child[G.care] = Math.max(0, Math.min(1, v));
}

export function mutate(parent: Genome, rng: Rng): Genome {
  const g = parent.slice();
  const m = parent[G.mutation]!;
  const pw = 0.02 + 0.1 * m, sigma = 0.12 + 0.35 * m;
  for (let i = 0; i < OLD; i++) {
    if (!rng.chance(BODY_CHANCE)) continue;
    const v = g[i]! + rng.gauss() * bodyStep(m);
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

export const encodeGenome = (g: Genome): string => Buffer.from(g.buffer, g.byteOffset, g.byteLength).toString('base64');
/** Também lê genomas de antes do cuidado, que têm menos um número: entram com o gene a 0. */
export function decodeGenome(s: string): Genome {
  const b = Buffer.from(s, 'base64');
  if (b.length !== GENOME_LEN * 4 && b.length !== (GENOME_LEN - 1) * 4) throw new Error('genoma com tamanho errado');
  const raw = new Float32Array(new Uint8Array(b).buffer);
  if (raw.length === GENOME_LEN) return raw;
  const g = new Float32Array(GENOME_LEN);
  g.set(raw.subarray(0, OLD)); g.set(raw.subarray(OLD), NG);
  return g;
}
