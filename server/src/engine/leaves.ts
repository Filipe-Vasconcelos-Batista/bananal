import { CROWN, STRETCH } from './wings.ts';
import { pluck, type Menu } from './grass.ts';
import type { Rng } from './rng.ts';

/**
 * As folhas. Outra mesa por cima da erva, para quem lá chega, e a primeira comida que pode responder: a árvore que cresce foge às bocas, e paga-o em
 * fruta. Come-se como a erva, a andar devagar de boca fechada, e com os números dela, mas aos punhados: arrancar cresce com o tamanho ao quadrado, aproveitar cresce
 * mais uma vez com ele. Quem está debaixo de uma copa e em cima de erva come a que lhe der mais nesse instante, porque a boca é só uma.
 *
 * A altura de uma árvore vai de 0 a 1. Nascem todas a meio, e cada uma sai à mãe com uma pequena mudança. O pescoço é um gene que começa a 0 em todos.
 * Chega-se a uma altura com o corpo e com o pescoço, a somar, e a conta é uma curva lisa: cada bocadinho de pescoço já apanha mais folhas de uma
 * árvore do meio, sem nenhum vale pelo caminho.
 */
/** Quantas casas de prado cheio valem as folhas de uma copa inteira. */
export const FOLIAGE = 15;
/** Fruta que dão as árvores onde se comem as folhas, em vezes a de sempre: as folhas não vêm a mais. */
export const LEAF_FRUIT = 0.65;
/** Parte da fruta que ainda dá uma árvore sem folha nenhuma. */
export const BARE = 0.2;
/** Parte da fruta que custa ser a mais alta possível em vez de ficar a meio. A mais baixa ganha outro tanto. */
export const TALL_COST = 0.25;
/** Desvio-padrão da altura de uma filha à volta da da mãe. As árvores têm poucas gerações: menos do que isto não chegava a ver-se. */
export const TALL_STEP = 0.1;
/** Folhas que se arrancam de uma vez, em vezes a erva: numa copa estão todas juntas à frente da boca. */
export const MOUTHFUL = 2.5;
/** Distância ao tronco a que ainda se está debaixo da copa: a mesma a que a fruta fica presa. */
export const UNDER = CROWN;
/** Diferença de altura em que a parte das folhas ao alcance passa de metade para um quarto, a dividir por 1,1. */
const SOFT = 0.2;
/** Despesa do pescoço no máximo, em vezes o que este corpo gasta parado: o sangue tem de subir. */
export const NECK_KEEP = 0.15;
/** Quanto mais mal faz uma dentada a quem tem o pescoço no máximo: é comprido, fino e fica à mostra. */
export const EXPOSED = 0.5;

/** Até que altura chega a boca, de 0 a 1: metade com o maior corpo, a outra metade com o maior pescoço. */
export const statureOf = (size: number, neck: number): number => STRETCH * (size + neck);
/** Parte das folhas de uma árvore desta altura que esta boca alcança. */
export const within = (stature: number, tall: number): number => 1 / (1 + Math.exp((tall - stature) / SOFT));
/** O que um corpo arranca num instante, em casas de prado. */
export const browse = (r: number, leaves: number, slow: number, stature: number, tall: number): number => MOUTHFUL * pluck(r, leaves, slow) * within(stature, tall);
/** Quantas vezes o ritmo de sempre dá uma árvore desta altura com estas folhas. */
export const bears = (tall: number, leaves: number): number => (1 - TALL_COST * (2 * tall - 1)) * (BARE + (1 - BARE) * leaves);
export const taller = (mother: number, rng: Rng): number => Math.round(Math.max(0, Math.min(1, mother + rng.gauss() * TALL_STEP)) * 1000) / 1000;

export interface Leafage { /** o dado das alturas */ rng: [number, number, number, number]; /** energia que veio das folhas e de tudo o que se comeu, neste ano e no último completo */ year: Menu; last: Menu | null; /** há quantos dias se vê uma espécie que vive delas, e se já foi notícia */ days: number; told: boolean }
export const copyLeafage = (l: Leafage): Leafage => ({ ...l, rng: [...l.rng], year: [...l.year], last: l.last && [...l.last] });
