import { EXTRA } from './extra.ts';
import { BORN, DUPLICATE, LOSE, SLOTS } from './mind.ts';
import type { Rng } from './rng.ts';
import { MIDDLE } from './stamina.ts';

/** Genes do corpo, em [0,1], menos os que podem ser negativos (ver `lowest`). A ordem faz parte do formato guardado. */
export const GENES = ['tamanho', 'velocidade', 'visao', 'campo', 'dieta', 'agua', 'investimento', 'mutacao', 'cor', 'padrao', 'cuidado', 'folego', 'asas', 'aprende', 'carapaca', 'dentes', 'cantil', 'aperto', 'veneno', 'pele', 'escorrega', 'antidoto', 'exigencia', 'gosto', 'noite', 'mergulho', 'pescoco', 'escavar', 'patas', 'guarda', 'barriga', 'pelo', 'juba', 'paladar', 'comprido', 'frente', 'cauda', 'barbatanas', 'lugar', 'figado', 'ritmo', 'mos', 'obra', 'abreCorpo', 'abreComida', 'abreBichos', 'abreSitio', 'abreCheiro', 'abreOuvido', 'fecho', 'porAcabar', 'ficar', 'sangue', 'durar', 'gostar', 'reabrir', 'gigante', 'familia', 'coar', 'repartir', 'aosSeus', 'prender', 'retribuir', 'hibernar', 'fama', 'defender', 'ovo', 'esperar', 'vigiar', 'zelar', 'muda', 'toupeira'] as const;
export const G = { size: 0, speed: 1, vision: 2, fov: 3, diet: 4, aqua: 5, invest: 6, mutation: 7, hue: 8, pattern: 9, care: 10, breath: 11, wings: 12, learn: 13, shell: 14, teeth: 15, flask: 16, squeeze: 17, venom: 18, skin: 19, slip: 20, antidote: 21, choosy: 22, fancy: 23, night: 24, dive: 25, neck: 26, dig: 27, legs: 28, hoard: 29, gut: 30, fur: 31, mane: 32, palate: 33, long: 34, front: 35, tail: 36, fins: 37, place: 38, liver: 39, pace: 40, mill: 41, dam: 42, openBody: 43, openFood: 44, openOthers: 45, openPlace: 46, openSmell: 47, openSound: 48, shut: 49, undone: 50, stay: 51, blood: 52, last: 53, fond: 54, reopen: 55, giant: 56, clan: 57, sieve: 58, share: 59, own: 60, anchor: 61, repay: 62, torpor: 63, fame: 64, defend: 65, egg: 66, wait: 67, ward: 68, tend: 69, morph: 70, mole: 71 } as const;
export const NG = GENES.length;
/**
 * Genes que existem desde o princípio. O cuidado, o fôlego, as asas, o aprender, a carapaça, os dentes, o cantil, os ataques, as resistências, a escolha de par, os olhos de noite, o mergulho, o pescoço, o escavar, as patas, o guardar, a barriga, o pelo, a juba, o paladar, a forma do corpo, o fígado, o ritmo, as mós, a obra, os sentidos por fechar, o corpo por acabar e o ficar com as crias, o sangue, o durar, o gostar, o reabrir, o gigante, o da família, o coar, o repartir, a quem, o prender, o retribuir, o hibernar, a fama, o defender, o ovo, o esperar, o vigiar, o zelar, a muda e a toupeira vieram depois e ficam à parte: não contam para separar espécies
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
  [G.flask, 0],
  [G.squeeze, 0], [G.venom, 0], [G.skin, 0], [G.slip, 0], [G.antidote, 0],
  [G.choosy, 0], [G.fancy, 0],
  [G.night, 0],
  [G.dive, 0],
  [G.neck, 0],
  [G.dig, 0],
  [G.legs, 0],
  [G.hoard, 0],
  [G.gut, 0],
  [G.fur, 0],
  [G.mane, 0],
  [G.palate, 0],
  [G.long, 0], [G.front, 0], [G.tail, 0], [G.fins, 0], [G.place, 0],
  [G.liver, 0],
  [G.pace, 0],
  [G.mill, 0],
  [G.dam, 0],
  [G.openBody, 0], [G.openFood, 0], [G.openOthers, 0], [G.openPlace, 0], [G.openSmell, 0], [G.openSound, 0], [G.shut, 0.5],
  [G.undone, 0], [G.stay, 0],
  [G.blood, 0],
  [G.last, 0],
  [G.fond, 0], [G.reopen, 0],
  [G.giant, 0],
  [G.clan, 0],
  [G.sieve, 0],
  [G.share, 0], [G.own, 0],
  [G.anchor, 0], [G.repay, 0], [G.torpor, 0], [G.fame, 0], [G.defend, 0], [G.egg, 0], [G.wait, 0], [G.ward, 0], [G.tend, 0], [G.morph, 0], [G.mole, 0],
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
 *
 * Nas ilhas com sentidos a mais (ver extra.ts), o último número diz quais são, um bit por cada um, somado a `MARK` para não se confundir com um
 * peso. Os pesos deles vêm antes: no fim, neurónio a neurónio, nos cérebros de sempre, e a seguir às saídas de cada neurónio nos que crescem.
 * Nesse número cabem 31. Quem tem algum dos seguintes traz mais um número no fim, só para esses (ver `marked`), e quem não tem escreve-se como sempre.
 */
