import { sip } from './depths.ts';

/**
 * As aves do mar. Sem esta regra, quem voa passa por cima do mar fundo e não tira de lá nada, e o vento passa por ele como se não houvesse. Com ela, quem
 * está no ar por cima de um cardume apanha de raspão um pouco do que anda à superfície, sem pousar, e o vento empurra-o. Traz as asas, os cardumes e o vento.
 *
 * Não há prémio por chegar a terra nenhuma, nem sentido novo: todos já sentem o cardume mais próximo à distância da vista, vão pelo ar ou pela água.
 * Quem não chega a voar não ganha nada, porque sobre o mar um salto acaba na água: isso é da regra do voo, e não desta. Daí para cima não há degraus.
 */
/** O que sai do cardume, em vezes o que tirava quem nada na perfeição. Tirada a descida, fica 0,44: menos do que apanha quem nada bem (0,6 para cima), que tem a boca sempre dentro de água. Num cardume cheio dá umas duas vezes o que custa a voar. */
export const SNATCH = 0.55;
/** A parte do que apanha que gasta a descer e a voltar a subir. Como é uma parte, tentar num cardume quase vazio nunca custa mais do que rende. */
export const SWOOP = 0.2;
/** O que o vento mais forte junta por instante ao que anda quem está no ar: um décimo do que anda o bicho mais rápido. Contra o vento fraco nota-se pouco, e quem voa devagar quase não avança contra o forte. */
export const PUSHED = 0.3;
/** Notícia: uma espécie com pelo menos tantos bichos, a maior parte a viver sobretudo do que apanha no mar a voar, vista durante estes dias. */
export const COLONY = 12, COLONY_DAYS = 12;
export interface Seabirds { /** há quantos dias se vê uma espécie assim, e se já foi notícia */ days: number; told: boolean }
/** O que sai do cardume num instante, com uma boca de raio `r` e `v` à superfície. */
export const snatch = (r: number, v: number): number => SNATCH * sip(r, v);
