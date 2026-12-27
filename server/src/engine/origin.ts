import { G, NG, randomGenome, type Genome } from './genome.ts';
import type { Rng } from './rng.ts';
import { MIDDLE } from './stamina.ts';

/**
 * Todos do mesmo corpo. Sem esta regra, cada bicho que nasce do nada traz um tamanho, umas pernas, uns olhos e um jeito para nadar tirados à
 * sorte: há quem já nasça grande ou bom nadador sem que ninguém o tenha inventado. Com ela têm todos este corpo, e o que for diferente
 * há de vir das cópias com erros. O cérebro continua ao acaso, cada um o seu: alguém tem de descobrir para que serve a boca, e é aí que está a sorte.
 *
 * O corpo é o canto mais simples do que hoje sai à sorte: tamanho, velocidade e vista no mínimo desse sorteio (0,2), só plantas e
 * nem uma ponta de carne, sem saber nadar, liso e cor de barro. O campo de visão, o que dá a cada cria e a mutação ficam a meio. Os genes
 * que vieram depois estão no valor com que todos nascem.
 */
export const FIRST: readonly number[] = (() => {
  const g = new Array<number>(NG).fill(0); g[G.size] = g[G.speed] = g[G.vision] = 0.2; g[G.fov] = g[G.invest] = g[G.mutation] = 0.5; g[G.hue] = 0.05; g[G.breath] = MIDDLE; g[G.shut] = 0.5; return g;
})();
/**
 * Um bicho do nada com o corpo dos primeiros. Os dados do corpo lançam-se à mesma e deitam-se fora: gasta exatamente os que `randomGenome`
 * gastaria, e com o mesmo dado o cérebro é o mesmo, com ou sem a regra.
 */
export function firstGenome(rng: Rng, growing = false): Genome { const g = randomGenome(rng, growing); g.set(FIRST); return g; }

/** Notícia: a primeira espécie com nome cujos vivos, em média, já saíram do que os primeiros eram. Os limites são os dos modos de vida (ver ways.ts), e basta um. */
export const UNLIKE = { swim: 0.6, large: 2 / 3, meat: 0.6 } as const;
/** Se já foi notícia. */
export interface Origin { told: boolean }