export type Genome = Float32Array;

export const HEAD = NG + NO, UNIT = 2 + NI + NO, OUT = 2 + NI;
/** O último número que se escreve sem erro num genoma. */
const LAST = 2 ** 24 - 1;
/** Quantos expoentes há acima dos pesos, de cada sinal, e onde começam os minúsculos. */
const WIDE = 104, TINY = -60;
const MARK = 2 ** 23, ones = (m: number): number => { let n = 0; for (; m; m &= m - 1) n++; return n; };
/** Os sentidos que cabem no primeiro número, os que cabem no segundo, e o tamanho de que este é: positivo e minúsculo, onde também nenhum peso anda. */
const FIRST = 31, SECOND = 22, FULL = 2 ** FIRST, FAINT = 2 ** -100;
/** Quantos sentidos a mais pode haver. Um conjunto deles é um número inteiro, um bit por cada um: passa dos 32 bits, e por isso não se lhe mexe com `|`, `&` ou `>>`. */
export const MOST = FIRST + SECOND;
const bits = (m: number): number => m < FULL ? ones(m) : ones(m % FULL) + ones(Math.floor(m / FULL));
/** Se o conjunto tem o sentido `k`, e quantos tem antes dele. */
const has = (m: number, k: number): boolean => Math.floor(m / 2 ** k) % 2 === 1;
const below = (m: number, k: number): number => bits(m % 2 ** k);
/** O que diz o primeiro número, ou 0 se for um peso. */
const early = (v: number): number => {
  const big = Math.abs(v); if (v >= MARK && v < 2 * MARK) return v - MARK;
  const low = v < 0 && big < 2 ** (TINY + 1) && big >= 2 ** (TINY + 2 * WIDE - 254); if (!(big >= 2 * MARK && big < Infinity) && !low) return 0;
  const e = Math.floor(Math.log2(big)), up = low ? 2 * WIDE + 1 + TINY - e : v < 0 ? e - 23 : e - 23 + WIDE;
  return up * MARK + (big / 2 ** e - 1) * MARK;
};
/** Se há um segundo número no fim. */
const twice = (g: Genome): boolean => { const v = g[g.length - 1]!; return v >= FAINT && v < 2 * FAINT; };
/** Que sentidos a mais tem este genoma, um bit por cada um de `EXTRA`, e quantos são. */
export const extrasOf = (g: Genome): number => twice(g) ? (g[g.length - 1]! / FAINT - 1) * MARK * FULL + early(g[g.length - 2]!) : early(g[g.length - 1]!);
/** Quantos números ocupa no fim de um genoma dizer que tem estes sentidos. */
const tail = (extras: number): number => extras ? extras < FULL ? 1 : 2 : 0;
/**
 * O que se escreve no fim para dizer os sentidos. Os 23 primeiros cabem na parte certa de um número de 32 bits. Os outros vão no expoente: primeiro nos
 * negativos enormes, depois nos positivos enormes e por fim nos negativos minúsculos, onde nenhum peso anda. Chega para 31. Os seguintes vão na parte
 * certa de outro número, com um expoente só dele, que vem depois. Assim o que já se escrevia escreve-se igual.
 */
