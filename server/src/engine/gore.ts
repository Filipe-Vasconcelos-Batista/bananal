import { GUST, MEATY } from './breeze.ts';

/**
 * O sangue cheira. Uma dentada abre uma ferida, e uma ferida deita cheiro ao vento enquanto não fecha. Ninguém o decide, e não há gene nenhum: é o que uma ferida é.
 *
 * O cheiro é o mesmo da carne, porque é carne à mostra. Quem já tem nariz para ela dá por um bicho ferido como dá por uma carcaça, e quem foge do cheiro a carne também. Ninguém sabe se
 * aquilo ainda anda. Por isso uma dentada que falhou a morte pode acabar por chamar quem não a deu, e é quem ficou ferido que o paga.
 *
 * Não é o que a vida perdeu: frio, fome e sede tiram vida e não abrem feridas.
 */
/** Só o que já foi notícia. O resto anda em cada bicho: `gash`, de 0 a 1, a parte da vida que as dentadas lhe abriram e ainda não fechou. */
export interface Gore { told: boolean }
/** O que uma ferida fecha por instante. Fecha ao passo a que um corpo sara: a maior de todas leva menos de meio dia. */
export const CLOSES = 0.002;
/** Daqui para baixo já não deita nada. */
export const DRY = 0.01;
/** É notícia quando ferida tão grande como esta, aberta por um, acaba com outro a matar quem a tinha. */
export const DEEP = 0.2;
/** O que deita ao ar por passo: um corpo de tamanho normal todo aberto cheira tanto como um pedaço de carne, e um maior cheira mais. */
export const bleeds = (gash: number, r: number): number => gash < DRY ? 0 : GUST * MEATY * gash * (r / 9) ** 2;
/** A ferida depois de um passo do ar, para quem vive a este ritmo. */
export const closes = (gash: number, tempo: number): number => { const left = gash - CLOSES * GUST * tempo; return left < DRY ? 0 : left; };
