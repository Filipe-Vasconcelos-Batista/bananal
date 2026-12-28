/**
 * Engolir inteiro. Uma boca que coa a água (ver sieve.ts) vai aberta, e não escolhe o que lhe entra. O que for muito mais pequeno do que ela vai dentro, como acontece aos peixes no
 * caminho de uma baleia. Não há gene novo nem ordem para caçar: é o que uma boca aberta faz a quem lá cabe.
 *
 * Quem é engolido morre, e o corpo passa a ser carne na barriga de quem o engoliu, com as contas de sempre: rende tanto mais quanto mais gosto ele tiver por carne, e o que não couber fica na
 * água. Quem tem fome a menos não engole. Uma cria sua que lhe passe à frente também entra, se couber.
 */
/** O tamanho do maior corpo que cabe, em parte do comprimento de quem coa, com o gene no máximo. */
export const WIDE = 0.45;
/** Quanto tem de andar por instante para a boca varrer alguém, e a probabilidade, em cada instante, de um que está à frente dela não se desviar. */
export const UNDERWAY = 0.3, CAUGHT = 0.08;
/** Quão à frente tem de estar, de 0 (ao lado) a 1. */
export const AHEAD = 0.5;
export interface Gulp { told: boolean }
export const fitsIn = (mouth: number, gene: number, body: number): boolean => body <= WIDE * gene * mouth;
