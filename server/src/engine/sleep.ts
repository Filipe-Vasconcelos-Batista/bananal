import { DAY } from './config.ts';

/**
 * O sono. Quem está acordado cansa-se, mais depressa se anda depressa e se tem um cérebro grande. O cansaço prende as pernas, e só passa a dormir.
 *
 * Dorme-se de duas maneiras. Quem está cansado e para, adormece ali: onde e quando, escolhe-o ele. Quem nunca para acaba por cair, onde calhar.
 * Quem dorme gasta menos, mas não vê, não come e não foge. Acorda descansado, ou com a primeira dentada.
 *
 * Nenhum gene novo e nenhum sentido novo: o cansaço sente-se onde já se sentia o fôlego. Não há prémio por dormir bem, a não ser não morrer a dormir.
 */
/** Instantes acordado até cair, para quem mal se mexe e tem o cérebro mais pequeno, e o que o andar e o cérebro encurtam. */
export const AWAKE = DAY * 0.95, WALKING = 0.3, THINKING = 0.2;
/** Instantes a dormir até passar o cansaço todo. */
export const ASLEEP = DAY * 0.3;
/** A partir de que cansaço quem para adormece, e abaixo de qual acorda. */
export const DROWSY = 0.35, RESTED = 0.04;
/** Quanto perdem as pernas a quem está a cair de sono, e parte do gasto de estar vivo que fica a dormir. */
export const HEAVY_LEGS = 0.5, SAVES = 0.6;
/** Neurónios a partir dos quais o cérebro conta por inteiro. */
export const BIG = 24;

/** Quanto cansaço junta um instante acordado. */
export const tires = (force: number, neurons: number): number => (1 + WALKING * Math.max(0, Math.min(1, force)) + THINKING * Math.min(1, neurons / BIG)) / AWAKE;
/** Que parte da velocidade fica com este cansaço: até meio não se nota. */
export const legs = (tired: number): number => 1 - HEAVY_LEGS * Math.max(0, tired - 0.5) * 2;
/** O que se dormiu: por escolha e por cair, em vezes, e os instantes a dormir e ao todo. */
export type Naps = [chosen: number, fallen: number, asleep: number, all: number];
export interface Sleep { year: Naps; last: Naps | null }
export const noSleep = (): Sleep => ({ year: [0, 0, 0, 0], last: null });
export const copySleep = (s: Sleep): Sleep => ({ year: [...s.year], last: s.last && [...s.last] });
