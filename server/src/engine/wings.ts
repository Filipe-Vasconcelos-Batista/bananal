import { DAY } from './config.ts';

/**
 * As asas, e a copa a que se chega de duas maneiras. O gene `asas` começa a 0 em todos e só aparece por mutação. Não há prémio por voar: há fruta
 * que ainda não caiu, bocas a que se escapa e água que se passa por cima, e há contas a pagar por cada uma destas coisas.
 *
 * A copa: a fruta que nasce por baixo da coroa da árvore (38 em cada 100, a mesma largura que se vê no mapa) fica lá em cima um dia,
 * verde, e só amadurece depois de cair. Nasce a mesma fruta que sem a regra. Quanto mais perto do tronco, mais alta está.
 *
 * O corpo: a asa cresce com a superfície e o peso com o volume, por isso a mesma asa levanta menos um corpo grande.
 */
/** Até esta distância do tronco a fruta fica presa, e durante quanto tempo. */
export const CROWN = 27, HANG = DAY;
/** Distância mais curta a que nasce fruta (ver `World.stepPlants`). */
const TRUNK = 10;
/** Altura a que fica uma fruta que nasce a esta distância do tronco: perto de 0 na borda da copa, 1 junto ao tronco, 0 se cai logo. */
export const heightAt = (d: number): number => d < CROWN ? (CROWN - d) / (CROWN - TRUNK) : 0;

/** Asa de que um corpo médio (raio 9) precisa para levantar voo. O maior de todos nunca o consegue. */
export const TAKEOFF = 0.7;
/** Impulso: 1 chega para voar. Abaixo disso é um salto dessa altura. */
export const liftOf = (wing: number, r: number): number => wing * 9 / r / TAKEOFF;
/**
 * Altura da copa a que se chega, de 0 a 1. Há dois caminhos: o da girafa, com um corpo grande e sem asas, que nunca passa do meio, e o
 * da ave, com um corpo pequeno e asas. Um salto parte da altura do corpo, por isso somam-se.
 */
export const STRETCH = 0.5;
export const reachOf = (size: number, lift: number, /** só onde há folhas (ver leaves.ts) */ neck = 0): number => STRETCH * (size + neck) + lift;
/** Só se voa a andar com mais força do que esta e com mais do que esta parte da energia. */
export const PUSH = 0.5, FUEL = 0.15;
/** Instantes que se passa no chão depois de lá apanhar comida. */
export const GROUNDED = 30;

/**
 * Despesa das asas no máximo, e de estar no ar, em vezes o que este corpo gasta parado. Um corpo grande gasta mais parado, por isso paga
 * mais, mas um pequeno também sente a conta: na natureza, voar custa a todos várias vezes o que gastam quietos.
 */
export const KEEP = 0.3, AIR = 1;
/** Parte do jeito para nadar que se perde com as asas no máximo. */
export const SOAKED = 0.5;
/** Parte de cada dentada a que escapa quem salta quase tão alto que voa. */
export const HOP = 0.5;
/** Força da dentada de quem está no ar, sem chão onde firmar as patas. */
export const AIR_BITE = 0.5;

/** Notícia: uma espécie com pelo menos tantos membros em que mais de metade pode voar, e tantos no ar, à hora de contar. */
export const FLOCK = 12, SEEN = 3;
/** Dias que tem de durar: um ano. Um dia sem ninguém desconta um. */
export const FLOCK_DAYS = 12;
export interface Flock { days: number; told: boolean }
