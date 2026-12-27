import { BUG, CRUMB, HALF, STING, type Swarm } from './insects.ts';
import type { Tree } from './world.ts';

/**
 * A seiva doce. Há acácias que dão néctar fora das flores, todo o ano, e onde ele está há formigas. As formigas mordem quem mexe nos ramos onde comem.
 * São três seres ligados sem que nenhum o tenha combinado. Aqui isso é possível, e mais nada.
 *
 * As árvores ganham um gene, `seiva` (ver flora.ts), que começa a zero em todas: quanto néctar dão fora das flores. Bebem-no os enxames que já vivem do
 * néctar, pela conta das flores: a mesma distância, o mesmo jeito, a mesma maneira de o repartir quando são muitos. Um enxame que ali ganhe a vida cresce e não
 * muda de sítio, porque só muda de sítio quem gasta mais do que ganha. Ninguém o manda ficar.
 *
 * A conta é em energia: o que o enxame bebe é o que a árvore paga, em fruta que deixa de dar, e uma banana no ponto vale 42. O que ninguém bebe não custa nada,
 * porque a gota fica cheia e não corre mais. A que já deve muita fruta seca, e deixa de dar seiva até pagar: não dá o que não tem.
 *
 * As operárias estão onde comem. Cada enxame reparte as suas pelas árvores conforme o que tira de cada uma, das flores ou da seiva, e as que não têm sustento cá
 * fora ficam em casa. Quem rói as folhas de uma árvore mexe com as que lá andam, e pode levar uma picada em cada instante a roer: é a picada de sempre, na
 * medida do ferrão do enxame. Também custa ao enxame, que perde operárias. Um enxame sem ferrão bebe na mesma, não gasta nada nisso, e a árvore paga-lhe igual.
 *
 * Nenhum enxame sabe de que árvore é, e nenhum bicho nasce a evitar uma. Quem é picado fica a pensar pior daquela cor de enxame, como quando lhe morde.
 */
/** Seiva que dá por ronda uma árvore com o gene todo e a terra melhor, com enxames que cheguem para a beber toda. É o que uma flor dá no auge (ver NECTAR). */
export const SAP = 1.4;
/** Energia de uma banana no ponto, do tamanho normal: é o câmbio entre seiva e fruta. */
export const FRUIT = 42;
/** Bananas que uma árvore pode ficar a dever antes de a seiva secar. Uma árvore boa dá mais ou menos isso num mês. */
export const CREDIT = 10;
/** Operárias numa árvore com que uma boca é picada em quase dois instantes de cada três. São as de um enxame médio, todas ali (ver HALF). */
export const THICK = 40;
/** O que uma picada das mais fortes custa ao enxame: as operárias que se perdem numa dentada. */
export const SPENT = CRUMB;
/** Abaixo destas operárias não se conta que esteja lá alguém. */
export const FEWEST = 0.05;

/** Seiva que dá por ronda, por cada unidade de enxame que lá vai. `served` é quanto enxame há à volta, e `soil` o que rende o chão. */
export const drip = (gene: number, owes: number, soil: number, served: number): number => gene && owes < CREDIT ? SAP * gene * (0.35 + soil) / (served + HALF) : 0;
/** A probabilidade de uma boca ser picada num instante, com estas operárias na árvore. */
export const stung = (crew: number): number => 1 - Math.exp(-crew / THICK);
/** O que a picada tira a quem rói, e o que custa ao enxame. */
export const jab = (s: Swarm): number => STING * s.genes[BUG.sting]!;
export const toll = (s: Swarm): number => SPENT * s.genes[BUG.sting]!;

/** De cada enxame que lá anda, quantas operárias. */
export type Crew = readonly [swarm: number, workers: number][];
export const crowd = (t: Tree): number => { let n = 0; for (const c of t.crew ?? []) n += c[1]; return n; };
/** Notícia: a primeira picada a quem rói numa árvore com a seiva pelo menos assim. */
export const SWEET = 0.2;
/** Num ano: a energia bebida em seiva, os instantes a roer, e as picadas. */
export type Tally = [drunk: number, gnawed: number, stings: number];
export interface Guards { told: boolean; year: Tally; last: Tally | null }
export const guards = (): Guards => ({ told: false, year: [0, 0, 0], last: null });
export const copyGuards = (g: Guards): Guards => ({ told: g.told, year: [...g.year], last: g.last && [...g.last] });