const marked = (extras: number): number[] => {
  const low = extras % FULL, up = Math.floor(low / MARK), part = 1 + low % MARK / MARK;
  const first = !up ? MARK + low : up <= WIDE ? -part * 2 ** (23 + up) : up <= 2 * WIDE ? part * 2 ** (23 + up - WIDE) : -part * 2 ** (TINY + 2 * WIDE + 1 - up);
  return !extras ? [] : extras < FULL ? [first] : [first, (1 + Math.floor(extras / FULL) / MARK) * FAINT];
};
export const moreOf = (g: Genome): number => bits(extrasOf(g));
export const grows = (g: Genome): boolean => { const m = extrasOf(g); return g.length !== GENOME_LEN + bits(m) * NH + tail(m); };
/** Quantos números ocupa cada neurónio de um cérebro que cresce. */
const unitOf = (g: Genome): number => UNIT + moreOf(g);
export const neuronsOf = (g: Genome): number => grows(g) ? Math.floor((g.length - HEAD) / unitOf(g)) : NH;
/** Onde está o peso do sentido a mais `j` no neurónio `h`, com `x` desses sentidos. */
const extraAt = (growing: boolean, x: number, h: number, j: number): number => growing ? HEAD + h * (UNIT + x) + UNIT + j : GENOME_LEN + h * x + j;
/** Onde começa o neurónio com este número, ou −1. */
const find = (g: Genome, origin: number): number => { for (let o = HEAD, U = unitOf(g); o + U <= g.length; o += U) if (g[o] === origin) return o; return -1; };
/** Para cada neurónio de `g`, qual é o mesmo em `other`, ou −1. Uma cópia acabada de fazer, que o outro não tem, vale pelo original. */
export function samePieces(g: Genome, other: Genome): number[] {
  if (!grows(g)) return Array.from({ length: NH }, (_, h) => h); const U = unitOf(g);
  return Array.from({ length: neuronsOf(g) }, (_, h) => { const o = HEAD + h * U, own = find(other, g[o]!), j = own < 0 && g[o + 1] ? find(other, g[o + 1]!) : own; return j < 0 ? -1 : (j - HEAD) / U; });
}
/** O mesmo genoma com outros sentidos a mais. Os que faltam entram sem peso nenhum, e pensa-se o mesmo, ou com pesos ao acaso, se vier um dado. */
export function fit(g: Genome, extras: number, rng?: Rng): Genome {
  const had = extrasOf(g); if (had === extras) return g;
  const big = grows(g), n = neuronsOf(g), x = bits(had), y = bits(extras), U = UNIT + x, V = UNIT + y, v = new Float32Array((big ? HEAD + n * V : GENOME_LEN + n * y) + tail(extras));
  v.set(g.subarray(0, big ? HEAD : GENOME_LEN)); if (big) for (let h = 0; h < n; h++) v.set(g.subarray(HEAD + h * U, HEAD + h * U + UNIT), HEAD + h * V);
  for (let h = 0; h < n; h++) for (let k = 0, j = 0; j < y; k++) if (has(extras, k)) v[extraAt(big, y, h, j++)] = has(had, k) ? g[extraAt(big, x, h, below(had, k))]! : rng ? rng.gauss() * 0.8 : 0;
  v.set(marked(extras), v.length - tail(extras));
  return v;
}
/** Dá a `to`, que tem os mesmos neurónios noutro formato, os sentidos a mais de `from`. */
function carry(from: Genome, to: Genome): Genome {
  const x = moreOf(from); if (!x) return to;
  const v = fit(to, extrasOf(from)), a = grows(from), b = grows(v); for (let h = 0; h < neuronsOf(from); h++) for (let j = 0; j < x; j++) v[extraAt(b, x, h, j)] = from[extraAt(a, x, h, j)]!;
  return v;
}

