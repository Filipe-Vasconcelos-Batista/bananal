/**
 * Dormir fundo, como o ouriço, o urso e o morcego no inverno, ou a rã debaixo do gelo. Só há onde é preciso dormir (ver sleep.ts). Quem tem o gene `hibernar` e adormece com pouca energia
 * abranda o corpo todo: gasta muito menos, tem menos sede, o frio faz-lhe menos mal, e também descansa mais devagar. Por isso uma sesta de umas horas pode levar dias.
 *
 * Ninguém sabe que é inverno, nem se lhe diz. É a fome que o faz descer, e tanto serve para um inverno como para uma seca. Onde a comida volta depressa, dormir fundo é perder a vez.
 *
 * O preço: enquanto dorme não come, não vê e não foge, e uma dentada acorda-o. A idade continua a contar. E voltar a aquecer o corpo gasta de uma vez uma parte do que lhe resta.
 */
/** Abaixo de que parte das reservas quem dorme abranda. */
export const SINKS = 0.4;
/** Quanto abranda, com o gene no máximo. */
export const DEEPEST = 0.92;
/** O que gasta acordar de lá, com o gene no máximo, em parte das reservas cheias. */
export const REWARM = 0.03;
/** Notícia: uma espécie com tantos bichos em que pelo menos esta parte dorme fundo ao mesmo tempo, e quão devagar tem de estar o corpo para contar. */
export const HUDDLE = 10, MANY = 1 / 3, FAINT = 0.8;
export interface Torpor { told: boolean }
/** A que ritmo trabalha um corpo a dormir com esta parte das reservas: 1 é o de sempre. */
export const pulse = (gene: number, full: number): number => gene <= 0 || full >= SINKS ? 1 : 1 - DEEPEST * Math.min(1, gene);
