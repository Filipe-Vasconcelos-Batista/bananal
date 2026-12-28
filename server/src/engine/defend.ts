/**
 * Defender. Só há onde se pode repartir (ver share.ts). Quem tem o gene `defender` atira-se a quem estiver a morder alguém ao lado dele, como os bois-almiscarados e os corvos. Até aqui
 * podia-se fugir ou morder para comer, mas a dentada levada por outro não dizia respeito a ninguém.
 *
 * Por quem se atira decide-o o gene `aosSeus`, o mesmo de repartir: a zero, por qualquer um; quanto maior, mais parecido tem de ser quem está a ser mordido. Ninguém sabe quem é da família.
 *
 * Custa duas vezes. Gasta energia em cada golpe, e quem é grande magoa quem se chega a ele. Sozinho contra um corpo maior perde-se quase sempre. Vários ao mesmo tempo já não, e ninguém os
 * manda juntar: cada um responde ao que se passa ao seu lado. Começa a zero em todos.
 */
import type { Creature } from './world.ts';
/** A que distância da pele de quem morde ainda se lhe chega, num salto. */
export const LUNGE = 18;
/** O que um golpe tira a um corpo igual e sem carapaça, com o gene no máximo. Uma boca que caça tira perto do dobro. */
export const BLOW = 0.03;
/** O que volta para trás, em parte do golpe que o outro daria. */
export const BACK = 0.5;
/** O que custa cada golpe, em parte das reservas cheias. */
export const EFFORT = 0.002;
export interface Defending { told: boolean; /** golpes dados e atacantes mortos, desde o começo */ blows: number; felled: number }
export const noDefending = (): Defending => ({ told: false, blows: 0, felled: 0 });
/** O que um corpo de raio `mine` tira a um de raio `theirs`. É a conta das dentadas: conta quanta carne há de cada lado. */
export const blow = (gene: number, mine: number, theirs: number): number => BLOW * gene * (mine / theirs) ** 1.5;
/** Quem morde, quem é mordido. Só dura um instante. */
export type Mugging = [by: Creature, on: Creature];