/** Com `growing`, um cérebro que pode crescer. */
export function randomGenome(rng: Rng, growing = false): Genome {
  const g = new Float32Array(growing ? HEAD + BORN * UNIT : GENOME_LEN);
  for (let i = 0; i < OLD; i++) g[i] = rng.range(0.2, 0.8);
  g[G.diet] = rng.range(0, 0.35);
  g[G.aqua] = rng.range(0, 0.6);
  g[G.hue] = rng.next();
  g[G.breath] = MIDDLE;
  g[G.shut] = 0.5;
  for (let i = NG; i < g.length; i++) g[i] = rng.gauss() * 0.8;
  if (growing) for (let h = 0; h < BORN; h++) { g[HEAD + h * UNIT] = h + 1; g[HEAD + h * UNIT + 1] = 0; }
  return g;
}

/** O menor valor de um gene do corpo. Três dos que fazem a forma (ver shape.ts) contam para dois lados, de −1 a 1, com o corpo de sempre a meio, e mudam por passos do dobro do tamanho. */
/**
 * Onde fica o fundo de um gene. Quase todos param no zero, e quem lá está só pode mudar para cima: mesmo um gene que não sirva para nada vai subindo sozinho. Nos que podem ser negativos isso não
 * acontece. Abaixo de zero não fazem nada nem custam nada, e quem os usa pergunta sempre se são maiores do que zero. Se um gene desses for inútil, a média fica à volta de zero; se subir, é porque
 * compensa. A ideia foi dada numa conversa. Um gene novo deve nascer assim.
 */
export const lowest = (gene: number): number => gene === G.ward || gene === G.tend || gene === G.morph || gene === G.mole || gene === G.long || gene === G.front || gene === G.place || gene === G.last ? -1 : 0;

/** Onde nenhuma cópia é perfeita, as crias mudam pelo menos como se o gene da mutação valesse isto. */
export const SLIP = 0.5;
/** Com que frequência e em quanto muda cada gene do corpo. */
const BODY_CHANCE = 0.25, bodyStep = (m: number) => 0.02 + 0.05 * m;
/** Os genes à parte herdam-se e mudam como os outros do corpo: metade das vezes vêm do par, se o houver. */
export function inherit(gene: number, child: Genome, mother: Genome, mate: Genome | null, rng: Rng): void {
  let v = mate && rng.chance(0.5) ? mate[gene]! : mother[gene]!;
  const low = lowest(gene); if (rng.chance(BODY_CHANCE)) v += rng.gauss() * bodyStep(mother[G.mutation]!) * (1 - low);
  child[gene] = gene === G.fancy || gene === G.palate ? v - Math.floor(v) : Math.max(low, Math.min(1, v));
}
export const inheritCare = (child: Genome, mother: Genome, mate: Genome | null, rng: Rng): void => inherit(G.care, child, mother, mate, rng);

