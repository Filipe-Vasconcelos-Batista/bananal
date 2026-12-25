import type { Rng } from './rng.ts';

/**
 * O ADN das bananeiras. Quatro genes em [0,1]; com todos a meio, a árvore é a de sempre. Cada um tem um preço:
 * - polpa: frutos grandes e raros, ou pequenos e muitos. A comida total é a mesma. A semente de um fruto grande tem
 *   mais reservas e pega mais vezes, na mesma proporção: sem ninguém a escolher frutos, a polpa não dá vantagem.
 * - casca: o fruto dura mais no chão e resiste a corpos pequenos, mas a árvore dá menos frutos.
 * - raiz: quem a tem funda dá quase o normal na seca; quem a tem curta pode secar. Nos outros tempos, a funda dá menos.
 * - cor: não faz nada. Mostra parentescos, e quanto muda diz quanto pode o acaso.
 */
export const FLORA = ['polpa', 'casca', 'raiz', 'cor'] as const;
export const F = { pulp: 0, husk: 1, root: 2, hue: 3 } as const;
export const NF = FLORA.length;
export type Flora = readonly number[];
/** Genes de uma árvore de antes de haver ADN. */
export const MEAN: Flora = [0.5, 0.5, 0.5, 0.5];

/** Tamanho do fruto: de metade ao dobro. Multiplica a energia e a força da semente, e divide o ritmo. */
export const pulpOf = (pulp: number): number => 2 ** (2 * pulp - 1);
/** Parte do tempo normal que o fruto dura depois de maduro. */
export const lasts = (husk: number): number => 0.6 + 0.8 * husk;
/** Probabilidade de um corpo de tamanho `size` abrir o fruto em cada instante em que lhe toca. */
export const opens = (husk: number, size: number): number => (1 - Math.max(0, 2 * husk - 1) * (1 - size)) ** 4;
/** Parte dos frutos que se perde por ter a casca mais grossa possível em vez da média. */
export const HUSK_COST = 0.2;
/** O mesmo para a raiz, quando não há seca. Quem a tem curta ganha outro tanto. */
export const ROOT_COST = 0.15;
/** Quantas vezes o ritmo de sempre dá esta árvore, com este tempo. */
export const yieldOf = (g: Flora, dry: boolean): number =>
  (1 - HUSK_COST * (2 * g[F.husk]! - 1)) * (1 + (dry ? 1 : -ROOT_COST) * (2 * g[F.root]! - 1)) / pulpOf(g[F.pulp]!);
/** Probabilidade de uma árvore secar quando começa uma seca: só quem tem a raiz mais curta do que a média. */
export const WITHER = 0.5;
export const withers = (root: number): number => WITHER * Math.max(0, 1 - 2 * root);

const STEP = 0.08, HUE_STEP = 0.03;
/** Três casas chegam, e o que se guarda fica pequeno. */
const neat = (v: number): number => Math.round(v * 1000) / 1000;
export const wildFlora = (rng: Rng): Flora => FLORA.map((_, i) => i === F.hue ? neat(rng.next()) % 1 : neat(rng.next()));
/** Cada gene muda metade das vezes: as árvores têm poucas gerações para se adaptarem. */
export function mutateFlora(g: Flora, rng: Rng): Flora {
  return g.map((v, i) => {
    if (!rng.chance(0.5)) return v;
    const n = v + rng.gauss() * (i === F.hue ? HUE_STEP : STEP);
    return i === F.hue ? neat(n - Math.floor(n)) % 1 : neat(Math.max(0, Math.min(1, n)));
  });
}
/** Média dos três genes que contam. */
export function meanFlora(trees: readonly { genes?: Flora }[]): [number, number, number] {
  const s: [number, number, number] = [0, 0, 0];
  for (const t of trees) for (let i = 0; i < 3; i++) s[i]! += (t.genes ?? MEAN)[i]!;
  return s.map((v) => trees.length ? v / trees.length : 0.5) as [number, number, number];
}