const brainStep = (m: number) => ({ pw: 0.02 + 0.1 * m, sigma: 0.12 + 0.35 * m });
const nudge = (w: number, sigma: number, rng: Rng): number => Math.max(-4, Math.min(4, rng.chance(0.03) ? rng.gauss() : w + rng.gauss() * sigma));
/** `body` e `brain` dizem quanto muda cada parte: os dois são o gene da mutação, a não ser numa experiência que os separe. */
export function mutate(parent: Genome, rng: Rng, body = parent[G.mutation]!, m = parent[G.mutation]!): Genome {
  const g = parent.slice();
  const { pw, sigma } = brainStep(m), marked = grows(g), U = unitOf(g), end = marked ? g.length : GENOME_LEN;
  for (let i = 0; i < OLD; i++) {
    if (!rng.chance(BODY_CHANCE)) continue;
    const v = g[i]! + rng.gauss() * bodyStep(body);
    g[i] = i === G.hue ? v - Math.floor(v) : Math.max(0, Math.min(1, v));
  }
  for (let i = NG; i < end; i++) {
    // Os números de origem não são pesos: não mudam ao acaso. Os sentidos a mais mudam à parte.
    if (marked && i >= HEAD) { const p = (i - HEAD) % U; if (p < 2 || p >= UNIT) continue; }
    if (rng.chance(pw)) g[i] = nudge(g[i]!, sigma, rng);
  }
  return g;
}
/** Os pesos dos sentidos a mais mudam como os outros, com um dado à parte, para não mexerem no acaso de mais nada. Muda `g`. */
export function mutateExtras(g: Genome, rng: Rng, m = g[G.mutation]!): Genome {
  const { pw, sigma } = brainStep(m), big = grows(g), x = moreOf(g), n = neuronsOf(g);
  for (let h = 0; h < n; h++) for (let j = 0; j < x; j++) if (rng.chance(pw)) { const i = extraAt(big, x, h, j); g[i] = nudge(g[i]!, sigma, rng); }
  return g;
}

/** Cruza neurónio a neurónio, para não partir circuitos que funcionam juntos. Os dois pais têm os mesmos sentidos, porque são da mesma ilha. */
export function crossover(a: Genome, b: Genome, rng: Rng): Genome {
  const g = a.slice();
  for (let i = 0; i < OLD; i++) if (rng.chance(0.5)) g[i] = b[i]!;
  if (grows(a)) return crossMinds(g, b, rng);
  const x = moreOf(a);
  for (let h = 0; h < NH; h++) if (rng.chance(0.5)) {
    const o = NG + h * NI;
    for (let i = 0; i < NI; i++) g[o + i] = b[o + i]!;
    for (let k = 0; k < NO; k++) { const w = NG + NH * NI + k * (NH + 1) + h; g[w] = b[w]!; }
    for (let j = 0; j < x; j++) { const w = extraAt(false, x, h, j); g[w] = b[w]!; }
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
  const theirs = new Map<number, boolean>(), kept: Genome[] = [], U = unitOf(a), extras = extrasOf(a);
  for (const [g, s] of [[a, 1], [b, -1]] as const) for (let o = HEAD; o + U <= g.length; o += U) {
    let root = s * o; for (let n = next(root); n !== root; n = next(root)) root = n;
    if (!theirs.has(root)) theirs.set(root, rng.chance(0.5));
    if (theirs.get(root) === s < 0 && kept.length < SLOTS) kept.push(g.subarray(o, o + U));
  }
  if (!kept.length) return a;
  const g = new Float32Array(HEAD + kept.length * U + tail(extras)); g.set(a.subarray(0, HEAD)); kept.forEach((k, h) => g.set(k, HEAD + h * U)); g.set(marked(extras), g.length - tail(extras));
  return g;
}
/** De longe a longe, um neurónio a mais ou a menos. `mint` dá um número por estrear. Só numa experiência a cópia não divide a força com o original. */
export function rewire(g: Genome, rng: Rng, mint: () => number, share = true): Genome {
  const n = neuronsOf(g), U = unitOf(g), luck = rng.next(), o = HEAD + rng.int(n) * U;
  if (luck < DUPLICATE && n < SLOTS) {
    const c = new Float32Array(g.length + U), at = HEAD + n * U; c.set(g); c.set(g.subarray(at), at + U); c.set(g.subarray(o, o + U), at); c[at] = mint(); c[at + 1] = g[o]!;
    if (share) for (let k = OUT; k < UNIT; k++) { c[o + k]! /= 2; c[at + k]! /= 2; }
    return c;
  }
  if (luck < 1 - LOSE || n < 2) return g;
  const c = new Float32Array(g.length - U); c.set(g.subarray(0, o)); c.set(g.subarray(o + U), o); return c;
}
/** Onde está o que cada saída faz por si, sem que se sinta nada. */
const habitAt = (g: Genome, k: number): number => grows(g) ? NG + k : NG + NI * NH + k * (NH + 1) + NH;
/** O mesmo corpo sem ligações nenhumas: não sente, não anda e não escolhe. Fica só o hábito de se dividir. Os neurónios e os sentidos continuam lá, calados. */
export function unwired(g: Genome): Genome {
  const v = g.slice(), U = unitOf(g), end = g.length - tail(extrasOf(g)), big = grows(g);
  for (let i = NG; i < end; i++) if (!big || i < HEAD || (i - HEAD) % U > 1) v[i] = 0;
  v[habitAt(v, 3)] = 1; return v;
}
/** Um cérebro de sempre passa a poder crescer, e pensa o mesmo. */
export function widen(g: Genome): Genome {
  const v = new Float32Array(HEAD + NH * UNIT); v.set(g.subarray(0, NG));
  for (let h = 0; h < NH; h++) { const o = HEAD + h * UNIT; v[o] = h + 1; v.set(g.subarray(NG + h * NI, NG + (h + 1) * NI), o + 2); for (let k = 0; k < NO; k++) v[o + OUT + k] = g[NG + NI * NH + k * (NH + 1) + h]!; }
  for (let k = 0; k < NO; k++) v[NG + k] = g[NG + NI * NH + k * (NH + 1) + NH]!;
  return carry(g, v);
}
/** Os pesos pela ordem dos cérebros de sempre, para `n` neurónios: é assim que a página os lê. Os que faltarem ficam a zero. Os dos sentidos a mais vêm a seguir às entradas de cada neurónio. */
export function layered(g: Genome, n = neuronsOf(g)): Float32Array {
  const x = moreOf(g);
  if (x) {
    const plain = layered(fit(g, 0), n), big = grows(g), I = NI + x, v = new Float32Array(plain.length + n * x); v.set(plain.subarray(n * NI), n * I);
    for (let h = 0; h < n; h++) { v.set(plain.subarray(h * NI, (h + 1) * NI), h * I); if (h < neuronsOf(g)) for (let j = 0; j < x; j++) v[h * I + NI + j] = g[extraAt(big, x, h, j)]!; }
    return v;
  }
  if (!grows(g)) return g.subarray(NG);
  const v = new Float32Array(n * NI + (n + 1) * NO);
  for (let h = 0; h < neuronsOf(g); h++) { const o = HEAD + h * UNIT; v.set(g.subarray(o + 2, o + OUT), h * NI); for (let k = 0; k < NO; k++) v[n * NI + k * (n + 1) + h] = g[o + OUT + k]!; }
  for (let k = 0; k < NO; k++) v[n * NI + k * (n + 1) + n] = g[NG + k]!;
  return v;
}
/** O contrário de `widen`: cabe se não tiver neurónios a mais. */
export function narrow(g: Genome): Genome | null {
  if (neuronsOf(g) > NH) return null;
  const v = new Float32Array(GENOME_LEN); v.set(g.subarray(0, NG)); v.set(layered(fit(g, 0), NH), NG); return carry(g, v);
}
/** O maior número de origem que tem. */
export function lastPiece(g: Genome): number { let n = 0; for (let o = HEAD, U = unitOf(g); o + U <= g.length; o += U) n = Math.max(n, g[o]!); return n; }
/** Quem vem de outra ilha traz números que aqui podem ser de outra peça: troca-os todos, menos os dos primeiros bichos. */
export function renumber(g: Genome, mint: () => number): Genome {
  const v = g.slice(), U = unitOf(g), fresh = new Map<number, number>(), marks: number[] = []; for (let o = HEAD; o + U <= g.length; o += U) marks.push(g[o]!);
  for (const m of marks.sort((x, y) => x - y)) fresh.set(m, m <= BORN ? m : mint());
  for (let o = HEAD; o + U <= g.length; o += U) { v[o] = fresh.get(g[o]!)!; v[o + 1] = fresh.get(g[o + 1]!) ?? 0; }
  return v;
}

/** Nenhum peso é tão pequeno sem ser zero: abaixo disto só há números que dizem os sentidos. Um deles no lugar de um peso é sinal de que o fim se estragou. */
const SPECK = 2 ** (TINY + 1);
/** Aceita um genoma vindo de fora: tamanho certo, sem valores impossíveis. */
export function foreignGenome(s: string): Genome | null {
  let g: Genome;
  try { g = decodeGenome(s); } catch { return null; }
  const marked = grows(g), U = unitOf(g), last = g.length - tail(extrasOf(g)), seen = new Set<number>();
  for (let i = 0; i < g.length; i++) { const v = g[i]!; if (!Number.isFinite(v) || i < last && !(marked && i >= HEAD && (i - HEAD) % U < 2) && (i < NG ? v < lowest(i) || v > 1 : Math.abs(v) > 4 || v !== 0 && Math.abs(v) < SPECK)) return null; }
  // Cada número só aparece uma vez, e uma cópia é sempre mais nova do que o original.
  if (marked) for (let o = HEAD; o + U <= g.length; o += U) { const n = g[o]!, from = g[o + 1]!; if (!Number.isInteger(n) || !Number.isInteger(from) || n < 1 || n > LAST || from < 0 || from >= n || seen.has(n)) return null; seen.add(n); }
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
  let brain = 0; const x = moreOf(a) * NH;
  for (let i = NG; i < GENOME_LEN + x; i++) { const d = a[i]! - b[i]!; brain += d * d; }
  return Math.sqrt(body / OLD) * 4 + Math.sqrt(brain / (NW + x)) * 1.1;
}

/** Compara peças com o mesmo número. A que só um tem compara-se com aquela de que foi copiada, se o outro a tiver, e senão com nada: uma cópia acabada de fazer quase não conta. */
function mindGap(a: Genome, b: Genome): number {
  let sum = 0, n = NO; const U = unitOf(a);
  const match = (g: Genome, o: number, other: Genome): number => { for (let m = g[o]!; m;) { const j = find(other, m); if (j >= 0) return j; const k = find(g, m); m = k < 0 ? 0 : g[k + 1]!; } return -1; };
  const add = (g: Genome, o: number, other: Genome) => { const j = match(g, o, other); for (let k = 2; k < U; k++) { const d = g[o + k]! - (j < 0 ? 0 : other[j + k]!); sum += d * d; } n += U - 2; };
  for (let k = NG; k < HEAD; k++) { const d = a[k]! - b[k]!; sum += d * d; }
  for (let o = HEAD; o + U <= a.length; o += U) add(a, o, b);
  for (let o = HEAD; o + U <= b.length; o += U) if (find(a, b[o]!) < 0) add(b, o, a);
  return Math.sqrt(sum / n);
}

const hidden = new Float64Array(NH), many = new Float64Array(SLOTS), sums = new Float64Array(NO);
function thinkGrown(g: Genome, inp: Float64Array, out: Float32Array, hiddenOut?: Float32Array): void {
  sums.fill(0); const x = moreOf(g), U = UNIT + x;
  for (let o = HEAD, h = 0; o + U <= g.length; o += U, h++) {
    let s = 0;
    for (let i = 0; i < NI; i++) s += g[o + 2 + i]! * inp[i]!;
    for (let j = 0; j < x; j++) s += g[o + UNIT + j]! * inp[NI + j]!;
    many[h] = s = Math.tanh(s);
    for (let k = 0; k < NO; k++) sums[k]! += g[o + OUT + k]! * s;
  }
  for (let k = 0; k < NO; k++) out[k] = Math.tanh(sums[k]! + g[NG + k]!);
  if (hiddenOut) hiddenOut.set(many.subarray(0, neuronsOf(g)));
}
/** As entradas que este cérebro espera, a zero: as de sempre e, a seguir, as dos sentidos a mais que tem. */
export const blankInputs = (g: Genome): Float64Array => new Float64Array(NI + moreOf(g));
export function think(g: Genome, inp: Float64Array, out: Float32Array, hiddenOut?: Float32Array): void {
  if (grows(g)) return thinkGrown(g, inp, out, hiddenOut);
  let w = NG; const x = moreOf(g);
  for (let h = 0; h < NH; h++) {
    let s = 0;
    for (let i = 0; i < NI; i++) s += g[w++]! * inp[i]!;
    for (let j = 0; j < x; j++) s += g[GENOME_LEN + h * x + j]! * inp[NI + j]!;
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
 * Um cérebro que cresce escreve-se de outra maneira, que diz a versão e quantos genes do corpo tem: `n1.` com o número de genes do corpo e os
 * números todos. Nesses escrevem-se sempre os genes até aos dentes, pela mesma razão.
 */
export function encodeGenome(g: Genome): string {
  const big = grows(g); let body = NG; while (body > (big ? G.flask : G.breath) && g[body - 1] === LATER[body - 1 - OLD]![1]) body--;
  const v = body < NG ? Float32Array.from([...g.subarray(0, body), ...g.subarray(NG)]) : g;
  return (big ? `n1.${body}:` : '') + Buffer.from(v.buffer, v.byteOffset, v.byteLength).toString('base64');
}
/** Os números de um genoma escrito. Se traz sentidos a mais, têm de ser dos que aqui existem. */
function numbers(s: string): Float32Array {
  const raw = new Float32Array(new Uint8Array(Buffer.from(s, 'base64')).buffer), extras = extrasOf(raw);
  if (!Number.isInteger(extras) || extras >= 2 ** EXTRA.length) throw new Error('genoma com sentidos desconhecidos');
  return raw;
}
/** Também lê genomas de antes de um ou mais dos genes que vieram depois: os que faltam entram com o valor com que todos nascem. */
export function decodeGenome(s: string): Genome {
  const grown = /^n1\.(\d+):/.exec(s); if (grown) return decodeGrown(s.slice(grown[0].length), +grown[1]!);
  const raw = numbers(s), m = extrasOf(raw), full = GENOME_LEN + bits(m) * NH + tail(m), missing = full - raw.length;
  if (missing < 0 || missing > LATER.length) throw new Error('genoma com tamanho errado');
  if (!missing) return raw;
  const g = new Float32Array(full), body = NG - missing;
  for (const [gene, born] of LATER) g[gene] = born;
  g.set(raw.subarray(0, body)); g.set(raw.subarray(body), NG);
  return g;
}
function decodeGrown(s: string, body: number): Genome {
  const raw = numbers(s), m = extrasOf(raw), n = (raw.length - tail(m) - body - NO) / (UNIT + bits(m));
  if (!Number.isInteger(n) || n < 1 || n > SLOTS || body > NG || body < NG - LATER.length) throw new Error('genoma com tamanho errado');
  const g = new Float32Array(HEAD + raw.length - body - NO);
  for (const [gene, born] of LATER) g[gene] = born;
  g.set(raw.subarray(0, body)); g.set(raw.subarray(body), NG);
  return g;
}
